import { readMediaSession, readSmallJson, sameOriginRequest } from '../_lib/media-session.js';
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
  'x-output-language',
  'x-cache-key',
  'x-ai-proof',
  'x-device-fp',
];
const ALLOWED_BODY_KEYS = [
  'messages',
  'stream',
  'characterId',
  'affinityContext',
  'chatLogContext',
  'requestType',
  'chatMode',
  'responseSchema',
  'responseSpeakers',
  'expressionSpeakers',
  'expressionDecision',
  'affinityDecision',
  'previousExpressions',
  'responseStreaming',
  'responsePresentation',
  'outputLanguage',
  'expressionChoices',
  'cacheKey',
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
const ALLOWED_RESPONSE_HEADERS = [
  'content-type',
  'retry-after',
  'x-ai-retry-exhausted',
  'x-roleplay-input-authority',
  'x-first-greeting-cache',
  'x-input-control-blocked',
];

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

  let body;
  try {
    body = await readSmallJson(request, MAX_BODY_BYTES);
  } catch (error) {
    if (error?.message === 'body_too_large') return jsonResponse({ error: 'body_too_large' }, 413);
    return jsonResponse({ error: 'invalid_json' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Array.isArray(body.messages)) {
    return jsonResponse({ error: 'invalid_payload' }, 400);
  }

  const safeBody = {};
  for (const key of ALLOWED_BODY_KEYS) {
    if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined) {
      safeBody[key] = body[key];
    }
  }
  safeBody.appType = 'cupid';
  safeBody.roleplaySurface = 'game';
  const cap = body.chatMode === 'group' ? 1800 : 1200;
  const reqMax = Number(body.max_tokens);
  if (Number.isFinite(reqMax) && reqMax > 0) {
    safeBody.max_tokens = Math.min(Math.floor(reqMax), cap);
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
    body: JSON.stringify(safeBody),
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
