'use strict';
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
for (const args of [
  ['scripts/image-assets.cjs', '--local'],
  ['scripts/character-assets.cjs'],
  ['--test', 'tests/exhausted-expression-assets.test.cjs', 'tests/haeun-festival.test.cjs', 'tests/haeun-romance.test.cjs', 'tests/choice-affinity-balance.test.cjs', 'tests/freetalk-core.test.cjs', 'tests/review-regressions.test.cjs', 'tests/scene-expression-matching.test.cjs', 'tests/scene-visuals.test.cjs'],
]) {
  const result = spawnSync(process.execPath, args, {
    cwd: root, stdio: 'inherit', env: { ...process.env, CUPID_VERIFY_IMAGE_ORIGINALS: '1' },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
