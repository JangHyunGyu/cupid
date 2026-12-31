/**
 * Gallery unlock ledger API.
 * POST /api/gallery/unlocks  { guestId, assets: string[] }
 * GET  /api/gallery/unlocks?guest=...
 *
 * Anonymous grants remain client-reported progression. A signed, same-origin
 * session prevents guest URL impersonation, not fabrication of one's own play.
 */

import {
  toLogicalAssetId,
  isProtectedLogicalId,
  isValidGuestId,
  jsonResponse
} from '../../_lib/media-assets.js';
import { readMediaSession, sameOriginRequest, readSmallJson } from '../../_lib/media-session.js';
import { MEDIA_MANIFEST } from '../../_lib/media-manifest.js';
import { createMediaGrant } from '../../_lib/media-grant.js';
import { warmGrantedMedia } from '../../_lib/media-storage.js';

const BATCH_CAP = 100;
const MAX_UNLOCKS_PER_GUEST = Math.max(500, Object.keys(MEDIA_MANIFEST).length);
const UNLOCK_RATE_LIMIT = new Map();
const PERFECT_CG_TO_CHAR = Object.freeze({
  'background/ending_perfect_seoyeon': 'Seoyeon',
  'background/ending_perfect_yuna': 'Yuna',
  'background/ending_perfect_dain': 'Dain',
  'background/ending_perfect_teacher': 'Teacher',
  'background/ending_perfect_nurse': 'Nurse',
  'background/ending_perfect_haeun': 'Haeun'
});
const CUPID_DEVICE_ID_RE = /^cupid_[a-z0-9]{4,24}_[a-z0-9]{4,24}$/i;
const DEFAULT_UNLOCK_VERIFY_URL = 'https://chatbot-api.archerlab.dev/cupid-perfect-unlock-check';

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const headers = {
    'cache-control': 'no-store',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization, x-cupid-guest, x-cupid-device'
  };
  if (origin === new URL(request.url).origin) headers['access-control-allow-origin'] = origin;
  return headers;
}

