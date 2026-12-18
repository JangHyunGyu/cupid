'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const HAREM_ROOT = path.resolve(ROOT, '../harem');
const CUPID_LANGS = ['ko', 'en', 'es', 'ja', 'fr', 'de', 'pt', 'zh', 'zh-tw'];
const KO_DEFAULTS = fs.existsSync(path.join(HAREM_ROOT, 'config/prompt-catalog-ko-defaults.json'))
  ? JSON.parse(fs.readFileSync(path.join(HAREM_ROOT, 'config/prompt-catalog-ko-defaults.json'), 'utf8'))
  : {};

function parseOutArg(argv = process.argv.slice(2)) {
  const outIdx = argv.indexOf('--out');
  if (outIdx >= 0 && argv[outIdx + 1]) {
    return path.resolve(argv[outIdx + 1]);
  }
  return path.join(ROOT, 'tmp/prompt-catalogs/cupid.json');
}

function extractPlaceholders(texts = []) {
  const found = new Set();
  const re = /\{\{[a-zA-Z0-9_]+\}\}|\{[a-zA-Z0-9_]+\}|\$\{[a-zA-Z0-9_.]+\}/g;
  for (const text of texts) {
    if (typeof text !== 'string') continue;
    const matches = text.match(re);
    if (matches) matches.forEach((m) => found.add(m));
  }
  return [...found];
}

function sortLangKeys(keys = []) {
  const order = ['ko', 'en', 'es', 'ja', 'fr', 'de', 'pt', 'zh', 'zh-tw', '*'];
  return [...keys].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b);
  });
}

function inferCupidCategory(group = '') {
  if (group === 'common.server') return 'server';
  if (group === 'individual.characters') return 'characters';
  if (group === 'individual.gallery') return 'gallery';
  if (group === 'individual.scenes') return 'scenes';
  return 'common_client';
}

function fillFallbackLangs(rawLangs = {}, targetLangs = CUPID_LANGS) {
  const langs = {};
  const fallbackLangs = [];
  const enFallback = String(rawLangs.en || rawLangs.ko || '');
  for (const l of targetLangs) {
    const val = typeof rawLangs[l] === 'string' ? rawLangs[l] : '';
    if (val) {
      langs[l] = val;
    } else if (enFallback) {
      langs[l] = enFallback;
      if (l !== 'en' && l !== 'ko') fallbackLangs.push(l);
    }
  }
  return { langs, fallbackLangs };
}

function makeItem({
  scope,
  category = '',
  group,
  promptKey,
  label,
  description = '',
  entityId = '',
  entityLabel = '',
  field = '',
  langs = {},
  fallbackLangs = [],
  legacyKeys = [],
  legacySections = null,
  sourceFile = '',
  notes = '',
}) {
  const cleanLangs = {};
  for (const [lang, text] of Object.entries(langs || {})) {
    if (typeof text === 'string' && text.length > 0) {
      cleanLangs[lang] = text;
    }
  }
  const availableLangs = sortLangKeys(Object.keys(cleanLangs));
  const cleanFallbacks = sortLangKeys((fallbackLangs || []).filter((l) => Boolean(cleanLangs[l])));
  const cleanLegacyKeys = Array.isArray(legacyKeys) ? [...new Set(legacyKeys.filter(Boolean))] : [];
  const item = {
    id: `${scope}|${promptKey}`,
    scope,
    category: category || inferCupidCategory(group),
    group,
    promptKey,
    label,
    description,
    entityId,
    entityLabel,
    field,
    langs: cleanLangs,
    availableLangs,
    fallbackLangs: cleanFallbacks,
    placeholders: extractPlaceholders(Object.values(cleanLangs)),
    sourceFile,
    notes,
  };
  if (cleanLegacyKeys.length) item.legacyKeys = cleanLegacyKeys;
  if (legacySections && Object.keys(legacySections).length) item.legacySections = legacySections;
  return item;
}

function buildSectionedLangMap(sectionDefs, targetLangs = CUPID_LANGS) {
  const rawLangs = {};
  const legacyKeys = [];
  const legacySections = {};
  for (const def of sectionDefs) {
    if (def.legacyKey) {
      legacyKeys.push(def.legacyKey);
      legacySections[def.legacyKey] = `[${def.koHeader}]`;
    }
  }
  for (const lang of targetLangs) {
    const blocks = [];
    for (const def of sectionDefs) {
      if (Array.isArray(def.langs) && !def.langs.includes(lang)) continue;
      let val = '';
      try {
        val = String(def.getText(lang) || '').trim();
      } catch {
        val = '';
      }
      if (!val) continue;
      const header = lang === 'ko' ? def.koHeader : (def.enHeader || def.koHeader);
      blocks.push(`=== [${header}] ===\n${val}`);
    }
    if (blocks.length) rawLangs[lang] = blocks.join('\n\n');
  }
  return { rawLangs, legacyKeys, legacySections };
}

