import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, type QueryFilter, Types } from 'mongoose';
import { BookingsService } from '../bookings/bookings.service.js';
import { Expedition } from '../expeditions/expedition.schema.js';
import { User } from '../users/user.schema.js';
import type { CreateStoryDto, ListStoriesDto, UpdateStoryDto } from './community.dto.js';
import { Comment, Story } from './community.schemas.js';

export const WITH_AUTHOR = { path: 'author', select: 'username name avatarUrl' };
const WITH_EXPEDITION = { path: 'expedition', select: 'slug title location' };

/** Takes a populated `author`; null when the account no longer exists. */
export const toAuthor = (populated: unknown) => {
  const author = populated as Pick<User, 'username' | 'name' | 'avatarUrl'> | null;
  return author && { username: author.username, name: author.name, avatarUrl: author.avatarUrl };
};

const toStory = (story: Story & { _id: Types.ObjectId }, viewerId?: string) => {
  const expedition = story.expedition as unknown as Pick<Expedition, 'slug' | 'title' | 'location'> | null;
  return {
    id: String(story._id),
    title: story.title,
    body: story.body,
    images: story.images,
    videos: story.videos,
    createdAt: story.createdAt,
    author: toAuthor(story.author),
    expedition: expedition && {
      slug: expedition.slug,
      title: expedition.title,
      location: expedition.location,
    },
    likeCount: story.likes.length,
    likedByMe: story.likes.some((id) => String(id) === viewerId),
    commentCount: story.commentCount,
  };
};

@Injectable()
export class StoriesService {
  constructor(
    @InjectModel(Story.name) private readonly stories: Model<Story>,
    @InjectModel(Comment.name) private readonly comments: Model<Comment>,
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(Expedition.name) private readonly expeditions: Model<Expedition>,
    private readonly bookings: BookingsService,
  ) {}

  async list(query: ListStoriesDto, viewerId?: string) {
    const filter: QueryFilter<Story> = {};
    if (query.author) {
      const author = await this.users.exists({ username: query.author.toLowerCase() });
      if (!author) return { items: [], total: 0 };
      filter.author = author._id;
    }
    if (query.expedition) {
      const expedition = await this.expeditions.exists({ slug: query.expedition });
      if (!expedition) return { items: [], total: 0 };
      filter.expedition = expedition._id;
    }
    const [stories, total] = await Promise.all([
      this.stories
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((query.page - 1) * query.limit)
        .limit(query.limit)
        .populate([WITH_AUTHOR, WITH_EXPEDITION])
        .lean(),
      this.stories.countDocuments(filter),
    ]);
    return { items: stories.map((story) => toStory(story, viewerId)), total };
  }

  async find(id: Types.ObjectId, viewerId?: string) {
    const story = await this.stories.findById(id).populate([WITH_AUTHOR, WITH_EXPEDITION]).lean();
    if (!story) throw new NotFoundException('Story not found');
    return toStory(story, viewerId);
  }

  async create(userId: string, { expeditionId, ...content }: CreateStoryDto) {
    const expedition = new Types.ObjectId(expeditionId);
    if (!(await this.bookings.hasCompleted(userId, expedition))) {
      throw new ForbiddenException('You can share stories once you have completed this adventure');
    }
    const story = await this.stories.create({ ...content, expedition, author: new Types.ObjectId(userId) });
    return this.find(story._id, userId);
  }

  async update(userId: string, id: Types.ObjectId, { title, body, images, videos }: UpdateStoryDto) {
    const result = await this.stories.updateOne(
      { _id: id, author: new Types.ObjectId(userId) },
      { $set: { title, body, images, videos } },
    );
    if (!result.matchedCount) throw new NotFoundException('Story not found');
    return this.find(id, userId);
  }

  async remove(userId: string, id: Types.ObjectId) {
    const result = await this.stories.deleteOne({ _id: id, author: new Types.ObjectId(userId) });
    if (!result.deletedCount) throw new NotFoundException('Story not found');
    await this.comments.deleteMany({ story: id });
  }

  async setLike(userId: string, id: Types.ObjectId, liked: boolean) {
    const user = new Types.ObjectId(userId);
    await this.stories.updateOne({ _id: id }, liked ? { $addToSet: { likes: user } } : { $pull: { likes: user } });
    const { likeCount, likedByMe } = await this.find(id, userId);
    return { likeCount, likedByMe };
  }

  async listComments(story: Types.ObjectId) {
    const comments = await this.comments.find({ story }).sort({ createdAt: 1 }).populate(WITH_AUTHOR).lean();
    return comments.map((comment) => ({
      id: String(comment._id),
      body: comment.body,
      createdAt: comment.createdAt,
      author: toAuthor(comment.author),
    }));
  }

  async addComment(userId: string, story: Types.ObjectId, body: string) {
    const result = await this.stories.updateOne({ _id: story }, { $inc: { commentCount: 1 } });
    if (!result.matchedCount) throw new NotFoundException('Story not found');
    await this.comments.create({ story, author: new Types.ObjectId(userId), body });
    return this.listComments(story);
  }

  async removeComment(userId: string, story: Types.ObjectId, commentId: Types.ObjectId) {
    const result = await this.comments.deleteOne({ _id: commentId, story, author: new Types.ObjectId(userId) });
    if (!result.deletedCount) throw new NotFoundException('Comment not found');
    await this.stories.updateOne({ _id: story }, { $inc: { commentCount: -1 } });
    return this.listComments(story);
  }
}