export async function onRequestOptions(context) {
  if (!sameOriginRequest(context.request, true)) return jsonResponse({ error: 'forbidden_origin' }, 403);
  return new Response(null, { status: 204, headers: corsHeaders(context.request) });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!sameOriginRequest(request)) return jsonResponse({ error: 'forbidden_origin' }, 403);
  if (!env.CUPID_MEDIA_KEY) return jsonResponse({ error: 'media_unavailable' }, 503);
  const sessionGuest = await readMediaSession(request, env);
  const url = new URL(request.url);
  const guestId = (
    request.headers.get('X-Cupid-Guest')
    || url.searchParams.get('guest')
    || url.searchParams.get('guestId')
    || ''
  ).trim();

  if (!sessionGuest || sessionGuest !== guestId) return jsonResponse({ error: 'unauthorized' }, 401);

  if (!isValidGuestId(guestId)) {
    return jsonResponse({ error: 'invalid_guest' }, 400, corsHeaders(request));
  }
  if (!env.DB) {
    return jsonResponse({ error: 'db_unavailable' }, 503, corsHeaders(request));
  }

  const { results } = await env.DB.prepare(
    'SELECT asset_id, unlocked_at FROM cupid_gallery_unlocks WHERE guest_id = ? ORDER BY unlocked_at ASC'
  ).bind(guestId).all();

  return jsonResponse({
    guestId,
    assets: (results || []).map((row) => row.asset_id),
    rows: results || []
  }, 200, corsHeaders(request));
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!sameOriginRequest(request, true)) return jsonResponse({ error: 'forbidden_origin' }, 403);
  if (!env.CUPID_MEDIA_KEY) return jsonResponse({ error: 'media_unavailable' }, 503);
  const sessionGuest = await readMediaSession(request, env);
  if (!sessionGuest) return jsonResponse({ error: 'unauthorized' }, 401);
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) {
    return jsonResponse({ error: 'invalid_content_type' }, 415);
  }
  if (!env.DB) {
    return jsonResponse({ error: 'db_unavailable' }, 503, corsHeaders(request));
  }

  let body;
  try {
    body = await readSmallJson(request);
  } catch (error) {
    if (error.message === 'body_too_large') return jsonResponse({ error: 'body_too_large' }, 413);
    return jsonResponse({ error: 'invalid_json' }, 400, corsHeaders(request));
  }

  const guestId = String(body?.guestId || body?.guest || request.headers.get('X-Cupid-Guest') || '').trim();
  if (guestId !== sessionGuest) return jsonResponse({ error: 'unauthorized' }, 401);
  if (!isValidGuestId(guestId)) {
    return jsonResponse({ error: 'invalid_guest' }, 400, corsHeaders(request));
  }

  const rawAssets = Array.isArray(body?.assets) ? body.assets : [];
  if (rawAssets.length === 0) {
    return jsonResponse({ error: 'assets_required' }, 400, corsHeaders(request));
  }
  if (rawAssets.length > BATCH_CAP) {
    return jsonResponse({ error: 'batch_cap', cap: BATCH_CAP }, 400, corsHeaders(request));
  }

  const logicalIds = [];
  const seen = new Set();
  for (const item of rawAssets) {
    const id = toLogicalAssetId(item);
    if (!id || !Object.hasOwn(MEDIA_MANIFEST, id) || !isProtectedLogicalId(id) || seen.has(id)) continue;
    seen.add(id);
    logicalIds.push(id);
  }

  if (logicalIds.length === 0) {
    return jsonResponse({ error: 'no_valid_assets' }, 400, corsHeaders(request));
  }

  const nowMs = Date.now();
  const rateKey = `${sessionGuest}:${request.headers.get('cf-connecting-ip') || 'local'}`;
  const rateEntry = UNLOCK_RATE_LIMIT.get(rateKey);
  if (UNLOCK_RATE_LIMIT.size > 512) {
    for (const [k, v] of UNLOCK_RATE_LIMIT) { if (v.expiresAt <= nowMs) UNLOCK_RATE_LIMIT.delete(k); }
  }
  if (!rateEntry || rateEntry.expiresAt <= nowMs) {
    UNLOCK_RATE_LIMIT.set(rateKey, { count: 1, expiresAt: nowMs + 60000 });
  } else if (rateEntry.count >= 30) {
    return jsonResponse({ error: 'rate_limited' }, 429, corsHeaders(request));
  } else {
    rateEntry.count += 1;
  }

  const countRow = await env.DB.prepare(
    'SELECT COUNT(*) AS c FROM cupid_gallery_unlocks WHERE guest_id = ?'
  ).bind(guestId).first();
  if (Number(countRow?.c || 0) >= MAX_UNLOCKS_PER_GUEST) {
    return jsonResponse({ error: 'guest_unlock_cap_reached' }, 429, corsHeaders(request));
  }

  const normalIds = logicalIds.filter((id) => !Object.hasOwn(PERFECT_CG_TO_CHAR, id));
  const perfectIds = logicalIds.filter((id) => Object.hasOwn(PERFECT_CG_TO_CHAR, id));
  const acceptedPerfect = [];
  const rejected = [];
  let verifyUnavailable = false;

  if (perfectIds.length > 0) {
    const deviceId = String(body?.deviceId || request.headers.get('X-Cupid-Device') || '').trim();
    const authHeader = String(request.headers.get('Authorization') || '').trim();
    if (!CUPID_DEVICE_ID_RE.test(deviceId) || !/^Bearer\s+rt1\./.test(authHeader)) {
      rejected.push(...perfectIds);
    } else {
      const fetchImpl = typeof env.CUPID_UNLOCK_VERIFY_FETCH === 'function' ? env.CUPID_UNLOCK_VERIFY_FETCH : fetch;
      const baseUrl = String(env.CUPID_UNLOCK_VERIFY_URL || DEFAULT_UNLOCK_VERIFY_URL).replace(/\?.*$/, '');
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
      try {
        const verifyRes = await fetchImpl(`${baseUrl}?userId=${encodeURIComponent(deviceId)}`, {
          method: 'GET',
          headers: { accept: 'application/json', authorization: authHeader },
          ...(controller ? { signal: controller.signal } : {})
        });
        const verifyPayload = verifyRes && verifyRes.ok ? await verifyRes.json().catch(() => null) : null;
        if (!verifyPayload?.ok || !Array.isArray(verifyPayload.eligible)) {
          verifyUnavailable = true;
          rejected.push(...perfectIds);
        } else {
          const eligibleSet = new Set(verifyPayload.eligible);
          for (const id of perfectIds) {
            if (eligibleSet.has(PERFECT_CG_TO_CHAR[id])) acceptedPerfect.push(id);
            else rejected.push(id);
          }
        }
      } catch {
        verifyUnavailable = true;
        rejected.push(...perfectIds);
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
  }

  const acceptedIds = [...normalIds, ...acceptedPerfect];
  if (acceptedIds.length === 0) {
    if (verifyUnavailable) {
      return jsonResponse({ error: 'perfect_unlock_verify_unavailable', rejected }, 503, corsHeaders(request));
    }
    return jsonResponse({ error: 'perfect_unlock_unverified', rejected }, 403, corsHeaders(request));
  }

  const now = Date.now();
  const stmts = acceptedIds.map((assetId) =>
    env.DB.prepare(
      `INSERT INTO cupid_gallery_unlocks (guest_id, asset_id, unlocked_at)
       VALUES (?, ?, ?)
       ON CONFLICT(guest_id, asset_id) DO NOTHING`
    ).bind(guestId, assetId, now)
  );
  // Overlap storage with the grant write, rather than starting both after it.
  // No bytes/receipt reach the caller unless the D1 transaction commits.
  if (context.waitUntil && acceptedIds.length <= 3) context.waitUntil(warmGrantedMedia(context, acceptedIds.map(id => {
    const files = MEDIA_MANIFEST[id].files;
    return files.find(file => file.path.endsWith('.webp')) || files[0];
  })));
  await env.DB.batch(stmts);

  return jsonResponse({
    guestId,
    upserted: acceptedIds.length,
    assets: acceptedIds,
    ...(rejected.length ? { rejected } : {}),
    ...(verifyUnavailable ? { verifyUnavailable: true } : {})
  }, 200, { ...corsHeaders(request), 'set-cookie': await createMediaGrant(env, guestId, acceptedIds) });
}
