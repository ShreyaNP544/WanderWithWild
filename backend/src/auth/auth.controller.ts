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
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResendCodeDto,
  ResetPasswordDto,
  VerifyCodeDto,
} from './auth.dto.js';
import { AUTH_COOKIE, AuthGuard, UserId } from './auth.guard.js';
import { OtpService } from './otp.service.js';

const SESSION_MS = 7 * 86_400_000;
const BCRYPT_ROUNDS = 12;
const TAKEN = 'That email or username is already taken';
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
    private readonly otps: OtpService,
  ) {}

  /** Emails a code. The account only exists once the code is confirmed, so every account has a verified email. */
  @Post('register')
  @HttpCode(202)
  @UseGuards(ThrottlerGuard)
  async register(@Body() { email, username, name, password }: RegisterDto) {
    if (await this.users.exists({ $or: [{ email }, { username }] })) throw new ConflictException(TAKEN);
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    return { requestId: await this.otps.start(email, 'register', { account: { name, username, passwordHash } }) };
  }

  @Post('register/verify')
  @UseGuards(ThrottlerGuard)
  async verifyRegistration(@Body() dto: VerifyCodeDto, @Res({ passthrough: true }) res: Response) {
    const { email, account } = await this.otps.consume(dto.requestId, 'register', dto.code);
    if (!account) throw new Error('A registration code was stored without its account');
    const { name, username, passwordHash } = account;
    try {
      const user = await this.users.create({ email, name, username, passwordHash });
      await this.startSession(res, String(user._id));
      return toPrivateUser(user);
    } catch (error) {
      // Someone else took the name while the code was on its way.
      if ((error as { code?: number }).code === 11000) throw new ConflictException(TAKEN);
      throw error;
    }
  }

  @Post('resend-code')
  @HttpCode(204)
  @UseGuards(ThrottlerGuard)
  async resendCode(@Body() { requestId }: ResendCodeDto) {
    await this.otps.resend(
      requestId,
      async ({ purpose, email }) => purpose === 'register' || !!(await this.users.exists({ email })),
    );
  }

  /** Answers the same whether or not the address has an account. */
  @Post('forgot-password')
  @HttpCode(202)
  @UseGuards(ThrottlerGuard)
  async forgotPassword(@Body() { email }: ForgotPasswordDto) {
    const deliver = !!(await this.users.exists({ email }));
    return { requestId: await this.otps.start(email, 'reset', { deliver }) };
  }

  @Post('reset-password')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  async resetPassword(@Body() dto: ResetPasswordDto, @Res({ passthrough: true }) res: Response) {
    const { email } = await this.otps.consume(dto.requestId, 'reset', dto.code);
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.users.findOneAndUpdate({ email }, { $set: { passwordHash } }, { returnDocument: 'after' });
    if (!user) throw new UnauthorizedException('That account no longer exists');
    await this.startSession(res, String(user._id));
    return toPrivateUser(user);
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
