import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import type { AuthUser } from './auth.types.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Public } from './decorators/public.decorator.js';
import { PasswordRecoveryService } from './password-recovery.service.js';

class RequestResetDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;
}
class VerifyEmailDto {
  @Matches(/^[a-f0-9]{24}$/)
  code!: string;
}
class ResetPasswordDto {
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  token!: string;

  @IsString()
  @MinLength(10)
  @MaxLength(128)
  newPassword!: string;
}

@Controller('auth/recovery')
@Throttle({ default: { limit: 10, ttl: 60_000 } })
export class PasswordRecoveryController {
  constructor(private readonly recovery: PasswordRecoveryService) {}

  @Post('send-verification')
  @HttpCode(200)
  sendVerification(@CurrentUser() user: AuthUser) {
    return this.recovery.sendVerification(user.id);
  }

  @Post('verify-email')
  @HttpCode(200)
  verify(@CurrentUser() user: AuthUser, @Body() dto: VerifyEmailDto) {
    return this.recovery.verifyEmail(user.id, dto.code);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(202)
  request(@Body() dto: RequestResetDto) {
    return this.recovery.requestReset(dto.email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(200)
  reset(@Body() dto: ResetPasswordDto) {
    return this.recovery.reset(dto.token, dto.newPassword);
  }
}
