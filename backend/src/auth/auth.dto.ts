import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsEmail, IsMongoId, IsString, Length, Matches, MaxLength } from 'class-validator';

const Normalise = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));

// bcrypt ignores everything past 72 bytes.
const IsPassword = () => applyDecorators(IsString(), Length(8, 72, { message: 'Password must be 8–72 characters' }));

export class RegisterDto {
  @IsString()
  @Length(1, 80)
  name: string;

  @Normalise()
  @Matches(/^[a-z0-9_]{3,30}$/, { message: 'Username must be 3–30 letters, numbers or underscores' })
  username: string;

  @Normalise()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsPassword()
  password: string;
}

export class ForgotPasswordDto {
  @Normalise()
  @IsEmail()
  @MaxLength(254)
  email: string;
}

export class ResendCodeDto {
  @IsMongoId()
  requestId: string;
}

export class VerifyCodeDto extends ResendCodeDto {
  @Matches(/^\d{6}$/, { message: 'The code is 6 digits' })
  code: string;
}

export class ResetPasswordDto extends VerifyCodeDto {
  @IsPassword()
  password: string;
}

export class LoginDto {
  @Normalise()
  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(200)
  password: string;
}
