import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, type Types } from 'mongoose';
import { type Departure, Expedition } from './expedition.schema.js';
import type { ListExpeditionsDto } from './expeditions.dto.js';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const toDeparture = ({ _id, date, capacity, seatsLeft }: Departure) => ({
  id: String(_id),
  date,
  capacity,
  seatsLeft,
});

@Injectable()
export class ExpeditionsService {
  constructor(@InjectModel(Expedition.name) private readonly expeditions: Model<Expedition>) {}

  async list(query: ListExpeditionsDto) {
    const now = new Date();
    const past = query.when === 'past';
    const direction = past ? -1 : 1;
    const inWindow = ({ date }: Departure) =>
      (past ? date < now : date > now) &&
      (!query.from || date >= query.from) &&
      (!query.to || date <= query.to);

    const filter: QueryFilter<Expedition> = { 'departures.date': past ? { $lt: now } : { $gt: now } };
    if (query.difficulty) filter.difficulty = query.difficulty;
    if (query.category) filter.category = query.category;
    if (query.terrain) filter.terrain = query.terrain;
    if (query.destination) filter.destination = query.destination;
    if (query.featured) filter.featured = query.featured === 'true';
    if (query.q?.trim()) {
      const pattern = new RegExp(escapeRegex(query.q.trim()), 'i');
      filter.$or = [{ title: pattern }, { location: pattern }, { destination: pattern }, { summary: pattern }];
    }

    const found = await this.expeditions
      .find(filter)
      .select('-__v -description -highlights -itinerary -packingList -gallery -extraCharges')
      .lean();

    // Departures are narrowed and ordered here: the catalogue is small enough
    // that a database pipeline would only make this harder to read.
    const items = found
      .map(({ _id, departures, ...rest }) => {
        const matching = departures.filter(inWindow).sort((a, b) => direction * (+a.date - +b.date));
        return {
          ...rest,
          id: String(_id),
          departures: matching.map(toDeparture),
          seatsBooked: matching.reduce((sum, d) => sum + (d.capacity ?? 0) - (d.seatsLeft ?? 0), 0),
        };
      })
      .filter((item) => item.departures.length > 0)
      .sort((a, b) => direction * (+a.departures[0].date - +b.departures[0].date));

    // Sorting is stable, so ties stay in date order.
    if (query.sort === 'price') items.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
    if (query.sort === 'popular') items.sort((a, b) => b.seatsBooked - a.seatsBooked);
    return items.slice(0, query.limit);
  }

  destinations() {
    return this.expeditions.distinct('destination');
  }

  async findBySlug(slug: string) {
    const found = await this.expeditions.findOne({ slug }).select('-__v').lean();
    if (!found) throw new NotFoundException('Expedition not found');
    const now = new Date();
    const { _id, departures, ...rest } = found;
    return {
      ...rest,
      id: String(_id),
      departures: departures
        .filter((departure) => departure.date > now)
        .sort((a, b) => +a.date - +b.date)
        .map(toDeparture),
    };
  }

  async getById(id: Types.ObjectId) {
    const found = await this.expeditions.findById(id).lean();
    if (!found) throw new NotFoundException('Expedition not found');
    return found;
  }

  /** Takes seats in one atomic write, so concurrent bookings can never oversell. */
  async reserveSeats(id: Types.ObjectId, departureId: Types.ObjectId, count: number) {
    const result = await this.expeditions.updateOne(
      {
        _id: id,
        departures: { $elemMatch: { _id: departureId, seatsLeft: { $gte: count }, date: { $gt: new Date() } } },
      },
      { $inc: { 'departures.$.seatsLeft': -count } },
    );
    return result.modifiedCount === 1;
  }

  async releaseSeats(id: Types.ObjectId, departureId: Types.ObjectId, count: number) {
    await this.expeditions.updateOne(
      { _id: id, 'departures._id': departureId },
      { $inc: { 'departures.$.seatsLeft': count } },
    );
  }

  async setRating(id: Types.ObjectId, ratingAverage: number, ratingCount: number) {
    await this.expeditions.updateOne({ _id: id }, { $set: { ratingAverage, ratingCount } });
  }
}
