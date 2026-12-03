'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const CUPID_ROOT = path.resolve(__dirname, '..');

function loadCupidWithOverrides() {
  const poSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/prompt-overrides.js'), 'utf8');
  const promptsSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/prompts.js'), 'utf8');
  const coreSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/freetalk-core.js'), 'utf8');
  const outingsSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/gallery-outings.js'), 'utf8');

  const ctx = {
    console,
    Date,
    Promise,
    URL,
    TextEncoder,
    TextDecoder,
    navigator: { language: 'ko' },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    fetch: undefined,
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(`${poSrc}\n${coreSrc}\n${outingsSrc}\n${promptsSrc}`, ctx);
  return ctx;
}

test('Cupid prompts, freetalk-core, and gallery-outings preserve defaults when no override is set and apply overrides live', () => {
  const ctx = loadCupidWithOverrides();
  const baseGuard = ctx.getLanguageQualityGuard('ko');
  const baseAgency = ctx.CupidFreeTalkCore.buildCharacterAgencyRule('ko');
  const basePersonality = ctx.getPromptData('ko').personalities['서연'];
  const baseOuting = ctx.CupidGalleryOutings.getPlace('seyoun', 'cafe', 'ko').hints.ko;

  assert.ok(baseGuard.length > 10);
  assert.ok(baseAgency.length > 10);
  assert.ok(basePersonality.length > 10);
  assert.ok(baseOuting.length > 5);

  ctx.ArcherlabPromptOverrides.setOverridesForTest({
    'common|client.languageQualityGuard|ko': 'CUSTOM_KO_GUARD',
    'common|client.core.characterAgencyRule|ko': 'CUSTOM_AGENCY_KO',
    'individual|character.Seoyeon.personality|ko': 'CUSTOM_SEOYEON_PERSONALITY',
    'individual|outing.seyoun.cafe|ko': 'CUSTOM_CAFE_HINT',
  }, 'rev-cupid-1');

  assert.equal(ctx.getLanguageQualityGuard('ko'), 'CUSTOM_KO_GUARD');
  assert.equal(ctx.CupidFreeTalkCore.buildCharacterAgencyRule('ko'), 'CUSTOM_AGENCY_KO');
  assert.equal(ctx.getPromptData('ko').personalities['서연'], 'CUSTOM_SEOYEON_PERSONALITY');
  assert.equal(ctx.getPromptData('ko').personalities.Seoyeon, undefined);
  assert.equal(ctx.CupidGalleryOutings.getPlace('seyoun', 'cafe', 'ko').hints.ko, 'CUSTOM_CAFE_HINT');
  assert.equal(ctx.ArcherlabPromptOverrides.getRevision(), 'rev-cupid-1');

  // Clearing restores exact defaults
  ctx.ArcherlabPromptOverrides.clearCache();
  assert.equal(ctx.getLanguageQualityGuard('ko'), baseGuard);
  assert.equal(ctx.CupidFreeTalkCore.buildCharacterAgencyRule('ko'), baseAgency);
  assert.equal(ctx.getPromptData('ko').personalities['서연'], basePersonality);
  assert.equal(ctx.CupidGalleryOutings.getPlace('seyoun', 'cafe', 'ko').hints.ko, baseOuting);
});
