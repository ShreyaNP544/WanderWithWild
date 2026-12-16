import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';

const Normalise = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));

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

  // bcrypt ignores everything past 72 bytes.
  @IsString()
  @Length(8, 72, { message: 'Password must be 8–72 characters' })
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
