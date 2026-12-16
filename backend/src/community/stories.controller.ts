import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { AuthGuard, OptionalAuthGuard, UserId } from '../auth/auth.guard.js';
import { CommentDto, CreateStoryDto, ListStoriesDto, UpdateStoryDto } from './community.dto.js';
import { StoriesService } from './stories.service.js';

@Controller('stories')
export class StoriesController {
  constructor(private readonly stories: StoriesService) {}

  @Get()
  @UseGuards(OptionalAuthGuard)
  list(@Query() query: ListStoriesDto, @UserId() viewerId?: string) {
    return this.stories.list(query, viewerId);
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  find(@Param('id', ParseObjectIdPipe) id: Types.ObjectId, @UserId() viewerId?: string) {
    return this.stories.find(id, viewerId);
  }

  @Post()
  @UseGuards(AuthGuard)
  create(@UserId() userId: string, @Body() dto: CreateStoryDto) {
    return this.stories.create(userId, dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  update(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId, @Body() dto: UpdateStoryDto) {
    return this.stories.update(userId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  remove(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.stories.remove(userId, id);
  }

  @Put(':id/like')
  @UseGuards(AuthGuard)
  like(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.stories.setLike(userId, id, true);
  }

  @Delete(':id/like')
  @UseGuards(AuthGuard)
  unlike(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.stories.setLike(userId, id, false);
  }

  @Get(':id/comments')
  comments(@Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.stories.listComments(id);
  }

  @Post(':id/comments')
  @UseGuards(AuthGuard)
  comment(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId, @Body() dto: CommentDto) {
    return this.stories.addComment(userId, id, dto.body);
  }

  @Delete(':id/comments/:commentId')
  @UseGuards(AuthGuard)
  removeComment(
    @UserId() userId: string,
    @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
    @Param('commentId', ParseObjectIdPipe) commentId: Types.ObjectId,
  ) {
    return this.stories.removeComment(userId, id, commentId);
  }
}