function loadCupidRuntime() {
  const promptsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/prompts.js'), 'utf8');
  const coreSrc = fs.readFileSync(path.join(ROOT, 'assets/js/freetalk-core.js'), 'utf8');
  const galleryOutingsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/gallery-outings.js'), 'utf8');
  const galleryFtSrc = fs.readFileSync(path.join(ROOT, 'assets/js/gallery-freetalk.js'), 'utf8');

  const sandbox = {
    window: {},
    globalThis: null,
    console,
    navigator: { language: 'ko' },
    localStorage: { getItem: () => null, setItem: () => {} },
    URL,
    TextEncoder,
    TextDecoder,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  vm.runInNewContext(
    `${coreSrc}
${galleryOutingsSrc}
${promptsSrc}
this.__cupidExports = {
  getPromptData: typeof getPromptData === 'function' ? getPromptData : null,
  getPromptLookupKeys: typeof getPromptLookupKeys === 'function' ? getPromptLookupKeys : null,
  getCupidSharedCastKnowledge: typeof getCupidSharedCastKnowledge === 'function' ? getCupidSharedCastKnowledge : null,
  CUPID_SHARED_CAST_BRIEFS: typeof CUPID_SHARED_CAST_BRIEFS !== 'undefined' ? CUPID_SHARED_CAST_BRIEFS : null,
  getLanguageQualityGuard: typeof getLanguageQualityGuard === 'function' ? getLanguageQualityGuard : null,
  getNativeAntiTranslationGuard: typeof getNativeAntiTranslationGuard === 'function' ? getNativeAntiTranslationGuard : null,
  getNativeStylePolishGuard: typeof getNativeStylePolishGuard === 'function' ? getNativeStylePolishGuard : null,
  buildCupidLivingInitiativeCore: typeof buildCupidLivingInitiativeCore === 'function' ? buildCupidLivingInitiativeCore : null,
  buildCupidLowInformationContinuationRule: typeof buildCupidLowInformationContinuationRule === 'function' ? buildCupidLowInformationContinuationRule : null,
  buildCupidEmotionalRangeRule: typeof buildCupidEmotionalRangeRule === 'function' ? buildCupidEmotionalRangeRule : null,
  buildCupidAdultVocalizationRule: typeof buildCupidAdultVocalizationRule === 'function' ? buildCupidAdultVocalizationRule : null,
  buildCupidConsensualAdultRoleplayRule: typeof buildCupidConsensualAdultRoleplayRule === 'function' ? buildCupidConsensualAdultRoleplayRule : null,
  buildCupidKoreanBanmalRule: typeof buildCupidKoreanBanmalRule === 'function' ? buildCupidKoreanBanmalRule : null,
  buildCupidThirdPersonAdultCameraRule: typeof buildCupidThirdPersonAdultCameraRule === 'function' ? buildCupidThirdPersonAdultCameraRule : null,
  buildCupidTemptationRomanceGuidance: typeof buildCupidTemptationRomanceGuidance === 'function' ? buildCupidTemptationRomanceGuidance : null,
  buildCupidTemptationSceneCanonRule: typeof buildCupidTemptationSceneCanonRule === 'function' ? buildCupidTemptationSceneCanonRule : null,
  CUPID_GALLERY_ADULT_CHARACTER_CONTRAST: typeof CUPID_GALLERY_ADULT_CHARACTER_CONTRAST !== 'undefined' ? CUPID_GALLERY_ADULT_CHARACTER_CONTRAST : null,
  getLocalizedAddressingGuideline: typeof getLocalizedAddressingGuideline === 'function' ? getLocalizedAddressingGuideline : null,
  getCharacterOutfitGuard: typeof getCharacterOutfitGuard === 'function' ? getCharacterOutfitGuard : null,
  getCupidCharacterCanonGuard: typeof getCupidCharacterCanonGuard === 'function' ? getCupidCharacterCanonGuard : null,
  getCupidCharacterAdultIntimacy: typeof getCupidCharacterAdultIntimacy === 'function' ? getCupidCharacterAdultIntimacy : null,
  getFreeTalkVoiceExampleList: typeof getFreeTalkVoiceExampleList === 'function' ? getFreeTalkVoiceExampleList : null,
};`,
    sandbox
  );

  return {
    prompts: sandbox.__cupidExports,
    core: sandbox.CupidFreeTalkCore || {},
    outings: sandbox.CupidGalleryOutings || {},
  };
}

function extractCommonClientItems(rt) {
  const { prompts, core, outings } = rt;
  const items = [];

  const addSectionedCommon = ({ group, promptKey, label, description, sourceFile, notes = '', sectionDefs, langs = CUPID_LANGS, applyFallback = false }) => {
    const { rawLangs, legacyKeys, legacySections } = buildSectionedLangMap(sectionDefs, langs);
    if (!Object.keys(rawLangs).length) return;
    const final = applyFallback ? fillFallbackLangs(rawLangs, langs) : { langs: rawLangs, fallbackLangs: [] };
    items.push(makeItem({
      scope: 'common',
      group,
      promptKey,
      label,
      description,
      field: promptKey,
      langs: final.langs,
      fallbackLangs: final.fallbackLangs,
      legacyKeys,
      legacySections,
      sourceFile,
      notes,
    }));
  };

  addSectionedCommon({
    group: 'common.client.main',
    promptKey: 'client.koreanStyle',
    label: '언어 품질 · 번역투 차단 · 말투 통합',
    description: '출력 언어 품질, 번역투 방지, 인물별 원어민 문체, 한국어 반말 규칙 ([섹션] 제목 유지).',
    sourceFile: 'assets/js/prompts.js',
    notes: '대괄호 [섹션] 제목을 유지해 주세요. [한국어 반말·말투]는 한국어 전용입니다.',
    sectionDefs: [
      { legacyKey: 'client.languageQualityGuard', koHeader: '언어 품질 가드', enHeader: 'Language Quality Guard', getText: (l) => prompts.getLanguageQualityGuard(l) },
      { legacyKey: 'client.nativeAntiTranslationGuard', koHeader: '번역투 차단', enHeader: 'Anti-Translation Guard', getText: (l) => prompts.getNativeAntiTranslationGuard(l) },
      { legacyKey: 'client.nativeStylePolishGuard', koHeader: '원어민 문체', enHeader: 'Native Style Polish', getText: (l) => prompts.getNativeStylePolishGuard(l, 'Seoyeon', '') || (l === 'ko' ? String(KO_DEFAULTS['cupid.client.nativeStylePolishGuard'] || '') : '') },
      { legacyKey: 'client.koreanBanmalRule', koHeader: '한국어 반말·말투', enHeader: 'Korean Banmal Rule', langs: ['ko'], getText: (l) => prompts.buildCupidKoreanBanmalRule(l, '{charName}') },
    ],
  });

  addSectionedCommon({
    group: 'common.client.main',
    promptKey: 'client.dialogueAndAgency',
    label: '주도성 · 짧은 입력 · 감정 스펙트럼 통합',
    description: '본편/갤러리 공통 인물 주도성, 짧은 계속 신호, 감정 스펙트럼, FreeTalk 코어 주도성 지침 ([섹션] 제목 유지).',
    sourceFile: 'assets/js/prompts.js + assets/js/freetalk-core.js',
    notes: '대괄호 [섹션] 제목을 유지해 주세요.',
    sectionDefs: [
      { legacyKey: 'client.livingInitiativeCore', koHeader: '인물 주도성 코어', enHeader: 'Living Initiative Core', getText: (l) => prompts.buildCupidLivingInitiativeCore(l) },
      { legacyKey: 'client.lowInformationContinuationRule', koHeader: '짧은 계속 입력', enHeader: 'Low-Info Continuation', getText: (l) => prompts.buildCupidLowInformationContinuationRule('...', l) },
      { legacyKey: 'client.emotionalRangeRule', koHeader: '감정 스펙트럼', enHeader: 'Emotional Range', getText: (l) => prompts.buildCupidEmotionalRangeRule(l) },
      { legacyKey: 'client.core.characterAgencyRule', koHeader: 'FreeTalk 주도성', enHeader: 'Character Agency Rule', getText: (l) => core.buildCharacterAgencyRule(l) },
      { legacyKey: 'client.core.characterAgencyTurnRule', koHeader: 'FreeTalk 턴 주도성', enHeader: 'Character Agency Turn Rule', getText: (l) => core.buildCharacterAgencyTurnRule(l) },
    ],
  });

  addSectionedCommon({
    group: 'common.client.main',
    promptKey: 'client.adultRomance',
    label: '성인 친밀 · 발성 · 카메라 · 유혹 로맨스 통합',
    description: '합의된 성인 역할극, 발성/호흡, 3인칭 카메라, 4일차 유혹 로맨스, 갤러리 히로인 대비 ([섹션] 제목 유지).',
    sourceFile: 'assets/js/prompts.js',
    notes: '대괄호 [섹션] 제목을 유지해 주세요.',
    sectionDefs: [
      { legacyKey: 'client.adultVocalizationRule', koHeader: '성인 발성·호흡', enHeader: 'Adult Vocalization', getText: (l) => prompts.buildCupidAdultVocalizationRule(l) },
      { legacyKey: 'client.consensualAdultRoleplayRule', koHeader: '합의된 성인 역할극', enHeader: 'Consensual Adult Roleplay', getText: (l) => prompts.buildCupidConsensualAdultRoleplayRule(l) },
      {
        legacyKey: 'client.thirdPersonAdultCameraRule',
        koHeader: '3인칭 성인 카메라',
        enHeader: 'Third-Person Adult Camera',
        getText: (l) => {
          const full = String(prompts.buildCupidThirdPersonAdultCameraRule(l) || '');
          const subMarker = String(prompts.buildCupidConsensualAdultRoleplayRule(l) || '').trim();
          const cutIdx = subMarker ? full.indexOf(subMarker) : -1;
          return (cutIdx > 0 ? full.slice(0, cutIdx) : full).trim();
        },
      },
      { legacyKey: 'client.temptationRomanceGuidance', koHeader: '유혹·로맨스 가이던스', enHeader: 'Temptation Romance Guidance', getText: (l) => prompts.buildCupidTemptationRomanceGuidance(l) },
      { legacyKey: 'client.temptationSceneCanonRule', koHeader: '유혹 장면 정본', enHeader: 'Temptation Scene Canon', getText: (l) => prompts.buildCupidTemptationSceneCanonRule(l) },
      {
        legacyKey: 'client.galleryAdultCharacterContrast',
        koHeader: '갤러리 히로인 대비',
        enHeader: 'Gallery Character Contrast',
        getText: (l) => {
          const src = prompts.CUPID_GALLERY_ADULT_CHARACTER_CONTRAST || {};
          return l === 'ko' ? (src.ko || '') : (src[l] || src.en || '');
        },
      },
    ],
  });

  const sharedMap = {};
  for (const lang of CUPID_LANGS) {
    try {
      const val = prompts.getCupidSharedCastKnowledge(lang, '', prompts.getPromptData(lang));
      if (typeof val === 'string' && val.trim()) sharedMap[lang] = val;
    } catch {}
  }
  if (Object.keys(sharedMap).length) {
    items.push(makeItem({
      scope: 'common',
      group: 'common.client.main',
      promptKey: 'client.sharedCastKnowledge',
      label: '공유 인물 정보 블록 (getCupidSharedCastKnowledge)',
      description: '현재 등장인물이 공유하는 학교 인물 배경 (1:1 난입 금지 포함)',
      field: 'sharedCastKnowledge',
      langs: sharedMap,
      sourceFile: 'assets/js/prompts.js',
    }));
  }

  addSectionedCommon({
    group: 'common.client.core',
    promptKey: 'client.galleryAndEvents',
    label: '갤러리 장면 전환 · 갈등 여파 · 사건 · 외출 통합',
    description: '갤러리 장면 전환, 갈등 여파, 관계 사건(daily/conflict/crisis), 외출 런타임 템플릿 ([섹션] 제목 유지).',
    sourceFile: 'assets/js/freetalk-core.js + assets/js/gallery-outings.js',
    notes: '대괄호 [섹션] 제목과 {summary}, {charName}, {evidence}, {placeName}, {placeHint} 치환자를 유지해 주세요.',
    sectionDefs: [
      { legacyKey: 'client.core.gallerySceneTransitionTurnRule', koHeader: '갤러리 자유 장면 전환', enHeader: 'Gallery Scene Transition', getText: (l) => core.buildGallerySceneTransitionTurnRule(l) },
      { legacyKey: 'client.core.relationshipAftermath', koHeader: '갈등 여파 잔존', enHeader: 'Relationship Aftermath', getText: (l) => core.buildRelationshipAftermathBlock({ lang: l, state: { active: true, remainingTurns: 3, category: 'conflict', severity: 'low', summary: '{summary}' } }) },
      { legacyKey: 'client.core.galleryIncident.daily', koHeader: '갤러리 사건: 일상', enHeader: 'Gallery Incident: daily', getText: (l) => core.buildGalleryIncidentRuntimeBlock({ lang: l, characterName: '{charName}', state: { recentIncidents: [] }, plan: { category: 'daily', evidence: ['{evidence}'] } }) },
      { legacyKey: 'client.core.galleryIncident.conflict', koHeader: '갤러리 사건: 갈등', enHeader: 'Gallery Incident: conflict', getText: (l) => core.buildGalleryIncidentRuntimeBlock({ lang: l, characterName: '{charName}', state: { recentIncidents: [] }, plan: { category: 'conflict', evidence: ['{evidence}'] } }) },
      { legacyKey: 'client.core.galleryIncident.crisis', koHeader: '갤러리 사건: 위기', enHeader: 'Gallery Incident: crisis', getText: (l) => core.buildGalleryIncidentRuntimeBlock({ lang: l, characterName: '{charName}', state: { recentIncidents: [] }, plan: { category: 'crisis', evidence: ['{evidence}'] } }) },
      { legacyKey: 'client.gallery.outingRuntimeTemplate', koHeader: '외출 데이트 런타임', enHeader: 'Outing Runtime Template', getText: (l) => outings.buildOutingRuntimeBlock({ lang: l, characterName: '{charName}', place: { names: { [l]: '{placeName}' }, hints: { [l]: '{placeHint}' } }, birthday: false }) },
    ],
  });

  return items;
}

async function extractServerCommonItems() {
  if (!fs.existsSync(HAREM_ROOT)) return [];
  const { buildOpenRouterWorkerVmSource } = require(path.join(HAREM_ROOT, 'scripts/helpers/openrouter-worker-test-loader.cjs'));
  const affinityMod = await import(pathToFileURL(path.join(HAREM_ROOT, 'assets/js/affinity-decision.js')).href);
  const inputInterpMod = await import(pathToFileURL(path.join(HAREM_ROOT, 'assets/js/input-interpretation.js')).href);
  const exprCriteriaMod = await import(pathToFileURL(path.join(HAREM_ROOT, 'assets/js/expression-criteria.js')).href);
  const polishMod = await import(pathToFileURL(path.join(HAREM_ROOT, 'assets/js/korean-room-polish.js')).href);

  const code = buildOpenRouterWorkerVmSource(HAREM_ROOT);
  const sandbox = {
    URL, URLSearchParams, Headers, Request, Response, TextEncoder, TextDecoder,
    crypto: globalThis.crypto, AbortController: globalThis.AbortController,
    fetch: async () => { throw new Error('offline'); },
    console, setTimeout, clearTimeout, Date, Math, JSON,
  };
  vm.runInNewContext(
    `${code}
globalThis.__cupidServerHelpers = {
  buildCupidNativeQualityGuard: typeof buildCupidNativeQualityGuard === 'function' ? buildCupidNativeQualityGuard : null,
  buildRoleplayAgencyGuard: typeof buildRoleplayAgencyGuard === 'function' ? buildRoleplayAgencyGuard : null,
};`,
    sandbox
  );
  const h = sandbox.__cupidServerHelpers;
  const items = [];

  const proseRaw = {
    ko: [
      `=== [원어민 문체·품질] ===\n${String(KO_DEFAULTS['server.cupidNativeQualityGuard'] || '').trim()}`,
      `=== [한국어 호흡·구어체·감각] ===\n${String(KO_DEFAULTS['server.koreanRoleplayStyleRules'] || polishMod.DEEPSEEK_KOREAN_ROLEPLAY_STYLE_RULES || '').trim()}`,
    ].join('\n\n'),
  };
  for (const lang of CUPID_LANGS) {
    if (lang === 'ko') continue;
    proseRaw[lang] = `=== [Native Quality Guard] ===\n${String(h.buildCupidNativeQualityGuard([], { appType: 'cupid', outputLanguage: lang }) || '').trim()}`;
  }
  const proseFilled = fillFallbackLangs(proseRaw);
  items.push(makeItem({
    scope: 'common',
    category: 'server',
    group: 'common.server',
    promptKey: 'server.cupidProseAndQuality',
    label: 'Cupid 원어민 문체 · 한국어 스타일 통합 가드',
    description: 'openrouter-worker의 9개국어 원어민 문체 가드와 한국어 호흡·구어체 규칙 ([섹션] 제목 유지).',
    field: 'cupidProseAndQuality',
    langs: proseFilled.langs,
    fallbackLangs: proseFilled.fallbackLangs,
    legacyKeys: ['server.cupidNativeQualityGuard', 'server.koreanRoleplayStyleRules'],
    legacySections: {
      'server.cupidNativeQualityGuard': '[원어민 문체·품질]',
      'server.koreanRoleplayStyleRules': '[한국어 호흡·구어체·감각]',
    },
    notes: '대괄호 [섹션] 제목을 유지해 주세요. [한국어 호흡·구어체·감각]은 한국어 전용입니다.',
    sourceFile: '../harem/assets/js/openrouter-worker.js',
  }));

  const makeMultilingualCupidServer = ({ promptKey, label, description, field, rawEn, sourceFile, notes = '', legacyKeys = [], legacySections = null }) => {
    const filled = fillFallbackLangs({
      ko: String(KO_DEFAULTS[promptKey] || ''),
      en: String(rawEn || ''),
    });
    return makeItem({
      scope: 'common',
      category: 'server',
      group: 'common.server',
      promptKey,
      label,
      description,
      field,
      langs: filled.langs,
      fallbackLangs: filled.fallbackLangs,
      legacyKeys,
      legacySections,
      sourceFile,
      notes,
    });
  };

  items.push(makeMultilingualCupidServer({
    promptKey: 'server.cupidStoryDecisionRules',
    label: 'Cupid 스토리 호감도 판정 규칙 (CUPID_STORY_DECISION_RULES)',
    description: '본편/갤러리 호감도 평가 모델이 매 턴 유저 입력에 따른 호감도(-20..+3) 변화를 채점하는 루브릭',
    field: 'cupidStoryDecisionRules',
    rawEn: affinityMod.CUPID_STORY_DECISION_RULES,
    sourceFile: '../harem/assets/js/affinity-decision.js',
  }));

  items.push(makeMultilingualCupidServer({
    promptKey: 'server.roleplayAgencyGuard',
    label: '캐릭터 주도성·존재감 가드 (roleplayAgencyGuard)',
    description: '현재 장면에 실재하는 인물 시점 유지·무음 속마음 독심 금지·행위별 동의 판단 서버 가드',
    field: 'roleplayAgencyGuard',
    rawEn: h.buildRoleplayAgencyGuard({ appType: 'cupid', outputLanguage: 'en' }, []),
    sourceFile: '../harem/assets/js/openrouter-worker.js',
  }));

  const inputFilled = fillFallbackLangs({
    ko: [
      `=== [입력 현실 판정] ===\n${String(KO_DEFAULTS['server.inputInterpretationRules'] || '').trim()}`,
      `=== [입력 효과 판정] ===\n${String(KO_DEFAULTS['server.inputEffectRules'] || '').trim()}`,
    ].join('\n\n'),
    en: [
      `=== [Input Interpretation Rules] ===\n${String(inputInterpMod.INPUT_INTERPRETATION_RULES || '').trim()}`,
      `=== [Input Effect Rules] ===\n${String(inputInterpMod.INPUT_EFFECT_RULES || '').trim()}`,
    ].join('\n\n'),
  });
  items.push(makeItem({
    scope: 'common',
    category: 'server',
    group: 'common.server',
    promptKey: 'server.inputAuthorityRules',
    label: '유저 입력 현실 · 상태 효과 판정 통합 규칙',
    description: '물리·현실 해석과 최면·약물·강제 조작 효과 판정 규칙 ([섹션] 제목 유지).',
    field: 'inputAuthorityRules',
    langs: inputFilled.langs,
    fallbackLangs: inputFilled.fallbackLangs,
    legacyKeys: ['server.inputInterpretationRules', 'server.inputEffectRules'],
    legacySections: {
      'server.inputInterpretationRules': '[입력 현실 판정]',
      'server.inputEffectRules': '[입력 효과 판정]',
    },
    notes: '대괄호 [섹션] 제목을 유지해 주세요.',
    sourceFile: '../harem/assets/js/input-interpretation.js',
  }));

  const koExprJson = KO_DEFAULTS['server.expressionCriteria'] && typeof KO_DEFAULTS['server.expressionCriteria'] === 'object'
    ? JSON.stringify(KO_DEFAULTS['server.expressionCriteria'], null, 2)
    : '';
  const exprFilled = fillFallbackLangs({
    ko: koExprJson,
    en: JSON.stringify(exprCriteriaMod.EXPRESSION_CRITERIA || {}, null, 2),
  });
  items.push(makeItem({
    scope: 'common',
    category: 'server',
    group: 'common.server',
    promptKey: 'server.expressionCriteria',
    label: '표정 분류 기준 목록 (EXPRESSION_CRITERIA)',
    description: '대화 완료 후 최종 표정 코드를 선택하는 모델에 전달되는 75종 표정별 판정 기준(JSON 객체)',
    field: 'expressionCriteria',
    langs: exprFilled.langs,
    fallbackLangs: exprFilled.fallbackLangs,
    sourceFile: '../harem/assets/js/expression-criteria.js',
    notes: '유효한 JSON 객체({"표정코드": "설명"}) 형식을 유지하세요.',
  }));

  return items;
}

const CHAR_META = [
  { id: 'Seoyeon', koName: '서연', enName: 'Seoyeon', outingKey: 'seyoun', hasGallery: true },
  { id: 'Yuna', koName: '유나', enName: 'Yuna', outingKey: 'yuna', hasGallery: true },
  { id: 'Dain', koName: '다인', enName: 'Dain', outingKey: 'dain', hasGallery: true },
  { id: 'Teacher', koName: '담임선생님', enName: 'Homeroom Teacher', outingKey: 'teacher', hasGallery: true },
  { id: 'Nurse', koName: '보건선생님', enName: 'Health Teacher', outingKey: 'nurse', hasGallery: true },
  { id: 'Haeun', koName: '하은', enName: 'Haeun', outingKey: '', hasGallery: false },
];

function resolveLocalizedCharLookup(pd, section, meta, lang) {
  const map = pd?.[section];
  if (!map || typeof map !== 'object') return '';
  if (map[meta.id] !== undefined) return map[meta.id];
  if (lang === 'ko' && map[meta.koName] !== undefined) return map[meta.koName];
  if (map[meta.enName] !== undefined) return map[meta.enName];
  const idx = CHAR_META.findIndex((m) => m.id === meta.id);
  const keys = Object.keys(map);
  if (idx >= 0 && keys[idx] && typeof map[keys[idx]] !== 'undefined') return map[keys[idx]];
  return '';
}

function extractIndividualCharacters(rt) {
  const { prompts } = rt;
  const items = [];
  const promptDataByLang = Object.fromEntries(CUPID_LANGS.map((l) => [l, prompts.getPromptData(l)]));

  for (const meta of CHAR_META) {
    const readAddressing = (l) => {
      const direct = prompts.getLocalizedAddressingGuideline(l, meta.id, '');
      if (typeof direct === 'string' && direct.trim()) return direct;
      const lookedUp = resolveLocalizedCharLookup(promptDataByLang[l], 'addressingGuidelines', meta, l);
      if (typeof lookedUp === 'string' && lookedUp.trim()) return lookedUp;
      if (l === 'ko') return '호감도와 관계 변화에 따라 사용자를 자연스럽게 부르세요.';
      if (l === 'en') return 'Address the user naturally based on affinity and relationship.';
      return '';
    };
    const sectionDefs = [
      { legacyKey: `character.${meta.id}.personality`, koHeader: '기본 성격·배경', enHeader: 'Personality', getText: (l) => resolveLocalizedCharLookup(promptDataByLang[l], 'personalities', meta, l) },
      { legacyKey: `character.${meta.id}.interaction`, koHeader: '대화·상호작용', enHeader: 'Interaction', getText: (l) => resolveLocalizedCharLookup(promptDataByLang[l], 'interactionGuidelines', meta, l) },
      { legacyKey: `character.${meta.id}.relationship`, koHeader: '관계 전개', enHeader: 'Relationship', getText: (l) => resolveLocalizedCharLookup(promptDataByLang[l], 'relationshipGuidelines', meta, l) },
      { legacyKey: `character.${meta.id}.style`, koHeader: '서술·말투 스타일', enHeader: 'Style', getText: (l) => resolveLocalizedCharLookup(promptDataByLang[l], 'styleGuidelines', meta, l) },
      { legacyKey: `character.${meta.id}.general`, koHeader: '일반 지시사항', enHeader: 'General', getText: (l) => resolveLocalizedCharLookup(promptDataByLang[l], 'generalInstructions', meta, l) },
      { legacyKey: `character.${meta.id}.addressing`, koHeader: '호칭 규칙', enHeader: 'Addressing', getText: readAddressing },
      { legacyKey: `character.${meta.id}.outfitGuard`, koHeader: '복장 가드', enHeader: 'Outfit Guard', getText: (l) => prompts.getCharacterOutfitGuard(l, meta.id, meta.koName) },
      { legacyKey: `character.${meta.id}.canonGuard`, koHeader: '정본 가드', enHeader: 'Canon Guard', getText: (l) => prompts.getCupidCharacterCanonGuard(l, meta.id, meta.koName) },
      { legacyKey: `character.${meta.id}.adultIntimacy`, koHeader: '본편 성인 성향', enHeader: 'School Adult Intimacy', getText: (l) => prompts.getCupidCharacterAdultIntimacy(meta.id, meta.koName, l, 'school') },
      {
        legacyKey: `character.${meta.id}.voiceExamples`,
        koHeader: '말투 예시 JSON',
        enHeader: 'Voice Examples JSON',
        getText: (l) => {
          const list = prompts.getFreeTalkVoiceExampleList(l, meta.id, meta.koName);
          return Array.isArray(list) && list.length ? JSON.stringify(list, null, 2) : '';
        },
      },
    ];
    const activeSectionDefs = sectionDefs.filter((def) => CUPID_LANGS.some((l) => {
      try { return Boolean(String(def.getText(l) || '').trim()); } catch { return false; }
    }));
    const { rawLangs, legacyKeys, legacySections } = buildSectionedLangMap(activeSectionDefs, CUPID_LANGS);
    if (!Object.keys(rawLangs).length) continue;
    const filled = fillFallbackLangs(rawLangs);
    items.push(makeItem({
      scope: 'individual',
      category: 'characters',
      group: 'individual.characters',
      promptKey: `character.${meta.id}.profile`,
      label: `${meta.koName} (${meta.id}) · 통합 프로필`,
      description: `${meta.koName} 본편 성격·상호작용·관계·말투·호칭·복장/정본 가드·성인성향·예시 대사 통합 ([섹션] 제목 유지).`,
      entityId: meta.id,
      entityLabel: meta.koName,
      field: 'profile',
      langs: filled.langs,
      fallbackLangs: filled.fallbackLangs,
      legacyKeys,
      legacySections,
      sourceFile: 'assets/js/prompts.js',
      notes: '대괄호 [섹션] 제목과 [말투 예시 JSON] 배열 형식을 유지해 주세요.',
    }));
  }
  return items;
}

function extractIndividualGallery(rt) {
  const { prompts, outings } = rt;
  const items = [];

  for (const meta of CHAR_META) {
    if (!meta.hasGallery) continue;
    const sectionDefs = [
      {
        legacyKey: `gallery.${meta.id}.adultIntimacy`,
        koHeader: '갤러리 성인 친밀',
        enHeader: 'Gallery Adult Intimacy',
        getText: (l) => prompts.getCupidCharacterAdultIntimacy(meta.id, meta.koName, l, 'gallery'),
      },
    ];
    const places = meta.outingKey && typeof outings.getPlaces === 'function' ? (outings.getPlaces(meta.outingKey) || []) : [];
    for (const place of places) {
      sectionDefs.push({
        legacyKey: `outing.${meta.outingKey}.${place.id}`,
        koHeader: `외출: ${place.id}`,
        enHeader: `Outing: ${place.id}`,
        getText: (l) => String(place?.hints?.[l] || ''),
      });
    }
    const { rawLangs, legacyKeys, legacySections } = buildSectionedLangMap(sectionDefs, CUPID_LANGS);
    if (!Object.keys(rawLangs).length) continue;
    const filled = fillFallbackLangs(rawLangs);
    items.push(makeItem({
      scope: 'individual',
      category: 'gallery',
      group: 'individual.gallery',
      promptKey: `gallery.${meta.id}.profile`,
      label: `[갤러리·외출] ${meta.koName} (${meta.id}) · 통합 프로필`,
      description: `${meta.koName} 갤러리 성인 친밀 성향과 외출 장소(${places.map((p) => p?.names?.ko || p.id).join('·')}) 힌트 통합 ([섹션] 제목 유지).`,
      entityId: meta.id,
      entityLabel: meta.koName,
      field: 'galleryProfile',
      langs: filled.langs,
      fallbackLangs: filled.fallbackLangs,
      legacyKeys,
      legacySections,
      sourceFile: 'assets/js/prompts.js + assets/js/gallery-outings.js',
      notes: '대괄호 [섹션] 제목([갤러리 성인 친밀], [외출: <id>])을 유지해 주세요.',
    }));
  }

  return items;
}

function extractIndividualScenes() {
  const items = [];
  const scenDir = path.join(ROOT, 'assets/js/scenario');
  const dayFiles = fs.readdirSync(scenDir).filter((f) => /^day.*\.js$/.test(f)).sort();

  const freeTalkNodes = [];
  for (const fileName of dayFiles) {
    const src = fs.readFileSync(path.join(scenDir, fileName), 'utf8');
    // scenario day*.js defines SCENARIO["day..."] = { ... }
    const sCtx = { SCENARIO: {}, window: {}, console };
    sCtx.window = sCtx;
    vm.runInNewContext(src, sCtx);
    const scenMap = sCtx.SCENARIO || {};
    const dayKey = fileName.replace(/\.js$/, '');
    const nodes = scenMap[dayKey] || Object.values(scenMap)[0] || {};
    for (const [nodeId, node] of Object.entries(nodes)) {
      if (node && (node.type === 'free_talk' || node.type === 'group_free_talk')) {
        freeTalkNodes.push({ dayKey, nodeId, type: node.type });
      }
    }
  }

  // Load all 9 i18n day*.json files
  const i18nByLangAndDay = {};
  for (const lang of CUPID_LANGS) {
    i18nByLangAndDay[lang] = {};
    for (const fileName of dayFiles) {
      const dayKey = fileName.replace(/\.js$/, '');
      const jsonPath = path.join(ROOT, 'assets/js/i18n', lang, `${dayKey}.json`);
      if (fs.existsSync(jsonPath)) {
        i18nByLangAndDay[lang][dayKey] = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      }
    }
  }

  for (const { dayKey, nodeId, type } of freeTalkNodes) {
    let koSpeaker = '';
    for (const lang of CUPID_LANGS) {
      const e = i18nByLangAndDay[lang]?.[dayKey]?.[nodeId];
      if (lang === 'ko' && e?.name) { koSpeaker = e.name; break; }
    }
    const sectionDefs = [];
    const hasCtx = CUPID_LANGS.some((l) => Boolean(i18nByLangAndDay[l]?.[dayKey]?.[nodeId]?.context?.trim()));
    const hasPer = CUPID_LANGS.some((l) => Boolean(i18nByLangAndDay[l]?.[dayKey]?.[nodeId]?.personality?.trim()));
    if (hasCtx) {
      sectionDefs.push({
        legacyKey: `scene.${nodeId}.context`,
        koHeader: '장면 상황',
        enHeader: 'Scene Context',
        getText: (l) => i18nByLangAndDay[l]?.[dayKey]?.[nodeId]?.context || '',
      });
    }
    if (hasPer) {
      sectionDefs.push({
        legacyKey: `scene.${nodeId}.personality`,
        koHeader: '인물 태도',
        enHeader: 'Scene Personality',
        getText: (l) => i18nByLangAndDay[l]?.[dayKey]?.[nodeId]?.personality || '',
      });
    }
    const { rawLangs, legacyKeys, legacySections } = buildSectionedLangMap(sectionDefs, CUPID_LANGS);
    if (!Object.keys(rawLangs).length) continue;
    const kindBadge = type === 'group_free_talk' ? '그룹' : '1:1';
    const speakerLabel = koSpeaker ? ` · ${koSpeaker}` : '';
    items.push(makeItem({
      scope: 'individual',
      category: 'scenes',
      group: 'individual.scenes',
      promptKey: `scene.${nodeId}`,
      label: `[${dayKey}] ${nodeId}${speakerLabel} (${kindBadge})`,
      description: `${dayKey} 자유대화 노드 ${nodeId}의 장면 상황·인물 태도 통합 ([섹션] 제목 유지).`,
      entityId: nodeId,
      entityLabel: koSpeaker || nodeId,
      field: 'scene',
      langs: rawLangs,
      legacyKeys,
      legacySections,
      sourceFile: `assets/js/i18n/*/${dayKey}.json`,
      notes: '대괄호 [장면 상황] / [인물 태도] 제목을 유지해 주세요.',
    }));
  }

  // Haeun 6 stages from FreeTalkSystem.js -> 1 unified card
  const ftsSrc = fs.readFileSync(path.join(ROOT, 'assets/js/modules/FreeTalkSystem.js'), 'utf8');
  const hIdx = ftsSrc.indexOf('_getHaeunStageGuidance(');
  if (hIdx >= 0) {
    const stagesMarker = ftsSrc.indexOf('const STAGES = {', hIdx);
    const openBrace = stagesMarker >= 0 ? ftsSrc.indexOf('{', stagesMarker) : -1;
    let closeBrace = -1;
    if (openBrace >= 0) {
      let depth = 0, inStr = null, esc = false;
      for (let i = openBrace; i < ftsSrc.length; i++) {
        const ch = ftsSrc[i];
        if (esc) { esc = false; continue; }
        if (inStr) { if (ch === '\\') esc = true; else if (ch === inStr) inStr = null; continue; }
        if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
        if (ch === '{') depth++;
        else if (ch === '}') { depth--; if (depth === 0) { closeBrace = i; break; } }
      }
    }
    if (openBrace >= 0 && closeBrace > openBrace) {
      const snippet = `var STAGES = ${ftsSrc.slice(openBrace, closeBrace + 1)};`;
      const hCtx = {};
      vm.runInNewContext(snippet, hCtx);
      const sectionDefs = Object.entries(hCtx.STAGES || {}).map(([stageKey, langMap]) => ({
        legacyKey: `haeunStage.${stageKey}`,
        koHeader: stageKey,
        enHeader: stageKey,
        getText: (l) => String(langMap?.[l] || ''),
      }));
      const { rawLangs, legacyKeys, legacySections } = buildSectionedLangMap(sectionDefs, CUPID_LANGS);
      if (Object.keys(rawLangs).length) {
        items.push(makeItem({
          scope: 'individual',
          category: 'scenes',
          group: 'individual.scenes',
          promptKey: 'haeunStages',
          label: '[하은 서사 단계] 전체 6단계 가이던스 통합',
          description: '하은 루트 전체 서사 단계(cheer·notice·waver·guilt·decide·misunderstanding) 통합 ([단계] 제목 유지).',
          entityId: 'Haeun',
          entityLabel: '하은',
          field: 'haeunStages',
          langs: rawLangs,
          legacyKeys,
          legacySections,
          sourceFile: 'assets/js/modules/FreeTalkSystem.js',
          notes: '대괄호 [cheer]/[notice]/[waver]/[guilt]/[decide]/[misunderstanding] 제목과 {R} 치환자를 유지해 주세요.',
        }));
      }
    }
  }

  return items;
}

async function main() {
  const outPath = parseOutArg();
  const rt = loadCupidRuntime();
  const items = [
    ...extractCommonClientItems(rt),
    ...(await extractServerCommonItems()),
    ...extractIndividualCharacters(rt),
    ...extractIndividualGallery(rt),
    ...extractIndividualScenes(),
  ];

  const catalog = {
    app: 'cupid',
    generatedAt: new Date().toISOString(),
    categories: [
      { id: 'characters', label: '💕 히로인·교사 (6인)', description: '서연·유나·다인·담임선생님·보건선생님·하은 6인의 본편 통합 프로필(성격·상호작용·관계·호칭·복장/정본 가드·성인성향·말투 예시)입니다.' },
      { id: 'gallery', label: '🖼️ 갤러리·외출', description: '퍼펙트 엔딩 이후 해금되는 갤러리 히로인별 성인 친밀 프로필 + 외출 데이트 장소 4곳 통합(5개)입니다.' },
      { id: 'scenes', label: '📖 스토리 노드', description: 'day1~day5 본편 시나리오 자유대화 노드의 상황·태도 통합(노드당 1개)과 하은 루트 전체 서사 단계 통합(1개)입니다.' },
      { id: 'common_client', label: '🧩 클라이언트 공용', description: 'Cupid 클라이언트의 공용 규칙(언어·주도성·성인 로맨스·공유 인물·갤러리/사건/외출)을 주제별로 묶었습니다.' },
      { id: 'server', label: '⚙️ 서버 공용', description: 'openrouter-worker 및 판정 워커가 Cupid 9개국어 응답·호감도·표정·입력 판정에 적용하는 서버 공용 규칙입니다.' },
    ],
    groups: [
      { id: 'individual.characters', category: 'characters', scope: 'individual', label: '캐릭터 통합 프로필 (6인)', description: '서연·유나·다인·담임·보건·하은 각 인물의 성격·대화·관계·말투·호칭·복장/정본·성인성향·말투 예시를 한 카드로 관리합니다.' },
      { id: 'individual.gallery', category: 'gallery', scope: 'individual', label: '갤러리·외출 통합 (5인)', description: '히로인별 갤러리 성인 반응 프로필과 외출 데이트 장소 4곳의 분위기 힌트를 한 카드로 관리합니다.' },
      { id: 'individual.scenes', category: 'scenes', scope: 'individual', label: '시나리오 자유대화 노드 (노드별 통합 + 하은 단계)', description: 'day1~day5 시나리오 자유대화 노드별 상황/태도와 하은 루트 전체 서사 단계를 관리합니다.' },
      { id: 'common.client.main', category: 'common_client', scope: 'common', label: '공용 역할극·문체·성인 규칙', description: '언어/번역투 차단, 인물 주도성/감정 스펙트럼, 성인 로맨스/유혹, 공유 인물 정보를 제어합니다.' },
      { id: 'common.client.core', category: 'common_client', scope: 'common', label: '갤러리 사건·전환·외출 공용', description: '갤러리 장면 전환·갈등 여파·관계 사건(daily/conflict/crisis)·외출 런타임 템플릿을 제어합니다.' },
      { id: 'common.server', category: 'server', scope: 'common', label: '서버(OpenRouter) 공용 규칙', description: 'openrouter-worker의 원어민 문체 가드·호감도/입력/표정 판정 규칙을 제어합니다.' },
    ],
    counts: {
      total: items.length,
      common: items.filter((i) => i.scope === 'common').length,
      individual: items.filter((i) => i.scope === 'individual').length,
    },
    items,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2), 'utf8');
  console.log(JSON.stringify({ app: catalog.app, outPath, counts: catalog.counts }));
}

main().catch((error) => {
  console.error(error?.stack || error?.message || String(error));
  process.exitCode = 1;
});
