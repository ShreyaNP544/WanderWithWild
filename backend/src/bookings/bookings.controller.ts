import { Body, Controller, Get, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { IsInt, IsMongoId, Max, Min } from 'class-validator';
import { Types } from 'mongoose';
import { AuthGuard, UserId } from '../auth/auth.guard.js';
import { BookingsService } from './bookings.service.js';

class CreateBookingDto {
  @IsMongoId()
  expeditionId: string;

  @IsMongoId()
  departureId: string;

  @IsInt()
  @Min(1)
  @Max(10)
  participants: number;
}

@Controller('bookings')
@UseGuards(AuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post()
  create(@UserId() userId: string, @Body() dto: CreateBookingDto) {
    return this.bookings.create(userId, dto);
  }

  @Get()
  list(@UserId() userId: string) {
    return this.bookings.listFor(userId);
  }

  @Get(':id')
  find(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.bookings.findFor(userId, id);
  }

  @Post(':id/pay')
  @HttpCode(200)
  pay(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.bookings.pay(userId, id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@UserId() userId: string, @Param('id', ParseObjectIdPipe) id: Types.ObjectId) {
    return this.bookings.cancel(userId, id);
  }
}
