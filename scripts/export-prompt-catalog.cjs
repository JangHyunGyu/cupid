'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..');
const HAREM_ROOT = path.resolve(ROOT, '../harem');
const CUPID_LANGS = ['ko', 'en', 'es', 'ja', 'fr', 'de', 'pt', 'zh', 'zh-tw'];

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

function makeItem({
  scope,
  group,
  promptKey,
  label,
  description = '',
  entityId = '',
  field = '',
  langs = {},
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
  return {
    id: `${scope}|${promptKey}`,
    scope,
    group,
    promptKey,
    label,
    description,
    entityId,
    field,
    langs: cleanLangs,
    availableLangs,
    placeholders: extractPlaceholders(Object.values(cleanLangs)),
    sourceFile,
    notes,
  };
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

  const addPerLang = (group, promptKey, label, description, sourceFile, fn, langs = CUPID_LANGS, notes = '') => {
    const map = {};
    for (const lang of langs) {
      try {
        const val = fn(lang);
        if (typeof val === 'string' && val.trim()) map[lang] = val;
      } catch {
        // ignore missing locale
      }
    }
    if (!Object.keys(map).length) return;
    items.push(makeItem({ scope: 'common', group, promptKey, label, description, field: promptKey, langs: map, sourceFile, notes }));
  };

  // common.client.main (prompts.js)
  addPerLang('common.client.main', 'client.languageQualityGuard', '언어 품질 가드 (languageQualityGuard)', '출력 언어별 문장 품질 지침', 'assets/js/prompts.js', (l) => prompts.getLanguageQualityGuard(l));
  addPerLang('common.client.main', 'client.nativeAntiTranslationGuard', '번역투 차단 가드 (nativeAntiTranslationGuard)', '번역투 문장 방지 가드', 'assets/js/prompts.js', (l) => prompts.getNativeAntiTranslationGuard(l));
  addPerLang('common.client.main', 'client.nativeStylePolishGuard', '원어민 문체 가드 (nativeStylePolishGuard)', '원어민 말맛·호흡 다듬기 지침', 'assets/js/prompts.js', (l) => prompts.getNativeStylePolishGuard(l, 'Seoyeon', ''));
  addPerLang('common.client.main', 'client.livingInitiativeCore', '살아있는 인물 주도성 코어 (livingInitiativeCore)', '캐릭터 능동적 장면 주도 규칙', 'assets/js/prompts.js', (l) => prompts.buildCupidLivingInitiativeCore(l));
  addPerLang('common.client.main', 'client.lowInformationContinuationRule', '짧은 계속 입력 지침 (lowInformationContinuationRule)', '"...", "응" 등 짧은 입력 시 이어가기 규칙', 'assets/js/prompts.js', (l) => prompts.buildCupidLowInformationContinuationRule('...', l));
  addPerLang('common.client.main', 'client.emotionalRangeRule', '감정 스펙트럼 규칙 (emotionalRangeRule)', '캐릭터 감정 변화·표현 폭 지침', 'assets/js/prompts.js', (l) => prompts.buildCupidEmotionalRangeRule(l));
  addPerLang('common.client.main', 'client.adultVocalizationRule', '성인 장면 발성·호흡 규칙 (adultVocalizationRule)', '성인 친밀 장면의 대사·신음 자연스러움 지침', 'assets/js/prompts.js', (l) => prompts.buildCupidAdultVocalizationRule(l));
  addPerLang('common.client.main', 'client.consensualAdultRoleplayRule', '합의된 성인 역할극 규칙 (consensualAdultRoleplayRule)', '성인 친밀·성적 장면 서술 계약', 'assets/js/prompts.js', (l) => prompts.buildCupidConsensualAdultRoleplayRule(l));
  addPerLang('common.client.main', 'client.koreanBanmalRule', '한국어 반말·말투 규칙 (koreanBanmalRule)', '한국어 반말/존댓말 거리감 유지 지침', 'assets/js/prompts.js', (l) => prompts.buildCupidKoreanBanmalRule(l, '{charName}'), ['ko']);
  addPerLang('common.client.main', 'client.thirdPersonAdultCameraRule', '3인칭 성인 시점 카메라 규칙 (thirdPersonAdultCameraRule)', '본편 3인칭 시점·체온/접촉 서술 지침', 'assets/js/prompts.js', (l) => prompts.buildCupidThirdPersonAdultCameraRule(l));
  addPerLang('common.client.main', 'client.temptationRomanceGuidance', '유혹·로맨스 심화 가이던스 (temptationRomanceGuidance)', '유혹/친밀 이벤트 진행 가이던스', 'assets/js/prompts.js', (l) => prompts.buildCupidTemptationRomanceGuidance(l));
  addPerLang('common.client.main', 'client.temptationSceneCanonRule', '유혹 장면 정본 규칙 (temptationSceneCanonRule)', '유혹 씬 일관성 유지 규칙', 'assets/js/prompts.js', (l) => prompts.buildCupidTemptationSceneCanonRule(l));

  if (prompts.CUPID_GALLERY_ADULT_CHARACTER_CONTRAST) {
    items.push(makeItem({
      scope: 'common',
      group: 'common.client.main',
      promptKey: 'client.galleryAdultCharacterContrast',
      label: '갤러리 히로인 대비 성향 (GALLERY_ADULT_CHARACTER_CONTRAST)',
      description: '갤러리 성인 모드 시 5인 히로인의 대조적 반응 요약',
      field: 'galleryAdultCharacterContrast',
      langs: {
        ko: String(prompts.CUPID_GALLERY_ADULT_CHARACTER_CONTRAST.ko || ''),
        en: String(prompts.CUPID_GALLERY_ADULT_CHARACTER_CONTRAST.en || ''),
      },
      sourceFile: 'assets/js/prompts.js',
    }));
  }

  addPerLang('common.client.main', 'client.sharedCastKnowledge', '공유 인물 정보 블록 (getCupidSharedCastKnowledge)', '현재 등장인물이 공유하는 학교 인물 배경', 'assets/js/prompts.js', (l) => prompts.getCupidSharedCastKnowledge(l, '', prompts.getPromptData(l)));

  // common.client.core (freetalk-core.js)
  addPerLang('common.client.core', 'client.core.characterAgencyRule', 'FreeTalk 코어 주도성 규칙 (characterAgencyRule)', 'FreeTalkCore 캐릭터 주도성 기본 지침', 'assets/js/freetalk-core.js', (l) => core.buildCharacterAgencyRule(l));
  addPerLang('common.client.core', 'client.core.characterAgencyTurnRule', 'FreeTalk 턴 주도성 규칙 (characterAgencyTurnRule)', '턴 단위 주도권 유지 지침', 'assets/js/freetalk-core.js', (l) => core.buildCharacterAgencyTurnRule(l));
  addPerLang('common.client.core', 'client.core.gallerySceneTransitionTurnRule', '갤러리 자유 장면 전환 규칙 (gallerySceneTransitionTurnRule)', '갤러리 프리씬 장소·상황 전환 허용 지침', 'assets/js/freetalk-core.js', (l) => core.buildGallerySceneTransitionTurnRule(l));

  // Relationship aftermath template
  addPerLang(
    'common.client.core',
    'client.core.relationshipAftermath',
    '갈등 여파 잔존 규칙 (buildRelationshipAftermathBlock)',
    '최근 갈등/위기 이후 일정 턴 동안 유지되는 여파 지침',
    'assets/js/freetalk-core.js',
    (l) => core.buildRelationshipAftermathBlock({
      lang: l,
      state: { active: true, remainingTurns: 3, category: 'conflict', severity: 'low', summary: '{summary}' },
    })
  );

  // Gallery incidents (daily / conflict / crisis)
  for (const cat of ['daily', 'conflict', 'crisis']) {
    addPerLang(
      'common.client.core',
      `client.core.galleryIncident.${cat}`,
      `갤러리 관계 사건 (${cat}) (buildGalleryIncidentRuntimeBlock)`,
      `갤러리 ${cat} 관계 사건 발생 시 주입되는 런타임 규칙`,
      'assets/js/freetalk-core.js',
      (l) => core.buildGalleryIncidentRuntimeBlock({
        lang: l,
        characterName: '{charName}',
        state: { recentIncidents: [] },
        plan: { category: cat, evidence: ['{evidence}'] },
      })
    );
  }

  // common.client.gallery (gallery-outings.js)
  addPerLang(
    'common.client.gallery',
    'client.gallery.outingRuntimeTemplate',
    '외출 데이트 런타임 템플릿 (buildOutingRuntimeBlock)',
    '퍼펙트 엔딩 외출 장소 선택 시 주입되는 장면 규칙',
    'assets/js/gallery-outings.js',
    (l) => outings.buildOutingRuntimeBlock({
      lang: l,
      characterName: '{charName}',
      place: { names: { [l]: '{placeName}' }, hints: { [l]: '{placeHint}' } },
      birthday: false,
    })
  );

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

  const guardLangs = {};
  for (const lang of CUPID_LANGS) {
    guardLangs[lang] = String(h.buildCupidNativeQualityGuard([], { appType: 'cupid', outputLanguage: lang }) || '');
  }
  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.cupidNativeQualityGuard',
    label: 'Cupid 원어민 문체·응답 품질 가드 (cupidNativeQualityGuard)',
    description: 'openrouter-worker가 Cupid 모든 언어 응답에 삽입하는 원어민 문체 가드',
    field: 'cupidNativeQualityGuard',
    langs: guardLangs,
    sourceFile: '../harem/assets/js/openrouter-worker.js',
  }));

  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.cupidStoryDecisionRules',
    label: 'Cupid 스토리 호감도 판정 규칙 (CUPID_STORY_DECISION_RULES)',
    description: '본편/갤러리 호감도 결정 모델 루브릭',
    field: 'cupidStoryDecisionRules',
    langs: { '*': String(affinityMod.CUPID_STORY_DECISION_RULES || '') },
    sourceFile: '../harem/assets/js/affinity-decision.js',
  }));

  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.koreanRoleplayStyleRules',
    label: '한국어 원어민 호흡·구어체·감각 스타일 (DEEPSEEK_KOREAN_ROLEPLAY_STYLE_RULES)',
    description: 'DeepSeek/Gemma 한국어 응답 시 공통 주입되는 한국어 문체 규정',
    field: 'koreanRoleplayStyleRules',
    langs: { '*': String(polishMod.DEEPSEEK_KOREAN_ROLEPLAY_STYLE_RULES || '') },
    sourceFile: '../harem/assets/js/korean-room-polish.js',
  }));

  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.roleplayAgencyGuard',
    label: '캐릭터 주도성·존재감 가드 (roleplayAgencyGuard)',
    description: '현재 장면 주도성 서버 가드',
    field: 'roleplayAgencyGuard',
    langs: { '*': String(h.buildRoleplayAgencyGuard({ appType: 'cupid', outputLanguage: 'ko' }, []) || '') },
    sourceFile: '../harem/assets/js/openrouter-worker.js',
  }));

  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.inputInterpretationRules',
    label: '유저 입력 물리·현실 판정 규칙 (INPUT_INTERPRETATION_RULES)',
    description: '유저 입력 망상 분리 및 사실 해석 판정 규칙',
    field: 'inputInterpretationRules',
    langs: { '*': String(inputInterpMod.INPUT_INTERPRETATION_RULES || '') },
    sourceFile: '../harem/assets/js/input-interpretation.js',
  }));

  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.inputEffectRules',
    label: '입력 상태 효과·행위 판정 규칙 (INPUT_EFFECT_RULES)',
    description: '수면/부상/구속 효과 판정 규칙',
    field: 'inputEffectRules',
    langs: { '*': String(inputInterpMod.INPUT_EFFECT_RULES || '') },
    sourceFile: '../harem/assets/js/input-interpretation.js',
  }));

  items.push(makeItem({
    scope: 'common',
    group: 'common.server',
    promptKey: 'server.expressionCriteria',
    label: '표정 분류 기준 목록 (EXPRESSION_CRITERIA)',
    description: 'JSON 객체 형식의 표정 코드별 선택 기준 목록',
    field: 'expressionCriteria',
    langs: { '*': JSON.stringify(exprCriteriaMod.EXPRESSION_CRITERIA || {}, null, 2) },
    sourceFile: '../harem/assets/js/expression-criteria.js',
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
    const sections = [
      { field: 'personality', pdSection: 'personalities', label: '기본 성격·배경' },
      { field: 'interaction', pdSection: 'interactionGuidelines', label: '대화·상호작용 지침' },
      { field: 'relationship', pdSection: 'relationshipGuidelines', label: '관계 전개 지침' },
      { field: 'style', pdSection: 'styleGuidelines', label: '서술·말투 스타일' },
      { field: 'general', pdSection: 'generalInstructions', label: '일반 지시사항' },
    ];
    for (const sec of sections) {
      const langs = {};
      for (const l of CUPID_LANGS) {
        const val = resolveLocalizedCharLookup(promptDataByLang[l], sec.pdSection, meta, l);
        if (typeof val === 'string' && val.trim()) langs[l] = val;
      }
      if (!Object.keys(langs).length) continue;
      items.push(makeItem({
        scope: 'individual',
        group: 'individual.characters',
        promptKey: `character.${meta.id}.${sec.field}`,
        label: `${meta.koName} (${meta.id}) · ${sec.label}`,
        description: `${meta.koName}의 ${sec.label} 프롬프트`,
        entityId: meta.id,
        field: sec.field,
        langs,
        sourceFile: 'assets/js/prompts.js',
      }));
    }

    // Function-based per-character sections
    const fnSpecs = [
      { field: 'addressing', label: '호칭 규칙', fn: (l) => prompts.getLocalizedAddressingGuideline(l, meta.id, '') },
      { field: 'outfitGuard', label: '복장 설정 가드', fn: (l) => prompts.getCharacterOutfitGuard(l, meta.id, meta.koName) },
      { field: 'canonGuard', label: '정본 설정 가드', fn: (l) => prompts.getCupidCharacterCanonGuard(l, meta.id, meta.koName) },
      { field: 'adultIntimacy', label: '본편 성인 친밀 성향', fn: (l) => prompts.getCupidCharacterAdultIntimacy(meta.id, meta.koName, l, 'school') },
      {
        field: 'voiceExamples',
        label: '말투 예시 대사',
        fn: (l) => {
          const list = prompts.getFreeTalkVoiceExampleList(l, meta.id, meta.koName);
          return Array.isArray(list) && list.length ? JSON.stringify(list, null, 2) : '';
        },
        notes: 'JSON 배열([{"situation":"상황","user":"유저 말","reply":"캐릭터 답"}]) 형식을 유지하세요.',
      },
    ];
    for (const spec of fnSpecs) {
      const langs = {};
      for (const l of CUPID_LANGS) {
        try {
          const val = spec.fn(l);
          if (typeof val === 'string' && val.trim()) langs[l] = val;
        } catch {}
      }
      if (!Object.keys(langs).length) continue;
      items.push(makeItem({
        scope: 'individual',
        group: 'individual.characters',
        promptKey: `character.${meta.id}.${spec.field}`,
        label: `${meta.koName} (${meta.id}) · ${spec.label}`,
        description: `${meta.koName}의 ${spec.label} 프롬프트`,
        entityId: meta.id,
        field: spec.field,
        langs,
        sourceFile: 'assets/js/prompts.js',
        notes: spec.notes || '',
      }));
    }
  }
  return items;
}

function extractIndividualGallery(rt) {
  const { prompts, outings } = rt;
  const items = [];

  for (const meta of CHAR_META) {
    if (!meta.hasGallery) continue;
    const langs = {};
    for (const l of CUPID_LANGS) {
      const val = prompts.getCupidCharacterAdultIntimacy(meta.id, meta.koName, l, 'gallery');
      if (typeof val === 'string' && val.trim()) langs[l] = val;
    }
    if (Object.keys(langs).length) {
      items.push(makeItem({
        scope: 'individual',
        group: 'individual.gallery',
        promptKey: `gallery.${meta.id}.adultIntimacy`,
        label: `[갤러리] ${meta.koName} (${meta.id}) · 성인 친밀/반응 프로필`,
        description: `갤러리 엔딩 이후 ${meta.koName} 성인 친밀·연인 반응 프롬프트`,
        entityId: meta.id,
        field: 'galleryAdultIntimacy',
        langs,
        sourceFile: 'assets/js/prompts.js',
      }));
    }

    if (meta.outingKey && typeof outings.getPlaces === 'function') {
      const places = outings.getPlaces(meta.outingKey) || [];
      for (const place of places) {
        const langsHint = {};
        for (const l of CUPID_LANGS) {
          const h = place?.hints?.[l];
          if (typeof h === 'string' && h.trim()) langsHint[l] = h;
        }
        if (!Object.keys(langsHint).length) continue;
        const koPlaceName = place?.names?.ko || place.id;
        items.push(makeItem({
          scope: 'individual',
          group: 'individual.gallery',
          promptKey: `outing.${meta.outingKey}.${place.id}`,
          label: `[외출] ${meta.koName} · ${koPlaceName} (${place.id})`,
          description: `${meta.koName} 퍼펙트 엔딩 외출 장소(${koPlaceName}) 분위기·행동 힌트`,
          entityId: `${meta.outingKey}.${place.id}`,
          field: 'outingHint',
          langs: langsHint,
          sourceFile: 'assets/js/gallery-outings.js',
        }));
      }
    }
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
    const ctxLangs = {};
    const perLangs = {};
    let koSpeaker = '';
    for (const lang of CUPID_LANGS) {
      const entry = i18nByLangAndDay[lang]?.[dayKey]?.[nodeId];
      if (!entry) continue;
      if (lang === 'ko' && entry.name) koSpeaker = entry.name;
      if (typeof entry.context === 'string' && entry.context.trim()) ctxLangs[lang] = entry.context;
      if (typeof entry.personality === 'string' && entry.personality.trim()) perLangs[lang] = entry.personality;
    }
    const kindBadge = type === 'group_free_talk' ? '그룹' : '1:1';
    const speakerLabel = koSpeaker ? ` · ${koSpeaker}` : '';
    if (Object.keys(ctxLangs).length) {
      items.push(makeItem({
        scope: 'individual',
        group: 'individual.scenes',
        promptKey: `scene.${nodeId}.context`,
        label: `[${dayKey}] ${nodeId}${speakerLabel} (${kindBadge}) · 장면 상황(context)`,
        description: `${dayKey}의 자유대화 노드 ${nodeId} 상황 지문`,
        entityId: nodeId,
        field: 'sceneContext',
        langs: ctxLangs,
        sourceFile: `assets/js/i18n/*/${dayKey}.json`,
      }));
    }
    if (Object.keys(perLangs).length) {
      items.push(makeItem({
        scope: 'individual',
        group: 'individual.scenes',
        promptKey: `scene.${nodeId}.personality`,
        label: `[${dayKey}] ${nodeId}${speakerLabel} (${kindBadge}) · 장면 성격/태도`,
        description: `${dayKey}의 자유대화 노드 ${nodeId} 인물 태도 지문`,
        entityId: nodeId,
        field: 'scenePersonality',
        langs: perLangs,
        sourceFile: `assets/js/i18n/*/${dayKey}.json`,
      }));
    }
  }

  // Haeun 7 stages from FreeTalkSystem.js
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
      const STAGE_LABELS = {
        cheer: '응원 단계',
        notice: '자각 단계',
        cracked: '균열 단계',
        confession: '고백 직전 단계',
        love: '연애/호감 수용 단계',
        normal: '일반(비로맨스) 단계',
        day5Locked: '5일차 비로맨스 고정',
      };
      for (const [stageKey, langMap] of Object.entries(hCtx.STAGES || {})) {
        const clean = {};
        for (const l of CUPID_LANGS) {
          if (typeof langMap[l] === 'string' && langMap[l].trim()) clean[l] = langMap[l];
        }
        if (!Object.keys(clean).length) continue;
        items.push(makeItem({
          scope: 'individual',
          group: 'individual.scenes',
          promptKey: `haeunStage.${stageKey}`,
          label: `[하은 서사 단계] ${STAGE_LABELS[stageKey] || stageKey} (${stageKey})`,
          description: `하은 루트 ${stageKey} 진행 시 주입되는 감정 단계 가이던스`,
          entityId: `Haeun:${stageKey}`,
          field: 'haeunStage',
          langs: clean,
          sourceFile: 'assets/js/modules/FreeTalkSystem.js',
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
    groups: [
      { id: 'common.client.main', scope: 'common', label: '공용 규칙 (prompts.js)', description: '화자/문체/성인/유혹/감정 공통 규칙 (9개 언어)' },
      { id: 'common.client.core', scope: 'common', label: '공용 코어 (freetalk-core.js)', description: '주도성·갈등 여파·갤러리 사건 런타임 규칙 (9개 언어)' },
      { id: 'common.client.gallery', scope: 'common', label: '갤러리·외출 공용 (gallery)', description: '갤러리 카메라 규칙 및 외출 템플릿 (9개 언어)' },
      { id: 'common.server', scope: 'common', label: '서버(OpenRouter) 공용 규칙', description: 'openrouter-worker Cupid 품질·판정·입력·표정 서버 규칙' },
      { id: 'individual.characters', scope: 'individual', label: '캐릭터 개별 프롬프트 (6인)', description: '서연·유나·다인·담임·보건·하은 9개 언어별 성격·호칭·복장·성인·대사' },
      { id: 'individual.gallery', scope: 'individual', label: '갤러리·외출 개별 (5인+20장소)', description: '갤러리 성인 프로필 및 외출 데이트 20곳 힌트' },
      { id: 'individual.scenes', scope: 'individual', label: '시나리오 자유대화 노드 (77+하은7)', description: 'day1~day5 자유대화 77개 노드 상황/태도(9개 언어) + 하은 7단계' },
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
