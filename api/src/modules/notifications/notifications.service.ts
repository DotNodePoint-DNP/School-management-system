import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import {
  toPaginated,
  type PaginationQueryDto,
} from '../../common/dto/pagination.dto.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit-logs/audit.service.js';
import type { AuthUser } from '../auth/auth.types.js';
import type {
  AnnouncementDto,
  DirectoryDto,
  SendAnnouncementDto,
} from './announcement.dto.js';
import { payerAccount, paymentScope, recipients } from './recipients.js';

@Injectable()
export class NotificationsService {
  constructor(
    private db: PrismaService,
    private config: ConfigService,
    private audit: AuditService,
  ) {}
  settings() {
    return {
      announcements: this.config.get('SCHOOL_ANNOUNCEMENTS') === 'true',
      email: this.config.get('NOTIFICATION_EMAIL') === 'true',
    };
  }
  private delivery(email: string | null) {
    const reason = !email
      ? 'No email address'
      : !this.settings().email
        ? 'Email disabled at creation'
        : null;
    return { email, reason, emailState: reason ? 'SKIPPED' : 'QUEUED' };
  }
  async payment(
    tx: Prisma.TransactionClient,
    id: string,
    senderId: string,
    payerGuardianId?: string | null,
  ) {
    if (this.config.get('PAYMENT_NOTIFICATIONS') !== 'true') return;
    const row = payerGuardianId
      ? await tx.payment.findFirst({
          where: {
            id,
            ...paymentScope({
              id: payerGuardianId,
              ...payerAccount,
            }),
          },
          select: {
            payerGuardian: { select: { id: true, userId: true, email: true } },
          },
        })
      : null;
    const payer = row?.payerGuardian;
    await tx.notification.upsert({
      where: { paymentId: id },
      update: {},
      create: {
        key: 'payment:' + id,
        paymentId: id,
        senderId,
        audience: 'PAYMENT',
        subject: 'Payment accepted',
        body: payer?.userId
          ? 'The school has recorded your payment. Open this notification in your dashboard to view the receipt.'
          : 'The school has recorded your payment. Contact the school office for a copy of the receipt.',
        deliveries: {
          create: payer
            ? {
                userId: payer.userId,
                guardianId: payer.id,
                ...this.delivery(payer.email),
              }
            : { emailState: 'SKIPPED', reason: 'No eligible paying guardian' },
        },
      },
    });
  }
  async directory(q: DirectoryDto) {
    return (await recipients(this.db, q, q.search)).map((r) => ({
      id: r.id,
      name: [r.firstName, r.lastName].filter(Boolean).join(' '),
      reference: r.email
        ? r.email.replace(/^(.).*(@.*)$/, '$1***$2')
        : r.id.slice(-8),
    }));
  }
  private async plan(tx: Prisma.TransactionClient, dto: AnnouncementDto) {
    if (!this.settings().announcements)
      throw new ServiceUnavailableException(
        'School announcements are disabled',
      );
    const people = await recipients(tx, dto);
    const rows = people.map((p) => ({
      userId: p.userId,
      guardianId: p.guardianId,
      staffId: p.staffId,
      ...this.delivery(p.email),
    }));
    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify([
          dto.audience,
          dto.recipientId,
          dto.subject,
          dto.body,
          rows,
        ]),
      )
      .digest('hex');
    return {
      rows,
      preview: {
        fingerprint,
        recipients: rows.length,
        inbox: rows.filter((r) => r.userId).length,
        email: rows.filter((r) => r.emailState === 'QUEUED').length,
      },
    };
  }
  async preview(dto: AnnouncementDto) {
    return (await this.plan(this.db, dto)).preview;
  }
  async send(dto: SendAnnouncementDto, actor: AuthUser) {
    const key = 'announcement:' + actor.id + ':' + dto.requestId;
    return this.db.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))`;
        const existing = await tx.notification.findUnique({ where: { key } });
        if (existing) {
          if (
            existing.fingerprint !== dto.fingerprint ||
            existing.subject !== dto.subject ||
            existing.body !== dto.body ||
            existing.audience !== dto.audience
          )
            throw new ConflictException('This request was already used');
          return { id: existing.id };
        }
        const { rows, preview } = await this.plan(tx, dto);
        if (preview.fingerprint !== dto.fingerprint)
          throw new ConflictException(
            'Recipients or message changed. Preview again.',
          );
        if (!preview.inbox && !preview.email)
          throw new BadRequestException('No reachable recipients');
        const notice = await tx.notification.create({
          data: {
            key,
            subject: dto.subject,
            body: dto.body,
            audience: dto.audience,
            fingerprint: dto.fingerprint,
            senderId: actor.id,
          },
          select: { id: true },
        });
        for (let i = 0; i < rows.length; i += 500)
          await tx.noticeDelivery.createMany({
            data: rows
              .slice(i, i + 500)
              .map((r) => ({ ...r, noticeId: notice.id })),
          });
        await this.audit.recordIn(tx, {
          actor,
          action: 'notification.sent',
          entityType: 'notification',
          entityId: notice.id,
          details: { audience: dto.audience, recipients: rows.length },
        });
        return notice;
      },
      { timeout: 30000 },
    );
  }
  private visible(actor: AuthUser): Prisma.NoticeDeliveryWhereInput {
    const conditions: Prisma.NotificationWhereInput[] = [{ paymentId: null }];
    if (actor.permissions.includes('portal:access'))
      conditions.push({ payment: paymentScope({ userId: actor.id }) });
    return { userId: actor.id, notice: { OR: conditions } };
  }
  unread(actor: AuthUser) {
    return this.db.noticeDelivery.count({
      where: { ...this.visible(actor), readAt: null },
    });
  }
  async inbox(actor: AuthUser, q: PaginationQueryDto) {
    const where = this.visible(actor);
    const [rows, total] = await this.db.$transaction([
      this.db.noticeDelivery.findMany({
        where,
        orderBy: [{ notice: { createdAt: 'desc' } }, { id: 'desc' }],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        select: {
          id: true,
          readAt: true,
          notice: {
            select: {
              subject: true,
              body: true,
              paymentId: true,
              createdAt: true,
            },
          },
        },
      }),
      this.db.noticeDelivery.count({ where }),
    ]);
    return toPaginated(rows, total, q);
  }
  read(actor: AuthUser, id?: string) {
    return this.db.noticeDelivery.updateMany({
      where: { ...this.visible(actor), id, readAt: null },
      data: { readAt: new Date() },
    });
  }
  async history(q: PaginationQueryDto) {
    const [notices, total] = await this.db.$transaction([
      this.db.notification.findMany({
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
        select: {
          id: true,
          subject: true,
          audience: true,
          createdAt: true,
          sender: { select: { fullName: true } },
        },
      }),
      this.db.notification.count(),
    ]);
    const ids = notices.map((n) => n.id);
    const groups = await this.db.noticeDelivery.groupBy({
      by: ['noticeId', 'emailState', 'reason'],
      where: { noticeId: { in: ids } },
      _count: { _all: true, userId: true, readAt: true },
    });
    return toPaginated(
      notices.map((n) => ({
        ...n,
        delivery: groups
          .filter((g) => g.noticeId === n.id)
          .map((g) => ({
            state: g.emailState,
            reason: g.reason,
            count: g._count._all,
            inbox: g._count.userId,
            read: g._count.readAt,
          })),
      })),
      total,
      q,
    );
  }
  retry(id: string, actor: AuthUser) {
    if (!this.settings().email)
      throw new BadRequestException('Notification email is disabled');
    return this.db.$transaction(async (tx) => {
      if (
        !(await tx.notification.findUnique({
          where: { id },
          select: { id: true },
        }))
      )
        throw new NotFoundException('Notification not found');
      const result = await tx.noticeDelivery.updateMany({
        where: { noticeId: id, emailState: 'FAILED' },
        data: {
          emailState: 'QUEUED',
          reason: null,
          nextAttempt: new Date(),
          attempts: 0,
        },
      });
      if (result.count)
        await this.audit.recordIn(tx, {
          actor,
          action: 'notification.retried',
          entityType: 'notification',
          entityId: id,
          details: { recipients: result.count },
        });
      return result;
    });
  }
}
