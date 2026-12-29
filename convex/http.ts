import { httpRouter } from 'convex/server';
import { env, httpAction } from './_generated/server';
import { internal } from './_generated/api';
import { LENDLOOP_SIGNATURE_HEADER, LENDLOOP_TIMESTAMP_HEADER, verifyWebhook } from './hmacWebhook';
import { utcToday } from './loanCalendar';
import {
  automationErrorRequestSchema,
  automationEventRequestSchema,
} from './automationEventRequest';

const http = httpRouter();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

async function verifyInbound(
  request: Request,
  rawBody: string,
): Promise<{ ok: true } | { ok: false; response: Response }> {
  const secret = env.N8N_TO_CONVEX_SECRET;
  if (!secret) {
    return {
      ok: false,
      response: jsonResponse({ error: 'Inbound webhook secret is not configured' }, 503),
    };
  }

  const url = new URL(request.url);
  const result = await verifyWebhook({
    secret,
    timestamp: request.headers.get(LENDLOOP_TIMESTAMP_HEADER),
    signature: request.headers.get(LENDLOOP_SIGNATURE_HEADER),
    method: request.method,
    path: url.pathname,
    rawBody,
    nowMs: Date.now(),
  });

  if (!result.ok) {
    return {
      ok: false,
      response: jsonResponse({ error: result.reason }, 401),
    };
  }

  return { ok: true };
}

function parseJson(rawBody: string): unknown {
  try {
    const parsed: unknown = JSON.parse(rawBody);
    return parsed;
  } catch {
    return undefined;
  }
}

http.route({
  path: '/lendloop/overdue-loans',
  method: 'GET',
  handler: httpAction(async (ctx, request) => {
    const verified = await verifyInbound(request, '');
    if (!verified.ok) {
      return verified.response;
    }

    const today = utcToday();
    const loans = await ctx.runQuery(internal.automation.listOverdueLoans, { today });
    return jsonResponse({ today, loans });
  }),
});

http.route({
  path: '/lendloop/automation-events',
  method: 'POST',
  handler: httpAction(async (ctx, request) => {
    const rawBody = await request.text();
    const verified = await verifyInbound(request, rawBody);
    if (!verified.ok) {
      return verified.response;
    }

    const parsedJson = parseJson(rawBody);
    if (parsedJson === undefined) {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const parsed = automationEventRequestSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return jsonResponse({ error: 'Invalid automation event payload' }, 400);
    }

    const normalizedLoanId = parsed.data.loanId
      ? await ctx.runQuery(internal.automation.resolveLoanId, { loanId: parsed.data.loanId })
      : null;

    if (parsed.data.loanId && normalizedLoanId === null) {
      return jsonResponse({ error: 'Unknown loan id' }, 400);
    }

    const result = await ctx.runMutation(internal.automation.recordAutomationEvent, {
      loanId: normalizedLoanId ?? undefined,
      kind: parsed.data.kind,
      status: parsed.data.status,
      message: parsed.data.message,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    return jsonResponse(result);
  }),
});

http.route({
  path: '/lendloop/automation-errors',
  method: 'POST',
  handler: httpAction(async (ctx, request) => {
    const rawBody = await request.text();
    const verified = await verifyInbound(request, rawBody);
    if (!verified.ok) {
      return verified.response;
    }

    const parsedJson = parseJson(rawBody);
    if (parsedJson === undefined) {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const parsed = automationErrorRequestSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return jsonResponse({ error: 'Invalid automation error payload' }, 400);
    }

    const normalizedLoanId = parsed.data.loanId
      ? await ctx.runQuery(internal.automation.resolveLoanId, { loanId: parsed.data.loanId })
      : null;

    if (parsed.data.loanId && normalizedLoanId === null) {
      return jsonResponse({ error: 'Unknown loan id' }, 400);
    }

    const result = await ctx.runMutation(internal.automation.recordAutomationEvent, {
      loanId: normalizedLoanId ?? undefined,
      kind: 'error',
      status: 'failed',
      message: parsed.data.message,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    return jsonResponse(result);
  }),
});

export default http;
