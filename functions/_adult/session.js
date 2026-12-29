import { ADULT_COOKIE_NAME, verifyAdultServiceToken } from '../_lib/adult-session.js';
import { jsonResponse } from '../_lib/media-assets.js';
import { sameOriginRequest } from '../_lib/media-session.js';

const CLEAR_COOKIE = `${ADULT_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;

export async function onRequestPost({ request }) {
  if (!sameOriginRequest(request)) return jsonResponse({ error: 'forbidden_origin' }, 403);
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ verified: false, error: 'invalid_json' }, 400, { 'set-cookie': CLEAR_COOKIE });
  }
  const token = typeof body?.token === 'string' ? body.token.trim() : '';
  const verified = await verifyAdultServiceToken(token, 'cupid');
  if (verified.valid && verified.adultVerified) {
    return jsonResponse(
      { verified: true },
      200,
      { 'set-cookie': `${ADULT_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=840` }
    );
  }
  return jsonResponse({ verified: false }, 200, { 'set-cookie': CLEAR_COOKIE });
}

export async function onRequestDelete({ request }) {
  if (!sameOriginRequest(request)) return jsonResponse({ error: 'forbidden_origin' }, 403);
  return jsonResponse({ verified: false }, 200, { 'set-cookie': CLEAR_COOKIE });
}
