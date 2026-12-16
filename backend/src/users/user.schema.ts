import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true, unique: true })
  username: string;

  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: true, select: false })
  passwordHash: string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, default: '' })
  bio: string;

  @Prop({ type: String, default: '' })
  avatarUrl: string;

  createdAt: Date;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);

/** What anyone may see. */
export const toPublicUser = (user: UserDocument) => ({
  username: user.username,
  name: user.name,
  bio: user.bio,
  avatarUrl: user.avatarUrl,
  joinedAt: user.createdAt,
});

/** What the account owner sees. */
export const toPrivateUser = (user: UserDocument) => ({
  id: String(user._id),
  email: user.email,
  ...toPublicUser(user),
});
