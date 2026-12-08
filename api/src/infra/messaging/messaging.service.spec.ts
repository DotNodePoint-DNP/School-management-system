import { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MessagingService } from './messaging.service.js';

describe('Resend delivery', () => {
  const service = new MessagingService(new ConfigService({
    EMAIL_PROVIDER: 'resend',
    SMS_PROVIDER: 'disabled',
    RESEND_API_KEY: 'test-key',
    RESEND_FROM: 'School Office <office@school.example>',
  }));

  afterEach(() => vi.unstubAllGlobals());

  it('sends plain text with the queued delivery key', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);

    expect(await service.sendEmail('family@example.org', 'Receipt', 'Paid', 'notice-1')).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('https://api.resend.com/emails', expect.objectContaining({
      method: 'POST',
      headers: {
        Authorization: 'Bearer test-key',
        'Content-Type': 'application/json',
        'Idempotency-Key': 'notice-1',
      },
      body: JSON.stringify({ from: 'School Office <office@school.example>', to: 'family@example.org', subject: 'Receipt', text: 'Paid' }),
    }));
  });

  it('reports provider rejection without exposing the response body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('private detail', { status: 422 })));
    expect(await service.sendEmail('family@example.org', 'Receipt', 'Paid')).toEqual({
      ok: false, error: 'Resend rejected email (HTTP 422)',
    });
  });
});
