import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, type Types } from 'mongoose';

const ObjectId = MongooseSchema.Types.ObjectId;

@Schema({ timestamps: true })
export class Story {
  @Prop({ type: ObjectId, ref: 'User', required: true, index: true })
  author: Types.ObjectId;

  @Prop({ type: ObjectId, ref: 'Expedition', required: true, index: true })
  expedition: Types.ObjectId;

  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  body: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: [String], default: [] })
  videos: string[];

  @Prop({ type: [{ type: ObjectId, ref: 'User' }], default: [] })
  likes: Types.ObjectId[];

  @Prop({ type: Number, default: 0 })
  commentCount: number;

  createdAt: Date;
}
export const StorySchema = SchemaFactory.createForClass(Story);
StorySchema.index({ createdAt: -1 });

@Schema({ timestamps: true })
export class Comment {
  @Prop({ type: ObjectId, ref: 'Story', required: true, index: true })
  story: Types.ObjectId;

  @Prop({ type: ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ type: String, required: true })
  body: string;

  createdAt: Date;
}
export const CommentSchema = SchemaFactory.createForClass(Comment);

@Schema({ timestamps: true })
export class Review {
  @Prop({ type: ObjectId, ref: 'Expedition', required: true })
  expedition: Types.ObjectId;

  @Prop({ type: ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ type: String, default: '' })
  body: string;

  createdAt: Date;
}
export const ReviewSchema = SchemaFactory.createForClass(Review);
ReviewSchema.index({ expedition: 1, author: 1 }, { unique: true });
