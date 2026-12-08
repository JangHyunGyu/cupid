import manifest from '../config/public-images.json';
import { serveImage } from './_lib/public-images.js';
import { getHiddenImages, hiddenShaOf } from './_lib/hidden-images.js';
const hidden = { getHiddenImages, hiddenShaOf };
export const onRequest = context => serveImage(context, manifest, caches.default, hidden);
