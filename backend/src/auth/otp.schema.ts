import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type OtpPurpose = 'register' | 'reset';

const DAY_SECONDS = 86_400;

/** The account to create once the code is confirmed. */
@Schema({ _id: false })
export class PendingAccount {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  username: string;

  @Prop({ type: String, required: true })
  passwordHash: string;
}
const PendingAccountSchema = SchemaFactory.createForClass(PendingAccount);

/** One emailed code. Its id goes to the browser that asked, and the code only works together with it. */
@Schema()
export class Otp {
  @Prop({ type: String, required: true })
  email: string;

  @Prop({ type: String, required: true, enum: ['register', 'reset'] })
  purpose: OtpPurpose;

  @Prop({ type: String, required: true })
  codeHash: string;

  @Prop({ type: Date, required: true })
  codeExpiresAt: Date;

  @Prop({ type: Date, required: true })
  sentAt: Date;

  @Prop({ type: Number, default: 1 })
  sends: number;

  @Prop({ type: Number, default: 0 })
  attempts: number;

  @Prop({ type: PendingAccountSchema })
  account?: PendingAccount;

  // Kept for a day, well past the code itself, so requests per address can be counted.
  @Prop({ type: Date, default: Date.now, expires: DAY_SECONDS })
  createdAt: Date;
}

export type OtpDocument = HydratedDocument<Otp>;
export const OtpSchema = SchemaFactory.createForClass(Otp);
OtpSchema.index({ email: 1, createdAt: 1 });
