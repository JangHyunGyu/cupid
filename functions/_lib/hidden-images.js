// 백업 뷰어(harem)에서 "숨기기"한 이미지 목록 조회. harem 과 cupid 가 같은 chatbot-api D1 테이블(hidden_images)을 읽는다.
// 조회에 실패하면 마지막으로 받은 목록을 쓰고, 처음부터 실패하면 숨기지 않는 쪽(fail-open)으로 동작한다.
export const HIDDEN_IMAGES_ENDPOINT = 'https://chatbot-api.yama5993.workers.dev/hidden-images';
const HIDDEN_TTL_MS = 15000;
const FETCH_TIMEOUT_MS = 2500;
const SHA16_RE = /^[0-9a-f]{16}$/;
const memo = { at: 0, shas: new Set(), revision: '', inflight: null };

export function resetHiddenImagesMemo() {
  memo.at = 0; memo.shas = new Set(); memo.revision = ''; memo.inflight = null;
}

async function fetchHiddenList(fetchImpl) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;
  try {
    const res = await fetchImpl(HIDDEN_IMAGES_ENDPOINT, { headers: { Accept: 'application/json' }, signal: controller?.signal });
    if (!res || !res.ok) return null;
    const data = await res.json();
    if (!data || data.ok !== true || !Array.isArray(data.sha16)) return null;
    return { shas: new Set(data.sha16.map(v => String(v || '').toLowerCase()).filter(v => SHA16_RE.test(v))), revision: String(data.revision || '') };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function getHiddenImages({ fetchImpl = globalThis.fetch, now = Date.now() } = {}) {
  if (memo.at && now - memo.at < HIDDEN_TTL_MS) return { shas: memo.shas, revision: memo.revision };
  if (!memo.inflight) {
    memo.inflight = fetchHiddenList(fetchImpl).then(list => {
      if (list) { memo.shas = list.shas; memo.revision = list.revision; }
      memo.at = now;
      return list;
    }).finally(() => { memo.inflight = null; });
  }
  await memo.inflight;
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
