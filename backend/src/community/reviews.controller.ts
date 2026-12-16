import { Body, Controller, ForbiddenException, Get, NotFoundException, Param, Put, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { BookingsService } from '../bookings/bookings.service.js';
import { Expedition } from '../expeditions/expedition.schema.js';
import { ExpeditionsService } from '../expeditions/expeditions.service.js';
import { ReviewDto } from './community.dto.js';
import { Review } from './community.schemas.js';
import { toAuthor, WITH_AUTHOR } from './stories.service.js';

const toReview = (review: Review & { _id: Types.ObjectId }) => ({
  id: String(review._id),
  rating: review.rating,
  body: review.body,
  createdAt: review.createdAt,
  author: toAuthor(review.author),
});

/** The newest written reviews across every expedition. */
@Controller('reviews')
export class RecentReviewsController {
  constructor(@InjectModel(Review.name) private readonly reviews: Model<Review>) {}

  @Get()
  async list() {
    const reviews = await this.reviews
      .find({ body: { $ne: '' } })
      .sort({ createdAt: -1 })
      .limit(9)
      .populate([WITH_AUTHOR, { path: 'expedition', select: 'slug title' }])
      .lean();
    return reviews.map((review) => {
      const expedition = review.expedition as unknown as Pick<Expedition, 'slug' | 'title'> | null;
      return { ...toReview(review), expedition: expedition && { slug: expedition.slug, title: expedition.title } };
    });
  }
}

@Controller('expeditions/:slug/reviews')
export class ReviewsController {
  constructor(
    @InjectModel(Review.name) private readonly reviews: Model<Review>,
    @InjectModel(Expedition.name) private readonly expeditionModel: Model<Expedition>,
    private readonly expeditions: ExpeditionsService,
    private readonly bookings: BookingsService,
  ) {}

  @Get()
  async list(@Param('slug') slug: string) {
    const reviews = await this.reviews
      .find({ expedition: await this.expeditionId(slug) })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate(WITH_AUTHOR)
      .lean();
    return reviews.map(toReview);
  }

  /** One review per person per expedition; sending another replaces it. */
  @Put('mine')
  @UseGuards(AuthGuard)
  async save(@UserId() userId: string, @Param('slug') slug: string, @Body() dto: ReviewDto) {
    const expedition = await this.expeditionId(slug);
    if (!(await this.bookings.hasCompleted(userId, expedition))) {
      throw new ForbiddenException('You can review this adventure once you have completed it');
    }
    await this.reviews.updateOne(
      { expedition, author: new Types.ObjectId(userId) },
      { $set: { rating: dto.rating, body: dto.body } },
      { upsert: true },
    );
    const [stats] = await this.reviews.aggregate<{ average: number; count: number }>([
      { $match: { expedition } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    await this.expeditions.setRating(expedition, stats.average, stats.count);
    return this.list(slug);
  }

  private async expeditionId(slug: string) {
    const found = await this.expeditionModel.exists({ slug });
    if (!found) throw new NotFoundException('Expedition not found');
    return found._id;
  }
}
