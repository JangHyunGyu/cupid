export const ADULT_COOKIE_NAME = '__Host-al_adult';
const TOKEN_CACHE_TTL_MS = 60 * 1000;
const TOKEN_CACHE_MAX = 128;
const tokenCache = new Map();

export function readCookieValue(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    if (part.slice(0, idx).trim() === name) {
      try { return decodeURIComponent(part.slice(idx + 1).trim()); } catch { return ''; }
    }
  }
  return '';
}

export async function verifyAdultServiceToken(token, service = 'cupid') {
  const clean = String(token || '').trim();
  if (!clean || clean.length > 4096 || !clean.includes('.')) {
    return { valid: false, adultVerified: false };
  }
  const now = Date.now();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${service}:${clean}`));
  const key = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.result;
  }
  let result = { valid: false, adultVerified: false };
  try {
    const res = await fetch('https://account.archerlab.dev/api/token/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: clean, service }),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && data.valid === true) {
        result = { valid: true, adultVerified: Boolean(data.adultVerified), userId: String(data.userId || '') };
      }
    }
  } catch {
    result = { valid: false, adultVerified: false };
  }
  if (tokenCache.size >= TOKEN_CACHE_MAX) {
    const oldest = tokenCache.keys().next().value;
    if (oldest) tokenCache.delete(oldest);
  }
  tokenCache.set(key, {
    result,
    expiresAt: now + (result.valid && result.adultVerified ? TOKEN_CACHE_TTL_MS : 5000),
  });
  return result;
}

export async function isRequestAdultVerified(request) {
  const token = readCookieValue(request, ADULT_COOKIE_NAME);
  if (!token) return false;
  const res = await verifyAdultServiceToken(token, 'cupid');
  return Boolean(res.valid && res.adultVerified);
}

const CUPID_ADULT_EXPR_RE = /_(?:climax|ahegao|afterglow|messy_afterglow|oral_service|undressed_shy|begging_lust|entranced|enduring|secret_enduring|dominant_aroused|hungry_lust|submissive_lust|conflicted_pleasure|overwhelmed_pleasure|sensitive_shiver|breathless_kiss|forced_resist|forced_cry)(?:_\d+)?$/i;
const CUPID_ADULT_EXTRA_IDS = new Set([
  'background/nurse_home_event1',
  'background/ending_perfect_nurse',
]);

export function isCupidAdultAssetId(id) {
  const clean = String(id || '').trim().toLowerCase();
  if (!clean) return false;
  if (CUPID_ADULT_EXTRA_IDS.has(clean)) return true;
  if (/bikini/i.test(clean)) return true;
  // The undressed_shy expression is distinct from the undressed outfit.
  if (/^characters\/[a-z]+_(?:(?:date|home)_)?undressed_shy(?:_\d+)?$/i.test(clean)) return false;
  if (/_undressed(?:_|$)/i.test(clean)) return true;
  if (clean.startsWith('characters/')) return false;
  return CUPID_ADULT_EXPR_RE.test(clean);
}
