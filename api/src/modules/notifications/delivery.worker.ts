import {
  Injectable,
  Logger,
  type OnModuleInit,
  type OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service.js';
import { MessagingService } from '../../infra/messaging/messaging.service.js';
import { currentDestination } from './recipients.js';

@Injectable()
export class DeliveryWorker implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private running = false;
  private readonly log = new Logger(DeliveryWorker.name);
  constructor(
    private db: PrismaService,
    private messaging: MessagingService,
    private config: ConfigService,
  ) {}
  onModuleInit() {
    if (this.config.get('NOTIFICATION_EMAIL') === 'true')
      this.timer = setInterval(() => void this.drain(), 3000);
    this.timer?.unref();
  }
  onModuleDestroy() {
    clearInterval(this.timer);
  }
  async drain() {
    if (this.running) return;
    this.running = true;
    try {
      // Atomically lease work across API instances. Expired leases survive a worker crash.
      const jobs = await this.db.$queryRaw<{ id: string; attempts: number }[]>`
        WITH jobs AS MATERIALIZED (
          SELECT id FROM notice_deliveries
          WHERE "emailState" IN ('QUEUED','SENDING') AND "nextAttempt" <= now()
          ORDER BY "nextAttempt", id LIMIT 8 FOR UPDATE SKIP LOCKED
        )
        UPDATE notice_deliveries d SET "emailState"='SENDING', attempts=d.attempts+1,
          "nextAttempt"=now()+interval '2 minutes'
        FROM jobs WHERE d.id=jobs.id RETURNING d.id,d.attempts`;
      const results = await Promise.allSettled(
        jobs.map((job) => this.deliver(job)),
      );
      if (results.some((r) => r.status === 'rejected'))
        this.log.error(
          'A notification email job could not be saved or processed',
        );
    } catch {
      this.log.error('Notification email queue unavailable');
    } finally {
      this.running = false;
    }
  }
  private async deliver(job: { id: string; attempts: number }) {
    const row = await this.db.noticeDelivery.findUniqueOrThrow({
      where: { id: job.id },
      include: {
        notice: { select: { subject: true, body: true, paymentId: true } },
      },
    });
    const where = { ...job, emailState: 'SENDING' };
    if (!row.email || row.email !== (await currentDestination(this.db, row))) {
      await this.db.noticeDelivery.updateMany({
        where,
        data: { emailState: 'SKIPPED', reason: 'Contact or access changed' },
      });
      return;
    }
    const result = await this.messaging.sendEmail(
      row.email,
      row.notice.subject,
      row.notice.body,
      row.id,
    );
    await this.db.noticeDelivery.updateMany({
      where,
      data: {
        emailState: result.ok
          ? 'ACCEPTED'
          : job.attempts >= 5
            ? 'FAILED'
            : 'QUEUED',
        reason: result.ok ? null : 'Gateway request failed',
        nextAttempt: new Date(
          Date.now() + Math.min(60, 2 ** job.attempts) * 60000,
        ),
      },
    });
  }
}
