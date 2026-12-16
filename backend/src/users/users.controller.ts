import { Body, Controller, Get, NotFoundException, Param, Patch, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { IsOptional, IsString, Length, MaxLength, ValidateIf } from 'class-validator';
import { Model } from 'mongoose';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { IsMediaUrl } from '../common/media-url.js';
import { toPrivateUser, toPublicUser, User } from './user.schema.js';

class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Length(1, 80)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  // An empty string clears the avatar.
  @ValidateIf((dto: UpdateProfileDto) => dto.avatarUrl !== undefined && dto.avatarUrl !== '')
  @IsString()
  @IsMediaUrl()
  avatarUrl?: string;
}

@Controller('users')
export class UsersController {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  @Patch('me')
  @UseGuards(AuthGuard)
  async update(@UserId() userId: string, @Body() dto: UpdateProfileDto) {
    const user = await this.users.findByIdAndUpdate(userId, { $set: dto }, { returnDocument: 'after' });
    if (!user) throw new NotFoundException('Account not found');
    return toPrivateUser(user);
  }

  @Get(':username')
  async profile(@Param('username') username: string) {
    const user = await this.users.findOne({ username: username.toLowerCase() });
    if (!user) throw new NotFoundException('No adventurer with that username');
    return toPublicUser(user);
  }
}
