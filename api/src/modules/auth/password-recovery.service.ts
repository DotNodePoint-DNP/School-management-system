import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { sha256 } from '../../common/utils/hash.js';
import { hashPassword, verifyPassword } from '../../common/utils/password.js';
import { MessagingService } from '../../infra/messaging/messaging.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit-logs/audit.service.js';

const lifetime = 30 * 60_000;
const resendDelay = 5 * 60_000;
const invalidLink = () =>
  new BadRequestException(
    'This reset link is invalid or expired. Request a new link.',
  );

@Injectable()
export class PasswordRecoveryService {
  private readonly logger = new Logger(PasswordRecoveryService.name);
  constructor(
    private readonly db: PrismaService,
    private readonly mail: MessagingService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  private portalOrigin(): string {
    const origin = this.config.get<string>('RECOVERY_WEB_ORIGIN');
    if (!origin || this.config.get('EMAIL_PROVIDER') === 'disabled') {
      throw new ServiceUnavailableException(
        'Email recovery is unavailable. Contact the school office.',
      );
    }
    return origin;
  }

  private issuanceWindow() {
    return [
      { recoveryExpiresAt: null },
      {
        recoveryExpiresAt: {
          lte: new Date(Date.now() + lifetime - resendDelay),
        },
      },
    ];
  }

  async sendVerification(id: string) {
    this.portalOrigin();
    const user = await this.db.user.findUniqueOrThrow({
      where: { id },
      select: { email: true },
    });
    if (!user.email)
      throw new BadRequestException(
        'Contact the school office to add an account email.',
      );
    const code = randomBytes(12).toString('hex');
    const tokenHash = sha256('verify:' + code);
    const issued = await this.db.user.updateMany({
      where: {
        id,
        email: user.email,
        isActive: true,
        recoveryEmailVerified: false,
        OR: this.issuanceWindow(),
      },
      data: {
        recoveryTokenHash: tokenHash,
        recoveryExpiresAt: new Date(Date.now() + lifetime),
      },
    });
    if (!issued.count)
      throw new BadRequestException(
        'Check your existing code or try again in five minutes.',
      );
    const result = await this.mail.sendEmail(
      user.email,
      'Verify your school account email',
      'Enter this code in your signed-in account settings within 30 minutes: ' +
        code,
    );
    if (!result.ok) {
      await this.db.user.updateMany({
        where: { id, recoveryTokenHash: tokenHash },
        data: { recoveryTokenHash: null, recoveryExpiresAt: null },
      });
      throw new ServiceUnavailableException(
        'Verification email could not be sent. Please try again.',
      );
    }
    return { sent: true };
  }

  async verifyEmail(id: string, code: string) {
    const updated = await this.db.user.updateMany({
      where: {
        id,
        isActive: true,
        recoveryEmailVerified: false,
        recoveryTokenHash: sha256('verify:' + code),
        recoveryExpiresAt: { gt: new Date() },
      },
      data: {
        recoveryEmailVerified: true,
        recoveryTokenHash: null,
        recoveryExpiresAt: null,
      },
    });
    if (!updated.count)
      throw new BadRequestException(
        'The verification code is invalid or expired.',
      );
    return { verified: true };
  }

  async requestReset(email: string) {
    const origin = this.portalOrigin();
    const token = randomBytes(32).toString('base64url');
    const tokenHash = sha256('reset:' + token);
    const address = email.toLowerCase();
    const issued = await this.db.user.updateMany({
      where: {
        email: address,
        isActive: true,
        recoveryEmailVerified: true,
        OR: this.issuanceWindow(),
      },
      data: {
        recoveryTokenHash: tokenHash,
        recoveryExpiresAt: new Date(Date.now() + lifetime),
      },
    });
    // Keep provider response time out of the public account lookup response.
    if (issued.count) {
      const link = new URL('/auth/reset-password', origin);
      link.hash = token;
      void this.sendResetLink(address, link.href, tokenHash).catch(() =>
        this.logger.error('Recovery email delivery failed'),
      );
    }
    return { accepted: true };
  }

  private async sendResetLink(email: string, link: string, tokenHash: string) {
    const result = await this.mail.sendEmail(
      email,
      'Reset your school account password',
      'Use this link within 30 minutes to choose a new password:\n' +
        link +
        '\nIf you did not request this, you can ignore this email.',
    );
    if (!result.ok)
      await this.db.user.updateMany({
        where: { recoveryTokenHash: tokenHash },
        data: { recoveryTokenHash: null, recoveryExpiresAt: null },
      });
  }

  async reset(token: string, password: string) {
    const tokenHash = sha256('reset:' + token);
    const eligible = {
      recoveryTokenHash: tokenHash,
      recoveryEmailVerified: true,
      isActive: true,
    };
    const user = await this.db.user.findFirst({
      where: { ...eligible, recoveryExpiresAt: { gt: new Date() } },
      select: { id: true, email: true, passwordHash: true },
    });
    if (!user?.email) throw invalidLink();
    if (await verifyPassword(user.passwordHash, password)) {
      throw new BadRequestException(
        'Choose a password different from your current password.',
      );
    }
    const passwordHash = await hashPassword(password);
    await this.db.$transaction(async (tx) => {
      const changed = await tx.user.updateMany({
        where: {
          ...eligible,
          id: user.id,
          recoveryExpiresAt: { gt: new Date() },
        },
        data: {
          passwordHash,
          mustChangePassword: false,
          credentialsExpireAt: null,
          recoveryTokenHash: null,
          recoveryExpiresAt: null,
        },
      });
      if (!changed.count) throw invalidLink();
      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await this.audit.recordIn(tx, {
        actor: { id: user.id },
        action: 'auth.password_changed',
        entityType: 'user',
        entityId: user.id,
        details: { method: 'email_recovery' },
      });
    });
    void this.mail.sendEmail(
      user.email,
      'Your school account password was changed',
      'Your password was reset. If you did not do this, contact the school office immediately.',
    );
    return { passwordChanged: true };
  }
}
