import { MEDIA_MANIFEST } from '../_lib/media-manifest.js';
import { getHiddenImages, hiddenAssetsFor } from '../_lib/hidden-images.js';
import { sameOriginRequest } from '../_lib/media-session.js';

// 클라이언트가 표정·이미지를 고를 때 숨긴 이미지를 건너뛰도록 숨김 목록(논리 id)을 내려준다.
// 원본은 harem 백업 뷰어가 저장한 hidden_images(sha16)이고, 여기서 cupid 매니페스트와 대조한다.
export async function onRequestGet({ request }) {
  if (!sameOriginRequest(request)) {
    return new Response(JSON.stringify({ ok: false, error: 'forbidden_origin' }), {
      status: 403,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
    });
  }
  const { shas, revision } = await getHiddenImages();
  const { ids, paths } = hiddenAssetsFor(MEDIA_MANIFEST, shas);
  return new Response(JSON.stringify({ ok: true, revision, ids, paths }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=15',
      'x-content-type-options': 'nosniff'
    }
  });
}
