import { describe, expect, it } from 'vitest';
import {
  canonicalWebhookPayload,
  isTimestampFresh,
  signWebhook,
  timingSafeEqual,
  verifyWebhook,
} from '../convex/hmacWebhook';

const secret = 'test-secret-value';

describe('HMAC webhook signing', () => {
  it('builds a canonical payload from timestamp, method, path, and body', () => {
    expect(
      canonicalWebhookPayload(
        '1700000000000',
        'post',
        '/lendloop/automation-events',
        '{"ok":true}',
      ),
    ).toBe('1700000000000.POST./lendloop/automation-events.{"ok":true}');
  });

  it('accepts a valid signature inside the replay window', async () => {
    const timestamp = '1700000000000';
    const rawBody = '{"loanId":"abc"}';
    const signature = await signWebhook({
      secret,
      timestamp,
      method: 'POST',
      path: '/lendloop/automation-events',
      rawBody,
    });

    const result = await verifyWebhook({
      secret,
      timestamp,
      signature,
      method: 'POST',
      path: '/lendloop/automation-events',
      rawBody,
      nowMs: 1700000000000,
    });

    expect(result).toEqual({ ok: true });
  });

  it('rejects an invalid signature', async () => {
    const result = await verifyWebhook({
      secret,
      timestamp: '1700000000000',
      signature: '00'.repeat(32),
      method: 'POST',
      path: '/lendloop/automation-events',
      rawBody: '{}',
      nowMs: 1700000000000,
    });

    expect(result).toEqual({ ok: false, reason: 'invalid_signature' });
  });

  it('rejects a replayed timestamp outside the five minute window', async () => {
    const timestamp = '1700000000000';
    const signature = await signWebhook({
      secret,
      timestamp,
      method: 'GET',
      path: '/lendloop/overdue-loans',
      rawBody: '',
    });

    const result = await verifyWebhook({
      secret,
      timestamp,
      signature,
      method: 'GET',
      path: '/lendloop/overdue-loans',
      rawBody: '',
      nowMs: 1700000000000 + 6 * 60 * 1000,
    });

    expect(result).toEqual({ ok: false, reason: 'replay' });
  });

  it('rejects missing signature headers', async () => {
    const result = await verifyWebhook({
      secret,
      timestamp: null,
      signature: null,
      method: 'POST',
      path: '/lendloop/automation-events',
      rawBody: '{}',
      nowMs: Date.now(),
    });

    expect(result).toEqual({ ok: false, reason: 'missing' });
  });

  it('compares signatures in constant time and treats length mismatches as unequal', () => {
    expect(timingSafeEqual('abcd', 'abcd')).toBe(true);
    expect(timingSafeEqual('abcd', 'abce')).toBe(false);
    expect(timingSafeEqual('abcd', 'abc')).toBe(false);
  });

  it('accepts timestamps on the edge of the replay window', () => {
    expect(isTimestampFresh('1700000000000', 1700000000000 + 5 * 60 * 1000)).toBe(true);
    expect(isTimestampFresh('1700000000000', 1700000000000 + 5 * 60 * 1000 + 1)).toBe(false);
  });
});
