import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Types } from 'mongoose';

export const DIFFICULTIES = ['moderate', 'hard', 'extreme'] as const;
export const CATEGORIES = ['trek', 'expedition', 'camping', 'outdoor'] as const;
export const TERRAINS = ['mountains', 'forests', 'coastal'] as const;
export type Terrain = (typeof TERRAINS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type Category = (typeof CATEGORIES)[number];

@Schema()
export class Departure {
  _id: Types.ObjectId;

  @Prop({ type: Date, required: true })
  date: Date;

  /** Both seat counts stay empty until an admin sets them; until then the date can't be booked online. */
  @Prop({ type: Number, min: 1 })
  capacity?: number;

  @Prop({ type: Number, min: 0 })
  seatsLeft?: number;
}
const DepartureSchema = SchemaFactory.createForClass(Departure);

@Schema({ _id: false })
export class ItineraryDay {
  /** For trips planned by the hour, e.g. "6:00 AM". Without it, the entry is a day. */
  @Prop({ type: String })
  time?: string;

  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String })
  description?: string;
}
const ItineraryDaySchema = SchemaFactory.createForClass(ItineraryDay);

@Schema({ _id: false })
export class ExtraCharge {
  @Prop({ type: String, required: true })
  label: string;

  /** Rupees, per person. */
  @Prop({ type: Number, required: true, min: 0 })
  amount: number;
}
const ExtraChargeSchema = SchemaFactory.createForClass(ExtraCharge);

@Schema({ timestamps: true })
export class Expedition {
  @Prop({ type: String, required: true, unique: true })
  slug: string;

  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  location: string;

  /** Where the group sets off, e.g. "Mumbai / Pune". */
  @Prop({ type: String })
  startsFrom?: string;

  /** The place name used by the destination filter. */
  @Prop({ type: String, required: true, index: true })
  destination: string;

  @Prop({ type: String, required: true, enum: CATEGORIES })
  category: Category;

  @Prop({ type: String, enum: TERRAINS })
  terrain?: Terrain;

  @Prop({ type: String, enum: DIFFICULTIES })
  difficulty?: Difficulty;

  @Prop({ type: String, required: true })
  summary: string;

  @Prop({ type: String, required: true })
  description: string;

  @Prop({ type: [String], default: [] })
  highlights: string[];

  @Prop({ type: [ItineraryDaySchema], default: [] })
  itinerary: ItineraryDay[];

  @Prop({ type: [String], default: [] })
  packingList: string[];

  @Prop({ type: String, required: true })
  coverImage: string;

  @Prop({ type: [String], default: [] })
  gallery: string[];

  @Prop({ type: Number, required: true, min: 1 })
  durationDays: number;

  @Prop({ type: Number })
  distanceKm?: number;

  @Prop({ type: Number })
  maxAltitudeM?: number;

  @Prop({ type: Number })
  tempMinC?: number;

  @Prop({ type: Number })
  tempMaxC?: number;

  /** Rupees, per person. Empty until an admin sets it; until then the trip can't be booked online. */
  @Prop({ type: Number, min: 0 })
  price?: number;

  @Prop({ type: [ExtraChargeSchema], default: [] })
  extraCharges: ExtraCharge[];

  @Prop({ type: Boolean, default: false })
  featured: boolean;

  @Prop({ type: [DepartureSchema], default: [] })
  departures: Departure[];

  @Prop({ type: Number, default: 0 })
  ratingAverage: number;

  @Prop({ type: Number, default: 0 })
  ratingCount: number;
}

export const ExpeditionSchema = SchemaFactory.createForClass(Expedition);
ExpeditionSchema.index({ 'departures.date': 1 });
