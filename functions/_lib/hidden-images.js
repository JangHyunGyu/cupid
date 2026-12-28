// 백업 뷰어(harem)에서 "숨기기"한 이미지 목록 조회. harem 과 cupid 가 같은 chatbot-api D1 테이블(hidden_images)을 읽는다.
// 조회에 실패하면 마지막으로 받은 목록을 쓰고, 처음부터 실패하면 숨기지 않는 쪽(fail-open)으로 동작한다.
// 모듈 전역에는 Promise를 두지 않고 일반 데이터만 캐시한다(handle_cross_request_promise_resolution 방지).
export const HIDDEN_IMAGES_ENDPOINT = 'https://chatbot-api.archerlab.dev/hidden-images';
const HIDDEN_CACHE_KEY_URL = 'https://hidden-images.internal/v1/list';
const HIDDEN_TTL_MS = 15000;
const HIDDEN_REFRESH_THROTTLE_MS = 3000;
const FETCH_TIMEOUT_MS = 2500;
const SHA16_RE = /^[0-9a-f]{16}$/;
const memo = { at: 0, shas: new Set(), revision: '', refreshAt: 0 };

export function resetHiddenImagesMemo() {
  memo.at = 0; memo.shas = new Set(); memo.revision = ''; memo.refreshAt = 0;
}

function parseHiddenListPayload(data) {
  if (!data || data.ok !== true || !Array.isArray(data.sha16)) return null;
  return {
    shas: new Set(data.sha16.map(v => String(v || '').toLowerCase()).filter(v => SHA16_RE.test(v))),
    revision: String(data.revision || ''),
  };
}

async function fetchHiddenList(fetchImpl) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;
  try {
    const res = await fetchImpl(HIDDEN_IMAGES_ENDPOINT, { headers: { Accept: 'application/json' }, signal: controller?.signal });
    if (!res || !res.ok) return null;
    const data = await res.json();
    return parseHiddenListPayload(data);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function readEdgeHiddenList(cache) {
  try {
    const cached = await cache.match(new Request(HIDDEN_CACHE_KEY_URL, { method: 'GET' }));
    if (!cached || !cached.ok) return null;
    return parseHiddenListPayload(await cached.json());
  } catch {
    return null;
  }
}

async function writeEdgeHiddenList(cache, list) {
  try {
    const body = JSON.stringify({ ok: true, revision: list.revision, sha16: [...list.shas] });
    await cache.put(
      new Request(HIDDEN_CACHE_KEY_URL, { method: 'GET' }),
      new Response(body, {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=15',
        },
      })
    );
  } catch {
    // 엣지 캐시 저장 실패는 무시하고 메모리 목록과 원본 응답을 유지한다.
  }
}

export async function getHiddenImages({ fetchImpl = globalThis.fetch, now = Date.now(), waitUntil = null, edgeCache } = {}) {
  if (memo.at && now - memo.at < HIDDEN_TTL_MS) return { shas: memo.shas, revision: memo.revision };
  const cache = edgeCache !== undefined
    ? edgeCache
    : (fetchImpl === globalThis.fetch && typeof caches !== 'undefined' && caches?.default ? caches.default : null);

  const loadAndUpdate = async () => {
    try {
      if (cache) {
        const edgeList = await readEdgeHiddenList(cache);
        if (edgeList) {
          memo.shas = edgeList.shas;
          memo.revision = edgeList.revision;
          memo.at = Date.now();
          return;
        }
      }
      const list = await fetchHiddenList(fetchImpl);
      if (list) {
        memo.shas = list.shas;
        memo.revision = list.revision;
        memo.at = now;
        if (cache) {
          const putTask = writeEdgeHiddenList(cache, list);
          if (typeof waitUntil === 'function') waitUntil(putTask);
          else await putTask;
        }
      } else {
        // Short 2s backoff on cold failure so recovery is quick.
        memo.at = now - HIDDEN_TTL_MS + 2000;
      }
    } catch {
      memo.at = now - HIDDEN_TTL_MS + 2000;
    }
  };

  // 대기 중인 Promise를 모듈 전역에 공유하지 않고, 각 요청의 I/O 문맥에서 엣지 캐시(또는 원본)를 조회한다.
  await loadAndUpdate();
  return { shas: memo.shas, revision: memo.revision };
}

export function hiddenShaOf(item) {
  return typeof item?.sha256 === 'string' ? item.sha256.slice(0, 16).toLowerCase() : '';
}

// 미디어 매니페스트(id -> {files:[{path, sha256}]})에서 숨겨진 파일이 하나라도 있는 id 와 그 파일 경로를 모은다.
export function hiddenAssetsFor(mediaManifest, shas) {
  const ids = [];
  const paths = [];
  if (!shas.size) return { ids, paths };
  for (const [id, entry] of Object.entries(mediaManifest || {})) {
    const files = Array.isArray(entry?.files) ? entry.files : [];
    if (!files.some(file => shas.has(hiddenShaOf(file)))) continue;
    ids.push(id);
    for (const file of files) paths.push(file.path);
  }
  return { ids: ids.sort(), paths: paths.sort() };
}
