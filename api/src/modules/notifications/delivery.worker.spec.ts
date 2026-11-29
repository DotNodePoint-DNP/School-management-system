import 'reflect-metadata';
import { describe, it, expect, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import type { PrismaService } from '../../prisma/prisma.service.js';
import type { MessagingService } from '../../infra/messaging/messaging.service.js';
import { DeliveryWorker } from './delivery.worker.js';

function setup(
  attempts: number,
  currentEmail: string | null,
  accepted: boolean,
) {
  const email = 'parent@example.test';
  const db = {
    $queryRaw: vi.fn().mockResolvedValue([{ id: 'delivery-1', attempts }]),
    payment: {
      findFirst: vi
        .fn()
        .mockResolvedValue(
          currentEmail ? { payerGuardian: { email: currentEmail } } : null,
        ),
    },
    noticeDelivery: {
      findUniqueOrThrow: vi
        .fn()
        .mockResolvedValue({
          id: 'delivery-1',
          email,
          guardianId: 'guardian',
          userId: 'parent',
          notice: {
            paymentId: 'payment',
            subject: 'Payment accepted',
            body: 'View your receipt',
          },
        }),
      updateMany: vi.fn(),
    },
  };
  const messaging = { sendEmail: vi.fn().mockResolvedValue({ ok: accepted }) };
  const worker = new DeliveryWorker(
    db as unknown as PrismaService,
    messaging as unknown as MessagingService,
    new ConfigService(),
  );
  return { db, messaging, worker };
}
describe('notification email delivery', () => {
  it.each([
    [1, 'QUEUED'],
    [5, 'FAILED'],
  ] as const)(
    'records a gateway failure on attempt %i',
    async (attempt, state) => {
      const { worker, db } = setup(attempt, 'parent@example.test', false);
      await worker.drain();
      expect(db.noticeDelivery.updateMany).toHaveBeenCalledWith({
        where: { id: 'delivery-1', attempts: attempt, emailState: 'SENDING' },
        data: expect.objectContaining({ emailState: state }),
      });
    },
  );
  it('uses a stable gateway key across attempts', async () => {
    const { worker, db, messaging } = setup(2, 'parent@example.test', true);
    await worker.drain();
    expect(messaging.sendEmail).toHaveBeenCalledWith(
      'parent@example.test',
      'Payment accepted',
      'View your receipt',
      'delivery-1',
    );
    expect(db.noticeDelivery.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ emailState: 'ACCEPTED' }),
      }),
    );
  });
  it.each([null, 'changed@example.test'])(
    'suppresses email after an access or contact change',
    async (email) => {
      const { worker, db, messaging } = setup(1, email, true);
      await worker.drain();
      expect(messaging.sendEmail).not.toHaveBeenCalled();
      expect(db.noticeDelivery.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ emailState: 'SKIPPED' }),
        }),
      );
    },
  );
});
