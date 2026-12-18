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

  // Unified keys override defaults and take priority over legacy keys
  ctx.ArcherlabPromptOverrides.setOverridesForTest({
    'common|client.languageQualityGuard|ko': 'LEGACY_GUARD',
    'common|client.koreanStyle|ko': '[언어 품질 가드]\nUNIFIED_GUARD\n\n[번역투 차단]\nUNIFIED_ANTI_TR',
    'common|client.dialogueAndAgency|ko': '[인물 주도성 코어]\nUNIFIED_INITIATIVE\n\n[FreeTalk 주도성]\nUNIFIED_AGENCY',
    'individual|character.Seoyeon.personality|ko': 'LEGACY_PERSONA',
    'individual|character.Seoyeon.profile|ko': '[기본 성격·배경]\nUNIFIED_PERSONA\n\n[본편 성인 성향]\nUNIFIED_INTIMACY',
    'individual|gallery.Seoyeon.profile|ko': '[갤러리 성인 친밀]\nUNIFIED_GAL\n\n[외출: cafe]\nUNIFIED_CAFE',
  }, 'rev-cupid-2');

  assert.equal(ctx.getLanguageQualityGuard('ko'), 'UNIFIED_GUARD');
  assert.equal(ctx.getNativeAntiTranslationGuard('ko'), 'UNIFIED_ANTI_TR');
  assert.equal(ctx.CupidFreeTalkCore.buildCharacterAgencyRule('ko'), 'UNIFIED_AGENCY');
  assert.equal(ctx.getPromptData('ko').personalities['서연'], 'UNIFIED_PERSONA');
  assert.equal(ctx.getCupidCharacterAdultIntimacy('Seoyeon', '서연', 'ko', 'school'), 'UNIFIED_INTIMACY');
  assert.ok(ctx.getCupidCharacterAdultIntimacy('Seoyeon', '서연', 'ko', 'gallery').startsWith('UNIFIED_GAL'));
  assert.equal(ctx.CupidGalleryOutings.getPlace('seyoun', 'cafe', 'ko').hints.ko, 'UNIFIED_CAFE');
  assert.equal(ctx.ArcherlabPromptOverrides.getRevision(), 'rev-cupid-2');
});

test('Cupid FreeTalkSystem unified scene and haeunStages overrides take priority cleanly', () => {
  const poSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/prompt-overrides.js'), 'utf8');
  const coreSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/freetalk-core.js'), 'utf8');
  const ftsSrc = fs.readFileSync(path.join(CUPID_ROOT, 'assets/js/modules/FreeTalkSystem.js'), 'utf8');
  const ctx = {
    console, Date, Promise, URL, TextEncoder, TextDecoder,
    navigator: { language: 'ko' },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    fetch: undefined,
    document: { addEventListener: () => {} },
    DEFAULT_MAX_FREE_TALK_TURNS: 5,
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.runInNewContext(`${poSrc}\n${coreSrc}\n${ftsSrc}`, ctx);

  ctx.ArcherlabPromptOverrides.setOverridesForTest({
    'individual|scene.roof_seoyeon_freetalk.context|ko': 'LEGACY_CTX',
    'individual|scene.roof_seoyeon_freetalk|ko': '[장면 상황]\nUNIFIED_SCENE_CTX\n\n[인물 태도]\nUNIFIED_SCENE_PER',
    'individual|haeunStage.cheer|ko': 'LEGACY_CHEER',
    'individual|haeunStages|ko': '[cheer]\nUNIFIED_CHEER_{R}',
  }, 'rev-cupid-3');

  assert.equal(ctx._resolveFreeTalkSceneOverride('roof_seoyeon_freetalk', 'context', 'ko', 'FALLBACK'), 'UNIFIED_SCENE_CTX');
  assert.equal(ctx._resolveFreeTalkSceneOverride('roof_seoyeon_freetalk', 'personality', 'ko', 'FALLBACK'), 'UNIFIED_SCENE_PER');

  const stageText = ctx.FreeTalkSystem.prototype._getHaeunStageGuidance.call(
    { stateManager: { getFlag: () => false } },
    { type: 'free_talk', name: 'Haeun' },
    'haeun_freetalk',
    'ko'
  );
  assert.ok(stageText.includes('UNIFIED_CHEER_'));
  assert.ok(!stageText.includes('LEGACY_CHEER'));
});
