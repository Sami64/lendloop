/**
 * HMAC-SHA256 webhook signing and verification for LendLoop.
 *
 * Canonical string: `${timestamp}.${METHOD}.${path}.${rawBody}`
 * Headers: `x-lendloop-timestamp` (unix ms) and `x-lendloop-signature` (hex digest).
 * Replay window defaults to five minutes. Signature comparison is constant-time.
 */

export const LENDLOOP_TIMESTAMP_HEADER = 'x-lendloop-timestamp';
export const LENDLOOP_SIGNATURE_HEADER = 'x-lendloop-signature';
export const DEFAULT_REPLAY_WINDOW_MS = 5 * 60 * 1000;

const textEncoder = new TextEncoder();

/**
 * Builds the canonical string that is HMAC-signed for a request.
 *
 * @param timestamp - Unix epoch milliseconds as a decimal string
 * @param method - HTTP method (GET, POST, ...)
 * @param path - Request path, including a leading slash
 * @param rawBody - Exact request body bytes decoded as UTF-8; empty for GET
 * @returns Canonical payload string
 */
export function canonicalWebhookPayload(
  timestamp: string,
  method: string,
  path: string,
  rawBody: string,
): string {
  return `${timestamp}.${method.toUpperCase()}.${path}.${rawBody}`;
}

/**
 * Compares two strings in constant time relative to the longer input.
 * Length mismatches still walk the longer string so the result is not leaked by an early return.
 *
 * @param left - First string
 * @param right - Second string
 * @returns True when both strings are identical
 */
export function timingSafeEqual(left: string, right: string): boolean {
  const maxLength = Math.max(left.length, right.length);
  let mismatch = left.length === right.length ? 0 : 1;

  for (let index = 0; index < maxLength; index += 1) {
    const leftCode = index < left.length ? left.charCodeAt(index) : 0;
    const rightCode = index < right.length ? right.charCodeAt(index) : 0;
    mismatch |= leftCode ^ rightCode;
  }

  return mismatch === 0;
}

/**
 * Returns true when `timestamp` is a unix-ms value inside the replay window around `nowMs`.
 *
 * @param timestamp - Header value
 * @param nowMs - Current time in milliseconds
 * @param windowMs - Allowed clock skew / replay window
 */
export function isTimestampFresh(
  timestamp: string,
  nowMs: number,
  windowMs: number = DEFAULT_REPLAY_WINDOW_MS,
): boolean {
  if (!/^\d{10,16}$/.test(timestamp)) {
    return false;
  }

  const parsed = Number(timestamp);
  if (!Number.isFinite(parsed)) {
    return false;
  }

  return Math.abs(nowMs - parsed) <= windowMs;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, textEncoder.encode(message));

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Signs a webhook payload with HMAC-SHA256 and returns a lowercase hex digest.
 *
 * @param secret - Shared secret for this direction
 * @param timestamp - Unix epoch milliseconds as a decimal string
 * @param method - HTTP method
 * @param path - Request path
 * @param rawBody - Exact body string
 */
export async function signWebhook(args: {
  secret: string;
  timestamp: string;
  method: string;
  path: string;
  rawBody: string;
}): Promise<string> {
  const canonical = canonicalWebhookPayload(args.timestamp, args.method, args.path, args.rawBody);
  return hmacSha256Hex(args.secret, canonical);
}

export type VerifyWebhookResult =
  { ok: true } | { ok: false; reason: 'missing' | 'replay' | 'invalid_signature' };

/**
 * Verifies timestamp freshness and HMAC-SHA256 signature for an inbound webhook.
 *
 * @param secret - Shared secret for this direction
 * @param timestamp - Value of `x-lendloop-timestamp`
 * @param signature - Value of `x-lendloop-signature`
 * @param method - HTTP method
 * @param path - Request path
 * @param rawBody - Exact body string
 * @param nowMs - Current time in milliseconds
 * @param windowMs - Replay window
 */
export async function verifyWebhook(args: {
  secret: string;
  timestamp: string | null;
  signature: string | null;
  method: string;
  path: string;
  rawBody: string;
  nowMs: number;
  windowMs?: number;
}): Promise<VerifyWebhookResult> {
  if (!args.timestamp || !args.signature || !args.secret) {
    return { ok: false, reason: 'missing' };
  }

  if (!isTimestampFresh(args.timestamp, args.nowMs, args.windowMs)) {
    return { ok: false, reason: 'replay' };
  }

  const expected = await signWebhook({
    secret: args.secret,
    timestamp: args.timestamp,
    method: args.method,
    path: args.path,
    rawBody: args.rawBody,
  });

  if (!timingSafeEqual(expected, args.signature.toLowerCase())) {
    return { ok: false, reason: 'invalid_signature' };
  }

  return { ok: true };
}
