import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { type Model, Types } from 'mongoose';
import { MailService } from '../common/mail.service.js';
import { Otp, type OtpPurpose, type PendingAccount } from './otp.schema.js';

const DAY_MS = 86_400_000;
const CODE_MINUTES = 10;
const RESEND_AFTER_MS = 60_000;
const MAX_SENDS = 3;
/** Wrong guesses per request, resends included. */
const MAX_ATTEMPTS = 5;
const MAX_REQUESTS_PER_DAY = 10;

const SUBJECTS: Record<OtpPurpose, string> = {
  register: 'is your Wander With Wild code',
  reset: 'is your Wander With Wild password reset code',
};

const tooMany = (message: string) => new HttpException(message, HttpStatus.TOO_MANY_REQUESTS);
const newCode = () => String(randomInt(1_000_000)).padStart(6, '0');
const codeExpiry = () => new Date(Date.now() + CODE_MINUTES * 60_000);

@Injectable()
export class OtpService {
  constructor(
    @InjectModel(Otp.name) private readonly otps: Model<Otp>,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Emails a code and returns the id needed to use it. With `deliver: false` nothing
   * is sent, so an unknown address can be answered exactly like a known one.
   */
  async start(email: string, purpose: OtpPurpose, options: { account?: PendingAccount; deliver?: boolean } = {}) {
    const today = { email, purpose, createdAt: { $gt: new Date(Date.now() - DAY_MS) } };
    if ((await this.otps.countDocuments(today)) >= MAX_REQUESTS_PER_DAY) {
      throw tooMany('Too many codes requested for this email today. Please try again tomorrow.');
    }
    const id = new Types.ObjectId();
    const code = newCode();
    await this.otps.create({
      _id: id,
      email,
      purpose,
      codeHash: this.hash(id, code),
      codeExpiresAt: codeExpiry(),
      sentAt: new Date(),
      account: options.account,
    });
    if (options.deliver !== false) await this.deliver(email, purpose, code);
    return String(id);
  }

  /** Replaces the code with a new one. Guesses already used up stay used up. */
  async resend(requestId: string, isDeliverable: (otp: Otp) => Promise<boolean>) {
    const id = new Types.ObjectId(requestId);
    const code = newCode();
    const otp = await this.otps.findOneAndUpdate(
      {
        _id: id,
        sends: { $lt: MAX_SENDS },
        attempts: { $lt: MAX_ATTEMPTS },
        sentAt: { $lte: new Date(Date.now() - RESEND_AFTER_MS) },
      },
      { $set: { codeHash: this.hash(id, code), codeExpiresAt: codeExpiry(), sentAt: new Date() }, $inc: { sends: 1 } },
    );
    if (!otp) throw tooMany('We can’t send another code yet. Wait a minute, or start again.');
    if (await isDeliverable(otp)) await this.deliver(otp.email, otp.purpose, code);
  }

  /** Uses up a correct code and returns its request. Each code works once. */
  async consume(requestId: string, purpose: OtpPurpose, code: string) {
    const id = new Types.ObjectId(requestId);
    // The guess is counted before it is checked, so parallel guesses can't get past the limit.
    const otp = await this.otps.findOneAndUpdate(
      { _id: id, purpose, attempts: { $lt: MAX_ATTEMPTS }, codeExpiresAt: { $gt: new Date() } },
      { $inc: { attempts: 1 } },
    );
    if (!otp) throw new BadRequestException('That code has expired. Please request a new one.');

    const given = this.hash(id, code);
    if (!timingSafeEqual(Buffer.from(given), Buffer.from(otp.codeHash))) {
      throw new BadRequestException('That code is not right. Check the email and try again.');
    }
    const used = await this.otps.findOneAndDelete({ _id: id, codeHash: given });
    if (!used) throw new BadRequestException('That code has already been used.');
    return used;
  }

  private deliver(email: string, purpose: OtpPurpose, code: string) {
    return this.mail.send(
      email,
      `${code} ${SUBJECTS[purpose]}`,
      `Your code is ${code}. It works for ${CODE_MINUTES} minutes.\n\nIf you didn’t ask for this, you can ignore this email. Never share the code with anyone.\n\nWander With Wild`,
    );
  }

  /** Keyed, because six digits are quick to guess from a plain hash. */
  private hash(id: Types.ObjectId, code: string) {
    return createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET')).update(`${id}:${code}`).digest('hex');
  }
}
