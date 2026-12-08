import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { sha256 } from '../src/common/utils/hash.js';
import { hashPassword } from '../src/common/utils/password.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { MessagingService } from '../src/infra/messaging/messaging.service.js';

const EMAIL = `e2e-auth-${Date.now()}@test.local`;
const PASSWORD = 'correct-horse-battery';
const COOKIE = 'refresh_token';
const API = '/api/v1/auth';

function cookieFrom(res: { headers: Record<string, unknown> }): string {
  const header = res.headers['set-cookie'] as string[] | undefined;
  const cookie = header?.find((c) => c.startsWith(`${COOKIE}=`));
  if (!cookie) throw new Error('refresh cookie was not set');
  return cookie.split(';')[0] as string;
}

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.user.create({
      data: { email: EMAIL, passwordHash: await hashPassword(PASSWORD), fullName: 'E2E Auth' },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: EMAIL } });
    await app.close();
  });

  const login = (password = PASSWORD) =>
    request(app.getHttpServer()).post(`${API}/login`).send({ identifier: EMAIL, password });

  it('rejects protected routes without a token', async () => {
    await request(app.getHttpServer()).get(`${API}/me`).expect(401);
  });

  it('rejects a wrong password and an unknown account with the same error', async () => {
    const wrong = await login('wrong-password-123').expect(401);
    const unknown = await request(app.getHttpServer())
      .post(`${API}/login`)
      .send({ identifier: 'nobody@test.local', password: PASSWORD })
      .expect(401);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  it('logs in, sets an HttpOnly refresh cookie, and exposes the user without secrets', async () => {
    const res = await login().expect(200);
    expect(res.body.data.accessToken).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe(EMAIL);
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    const raw = (res.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith(`${COOKIE}=`));
    expect(raw).toContain('HttpOnly');
    expect(raw?.toLowerCase()).toContain('samesite=strict');

    const me = await request(app.getHttpServer())
      .get(`${API}/me`)
      .set('Authorization', `Bearer ${res.body.data.accessToken}`)
      .expect(200);
    expect(me.body.data.email).toBe(EMAIL);
  });

  it('rotates the refresh token and rejects the old one', async () => {
    const first = cookieFrom(await login().expect(200));
    const refreshed = await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', first).expect(200);
    const second = cookieFrom(refreshed);
    expect(second).not.toBe(first);
    await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', first).expect(401);
  });

  it('revokes the whole family when an old token is replayed after the grace window', async () => {
    const first = cookieFrom(await login().expect(200));
    const second = cookieFrom(
      await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', first).expect(200),
    );

    // Pretend the first token was rotated a minute ago.
    await prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(first.slice(COOKIE.length + 1)) },
      data: { revokedAt: new Date(Date.now() - 60_000) },
    });

    await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', first).expect(401);
    await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', second).expect(401);
  });

  it('logout revokes the refresh token', async () => {
    const cookie = cookieFrom(await login().expect(200));
    await request(app.getHttpServer()).post(`${API}/logout`).set('Cookie', cookie).expect(200);
    await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', cookie).expect(401);
  });

  it('stops honouring access tokens as soon as the user is deactivated', async () => {
    const res = await login().expect(200);
    const token = res.body.data.accessToken as string;
    await request(app.getHttpServer()).get(`${API}/me`).set('Authorization', `Bearer ${token}`).expect(200);

    await prisma.user.update({ where: { email: EMAIL }, data: { isActive: false } });
    await request(app.getHttpServer()).get(`${API}/me`).set('Authorization', `Bearer ${token}`).expect(401);
    await prisma.user.update({ where: { email: EMAIL }, data: { isActive: true } });
  });

  it('changes the password, revokes sessions, and requires the new password', async () => {
    const res = await login().expect(200);
    const token = res.body.data.accessToken as string;
    const cookie = cookieFrom(res);

    await request(app.getHttpServer())
      .post(`${API}/change-password`)
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'not-the-password', newPassword: 'another-long-password' })
      .expect(400);

    await request(app.getHttpServer())
      .post(`${API}/change-password`)
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: PASSWORD, newPassword: 'another-long-password' })
      .expect(200);

    await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', cookie).expect(401);
    await login(PASSWORD).expect(401);
    await login('another-long-password').expect(200);
  });

  it('verifies account ownership, resets once, and ends previous sessions', async () => {
    const recoveryEmail = 'recovery-' + EMAIL;
    const account = await prisma.user.create({
      data: { fullName: 'Recovery Test', email: recoveryEmail, passwordHash: await hashPassword(PASSWORD) },
    });
    const recoveryLogin = (password: string) => request(app.getHttpServer()).post(`${API}/login`).send({ identifier: recoveryEmail, password });
    const config = app.get(ConfigService);
    config.set('RECOVERY_WEB_ORIGIN', 'https://portal.example.org');
    config.set('EMAIL_PROVIDER', 'resend');
    const send = vi.spyOn(app.get(MessagingService), 'sendEmail').mockResolvedValue({ ok: true });
    const post = (action: string) => request(app.getHttpServer()).post(`${API}/recovery/${action}`);
    const session = await recoveryLogin(PASSWORD).expect(200);
    const auth = `Bearer ${session.body.data.accessToken}`;
    const sendReset = (email: string) => post('forgot-password').send({ email }).expect(202);
    try {
      const unknown = await sendReset('unknown@example.org');
      expect((await sendReset(recoveryEmail)).body.data).toEqual(unknown.body.data);
      expect(send).not.toHaveBeenCalled();
      await post('send-verification').expect(401);
      await post('send-verification').set('Authorization', auth).expect(200);
      const code = send.mock.calls[0]![2].slice(-24);
      await post('verify-email').set('Authorization', auth).send({ code: '0'.repeat(24) }).expect(400);
      await post('verify-email').set('Authorization', auth).send({ code }).expect(200);
      await post('verify-email').set('Authorization', auth).send({ code }).expect(400);
      expect((await sendReset(recoveryEmail)).body.data).toEqual(unknown.body.data);
      await sendReset(recoveryEmail);
      expect(send).toHaveBeenCalledTimes(2);
      const link = new URL(send.mock.calls[1]![2].split('\n')[1]!);
      expect(link.origin + link.pathname).toBe('https://portal.example.org/auth/reset-password');
      const token = link.hash.slice(1);
      await recoveryLogin(PASSWORD).expect(200);
      const change = () => post('reset-password').send({ token, newPassword: 'my-recovered-password' });
      await change().expect(200);
      await change().expect(400);
      expect(send).toHaveBeenCalledTimes(3);
      await request(app.getHttpServer()).get(`${API}/me`).set('Authorization', auth).expect(401);
      await request(app.getHttpServer()).post(`${API}/refresh`).set('Cookie', cookieFrom(session)).expect(401);
      await recoveryLogin(PASSWORD).expect(401);
      await recoveryLogin('my-recovered-password').expect(200);

      await sendReset(recoveryEmail);
      const expired = new URL(send.mock.calls[3]![2].split('\n')[1]!).hash.slice(1);
      await prisma.user.update({ where: { id: account.id }, data: { recoveryExpiresAt: new Date(0) } });
      await post('reset-password').send({ token: expired, newPassword: 'another-new-password' }).expect(400);
      await sendReset(recoveryEmail);
      const stale = new URL(send.mock.calls[4]![2].split('\n')[1]!).hash.slice(1);
      const renamed = await prisma.user.update({ where: { id: account.id }, data: { email: 'new-' + recoveryEmail } });
      expect(renamed.recoveryEmailVerified).toBe(false);
      await post('reset-password').send({ token: stale, newPassword: 'another-new-password' }).expect(400);
    } finally {
      send.mockRestore();
      await prisma.user.delete({ where: { id: account.id } });
    }
  });
});
