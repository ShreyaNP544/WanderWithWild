import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { IsMediaUrl } from '../common/media-url.js';

export class UpdateStoryDto {
  @IsString()
  @Length(3, 120)
  title: string;

  @IsString()
  @Length(20, 10_000)
  body: string;

  @IsArray()
  @ArrayMaxSize(12)
  @IsMediaUrl({ each: true })
  images: string[] = [];

  @IsArray()
  @ArrayMaxSize(4)
  @IsMediaUrl({ each: true })
  videos: string[] = [];
}

export class CreateStoryDto extends UpdateStoryDto {
  @IsMongoId()
  expeditionId: string;
}

export class ListStoriesDto {
  @IsOptional()
  @IsString()
  @MaxLength(30)
  author?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  expedition?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 12;
}

export class CommentDto {
  @IsString()
  @Length(1, 1000)
  body: string;
}

export class ReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @MaxLength(1000)
  body: string = '';
}
