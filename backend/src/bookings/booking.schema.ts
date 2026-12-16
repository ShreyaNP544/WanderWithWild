import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { type HydratedDocument, Schema as MongooseSchema, type Types } from 'mongoose';

const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'expired'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

@Schema({ _id: false })
export class PriceLine {
  @Prop({ type: String, required: true })
  label: string;

  @Prop({ type: Number, required: true })
  perPerson: number;
}
const PriceLineSchema = SchemaFactory.createForClass(PriceLine);

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: String, required: true, unique: true })
  reference: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  user: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Expedition', required: true })
  expedition: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  departureId: Types.ObjectId;

  @Prop({ type: Date, required: true })
  startDate: Date;

  @Prop({ type: Date, required: true })
  endDate: Date;

  @Prop({ type: Number, required: true, min: 1 })
  participants: number;

  /** Prices as they were when the booking was made. */
  @Prop({ type: [PriceLineSchema], required: true })
  priceLines: PriceLine[];

  @Prop({ type: Number, required: true })
  total: number;

  @Prop({ type: String, enum: BOOKING_STATUSES, default: 'pending' })
  status: BookingStatus;

  /** Unpaid bookings give their seats back after this moment. */
  @Prop({ type: Date, required: true })
  holdExpiresAt: Date;

  createdAt: Date;
}

export type BookingDocument = HydratedDocument<Booking>;
export const BookingSchema = SchemaFactory.createForClass(Booking);
BookingSchema.index({ status: 1, holdExpiresAt: 1 });
