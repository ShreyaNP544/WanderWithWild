import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BookingsModule } from '../bookings/bookings.module.js';
import { ExpeditionsModule } from '../expeditions/expeditions.module.js';
import { UsersModule } from '../users/users.module.js';
import { Comment, CommentSchema, Review, ReviewSchema, Story, StorySchema } from './community.schemas.js';
import { RecentReviewsController, ReviewsController } from './reviews.controller.js';
import { StoriesController } from './stories.controller.js';
import { StoriesService } from './stories.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Story.name, schema: StorySchema },
      { name: Comment.name, schema: CommentSchema },
      { name: Review.name, schema: ReviewSchema },
    ]),
    UsersModule,
    ExpeditionsModule,
    BookingsModule,
  ],
  controllers: [StoriesController, ReviewsController, RecentReviewsController],
  providers: [StoriesService],
})
export class CommunityModule {}
