import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  NotImplementedException,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { randomBytes } from 'node:crypto';
import type { Expedition } from '../expeditions/expedition.schema.js';
import { ExpeditionsService } from '../expeditions/expeditions.service.js';
import { Booking, type BookingDocument } from './booking.schema.js';

const DAY_MS = 86_400_000;
const WITH_EXPEDITION = { path: 'expedition', select: 'slug title location coverImage durationDays' };

type BookedExpedition = Pick<Expedition, 'slug' | 'title' | 'location' | 'coverImage' | 'durationDays'> & {
  _id: Types.ObjectId;
};

/** Expects `expedition` to be populated. */
const toBooking = (booking: BookingDocument) => {
  const expedition = booking.expedition as unknown as BookedExpedition | null;
  return {
    id: String(booking._id),
    reference: booking.reference,
    status: booking.status,
    startDate: booking.startDate,
    endDate: booking.endDate,
    participants: booking.participants,
    priceLines: booking.priceLines.map(({ label, perPerson }) => ({ label, perPerson })),
    total: booking.total,
    holdExpiresAt: booking.holdExpiresAt,
    createdAt: booking.createdAt,
    completed: booking.status === 'confirmed' && booking.endDate < new Date(),
    expedition: expedition && {
      id: String(expedition._id),
      slug: expedition.slug,
      title: expedition.title,
      location: expedition.location,
      coverImage: expedition.coverImage,
      durationDays: expedition.durationDays,
    },
  };
};

@Injectable()
export class BookingsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BookingsService.name);
  private sweep?: NodeJS.Timeout;

  constructor(
    @InjectModel(Booking.name) private readonly bookings: Model<Booking>,
    private readonly expeditions: ExpeditionsService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit() {
    this.sweep = setInterval(() => {
      this.releaseExpiredHolds().catch((error) => this.logger.error('Releasing expired holds failed', error));
    }, 60_000);
  }

  onModuleDestroy() {
    clearInterval(this.sweep);
  }

  async create(userId: string, input: { expeditionId: string; departureId: string; participants: number }) {
    await this.releaseExpiredHolds();

    const expedition = await this.expeditions.getById(new Types.ObjectId(input.expeditionId));
    const departure = expedition.departures.find((d) => String(d._id) === input.departureId);
    if (!departure) throw new NotFoundException('That departure date does not exist');
    const { price } = expedition;
    if (price == null || departure.seatsLeft == null) {
      throw new ConflictException('Online booking is not open for this trip yet');
    }

    const reserved = await this.expeditions.reserveSeats(expedition._id, departure._id, input.participants);
    if (!reserved) throw new ConflictException('Not enough seats left on that date');

    let bookingId: Types.ObjectId;
    try {
      const priceLines = [
        { label: 'Ticket', perPerson: price },
        ...expedition.extraCharges.map(({ label, amount }) => ({ label, perPerson: amount })),
      ];
      const holdMinutes = Number(this.config.get('BOOKING_HOLD_MINUTES')) || 15;
      const booking = await this.bookings.create({
        reference: `WWT-${randomBytes(4).toString('hex').toUpperCase()}`,
        user: new Types.ObjectId(userId),
        expedition: expedition._id,
        departureId: departure._id,
        startDate: departure.date,
        endDate: new Date(+departure.date + expedition.durationDays * DAY_MS),
        participants: input.participants,
        priceLines,
        total: input.participants * priceLines.reduce((sum, line) => sum + line.perPerson, 0),
        holdExpiresAt: new Date(Date.now() + holdMinutes * 60_000),
      });
      bookingId = booking._id;
    } catch (error) {
      await this.expeditions.releaseSeats(expedition._id, departure._id, input.participants);
      throw error;
    }
    return this.findFor(userId, bookingId);
  }

  async listFor(userId: string) {
    const bookings = await this.bookings
      .find({ user: new Types.ObjectId(userId) })
      .sort({ startDate: -1 })
      .populate(WITH_EXPEDITION);
    return bookings.map(toBooking);
  }

  async findFor(userId: string, id: Types.ObjectId) {
    const booking = await this.bookings
      .findOne({ _id: id, user: new Types.ObjectId(userId) })
      .populate(WITH_EXPEDITION);
    if (!booking) throw new NotFoundException('Booking not found');
    return toBooking(booking);
  }

  /**
   * Only the mock exists so far. With a real gateway, create the order here and
   * confirm the booking from the gateway's signed webhook, never from the browser.
   */
  async pay(userId: string, id: Types.ObjectId) {
    if (this.config.get('PAYMENT_PROVIDER') !== 'mock') {
      throw new NotImplementedException('Online payment is not available yet');
    }
    const { matchedCount } = await this.bookings.updateOne(
      { _id: id, user: new Types.ObjectId(userId), status: 'pending', holdExpiresAt: { $gt: new Date() } },
      { $set: { status: 'confirmed' } },
    );
    const booking = await this.findFor(userId, id);
    if (!matchedCount) throw new ConflictException('This booking is no longer awaiting payment');
    return booking;
  }

  /** Only unpaid bookings: cancelling a paid one needs a refund policy first. */
  async cancel(userId: string, id: Types.ObjectId) {
    const cancelled = await this.bookings.findOneAndUpdate(
      { _id: id, user: new Types.ObjectId(userId), status: 'pending' },
      { $set: { status: 'cancelled' } },
    );
    const booking = await this.findFor(userId, id);
    if (!cancelled) throw new ConflictException('Only unpaid bookings can be cancelled');
    await this.expeditions.releaseSeats(cancelled.expedition, cancelled.departureId, cancelled.participants);
    return booking;
  }

  async releaseExpiredHolds() {
    for (;;) {
      // Claimed one at a time so two servers can't release the same seats twice.
      const booking = await this.bookings.findOneAndUpdate(
        { status: 'pending', holdExpiresAt: { $lte: new Date() } },
        { $set: { status: 'expired' } },
      );
      if (!booking) return;
      await this.expeditions.releaseSeats(booking.expedition, booking.departureId, booking.participants);
    }
  }

  async hasCompleted(userId: string, expeditionId: Types.ObjectId) {
    const booking = await this.bookings.exists({
      user: new Types.ObjectId(userId),
      expedition: expeditionId,
      status: 'confirmed',
      endDate: { $lt: new Date() },
    });
    return booking !== null;
  }
}
