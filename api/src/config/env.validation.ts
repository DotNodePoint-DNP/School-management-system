import { Type, plainToInstance } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  validateSync,
} from 'class-validator';

enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

class EnvVars {
  @IsEnum(NodeEnv)
  NODE_ENV!: NodeEnv;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT!: number;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  CORS_ORIGINS!: string;

  @ValidateIf((o: EnvVars) => o.RECOVERY_WEB_ORIGIN !== undefined)
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true, require_tld: false })
  RECOVERY_WEB_ORIGIN?: string;

  @IsString()
  @MinLength(32)
  JWT_ACCESS_SECRET!: string;

  @Type(() => Number)
  @IsInt()
  @Min(60)
  JWT_ACCESS_TTL_SECONDS: number = 900;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(90)
  REFRESH_TOKEN_TTL_DAYS: number = 7;

  @IsIn(['console', 'disabled', 'gateway'])
  SMS_PROVIDER: string = 'disabled';

  @IsIn(['console', 'disabled', 'gateway', 'resend'])
  EMAIL_PROVIDER: string = 'disabled';

  @ValidateIf((o: EnvVars) => o.EMAIL_PROVIDER === 'resend')
  @IsString()
  @IsNotEmpty()
  RESEND_API_KEY?: string;

  @ValidateIf((o: EnvVars) => o.EMAIL_PROVIDER === 'resend')
  @IsEmail({ allow_display_name: true })
  RESEND_FROM?: string;

  @IsIn(['true', 'false'])
  PAYMENT_NOTIFICATIONS = 'false';

  @IsIn(['true', 'false'])
  SCHOOL_ANNOUNCEMENTS = 'false';

  @IsIn(['true', 'false'])
  NOTIFICATION_EMAIL = 'false';

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  SCHOOL_NAME: string = 'School';

  @ValidateIf((o: EnvVars) => o.SMS_PROVIDER === 'gateway' || o.EMAIL_PROVIDER === 'gateway')
  @IsUrl({ protocols: ['https'], require_protocol: true })
  MESSAGING_GATEWAY_URL?: string;

  @ValidateIf((o: EnvVars) => o.SMS_PROVIDER === 'gateway' || o.EMAIL_PROVIDER === 'gateway')
  @IsString()
  @IsNotEmpty()
  MESSAGING_GATEWAY_TOKEN?: string;

  @IsIn(['r2', 'memory', 'disabled'])
  STORAGE_DRIVER: string = 'disabled';

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === 'r2')
  @IsString()
  @IsNotEmpty()
  R2_ACCOUNT_ID?: string;

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === 'r2')
  @IsString()
  @IsNotEmpty()
  R2_ACCESS_KEY_ID?: string;

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === 'r2')
  @IsString()
  @IsNotEmpty()
  R2_SECRET_ACCESS_KEY?: string;

  @ValidateIf((o: EnvVars) => o.STORAGE_DRIVER === 'r2')
  @IsString()
  @IsNotEmpty()
  R2_BUCKET?: string;
}

export function validateEnv(config: Record<string, unknown>): EnvVars {
  const validated = plainToInstance(EnvVars, config);
  const errors = validateSync(validated);
  if (errors.length > 0) {
    const details = errors.map(
      (e) => `${e.property}: ${Object.values(e.constraints ?? {}).join(', ')}`,
    );
    throw new Error(`Invalid environment configuration\n${details.join('\n')}`);
  }
  if (
    validated.RECOVERY_WEB_ORIGIN &&
    (new URL(validated.RECOVERY_WEB_ORIGIN).origin !== validated.RECOVERY_WEB_ORIGIN.replace(/\/$/, '') ||
      (validated.NODE_ENV === NodeEnv.Production && !validated.RECOVERY_WEB_ORIGIN.startsWith('https://')))
  ) {
    throw new Error('RECOVERY_WEB_ORIGIN must be the portal origin and use HTTPS in production');
  }
  if (
    validated.NODE_ENV === NodeEnv.Production &&
    (validated.SMS_PROVIDER === 'console' ||
      validated.EMAIL_PROVIDER === 'console')
  ) {
    throw new Error(
      'SMS_PROVIDER and EMAIL_PROVIDER must not be "console" in production: messages would only be printed to the log',
    );
  }
  if (
    validated.NODE_ENV === NodeEnv.Production &&
    validated.STORAGE_DRIVER !== 'r2'
  ) {
    throw new Error('STORAGE_DRIVER must be "r2" in production');
  }
  if (validated.NOTIFICATION_EMAIL === 'true' && !['gateway', 'resend'].includes(validated.EMAIL_PROVIDER)) {
    throw new Error('NOTIFICATION_EMAIL requires EMAIL_PROVIDER=gateway or resend');
  }
  return validated;
}
