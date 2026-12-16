import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { ThrottlerGuard } from '@nestjs/throttler';
import bcrypt from 'bcryptjs';
import type { CookieOptions, Response } from 'express';
import { Model } from 'mongoose';
import { toPrivateUser, User } from '../users/user.schema.js';
import { LoginDto, RegisterDto } from './auth.dto.js';
import { AUTH_COOKIE, AuthGuard, UserId } from './auth.guard.js';

const SESSION_MS = 7 * 86_400_000;
const BCRYPT_ROUNDS = 12;
// Compared against when the email is unknown, so both failures take equally long.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', BCRYPT_ROUNDS);

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

@Controller('auth')
export class AuthController {
  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    private readonly jwt: JwtService,
  ) {}

  @Post('register')
  @UseGuards(ThrottlerGuard)
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const { password, ...profile } = dto;
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    try {
      const user = await this.users.create({ ...profile, passwordHash });
      await this.startSession(res, String(user._id));
      return toPrivateUser(user);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('That email or username is already taken');
      }
      throw error;
    }
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const user = await this.users.findOne({ email: dto.email }).select('+passwordHash');
    const matches = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches) throw new UnauthorizedException('Incorrect email or password');
    await this.startSession(res, String(user._id));
    return toPrivateUser(user);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(AUTH_COOKIE, cookieOptions());
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@UserId() userId: string) {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException('Please log in first');
    return toPrivateUser(user);
  }

  private async startSession(res: Response, userId: string) {
    const token = await this.jwt.signAsync({ sub: userId });
    res.cookie(AUTH_COOKIE, token, { ...cookieOptions(), maxAge: SESSION_MS });
  }
}
