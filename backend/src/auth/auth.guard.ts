import {
  type CanActivate,
  createParamDecorator,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export const AUTH_COOKIE = 'wwt_session';

type AuthedRequest = Request & { userId?: string };

/** Public routes that still want to know who is asking (e.g. "liked by me"). */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const token: unknown = request.cookies?.[AUTH_COOKIE];
    if (typeof token === 'string') {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token).catch(() => undefined);
      request.userId = payload?.sub;
    }
    return true;
  }
}

/** Rejects the request unless it carries a valid session cookie. */
@Injectable()
export class AuthGuard extends OptionalAuthGuard {
  // Declared so Nest emits the dependency metadata for this class too.
  constructor(jwt: JwtService) {
    super(jwt);
  }

  override async canActivate(context: ExecutionContext) {
    await super.canActivate(context);
    if (!context.switchToHttp().getRequest<AuthedRequest>().userId) {
      throw new UnauthorizedException('Please log in first');
    }
    return true;
  }
}

export const UserId = createParamDecorator(
  (_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthedRequest>().userId,
);
