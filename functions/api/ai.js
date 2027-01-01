import { readMediaSession, sameOriginRequest } from '../_lib/media-session.js';
import { jsonResponse } from '../_lib/media-assets.js';

const AI_UPSTREAM_URL = 'https://openrouter-api.yama5993.workers.dev/';
const MAX_BODY_BYTES = 262144; // 256 KB
const FORWARDED_HEADERS = [
  'accept',
  'content-type',
  'x-app-version',
  'x-request-type',
  'x-chat-mode',
  'x-response-schema',
  'x-response-speakers',
  'x-output-language',
  'x-cache-key',
  'x-ai-proof',
  'x-device-fp',
];
const ALLOWED_BODY_KEYS = [
  'messages',
  'stream',
  'characterId',
  'characterName',
  'userName',
  'affinityContext',
  'chatLogContext',
  'appType',
  'roleplaySurface',
  'requestType',
  'chatMode',
  'responseSchema',
  'responseSpeakers',
  'responseFormat',
  'response_format',
  'expressionSpeakers',
  'expressionDecision',
  'affinityDecision',
  'previousExpressions',
  'previousExpressionVariants',
  'responseStreaming',
  'responsePresentation',
  'outputLanguage',
  'expressionChoices',
  'cacheKey',
  'sessionId',
  'userId',
  'turnId',
  'requestId',
  'clientMsgId',
  'latestUserHash',
  'latestUserLength',
  'turnIndex',
  'hasImage',
  'max_tokens',
];
const ALLOWED_BODY_KEYS_SET = new Set(ALLOWED_BODY_KEYS);
const ALLOWED_RESPONSE_HEADERS = [
  'content-type',
  'content-encoding',
  'x-accel-buffering',
  'retry-after',
  'x-ai-retry-exhausted',
  'x-roleplay-input-authority',
  'x-first-greeting-cache',
  'x-input-control-blocked',
];

async function readSmallBodyText(request, limit = MAX_BODY_BYTES) {
  if (Number(request.headers.get('Content-Length')) > limit) throw new Error('body_too_large');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('invalid_json');
  const chunks = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) { await reader.cancel(); throw new Error('body_too_large'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(bytes);
}

export async function onRequestPost({ request, env }) {
  if (!sameOriginRequest(request, true)) {
    return jsonResponse({ error: 'forbidden_origin' }, 403);
  }
  if (!env?.CUPID_MEDIA_KEY) {
    return jsonResponse({ error: 'media_unavailable' }, 503);
  }
  const guestId = await readMediaSession(request, env);
  if (!guestId) {
    return jsonResponse({ error: 'unauthorized' }, 401);
  }

  let rawBody;
  let body;
  try {
    rawBody = await readSmallBodyText(request, MAX_BODY_BYTES);
    body = JSON.parse(rawBody);
  } catch (error) {
    if (error?.message === 'body_too_large') return jsonResponse({ error: 'body_too_large' }, 413);
    return jsonResponse({ error: 'invalid_json' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Array.isArray(body.messages) || body.messages.length === 0) {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }
  for (const key of Object.keys(body)) {
    if (!ALLOWED_BODY_KEYS_SET.has(key)) {
      return jsonResponse({ error: 'invalid_payload' }, 400);
    }
  }
  if (body.appType !== undefined && body.appType !== 'cupid') {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }
  if (body.roleplaySurface !== undefined && body.roleplaySurface !== 'game') {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }
  if (body.max_tokens !== undefined) {
    const cap = body.chatMode === 'group' ? 1800 : 1200;
    const reqMax = Number(body.max_tokens);
    if (!Number.isFinite(reqMax) || reqMax <= 0 || reqMax > cap) {
      return jsonResponse({ error: 'invalid_payload' }, 400);
    }
  }

  const headers = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set('content-type', 'application/json');
  headers.set('x-app-type', 'cupid');
  headers.set('x-roleplay-surface', 'game');
  headers.set('x-user-id', guestId);
  const origin = request.headers.get('origin');
  if (origin) headers.set('origin', origin);

  const response = await fetch(AI_UPSTREAM_URL, {
    method: 'POST',
    headers,
    // Forward rawBody verbatim so Turnstile x-ai-proof cdata digest matches openrouter-api verification.
    body: rawBody,
    redirect: 'manual',
  });

  const responseHeaders = new Headers();
  for (const name of ALLOWED_RESPONSE_HEADERS) {
    const value = response.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  responseHeaders.set('Cache-Control', 'no-store');
  responseHeaders.set('X-Content-Type-Options', 'nosniff');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
}
