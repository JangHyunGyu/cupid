// SEO 랜딩 페이지 생성기
// 실행: node seo/_generate.js  (cupid 디렉토리에서)
const fs = require('fs');
const path = require('path');

const CANONICAL_ALIASES = require('../config/seo-canonicals.json');
const SITE = 'https://cupid.archerlab.dev';
const OUT = __dirname;
const LASTMOD = '2026-10-01';
const SEO_IMAGE = 'https://cupid.archerlab.dev/assets/images/social/cupid-seoyeon-portrait.png';
const SOCIAL_IMAGE = SEO_IMAGE;
const GAME_DESCRIPTION = 'Cupid is a free browser romance visual novel with a five-day school story, five character routes, multiple endings, and support for eight languages.';
const GAME_DESCRIPTIONS = {
  de: 'Cupid ist eine kostenlose romantische Visual Novel für den Browser mit einer fünftägigen Schulgeschichte, fünf Charakterrouten, mehreren Enden und Unterstützung für acht Sprachen.'
};
const SOCIAL_IMAGE_ALTS = Object.fromEntries(['ko', 'en', 'ja', 'es', 'fr', 'de', 'pt', 'zh', 'zh-tw'].map(lang => [lang, 'Seoyeon from Cupid against the sunset title-screen background']));
const RELATED_NAV_LABELS = {
  ko: 'Cupid 관련 페이지',
  en: 'Related Cupid pages',
  ja: 'Cupidの関連ページ',
  es: 'Páginas relacionadas con Cupid',
  fr: 'Pages associées à Cupid',
  de: 'Weitere Seiten zu Cupid',
  pt: 'Páginas relacionadas a Cupid',
  zh: '与 Cupid 相关的页面',
  'zh-tw': '與 Cupid 相關的頁面'
};
// hreflang / inLanguage 값 (내부 코드 zh → zh-CN, zh-tw → zh-TW)
const LANG_TAGS = { zh: 'zh-CN', 'zh-tw': 'zh-TW' };
const langTag = L => LANG_TAGS[L] || L;
const GA_MEASUREMENT_ID = 'G-05YM7K3VX9';
const ORIGIN_TRIAL_TOKEN = 'Agn9opFYdjvT/UqEIvt4RnCkmN8Kt+8/lzvg731pKSz7MpNoJkLvra/pLOIFgR9GZb39JbBGeJ+CDO++Tus3FggAAABmeyJvcmlnaW4iOiJodHRwczovL2FyY2hlcmxhYi5kZXY6NDQzIiwiZmVhdHVyZSI6IkhUTUxJbkNhbnZhcyIsImV4cGlyeSI6MTc5MjQ1NDQwMCwiaXNTdWJkb21haW4iOnRydWV9';
const GA_LINKER_DOMAINS = [
  'latindance.kr',
  'archerlab.dev',
  'itstory.archerlab.dev',
  'chatbot.archerlab.dev',
  'walkwithme.archerlab.dev',
  'golf.archerlab.dev',
  'cupid.archerlab.dev',
  'harem.archerlab.dev'
];
const LOCALES = {
  ko: 'ko_KR',
  en: 'en_US',
  ja: 'ja_JP',
  es: 'es_LA',
  fr: 'fr_FR',
  de: 'de_DE',
  pt: 'pt_BR',
  zh: 'zh_CN',
  'zh-tw': 'zh_TW'
};

function siteUrl(pathname) {
  return `${SITE}${pathname}`;
}

function seoPath(slug) {
  return `/seo/${slug}`;
}

function seoUrl(slug) {
  return siteUrl(seoPath(slug));
}

// 언어별 cupid 메인 경로
const HOME = {
  ko: '/', en: '/index-en', ja: '/index-ja',
  es: '/index-es', fr: '/index-fr', de: '/index-de',
  pt: '/index-pt',
  zh: '/index-zh',
  'zh-tw': '/index-zh-tw'
};

// 언어별 공통 카피 (한 번만 번역)
const C = {
  ko: {
    htmlLang: 'ko',
    why_title: '설치 없이 하는 웹 연애 게임이 편한 이유',
    why: [
      '링크를 열면 설치, 다운로드, 가입 없이 바로 시작합니다.',
      '진행 상황은 같은 기기와 브라우저에 자동으로 저장됩니다.',
      'PC, 태블릿, 휴대폰 브라우저 어디서나 그대로 열립니다.',
      '광고가 없고, 이야기 중간에 결제할 일 없이 끝까지 볼 수 있습니다.'
    ],
    how_title: '30초 만에 시작하기',
    how: ['아래 [무료로 시작하기]를 누릅니다', '이름을 입력하고 이야기를 시작합니다', '5일 동안 선택하며 원하는 엔딩까지 가 봅니다'],
    faq_title: '자주 묻는 질문',
    faqs: [
      ['정말 무료인가요?', '네. 결제, 구독, 가입 없이 모든 캐릭터 루트와 엔딩을 끝까지 볼 수 있습니다.'],
      ['모바일에서도 잘 되나요?', '네. 최신 Chrome, Safari, Edge 같은 휴대폰 브라우저에서 열립니다. 세로 화면에 맞춰져 있어 한 손으로도 플레이하기 편합니다.'],
      ['진행 상황은 저장되나요?', '진행 상황은 브라우저에 자동으로 저장됩니다. 같은 기기와 브라우저로 돌아오면 닫았던 장면부터 이어서 볼 수 있습니다.'],
      ['어떤 장르인가요?', '5일 동안 메신저처럼 대화를 나누는 학원 로맨스 비주얼 노벨입니다. 선택에 따라 호감도와 엔딩이 달라집니다.']
    ],
    picks_title: '설치 없이 하는 연애 게임',
    cupid_name: 'Cupid — AI 큐피드의 5일',
    cupid_desc: '메신저처럼 대화하고 선택하는 닷새짜리 로맨스 비주얼 노벨입니다. 선택에 따라 관계와 엔딩이 달라지며, PC와 휴대폰 모두에서 한국어로 즐길 수 있습니다.',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: '인물과 이야기를 더 길게 따라가는 작품입니다.',
    cta: '무료로 시작하기 →',
    other_langs_label: '다른 언어',
    footer: '© ArcherLab — 설치 없이 하는 브라우저 로맨스 게임'
  },
  en: {
    htmlLang: 'en',
    why_title: 'Why a browser dating sim?',
    why: [
      'No install, no download, no signup — just click and play',
      'Runs in modern desktop, tablet, and mobile browsers',
      'Progress saves automatically in the same browser on the same device',
      'The full story is unlocked for free, with no ads or paywalls mid-route'
    ],
    how_title: 'Start playing in 30 seconds',
    how: ['Click the “Play Now” button below', 'Enter your name and start the story', 'Make choices over five in-game days and reach an ending'],
    faq_title: 'Frequently asked questions',
    faqs: [
      ['Is it really 100% free?', 'Yes. Every character route and ending is fully playable with no payment, no subscription, and no signup.'],
      ['Does it work on mobile?', 'Yes — it runs on any modern mobile browser (Chrome, Safari, Edge). The UI is portrait-first so you can play one-handed.'],
      ['Is my progress saved?', 'Yes. Progress is saved automatically to your browser. Reopen the same browser on the same device, and you can continue from where you left off.'],
      ['What genre is it?', 'A 5-day messenger-style romance visual novel. Your choices branch the story and unlock different endings.']
    ],
    picks_title: 'Recommended no-download dating sims',
    cupid_name: 'Cupid — Five Days of School Romance',
    cupid_desc: 'A messenger-style romance visual novel with multiple endings. Your choices shape five days of conversations and relationships. Optimized for mobile play.',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: 'Deeper characters, longer routes, from the same ArcherLab team.',
    cta: 'Play Free Now →',
    other_langs_label: 'Other languages',
    footer: '© ArcherLab — browser-based romance games, no download'
  },
  ja: {
    htmlLang: 'ja',
    why_title: 'ブラウザなら、すぐ遊べる',
    why: [
      'インストールも会員登録も不要。リンクを開けば、すぐにスタート',
      'PC・タブレット・スマートフォンの主要ブラウザに対応',
      '進行状況は同じ端末・同じブラウザに自動保存',
      '全シナリオを無料公開。ルート途中の課金や広告なし'
    ],
    how_title: '遊び方はかんたん',
    how: ['下の「今すぐ無料でプレイ」をタップ', 'プレイヤー名を入力して物語をスタート', '会話の選択肢を選び、気になる相手との仲を深める'],
    faq_title: 'よくある質問',
    faqs: [
      ['本当に無料ですか？', 'はい。すべてのキャラクタールートとエンディングを、課金・サブスクリプション・会員登録なしで最後まで遊べます。'],
      ['スマートフォンでも遊べますか？', 'はい。最新版のChrome・Safari・Edgeなど、主要なモバイルブラウザに対応しています。縦画面に最適化されているため、片手でも快適に遊べます。'],
      ['進行状況は保存されますか？', 'ブラウザ内に自動保存されます。同じ端末・同じブラウザで開けば、続きから再開できます。'],
      ['どんなジャンルですか？', '男性主人公として5人の女性キャラクターと交流する、メッセンジャー形式の学園恋愛ビジュアルノベルです。選択肢によって好感度とエンディングが変化します。']
    ],
    picks_title: 'ダウンロード不要で遊べる恋愛ゲーム',
    cupid_name: 'Cupid — 5日間の学園ロマンス',
    cupid_desc: 'メッセンジャー風UIで物語が進む、マルチエンディングの恋愛ビジュアルノベル。日本語に完全対応し、スマートフォンでも快適に遊べます。',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: 'より深い人物描写と長編ルートを描く、ArcherLabの作品です。',
    cta: '今すぐ無料でプレイ →',
    other_langs_label: '他の言語',
    footer: '© ArcherLab — ダウンロード不要のブラウザ恋愛ゲーム'
  },
  es: {
    htmlLang: 'es',
    why_title: '¿Por qué un simulador de citas en el navegador?',
    why: [
      'Sin instalación, sin descarga, sin registro — solo haz clic y juega',
      'Funciona en navegadores modernos de computadora, tableta y celular',
      'La partida se guarda automáticamente en este dispositivo y navegador',
      'Historia completa gratis, sin anuncios ni pagos durante la historia'
    ],
    how_title: 'Empieza a jugar en 30 segundos',
    how: ['Haz clic en el botón [Jugar ahora] de abajo', 'Escribe tu nombre y empieza la historia', 'Toma decisiones durante 5 días y desbloquea un final'],
    faq_title: 'Preguntas frecuentes',
    faqs: [
      ['¿Es realmente 100% gratis?', 'Sí. Todas las rutas de personajes y finales son completamente jugables sin pagos, sin suscripción y sin registro.'],
      ['¿Funciona en el celular?', 'Sí, en cualquier navegador móvil moderno (Chrome, Safari, Edge). La interfaz está diseñada para pantalla vertical, así que puedes jugar cómodamente con una mano.'],
      ['¿Se guarda mi progreso?', 'Sí. El progreso se guarda automáticamente en tu navegador. En el mismo dispositivo y navegador puedes continuar donde lo dejaste.'],
      ['¿A qué género pertenece?', 'Es una novela visual romántica de 5 días con interfaz de mensajería. Tus decisiones cambian el rumbo de la historia y desbloquean distintos finales.']
    ],
    picks_title: 'Simuladores de citas sin descarga recomendados',
    cupid_name: 'Cupid — Cinco días de romance escolar',
    cupid_desc: 'Una novela visual romántica con interfaz de mensajería y múltiples finales. Tus decisiones dan forma a cinco días de conversaciones y relaciones. Optimizada para celulares.',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: 'Personajes más profundos, rutas más largas. Otro título del equipo ArcherLab.',
    cta: 'Jugar gratis ahora →',
    other_langs_label: 'Otros idiomas',
    footer: '© ArcherLab — juegos románticos en el navegador, sin descarga'
  },
  fr: {
    htmlLang: 'fr',
    why_title: 'Pourquoi jouer à un jeu de romance dans le navigateur ?',
    why: [
      'Sans installation, sans téléchargement, sans inscription : un clic suffit',
      'Compatible avec les navigateurs récents sur ordinateur, tablette et mobile',
      'Progression sauvegardée automatiquement sur le même appareil et dans le même navigateur',
      'Histoire complète gratuite, sans publicité ni paiement en cours de route'
    ],
    how_title: 'Commencez en 30 secondes',
    how: ['Cliquez sur le bouton [Jouer maintenant] ci-dessous', 'Entrez votre nom et commencez l’histoire', 'Faites des choix pendant cinq jours et découvrez la fin qui vous attend'],
    faq_title: 'Questions fréquentes',
    faqs: [
      ['Est-ce vraiment 100% gratuit ?', 'Oui. Toutes les routes de personnages et toutes les fins sont jouables intégralement, sans paiement, sans abonnement et sans inscription.'],
      ['Est-ce compatible avec les mobiles ?', 'Oui, sur tout navigateur mobile récent (Chrome, Safari, Edge). L\'interface est conçue pour l\'affichage vertical et se joue facilement d\'une main.'],
      ['Ma progression est-elle sauvegardée ?', 'Oui. La progression est sauvegardée automatiquement dans votre navigateur. Sur le même appareil et navigateur, vous reprenez là où vous vous êtes arrêté.'],
      ['De quel genre de jeu s\'agit-il ?', 'C\'est un visual novel romantique de cinq jours qui se joue sous forme de messagerie. Vos choix font bifurquer l\'histoire et débloquent différentes fins.']
    ],
    picks_title: 'Jeux de romance sans téléchargement à découvrir',
    cupid_name: 'Cupid — Cinq jours de romance au lycée',
    cupid_desc: 'Un visual novel romantique qui se joue sous forme de messagerie, avec plusieurs fins. Vos choix façonnent cinq jours d\'échanges et de relations. Le jeu est optimisé pour les appareils mobiles.',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: 'Des personnages plus fouillés et des intrigues plus longues. Un autre titre de l\'équipe ArcherLab.',
    cta: 'Jouer gratuitement →',
    other_langs_label: 'Autres langues',
    footer: '© ArcherLab — jeux romantiques sur navigateur, sans téléchargement'
  },
  pt: {
    htmlLang: 'pt',
    why_title: 'Por que um simulador de romance no navegador?',
    why: [
      'Sem instalar, sem baixar, sem cadastro — só clicar e jogar',
      'Funciona em navegadores atuais no computador, tablet e celular',
      'O progresso fica salvo automaticamente neste aparelho e navegador',
      'História completa grátis, sem anúncios nem cobranças durante a história'
    ],
    how_title: 'Comece a jogar em 30 segundos',
    how: ['Clique no botão [Jogar agora] abaixo', 'Digite seu nome e comece a história', 'Faça escolhas ao longo de 5 dias e descubra seu final'],
    faq_title: 'Perguntas frequentes',
    faqs: [
      ['É 100% grátis mesmo?', 'Sim. Todas as rotas de personagens e finais são totalmente jogáveis sem pagamento, sem assinatura e sem cadastro.'],
      ['Funciona no celular?', 'Sim, em qualquer navegador móvel moderno (Chrome, Safari, Edge). A interface foi pensada para uso na vertical, então dá para jogar com uma mão.'],
      ['Meu progresso é salvo?', 'Sim. O progresso é salvo automaticamente no seu navegador. No mesmo aparelho e navegador, você continua de onde parou.'],
      ['Qual é o gênero?', 'É uma visual novel romântica de 5 dias com interface de conversa. Suas escolhas mudam os rumos da história e desbloqueiam finais diferentes.']
    ],
    picks_title: 'Simuladores de romance sem download recomendados',
    cupid_name: 'Cupid — Cinco dias de romance escolar',
    cupid_desc: 'Uma visual novel romântica com interface de conversa e vários finais. Suas escolhas moldam cinco dias de diálogos e relacionamentos. Otimizada para celular.',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: 'Personagens mais profundos, rotas mais longas. Outro título da equipe ArcherLab.',
    cta: 'Jogar grátis agora →',
    other_langs_label: 'Outros idiomas',
    footer: '© ArcherLab — jogos românticos no navegador, sem download'
  },
  de: {
    htmlLang: 'de',
    why_title: 'Warum eine Dating-Simulation im Browser?',
    why: [
      'Keine Installation, kein Download, keine Anmeldung — einfach anklicken und spielen',
      'Läuft in aktuellen Browsern auf PC, Tablet und Smartphone',
      'Der Fortschritt wird auf demselben Gerät im selben Browser automatisch gespeichert',
      'Die komplette Geschichte ist kostenlos, ohne Werbung oder Bezahlschranken mitten in einer Route'
    ],
    how_title: 'In 30 Sekunden loslegen',
    how: ['Klicke unten auf [Jetzt spielen]', 'Gib deinen Namen ein und starte die Geschichte', 'Triff fünf Tage lang Entscheidungen und entdecke dein Ende'],
    faq_title: 'Häufige Fragen',
    faqs: [
      ['Ist es wirklich 100% kostenlos?', 'Ja. Alle Charakterrouten und Enden sind komplett spielbar — ohne Bezahlung, Abo oder Registrierung.'],
      ['Läuft es auf dem Handy?', 'Ja, in jedem modernen mobilen Browser (Chrome, Safari, Edge). Die Oberfläche ist hochkant gestaltet — bequem einhändig spielbar.'],
      ['Wird mein Fortschritt gespeichert?', 'Ja. Der Fortschritt wird automatisch im Browser gespeichert. Auf demselben Gerät und Browser kannst du jederzeit weiterspielen.'],
      ['Welches Genre ist das?', 'Es ist eine fünftägige Romance-Visual-Novel im Messenger-Stil. Deine Entscheidungen verändern den Verlauf der Handlung und schalten verschiedene Enden frei.']
    ],
    picks_title: 'Empfohlene Dating-Simulationen ohne Download',
    cupid_name: 'Cupid — Fünf Tage voller Schulromantik',
    cupid_desc: 'Eine Romance-Visual-Novel im Messenger-Stil mit mehreren Enden. Deine Entscheidungen prägen fünf Tage voller Gespräche und Beziehungen. Für Smartphones optimiert.',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: 'Vielschichtigere Figuren, längere Routen. Ein weiterer Titel des ArcherLab-Teams.',
    cta: 'Jetzt kostenlos spielen →',
    other_langs_label: 'Andere Sprachen',
    footer: '© ArcherLab — Romance-Spiele im Browser, ohne Download'
  },
  zh: {
    htmlLang: 'zh-CN',
    why_title: '为什么选浏览器里的恋爱游戏？',
    why: [
      '无需安装、无需下载、无需注册，点开链接就能玩',
      '电脑、平板、手机上的主流浏览器都能运行',
      '进度自动保存在当前设备的同一个浏览器里',
      '完整剧情免费开放，路线中途没有广告，也不用付费'
    ],
    how_title: '30 秒开始游玩',
    how: ['点击下方的“立即免费游玩”按钮', '输入你的名字，开始故事', '在五天的校园生活里不断做选择，走向属于你的结局'],
    faq_title: '常见问题',
    faqs: [
      ['真的完全免费吗？', '是的。所有角色路线和结局都能玩到最后，不用付费、不用订阅，也不用注册账号。'],
      ['手机上能玩吗？', '可以。最新版的 Chrome、Safari、Edge 等手机浏览器都能运行。界面按竖屏设计，单手操作也很顺手。'],
      ['进度会保存吗？', '会。进度自动保存在浏览器里，下次用同一台设备、同一个浏览器打开，就能从上次的地方接着玩。'],
      ['这是什么类型的游戏？', '这是一款为期五天、用聊天界面推进剧情的校园恋爱视觉小说。你的选择会影响好感度，也会走向不同的结局。'],
      ['有简体中文吗？', '有。游戏界面和全部剧情都有简体中文版，也可以随时切换到其他语言。']
    ],
    picks_title: '推荐：无需下载的恋爱游戏',
    cupid_name: 'Cupid——五天校园恋爱',
    cupid_desc: '用聊天界面推进剧情、拥有多重结局的恋爱视觉小说。你的选择会决定五天里的对话和关系走向，支持简体中文，手机上也能流畅游玩。',
    nevergrad_name: 'Nevergrad',
    nevergrad_desc: '人物更立体，路线更长，同样出自 ArcherLab 团队。',
    cta: '立即免费游玩 →',
    other_langs_label: '其他语言',
    footer: '© ArcherLab——无需下载的浏览器恋爱游戏'
  }
};

// 페이지 정의: { slug, h1, title, meta, intro, intentSection?, faqs? }
const PAGES = {
  ko: [
    {
      slug: 'muryo-misinsi-game',
      group: 'free-browser-romance',
      h1: '무료 미연시 게임, 웹에서 하는 무료 야겜 Cupid',
      title: '무료 미연시 게임 | 웹에서 하는 무료 야겜 Cupid',
      meta: '웹에서 하는 무료 야겜 Cupid를 다운로드 없이 브라우저에서 바로 해 보세요. 한국어 무료 미연시로, 5일간의 학원 로맨스와 여러 엔딩을 PC와 휴대폰에서 볼 수 있습니다.',
      intro: '"무료 미연시"나 "웹에서 하는 무료 야겜"을 찾고 있다면 설치 파일부터 받을 필요가 없습니다. Cupid는 브라우저에서 바로 시작해 5일 동안 대화와 선택으로 여러 엔딩이 갈리는 학원 로맨스입니다.'
    },
    {
      slug: 'web-misinsi',
      h1: '미연시 사이트 — 설치 없이 바로 즐기는 Cupid',
      title: '미연시 사이트 | 웹 미연시 Cupid 무료 플레이',
      meta: '미연시 사이트를 찾고 있다면 Cupid를 브라우저에서 바로 시작해 보세요. 설치나 다운로드 없이 한국어 학원 로맨스와 여러 엔딩을 무료로 즐길 수 있습니다.',
      intro: '"미연시 사이트"에서 곧바로 플레이하고 싶다면 앱이나 설치 파일을 거칠 필요가 없습니다. 링크를 열면 전학 첫날부터 닷새 동안 이어지는 대화와 선택이 시작됩니다.'
    },
    {
      slug: 'muryo-misinsi',
      h1: '무료 미연시 — 다운로드 없이 브라우저에서',
      title: '무료 미연시 | 다운로드 없는 웹 미연시 Cupid',
      meta: '무료 미연시 Cupid는 다운로드 없이 웹에서 바로 시작합니다. 휴대폰에서도 한국어로 즐길 수 있으며, 선택에 따라 5일간의 학원 로맨스가 여러 엔딩으로 갈립니다.',
      intro: '"무료 미연시"를 찾을 때 설치 파일과 회원가입부터 요구하면 망설여집니다. Cupid는 링크만 열면 바로 이야기를 시작할 수 있습니다.'
    },
    {
      slug: 'misinsi-muryo',
      h1: '미연시 무료 플레이 — Cupid',
      title: '미연시 무료 플레이 | 무설치 웹 미연시',
      meta: '미연시 무료 플레이를 원한다면 Cupid를 시작해 보세요. 결제와 설치 없이 브라우저에서 캐릭터별 이야기와 엔딩을 끝까지 볼 수 있습니다.',
      intro: '"미연시 무료" 검색 결과에서 짧은 광고 게임만 보여 아쉬웠다면 Cupid를 열어 보세요. 5일 동안 메신저처럼 대화하며 선택에 따라 관계와 엔딩이 달라지는 학원 로맨스입니다.'
    },
    {
      slug: 'muryo-yeonae-sim',
      group: 'online-dating-sim-group',
      h1: '무료 연애 시뮬레이션 게임 사이트 — 무설치 웹에서 바로',
      title: '무료 연애 시뮬레이션 게임 사이트 | 무설치 브라우저 플레이 2026',
      meta: '연애 시뮬레이션 게임 사이트를 찾는다면 결제나 다운로드 없이 바로 시작하는 Cupid를 열어 보세요. 여러 엔딩이 있는 한국어 로맨스 비주얼 노벨을 휴대폰과 PC 브라우저에서 즐길 수 있습니다.',
      intro: '"무료 연애 시뮬레이션 게임"이나 "연애 시뮬레이션 게임 사이트"를 찾는다고 스팀이나 앱스토어부터 열 필요는 없습니다. 브라우저만 있으면 5일짜리 학원 로맨스와 여러 엔딩을 결제 없이 끝까지 즐길 수 있습니다.'
    },
    {
      slug: 'browser-misinsi',
      group: 'browser-otome-group',
      h1: '브라우저 미연시 — 설치 없이 PC·모바일에서 바로',
      title: '브라우저 미연시 추천 | 설치 없는 Cupid 무료 플레이',
      meta: '브라우저 야겜이나 웹 미연시를 찾는다면 Cupid를 바로 열어 보세요. 다운로드와 설치 없이 PC와 휴대폰에서 즐기는 무료 로맨스 비주얼 노벨로, 선택에 따라 엔딩이 여러 갈래로 나뉩니다.',
      intro: '"브라우저 야겜"이나 "웹 미연시"를 찾고 있다면 설치 없이 시작하는 Cupid가 있습니다. 한국어로 닷새 동안 대화하고 선택하면 캐릭터마다 다른 엔딩을 볼 수 있습니다.',
      intentSection: {
        title: '무료 야겜·에로게 사이트를 찾는다면',
        body: 'Cupid는 게임 파일을 내려받는 미연시 다운로드 사이트가 아닙니다. 링크를 열면 설치 없이 바로 시작하며, 5일간의 학원 로맨스가 선택에 따라 여러 엔딩으로 갈립니다.'
      },
      faqs: [
        ['Cupid는 야겜 또는 에로게인가요?', '성인 취향의 연애 게임을 야겜이나 에로게로 넓게 부른다면 가깝습니다. 다만 Cupid의 중심은 노골적인 장면이 아니라 닷새 동안 쌓이는 관계와 선택, 여러 엔딩입니다.'],
        ['미연시 다운로드 사이트인가요?', '아니요. 파일을 내려받지 않고 브라우저에서 바로 실행합니다. PC와 모바일 모두 따로 설치할 필요가 없습니다.']
      ]
    },
    {
      slug: 'ai-yeonae-misinsi-muryo',
      group: 'ai-romance-visual-novel',
      h1: '무료 야겜 사이트 · AI 미연시 웹게임 — 다운로드 없는 Cupid',
      title: '무료 야겜 사이트 · AI 미연시 웹게임 | 다운로드 없는 미소녀 연애 게임 Cupid',
      meta: '무료 야겜 사이트나 다운로드 없는 미소녀 연애 게임을 찾는다면 Cupid를 브라우저에서 바로 열어 보세요. 설치와 가입 없이 5일간의 학원 로맨스와 AI 자유 대화를 한국어로 즐길 수 있습니다.',
      intro: '"무료 야겜 사이트"나 "다운로드 없는 야겜·미연시"를 찾다가 설치 파일이나 광고 페이지만 만나 돌아선 적이 있다면 링크 하나로 바로 열리는 Cupid를 시작해 보세요. 전학 첫날부터 닷새 동안 다섯 히로인과 메신저처럼 대화를 나누고, 선택지와 직접 쓴 말로 스무 개가 넘는 엔딩을 여는 학원 로맨스입니다.',
      intentSection: {
        title: '선택지뿐 아니라 내 말로 직접 대화하는 AI 미연시',
        body: '정해진 선택지만 누르는 기존 웹 미연시와 달리 자유 대화 구간이 열리면 하고 싶은 말을 직접 적어 보낼 수 있습니다. 상대 인물이 장면에 맞춰 답하고 호감도까지 달라져 같은 날짜라도 매번 다른 대화가 오갑니다.'
      },
      faqs: [
        ['다운로드 없는 무료 야겜 사이트와 무엇이 다른가요?', '설치 파일(.exe, .apk)을 내려받거나 압축을 풀 필요가 없습니다. 전연령 대상 학원 로맨스 비주얼 노벨로 휴대폰과 PC 브라우저에서 링크만 열면 바로 시작됩니다.'],
        ['AI 자유 대화도 무료인가요?', '네. 이야기 본편과 캐릭터별 엔딩, 장면마다 열리는 AI 자유 대화까지 결제나 회원가입 없이 이용할 수 있습니다.']
      ]
    },
    {
      slug: 'mu-seolchi-yeonae-game',
      h1: '무설치 연애게임 — 링크를 열면 바로 시작',
      title: '무설치 연애게임 추천 | 다운로드 없이 즐기는 한글 로맨스 VN',
      meta: '설치 없이 하는 한국어 연애 게임. 다운로드, 가입, 결제 없이 브라우저에서 바로 시작하는 5일 로맨스 비주얼 노벨입니다.',
      intro: '"무설치 연애게임"을 찾았는데 광고만 많은 짧은 미니게임이라 아쉬웠다면 Cupid를 열어 보세요. 설치 없이도 5일짜리 학원 로맨스와 여러 엔딩을 끝까지 즐길 수 있습니다.'
    }
  ],
  en: [
    {
      slug: 'free-dating-sim-no-download',
      group: 'free-browser-romance',
      h1: 'Free Dating Sim, No Download — Play Right in Your Browser',
      title: 'Free Dating Sim No Download | Play in Browser 2026',
      meta: 'Play a full free dating sim with no download, no signup, and no payment. Mobile-friendly multi-ending romance visual novel right in your browser.',
      intro: 'Looking for a "free dating sim no download"? You don\'t need Steam, an app store, or a credit card. A full 5-day multi-ending romance visual novel runs entirely in your browser — desktop or mobile.'
    },
    {
      slug: 'cupid-game-online',
      group: 'online-dating-sim-group',
      h1: 'Cupid Game Online — Free Browser Romance Visual Novel (No Download)',
      title: 'Cupid Game Online | Play Free Romance Visual Novel (No Download)',
      meta: 'Play Cupid game online for free in your browser with no download. A 5-day school romance visual novel with AI free talk, 20+ endings, and mobile support (also for players searching Cupid Run Love Girl online).',
      intro: 'If you searched for "Cupid game online", "Cupid love game", or "Cupid Run Love Girl online no download", this is the playable browser romance visual novel by ArcherLab: five days of school choices, AI free-talk messages, and 20+ branching endings with zero installation.',
      intentSection: {
        title: 'Looking for Cupid Run : Love Girl online or no download?',
        body: 'Cupid Run : Love Girl is an Android runner app, whereas ArcherLab\'s Cupid is a full browser-based romance visual novel and dating simulator you can play immediately online with no APK download or account signup.'
      },
      faqs: [
        ['Can I play Cupid Run Love Girl online without downloading?', 'Cupid Run : Love Girl is a mobile runner app, while Cupid on this site is a free browser romance visual novel (dating sim) that runs instantly on phone and PC with no download.'],
        ['Does Cupid have AI chat with characters?', 'Yes. During free-talk scenes you can type your own messages to the heroines and receive real-time AI replies that affect affinity and endings.']
      ]
    },
    {
      slug: 'cupid-visual-novel',
      h1: 'Cupid Visual Novel — Free Romance VN in Your Browser',
      title: 'Cupid Visual Novel | Free Browser Romance VN',
      meta: 'Cupid is a free browser visual novel with romance routes, multiple endings, and no download. Play the full messenger-style VN on desktop or mobile.',
      intro: 'Cupid is a browser-based visual novel built around short messenger scenes, character choices, and multiple endings. No installer, no app store, no payment wall.'
    },
    {
      slug: 'browser-otome-game',
      group: 'browser-otome-group',
      h1: 'Looking for a Browser Otome Game? Try Cupid Free',
      title: 'Browser Otome Game Search | Free Romance VN Online',
      meta: 'Looking for a free browser otome game? Cupid is a no-download school-romance visual novel with a male protagonist, five women, and multiple endings.',
      intro: 'If you searched for a "browser otome game," one detail matters: Cupid is not a traditional otome game with a female protagonist and male love interests. You play as a male transfer student getting to know five women in a school-romance visual novel, free in your browser with no install or signup.'
    },
    {
      slug: 'anime-dating-sim-browser-no-download',
      group: 'ai-romance-visual-novel',
      h1: 'Anime Dating Sim in Browser (No Download) — Free AI Romance VN',
      title: 'Anime Dating Sim Browser No Download | Free AI Romance Visual Novel',
      meta: 'Play an anime dating sim in your browser with no download or signup. Meet five heroines over 5 school days, type your own lines in AI free talk, and unlock 20+ endings for free.',
      intro: 'Searching for an "anime dating sim browser no download" or "free AI romance visual novel"? Cupid combines branching visual novel routes with live AI free-talk scenes right in your mobile or desktop browser.',
      intentSection: {
        title: 'Branching Visual Novel + Live AI Free Talk',
        body: 'Unlike static browser dating sims where you only click preset options, Cupid opens free-talk moments where you type what you want to say. Characters reply in context and adjust affinity based on your words.'
      },
      faqs: [
        ['Do I need an account or GPU to play?', 'No. Everything runs in standard Chrome, Safari, Edge, or Firefox on phone and PC with no login required.'],
        ['How many heroines and routes are included?', 'There are three main heroines on Day 1 (Seoyeon, Yuna, Dain) plus hidden routes and over twenty endings unlocked for free.']
      ]
    },
    {
      slug: 'play-dating-simulator-online',
      h1: 'Play a Dating Simulator Online — Free, In-Browser',
      title: 'Play Dating Simulator Online Free | No Download 2026',
      meta: 'Play a dating simulator online for free in your browser. Multi-ending romance VN with no download, no signup, and full story unlocked.',
      intro: 'Most "play dating simulator online" results push you to sketchy download sites. Here\'s a real one: a 5-day romance VN that runs in your browser, free, with the full story unlocked from the first click.'
    }
  ],
  ja: [
    {
      slug: 'gakuen-renai-game-muryo-browser',
      group: 'free-browser-romance',
      h1: '無料の学園恋愛ゲーム — ブラウザですぐ遊べるCupid',
      title: '無料の学園恋愛ゲーム | ブラウザで遊べるCupid',
      meta: '学園恋愛ゲームをブラウザで無料プレイ。Cupidはダウンロード不要・スマホ対応で、5日間の学園ロマンスと複数のエンディングを楽しめます。',
      intro: 'ブラウザで遊べる無料の学園恋愛ゲームを探している方へ。Cupidはインストールなしですぐに始められます。転校初日からの5日間、会話と選択肢によって関係が変わり、物語は複数のエンディングへ分岐します。'
    },
    {
      slug: 'gakuen-renai-game-muryo-download-nashi',
      h1: '学園恋愛ゲーム 無料 ダウンロードなし — 登録不要で遊べるCupid',
      title: '学園恋愛ゲーム 無料 ダウンロードなし | 登録不要・スマホ対応Cupid',
      meta: '学園恋愛ゲームを無料・ダウンロードなし・登録不要でプレイ。CupidはスマートフォンやPCのブラウザから5日間の学園ロマンスと20以上のエンディングを最後まで無料で遊べます。',
      intro: '「学園恋愛ゲーム 無料 ダウンロードなし」「恋愛ゲーム 無料 ダウンロードなし 登録なし」を探しているなら、Cupidはブラウザからそのまま始められます。アプリもインストーラーも不要で、学校を舞台にした5日間の恋愛ストーリーとAIフリートークを無料で楽しめます。'
    },
    {
      slug: 'browser-otome-game-ja',
      group: 'browser-otome-group',
      h1: 'ブラウザ乙女ゲームを探している方へ — 無料で遊べるCupid',
      title: 'ブラウザ乙女ゲームを探している方へ | 無料・インストール不要',
      meta: 'ブラウザで遊べる恋愛ゲームを探している方へ。Cupidは男性主人公として5人の女性と交流する、無料・インストール不要の学園恋愛VNです。',
      intro: '「ブラウザ乙女ゲーム」で検索してたどり着いた方へ。Cupidは女性主人公の乙女ゲームではなく、男性主人公として5人の女性キャラクターと交流する学園恋愛ビジュアルノベルです。アプリ不要で、リンクを開けばすぐに遊べます。'
    },
    {
      slug: 'renai-game-browser',
      h1: 'ブラウザ恋愛ゲーム — ダウンロードなしですぐ遊べるCupid',
      title: 'ブラウザで遊べる恋愛ゲーム | 無料のCupid',
      meta: '恋愛ゲームをブラウザで無料プレイ。Cupidはダウンロードも会員登録も不要で、スマートフォンにも対応した学園恋愛ビジュアルノベルです。',
      intro: 'ブラウザで遊べる恋愛ゲームを探しているなら、Cupidはすぐに始められます。インストールは不要。5日間の会話と選択肢によって、相手との関係や物語の結末が変わります。'
    },
    {
      slug: 'browser-otome-muryo',
      h1: 'ブラウザで遊べる無料恋愛ゲーム — インストール不要',
      title: '無料のブラウザ恋愛ゲーム | インストール不要・スマホ対応',
      meta: '無料で遊べるブラウザ恋愛ゲーム。Cupidは男性主人公として5人の女性と交流する、スマホ対応・マルチエンディングの学園恋愛VNです。',
      intro: '「無料のブラウザ乙女ゲーム」を探している方にも遊びやすい、メッセンジャー形式の恋愛ビジュアルノベルです。ただし、Cupidは女性主人公の乙女ゲームではなく、男性主人公と5人の女性キャラクターの恋を描きます。インストール不要で、最後まで無料です。'
    },
    {
      slug: 'muryo-renai-sim',
      group: 'online-dating-sim-group',
      h1: '無料の恋愛シミュレーション — ダウンロード不要',
      title: '無料・ダウンロード不要の恋愛シミュレーション | ブラウザですぐ遊べる',
      meta: 'ダウンロードも課金も不要で遊べる無料の恋愛シミュレーション。5日間の物語が複数の結末へ分岐する恋愛ビジュアルノベルです。',
      intro: '「無料 恋愛シミュレーション ダウンロード不要」を探している方へ。Steamやアプリストアを経由する必要はありません。5日間のマルチエンディング恋愛ビジュアルノベルを、ブラウザだけで最後まで無料で遊べます。'
    },
    {
      slug: 'bishoujo-galgame-browser-muryo',
      group: 'ai-romance-visual-novel',
      h1: 'ギャルゲー・美少女ゲームをブラウザで無料プレイ — ダウンロード不要のCupid',
      title: 'ギャルゲー・美少女ゲーム ブラウザ無料 | ダウンロード不要の恋愛ゲーム Cupid',
      meta: 'ダウンロード不要・登録なしで遊べる無料ブラウザ美少女ゲーム・ギャルゲー「Cupid」。スマホ・PC対応、AIフリートーク搭載の5日間学園恋愛ビジュアルノベル（キューピッドランラブガールをブラウザで探している方にも）。',
      intro: '「ギャルゲー ブラウザ 無料」「美少女ゲーム 無料 ダウンロードなし」や「キューピッドランラブガール（キューピットランラブガール）」をブラウザで探している方へ。Cupidはインストール・会員登録なしで今すぐ遊べる学園恋愛ビジュアルノベルです。',
      intentSection: {
        title: 'AIフリートーク搭載の学園ギャルゲー・恋愛ノベル',
        body: '選択肢を選ぶだけでなく、フリートーク場面では自分の言葉を入力してヒロインと会話できます。会話内容に応じて好感度と20種類以上のエンディングが変化します。なおモバイルランゲーム「Cupid Run : Love Girl（キューピッドランラブガール）」とは別作品のブラウザ恋愛ゲームです。'
      },
      faqs: [
        ['キューピッドランラブガール（Cupid Run Love Girl）と同じゲームですか？', 'いいえ。あちらは別開発者のモバイル向けランゲームで、本作「Cupid」はArcherLabが公開しているインストール不要のブラウザ学園恋愛ビジュアルノベルです。'],
        ['スマホやPCでダウンロードなしですぐ遊べますか？', 'はい。Safari・Chrome・Edgeなどのブラウザでリンクを開くだけで、登録・課金なしで全ルートを遊べます。']
      ]
    },
    {
      slug: 'web-otome',
      h1: 'Web乙女ゲームを探している方へ — リンクひとつで遊べる恋愛VN',
      title: 'Web乙女ゲームを探している方へ | 無料のブラウザ恋愛VN',
      meta: 'Webで遊べる恋愛ゲームを探している方へ。Cupidは男性主人公として5人の女性と交流する、インストール・登録・課金不要の学園恋愛VNです。',
      intro: '「Web乙女ゲーム」で検索してきた方へ。Cupidは女性主人公の乙女ゲームではなく、男性主人公として5人の女性キャラクターとの恋を描く作品です。メッセンジャー形式の物語を、リンクひとつで最後まで楽しめます。'
    },
    {
      slug: 'renai-game-muryo-download-nashi',
      h1: 'ダウンロード不要 恋愛ゲーム 無料 — 登録なしでブラウザからすぐ遊べる',
      title: 'ダウンロード不要 恋愛ゲーム 無料 | 登録なし・ブラウザで遊べるCupid',
      meta: 'ダウンロード不要・登録なしで遊べる無料の恋愛ゲーム。インストール・会員登録・課金なしで、複数のエンディングをスマホやPCブラウザで最後まで楽しめます。',
      intro: '「ダウンロード不要 恋愛ゲーム」「恋愛ゲーム 無料 ダウンロードなし 登録なし」を探している方へ。Cupidは5日間の物語が複数の結末へ分岐する学園恋愛ビジュアルノベルです。ブラウザを開けばそのまま始められます。'
    },
    {
      slug: 'sumaho-otome-game-muryo',
      h1: 'スマホで遊べる無料恋愛ゲーム — アプリ不要・縦画面対応',
      title: 'スマホ向け無料恋愛ゲーム | アプリ不要・片手操作対応',
      meta: 'スマホで遊べる無料恋愛ゲーム。Cupidは男性主人公として5人の女性と交流する、アプリ不要・縦画面対応の学園恋愛VNです。',
      intro: '「スマホで遊べる無料の乙女ゲーム」を探している方へ。Cupidは女性主人公の乙女ゲームではなく、男性主人公と5人の女性キャラクターの恋を描く作品です。縦画面・片手操作に最適化され、アプリを入れずに最後まで楽しめます。'
    }
  ],
  es: [
    {
      slug: 'simulador-citas-gratis',
      group: 'free-browser-romance',
      h1: 'Simulador de citas gratis — Sin descargar, en el navegador',
      title: 'Simulador de citas gratis sin descargar | Jugar en línea 2026',
      meta: 'Juega un simulador de citas gratis sin descargar, sin registro y sin pagos. Novela visual romántica con múltiples finales en el navegador.',
      intro: '¿Buscas un "simulador de citas gratis sin descargar"? No necesitas Steam, una tienda de aplicaciones ni tarjeta. Esta novela visual romántica de 5 días, con múltiples finales, funciona directamente en tu navegador, tanto en computadora como en celular.'
    },
    {
      slug: 'otome-navegador',
      group: 'browser-otome-group',
      h1: '¿Buscas un otome game en el navegador? Prueba Cupid gratis',
      title: 'Otome game en español | Romance visual gratis en navegador',
      meta: '¿Buscas un otome game gratis en español? Cupid es una novela visual escolar sin descarga, con protagonista masculino, cinco mujeres y múltiples finales.',
      intro: 'Si llegaste buscando un "otome game en español", hay algo que debes saber: Cupid no es un otome tradicional con protagonista femenina e intereses amorosos masculinos. Aquí juegas como un alumno nuevo que conoce a cinco mujeres en una novela visual de romance escolar, gratis y sin instalar nada.'
    },
    {
      slug: 'juego-citas-online',
      group: 'online-dating-sim-group',
      h1: 'Juego de citas online — Gratis y en el navegador',
      title: 'Juego de citas online gratis | Jugar en el navegador 2026',
      meta: 'Juego de citas online gratis para jugar en el navegador. Sin descarga, sin registro, historia completa desbloqueada.',
      intro: 'Muchos resultados para "juego de citas online" llevan a páginas de descarga poco confiables. Cupid funciona directamente en tu navegador: una novela visual romántica de 5 días, gratis y con la historia completa disponible desde el primer clic.'
    },
    {
      slug: 'novela-visual-anime-romance-gratis',
      group: 'ai-romance-visual-novel',
      h1: 'Novela Visual Anime de Romance Gratis — Simulador de Citas con IA Sin Descargar',
      title: 'Novela Visual Anime Gratis en Español | Juego de Citas con IA Online',
      meta: 'Juega gratis a una novela visual anime de romance escolar en español sin descargar nada. Cinco días de historia, chat libre con IA y más de 20 finales en PC y móvil.',
      intro: '¿Buscas una "novela visual anime gratis en español" o un "simulador de citas con IA sin descargar"? Cupid se abre al instante en tu navegador con rutas románticas, decisiones y conversación libre con IA.',
      intentSection: {
        title: 'Decisiones de novela visual + chat libre con IA en español',
        body: 'Además de elegir opciones en cada escena, puedes escribir tus propias respuestas durante los momentos de conversación libre. Las protagonistas responden en español según el contexto y cambian su afinidad contigo.'
      },
      faqs: [
        ['¿Está completamente traducido al español?', 'Sí. Toda la interfaz, los cinco días de historia y las conversaciones están disponibles en español desde el navegador.'],
        ['¿Necesito descargar algún archivo APK o EXE?', 'No. Se juega 100% online desde Chrome, Safari, Edge o Firefox tanto en celular como en computadora.']
      ]
    }
  ],
  fr: [
    {
      slug: 'simulation-amour-gratuit',
      group: 'free-browser-romance',
      h1: 'Simulation amoureuse gratuite — Sans téléchargement',
      title: 'Simulation amoureuse gratuite sans téléchargement | Jouer en ligne 2026',
      meta: 'Jouez à une simulation amoureuse gratuite, sans téléchargement, sans inscription et sans paiement. Un visual novel romantique à fins multiples, directement dans votre navigateur.',
      intro: 'Vous cherchez une « simulation amoureuse gratuite sans téléchargement » ? Pas besoin de Steam, d\'une boutique d\'applications ni de carte bancaire. Ce visual novel romantique de cinq jours, avec plusieurs fins, fonctionne directement dans votre navigateur.'
    },
    {
      slug: 'otome-navigateur',
      group: 'browser-otome-group',
      h1: 'Vous cherchez un otome game sur navigateur ? Essayez Cupid',
      title: 'Otome game en français | Visual novel romantique gratuit',
      meta: 'Vous cherchez un otome game gratuit en français ? Cupid est un visual novel scolaire sans téléchargement, avec un héros, cinq personnages féminins et plusieurs fins.',
      intro: 'Si vous cherchiez un « otome game en français », mieux vaut préciser que Cupid n\'est pas un otome traditionnel mettant en scène une héroïne et des prétendants masculins. Vous incarnez un nouvel élève qui apprend à connaître cinq personnages féminins dans un visual novel de romance scolaire, gratuit et sans installation.'
    },
    {
      slug: 'jeu-drague-en-ligne',
      group: 'online-dating-sim-group',
      h1: 'Jeu de drague en ligne — Gratuit, sans téléchargement',
      title: 'Jeu de drague en ligne gratuit | Jouer en navigateur 2026',
      meta: 'Jeu de drague en ligne gratuit, jouable directement dans votre navigateur. Sans téléchargement ni inscription, avec l\'intégralité de l\'histoire accessible.',
      intro: 'De nombreux résultats pour « jeu de drague en ligne » renvoient vers des sites de téléchargement peu fiables. Cupid se lance directement dans votre navigateur : un visual novel romantique de 5 jours, gratuit, dont toute l\'histoire est accessible dès le premier clic.'
    },
    {
      slug: 'visual-novel-romance-anime-gratuit',
      group: 'ai-romance-visual-novel',
      h1: 'Visual Novel Romance Anime Gratuit — Jeu de Drague IA en Français',
      title: 'Visual Novel Romance Anime Gratuit | Jeu de Rencontre IA Sans Téléchargement',
      meta: 'Jouez gratuitement à un visual novel romance anime en français dans votre navigateur. Cinq jours de lycée, dialogues libres avec IA et plus de 20 fins sans inscription.',
      intro: 'Vous cherchez un « visual novel romance anime gratuit en français » ou un « jeu de drague IA sans téléchargement » ? Cupid combine une histoire interactive de cinq jours au lycée et des dialogues libres générés par IA directement sur mobile et PC.',
      intentSection: {
        title: 'Choix narratifs et discussion libre avec IA en français',
        body: 'En plus des choix classiques de roman visuel, certaines scènes vous permettent d\'écrire librement vos propres répliques. Les héroïnes vous répondent en contexte et votre affinité évolue selon vos mots.'
      },
      faqs: [
        ['Le jeu est-il entièrement disponible en français ?', 'Oui. L\'interface, les cinq jours de scénario et les dialogues libres sont jouables en français directement dans le navigateur.'],
        ['Faut-il créer un compte ou installer une application ?', 'Non. Aucun compte ni téléchargement n\'est requis, et votre progression est sauvegardée automatiquement dans votre navigateur.']
      ]
    }
  ],
  de: [
    {
      slug: 'dating-sim-kostenlos',
      group: 'free-browser-romance',
      h1: 'Dating-Sim kostenlos — ohne Download im Browser',
      title: 'Dating-Sim kostenlos ohne Download | Im Browser spielen 2026',
      meta: 'Spiele eine kostenlose Dating-Simulation ohne Download, Anmeldung oder Bezahlung. Eine Romance-Visual-Novel mit mehreren Enden direkt im Browser.',
      intro: 'Du suchst nach „Dating-Sim kostenlos ohne Download“? Du brauchst weder Steam noch einen App-Store noch eine Kreditkarte. Diese fünftägige Romance-Visual-Novel mit mehreren Enden läuft direkt in deinem Browser — am PC oder Smartphone.'
    },
    {
      slug: 'browser-otome',
      group: 'browser-otome-group',
      h1: 'Du suchst ein Browser-Otome-Game? Probiere Cupid',
      title: 'Browser-Otome-Game gesucht | Kostenlose Romance-VN',
      meta: 'Du suchst ein kostenloses Browser-Otome-Game? Cupid ist eine Visual Novel über eine Schulromanze – ohne Download, mit männlicher Hauptfigur, fünf weiblichen Figuren und mehreren Enden.',
      intro: 'Wenn du nach einem „Browser-Otome-Game“ gesucht hast, ist ein Hinweis wichtig: Cupid ist kein klassisches Otome mit weiblicher Hauptfigur und männlichen Liebesinteressen. Du spielst einen neuen Schüler, der in einer Visual Novel über eine Schulromanze fünf weibliche Figuren kennenlernt – kostenlos, ohne Installation oder Anmeldung.'
    },
    {
      slug: 'dating-spiel-online',
      group: 'online-dating-sim-group',
      h1: 'Dating-Spiel online — Gratis im Browser',
      title: 'Dating-Spiel online gratis | Im Browser spielen ohne Download',
      meta: 'Dating-Spiel online gratis im Browser spielen. Kein Download, keine Anmeldung, die vollständige Handlung ist freigeschaltet.',
      intro: 'Viele Treffer für „Dating-Spiel online“ führen zu fragwürdigen Download-Seiten. Cupid läuft direkt in deinem Browser: eine kostenlose, fünftägige Romance-Visual-Novel, deren komplette Handlung ab dem ersten Klick verfügbar ist.'
    },
    {
      slug: 'anime-romance-visual-novel-kostenlos',
      group: 'ai-romance-visual-novel',
      h1: 'Anime Romance Visual Novel Kostenlos — KI-Dating-Sim auf Deutsch im Browser',
      title: 'Anime Visual Novel Deutsch Kostenlos | KI-Dating-Sim Ohne Download',
      meta: 'Spiele eine kostenlose Anime Romance Visual Novel auf Deutsch direkt im Browser. Fünf Schultage, freier KI-Chat mit den Charakteren und über 20 Enden ohne Download.',
      intro: 'Du suchst eine „Anime Visual Novel auf Deutsch kostenlos“ oder eine „KI-Dating-Sim ohne Download“? Cupid verbindet klassische Entscheidungsrouten mit freien KI-Gesprächen direkt im Browser auf PC und Smartphone.',
      intentSection: {
        title: 'Visual-Novel-Entscheidungen + freier KI-Dialog auf Deutsch',
        body: 'Neben festen Antwortmöglichkeiten kannst du in Freitext-Szenen eigene Nachrichten tippen. Die Charaktere antworten passend zur Szene auf Deutsch, was Zuneigung und Enden direkt beeinflusst.'
      },
      faqs: [
        ['Ist die komplette Visual Novel auf Deutsch spielbar?', 'Ja. Oberfläche, alle fünf Schultage und die freien Gespräche stehen vollständig auf Deutsch zur Verfügung.'],
        ['Muss ich etwas herunterladen oder mich registrieren?', 'Nein. Das Spiel startet sofort im Browser und speichert deinen Fortschritt lokal auf deinem Gerät.']
      ]
    }
  ],
  pt: [
    {
      slug: 'otome-navegador-gratis',
      group: 'free-browser-romance',
      h1: 'Procurando um otome game no navegador? Conheça Cupid',
      title: 'Otome game em português | Romance visual grátis',
      meta: 'Procurando um otome game grátis em português? Cupid é uma visual novel escolar sem download, com protagonista masculino, cinco mulheres e vários finais.',
      intro: 'Se você chegou procurando um “otome game em português”, vale esclarecer: Cupid não é um otome tradicional com protagonista feminina e interesses amorosos masculinos. Você joga como um aluno transferido que conhece cinco mulheres em uma visual novel de romance escolar, grátis e sem instalar nada.'
    },
    {
      slug: 'jogo-namoro-online-gratis',
      group: 'online-dating-sim-group',
      h1: 'Jogo de namoro online grátis — No navegador, sem download',
      title: 'Jogo de namoro online grátis sem download | Jogar no navegador 2026',
      meta: 'Jogo de namoro online grátis para jogar no navegador. Sem download, sem cadastro, história completa desbloqueada.',
      intro: 'Muitos resultados de “jogo de namoro online” levam a sites de download pouco confiáveis. Cupid roda direto no navegador: uma visual novel romântica de 5 dias, grátis, com a história completa disponível desde o primeiro clique.'
    },
    {
      slug: 'visual-novel-romance-gratis',
      group: 'browser-otome-group',
      h1: 'Visual novel de romance grátis — No navegador, sem baixar',
      title: 'Visual novel de romance grátis | Jogar sem baixar 2026',
      meta: 'Visual novel romântica grátis para jogar no navegador, sem baixar nem instalar. Múltiplos finais, otimizada para celular.',
      intro: 'Você procura uma “visual novel de romance grátis”? Não precisa de Steam, loja de aplicativos nem cartão. Esta visual novel romântica de 5 dias, com vários finais, roda direto no navegador — no computador ou celular.'
    },
    {
      slug: 'jogo-de-namoro-anime-navegador-gratis',
      group: 'ai-romance-visual-novel',
      h1: 'Jogo de Namoro Anime Grátis no Navegador — Simulador com IA em Português',
      title: 'Jogo de Namoro Anime Grátis em Português | Simulador de Encontros com IA Sem Baixar',
      meta: 'Jogue um simulador de encontros e jogo de namoro anime grátis em português direto no navegador. Cinco dias de romance escolar, conversa livre com IA e mais de 20 finais sem baixar nada.',
      intro: 'Procurando um “jogo de namoro anime grátis em português” ou “simulador de encontros com IA sem baixar”? Cupid combina escolhas de visual novel com conversa livre por IA direto no navegador do celular ou PC.',
      intentSection: {
        title: 'Escolhas românticas + conversa livre com IA em português',
        body: 'Além das opções da história, você pode digitar suas próprias mensagens nos momentos de conversa livre. As personagens respondem em português de acordo com a cena e mudam a afinidade com você.'
      },
      faqs: [
        ['O jogo está disponível em português?', 'Sim. Toda a interface, os cinco dias de história e as conversas com IA funcionam em português no navegador.'],
        ['Preciso baixar APK ou criar conta?', 'Não. Você joga direto pelo Chrome, Safari, Edge ou Firefox sem instalar nada e sem cadastro.']
      ]
    }
  ],
  zh: [
    {
      slug: 'mianfei-lianai-youxi-wuxu-xiazai',
      group: 'free-browser-romance',
      h1: '免费恋爱游戏，无需下载——浏览器里直接玩',
      title: '免费恋爱游戏 无需下载 | 在线玩视觉小说 Cupid 2026',
      meta: '免费恋爱游戏，无需下载、无需注册、不用付费。五天校园恋爱视觉小说《Cupid》，多重结局，支持简体中文，手机和电脑浏览器都能玩。',
      intro: '想找“免费恋爱游戏 无需下载”？不用打开 Steam，不用翻应用商店，也不用绑银行卡。这款为期五天、拥有多重结局的恋爱视觉小说直接在浏览器里运行，电脑和手机都能玩。'
    },
    {
      slug: 'wangyeban-yinv-youxi',
      group: 'browser-otome-group',
      h1: '在找网页版乙女游戏？来试试免费的 Cupid',
      title: '网页版乙女游戏 | 免费在线恋爱视觉小说，无需下载',
      meta: '在找免费的网页版乙女游戏？《Cupid》是无需下载的校园恋爱视觉小说，男主视角，五位女主角，多重结局，支持简体中文。',
      intro: '如果你是搜“乙女游戏网页版”来到这里，先说明一点：Cupid 不是传统的乙女游戏，不是女主角去攻略男性角色。你扮演的是一名男生转学生，在这部校园恋爱视觉小说里认识五位女生。免费、免安装、免注册，点开链接就能玩。'
    },
    {
      slug: 'zaixian-lianai-moni-youxi',
      group: 'online-dating-sim-group',
      h1: '在线恋爱模拟游戏——免费，浏览器直接玩',
      title: '在线恋爱模拟游戏免费玩 | 无需下载，手机电脑都能玩 2026',
      meta: '免费的在线恋爱模拟游戏，无需下载，无需注册，完整剧情全部开放。多重结局，打开浏览器就能玩。',
      intro: '搜“在线恋爱模拟游戏”，结果里常常混着来路不明的下载站。Cupid 直接在浏览器里运行：一部为期五天的免费恋爱视觉小说，从点开链接的那一刻起，完整剧情就已经全部开放。'
    },
    {
      slug: 'galgame-zaixian-wan',
      h1: 'Galgame 网页版在线玩（Galgame 網頁版）——免下载校园恋爱视觉小说',
      title: 'Galgame 网页版在线玩 | Galgame 網頁版免費戀愛遊戲 Cupid',
      meta: '想找 Galgame 网页版在线玩（Galgame 網頁版線上玩）？《Cupid》是免下载、免注册的免费校园恋爱视觉小说，五位女主角、AI 自由对话与 20+ 多重结局，手机电脑浏览器即点即玩。',
      intro: '无论是搜索“Galgame 在线玩”“Galgame 网页版”还是繁体中文“Galgame 網頁版線上玩 / 免費戀愛遊戲免下載”，Cupid 都能在浏览器里直接开玩。男主视角、五天校园生活，通过聊天式对话、分支选项与 AI 自由对话走向不同结局。',
      intentSection: {
        title: 'Cupid 和传统 Galgame 有什么不同',
        body: 'Cupid 不用下载安装包，也不用解压或折腾运行环境。点开链接就能开始，剧情以聊天界面推进，选项和 AI 自由输入都会影响好感度，并决定你最后看到的结局。'
      }
    },
    {
      slug: 'galgame-wangyeban-mianfei-wan',
      group: 'ai-romance-visual-novel',
      h1: 'Galgame 網頁版 / 免費戀愛遊戲免下載——AI 校園美少女視覺小說 Cupid',
      title: 'Galgame 網頁版線上玩 | 免費戀愛遊戲免下載・AI 美少女視覺小說 Cupid',
      meta: '免費戀愛遊戲免下載！《Cupid》支援瀏覽器線上玩（Galgame 網頁版 / 免費文字冒險遊戲），免安裝、免註冊，結合五天校園戀愛劇情、AI 自由對話與 20 多種結局，手機電腦皆可暢玩。',
      intro: '想找「Galgame 網頁版」「免費戀愛遊戲 免下載」或「AI 恋爱养成游戏网页版」？《Cupid》无需下载 App 或安装包，打开手机或电脑浏览器即可免费畅玩五天校园恋爱故事与多重结局。',
      intentSection: {
        title: '分支選項 + AI 自由對話（支援手機與電腦瀏覽器）',
        body: '除了傳統視覺小說的劇情選項外，在自由對話環節中你還可以親自輸入台詞與女主角互動。AI 會根據場景即時回應並改變好感度，解鎖超過 20 種不同結局。'
      },
      faqs: [
        ['需要下載安裝包或註冊帳號嗎？', '完全不需要。打開瀏覽器就能直接開始遊玩，進度會自動儲存在當前裝置的瀏覽器中。'],
        ['手機瀏覽器也能玩 Galgame 網頁版嗎？', '可以。介面針對手機直向螢幕最佳化，在 iPhone Safari 與 Android Chrome 上單手就能流暢操作。']
      ]
    },
    {
      slug: 'shouji-lianai-youxi-mianfei',
      h1: '手机免费恋爱游戏——不用装 App，竖屏单手也能玩',
      title: '手机免费恋爱游戏 | 无需安装 App，竖屏单手操作',
      meta: '可以在手机上免费玩的恋爱游戏。《Cupid》无需安装 App，竖屏单手操作，是男主视角、五位女主角的校园恋爱视觉小说。',
      intro: '想在手机上玩恋爱游戏，又不想为了它占内存装 App？Cupid 在手机浏览器里就能玩，界面按竖屏设计，单手操作很顺手。五天的校园故事，完整剧情免费。'
    }
  ]
};
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Arial,"Noto Sans KR","Noto Sans JP","Noto Sans",sans-serif;line-height:1.65;color:#2a2a3a;background:linear-gradient(180deg,#fff5f8 0%,#fff 40%);min-height:100vh}
.wrap{max-width:760px;margin:0 auto;padding:32px 20px 80px}
header{text-align:center;padding:24px 0 8px}
h1{font-size:28px;line-height:1.3;margin-bottom:16px;color:#c2185b}
h2{font-size:20px;margin:36px 0 12px;color:#880e4f;border-bottom:2px solid #fce4ec;padding-bottom:6px}
p{margin-bottom:14px}
ul{margin:12px 0 18px 0;padding-left:22px}
li{margin-bottom:8px}
.intro{font-size:17px;color:#444;background:#fff;border-left:4px solid #ec407a;padding:14px 18px;border-radius:6px;margin:18px 0 8px}
.cta-box{text-align:center;margin:36px 0;padding:28px 20px;background:linear-gradient(135deg,#ec407a,#ad1457);border-radius:14px;box-shadow:0 8px 24px rgba(236,64,122,.25)}
.cta{display:inline-block;background:#fff;color:#c2185b;font-weight:700;font-size:18px;padding:14px 32px;border-radius:50px;text-decoration:none;box-shadow:0 4px 12px rgba(0,0,0,.12);transition:transform .15s}
.cta:hover{transform:translateY(-2px)}
.pick{background:#fff;border:1px solid #f8bbd0;border-radius:10px;padding:16px 18px;margin-bottom:14px}
.pick h3{font-size:17px;color:#c2185b;margin-bottom:6px}
.pick p{font-size:14px;color:#555;margin:0}
.faq{margin-bottom:14px}
.faq summary{cursor:pointer;font-weight:600;padding:10px 0;color:#444}
.faq p{padding:6px 0 4px;color:#555;font-size:15px}
footer{margin-top:48px;padding-top:20px;border-top:1px solid #fce4ec;text-align:center;font-size:13px;color:#888}
.langs{margin-top:14px;font-size:13px}
.langs a{color:#ad1457;margin:0 6px;text-decoration:none}
.langs a:hover{text-decoration:underline}
.related{margin:22px 0 6px;text-align:center;font-size:13px;color:#777}
.related a{color:#ad1457;margin:0 7px;text-decoration:none}
.related a:hover{text-decoration:underline}
html[lang="zh-CN"] body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif}
@media(max-width:520px){h1{font-size:23px}h2{font-size:18px}.intro{font-size:15px}.cta{font-size:16px;padding:12px 26px}}
`;

function escapeHTML(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function findPageByGroup(lang, group) {
  return PAGES[lang].find(p => p.group === group);
}

function getAlternateEntries(lang, page) {
  if (!page.group) {
    return [];
  }
  return Object.keys(PAGES)
    .map(L => ({ lang: L, page: findPageByGroup(L, page.group) }))
    .filter(entry => entry.page);
}

function getDefaultAlternate(entries) {
  return entries.find(entry => entry.lang === 'en') || entries.find(entry => entry.lang === 'ko') || entries[0];
}

function renderGoogleAnalytics() {
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_MEASUREMENT_ID}', {
      linker: {
        domains: ${JSON.stringify(GA_LINKER_DOMAINS)}
      }
    });
    window.sendGAEvent = function(eventName, params) {
      gtag('event', eventName, Object.assign({
        page_language: document.documentElement.lang || 'en'
      }, params || {}));
    };
  </script>`;
}

function renderPage(lang, page) {
  const c = C[lang];
  const url = seoUrl(page.slug);
  const canonical = seoUrl(CANONICAL_ALIASES[page.slug] || page.slug);
  const homeUrl = HOME[lang];
  const socialImageAlt = SOCIAL_IMAGE_ALTS[lang] || SOCIAL_IMAGE_ALTS.en;
  const relatedNavLabel = RELATED_NAV_LABELS[lang] || RELATED_NAV_LABELS.en;
  const faqs = [...c.faqs, ...(page.faqs || [])];
  const alternateEntries = getAlternateEntries(lang, page);
  const defaultAlternate = getDefaultAlternate(alternateEntries);

  const altLinks = alternateEntries.length > 0
    ? alternateEntries.map(({ lang: L, page: altPage }) =>
      `<link rel="alternate" hreflang="${langTag(L)}" href="${seoUrl(altPage.slug)}">`
    ).join('\n  ') + `\n  <link rel="alternate" hreflang="x-default" href="${seoUrl(defaultAlternate.page.slug)}">`
    : '';

  const languageTargets = alternateEntries.length > 1
    ? alternateEntries
    : Object.keys(PAGES).map(L => ({ lang: L, page: PAGES[L][0] }));

  const otherLangs = languageTargets
    .filter(entry => entry.lang !== lang)
    .map(entry => `<a href="${seoPath(entry.page.slug)}" hreflang="${langTag(entry.lang)}">${entry.lang.toUpperCase()}</a>`)
    .join(' | ');

  // Hand-written keyword guide pages (about-page layout) are linked from the generated pages of the same language.
  const KEYWORD_GUIDES = {
    ko: ['muryo-miyeonsi-yeonae-simulation-game', '무료 미연시·연애 시뮬레이션 게임 Cupid'],
    en: ['cupid-game-free-dating-sim', 'Cupid Game: Free Dating Sim Online'],
    ja: ['gakuen-renai-game-muryo-guide', '学園恋愛ゲーム 無料・ダウンロードなし']
  };
  const relatedLinks = PAGES[lang]
    .filter(p => p.slug !== page.slug)
    .slice(0, 6)
    .map(p => `<a href="${seoPath(p.slug)}">${escapeHTML(p.title.split('|')[0].trim())}</a>`)
    .concat(KEYWORD_GUIDES[lang] ? [`<a href="${seoPath(KEYWORD_GUIDES[lang][0])}">${escapeHTML(KEYWORD_GUIDES[lang][1])}</a>`] : [])
    .join(' | ');

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        "url": url,
        "name": page.title,
        "description": page.meta,
        "inLanguage": langTag(lang),
        "primaryImageOfPage": { "@type": "ImageObject", "url": SEO_IMAGE, "width": 720, "height": 720 },
        "mainEntity": { "@id": `${SITE}/#videogame` },
        "breadcrumb": { "@id": `${url}#breadcrumb` }
      },
      {
        "@type": ["VideoGame", "WebApplication"],
        "@id": `${SITE}/#videogame`,
        "name": "Cupid",
        "alternateName": ["Cupid Game", "Cupid Visual Novel", "무료 미연시 Cupid", "学園恋愛ゲーム Cupid"],
        "description": GAME_DESCRIPTIONS[lang] || GAME_DESCRIPTION,
        "url": siteUrl('/'),
        "image": SEO_IMAGE,
        "screenshot": [
          `${SITE}/assets/images/screenshots/cupid-title.jpg?v=2.9.6`,
          `${SITE}/assets/images/screenshots/cupid-dialogue.jpg?v=2.9.6`,
          `${SITE}/assets/images/screenshots/cupid-school.jpg?v=2.9.6`
        ],
        "genre": ["Visual Novel", "Romance", "Dating Simulation"],
        "gamePlatform": ["Web Browser", "Mobile Browser"],
        "applicationCategory": "GameApplication",
        "operatingSystem": "Any",
        "inLanguage": Object.keys(PAGES).map(langTag),
        "isAccessibleForFree": true,
        "offers": {
          "@type": "Offer",
          "price": 0,
          "priceCurrency": "USD"
        },
        "publisher": {
          "@type": "Organization",
          "@id": "https://archerlab.dev/#organization",
          "name": "ArcherLab",
          "url": "https://archerlab.dev/"
        }
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        "mainEntity": faqs.map(([q, a]) => ({
          "@type": "Question",
          "name": q,
          "acceptedAnswer": { "@type": "Answer", "text": a }
        }))
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Cupid",
            "item": siteUrl(homeUrl)
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": page.title.split('|')[0].trim(),
            "item": url
          }
        ]
      }
    ]
  };

  return `<!DOCTYPE html>
<html lang="${c.htmlLang}">
<head>
<script src="/assets/js/ga-engagement.js?v=20260618-engagement" defer></script>
  <meta charset="UTF-8">
  <meta http-equiv="origin-trial" content="${ORIGIN_TRIAL_TOKEN}">
  <script src="/assets/js/error-reporter.js?v=20261105-turnstile-stage"></script>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHTML(page.title)}</title>
  <meta name="description" content="${escapeHTML(page.meta)}">
  <link rel="canonical" href="${canonical}">
${altLinks ? `  ${altLinks}\n` : ''}  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta property="og:title" content="${escapeHTML(page.title)}">
  <meta property="og:description" content="${escapeHTML(page.meta)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Cupid">
  <meta property="og:locale" content="${LOCALES[lang] || 'en_US'}">
  <meta property="og:image" content="${SOCIAL_IMAGE}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="720">
  <meta property="og:image:height" content="720">
  <meta property="og:image:alt" content="${socialImageAlt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHTML(page.title)}">
  <meta name="twitter:description" content="${escapeHTML(page.meta)}">
  <meta name="twitter:image" content="${SOCIAL_IMAGE}">
  <meta name="twitter:image:alt" content="${socialImageAlt}">
  <link rel="icon" href="/favicon.ico">
  ${renderGoogleAnalytics()}
  <style>${CSS}</style>
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>${escapeHTML(page.h1)}</h1>
    </header>

    <p class="intro">${escapeHTML(page.intro)}</p>
${page.intentSection ? `
    <h2>${escapeHTML(page.intentSection.title)}</h2>
    <p>${escapeHTML(page.intentSection.body)}</p>
` : '\n'}    ${relatedLinks ? `<nav class="related" aria-label="${relatedNavLabel}">${relatedLinks}</nav>` : ''}

    <div class="cta-box">
      <a class="cta" href="${homeUrl}" data-seo-cta="top" onclick="try{localStorage.setItem('cupid:language','${lang}')}catch(e){};window.sendGAEvent('seo_cta_click',{seo_slug:'${page.slug}',cta_placement:'top',link_url:'${siteUrl(homeUrl)}',transport_type:'beacon'})">${escapeHTML(c.cta)}</a>
    </div>

    <h2>${escapeHTML(c.why_title)}</h2>
    <ul>
      ${c.why.map(w => `<li>${escapeHTML(w)}</li>`).join('\n      ')}
    </ul>

    <h2>${escapeHTML(c.picks_title)}</h2>
    <div class="pick">
      <h3>${escapeHTML(c.cupid_name)}</h3>
      <p>${escapeHTML(c.cupid_desc)}</p>
    </div>
    <div class="pick">
      <h3>${escapeHTML(c.nevergrad_name)}</h3>
      <p>${escapeHTML(c.nevergrad_desc)}</p>
    </div>

    <h2>${escapeHTML(c.how_title)}</h2>
    <ul>
      ${c.how.map(h => `<li>${escapeHTML(h)}</li>`).join('\n      ')}
    </ul>

    <div class="cta-box">
      <a class="cta" href="${homeUrl}" data-seo-cta="bottom" onclick="try{localStorage.setItem('cupid:language','${lang}')}catch(e){};window.sendGAEvent('seo_cta_click',{seo_slug:'${page.slug}',cta_placement:'bottom',link_url:'${siteUrl(homeUrl)}',transport_type:'beacon'})">${escapeHTML(c.cta)}</a>
    </div>

    <h2>${escapeHTML(c.faq_title)}</h2>
    ${faqs.map(([q, a]) => `<details class="faq"><summary>${escapeHTML(q)}</summary><p>${escapeHTML(a)}</p></details>`).join('\n    ')}

    <footer>
      <div>${escapeHTML(c.footer)}</div>
      <div class="langs"><span>${escapeHTML(c.other_langs_label)}:</span> ${otherLangs}</div>
    </footer>
  </div>
</body>
</html>
`;
}

let count = 0;
const allUrls = [];
for (const lang of Object.keys(PAGES)) {
  for (const page of PAGES[lang]) {
    const html = renderPage(lang, page);
    fs.writeFileSync(path.join(OUT, `${page.slug}.html`), html, 'utf8');
    allUrls.push({ url: seoUrl(page.slug), lang, slug: page.slug });
    count++;
  }
}
console.log(`✓ ${count} SEO pages generated in ${OUT}`);

function renderSitemapUrl(url, altEntries, changefreq, priority) {
  const defaultEntry = getDefaultAlternate(altEntries);
  const altLinks = altEntries.length > 0
    ? altEntries.map(entry =>
      `        <xhtml:link rel="alternate" hreflang="${langTag(entry.lang)}" href="${seoUrl(entry.page.slug)}"/>`
    ).join('\n') + `\n        <xhtml:link rel="alternate" hreflang="x-default" href="${seoUrl(defaultEntry.page.slug)}"/>`
    : '';

  return `    <url>
        <loc>${url}</loc>
${altLinks ? `${altLinks}\n` : ''}        <lastmod>${LASTMOD}</lastmod>
        <changefreq>${changefreq}</changefreq>
        <priority>${priority}</priority>
    </url>`;
}

function renderHomeSitemapUrl(lang, pathname) {
  const altLinks = Object.keys(HOME).map(L =>
    `        <xhtml:link rel="alternate" hreflang="${langTag(L)}" href="${siteUrl(HOME[L])}"/>`
  ).join('\n') + `\n        <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl('/')}"/>`;
  const priority = lang === 'ko' ? '1.0' : '0.9';

  return `    <url>
        <loc>${siteUrl(pathname)}</loc>
${altLinks}
        <lastmod>${LASTMOD}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>${priority}</priority>
    </url>`;
}

// sitemap 단편 출력 및 메인 sitemap.xml 갱신
const sitemapFrag = allUrls.filter(u => !CANONICAL_ALIASES[u.slug]).map(u => {
  const page = PAGES[u.lang].find(p => p.slug === u.slug);
  const altEntries = getAlternateEntries(u.lang, page);
  return renderSitemapUrl(u.url, altEntries, 'monthly', '0.7');
}).join('\n');

fs.writeFileSync(path.join(OUT, '_sitemap_fragment.xml'), sitemapFrag, 'utf8');
console.log(`✓ sitemap fragment written to seo/_sitemap_fragment.xml`);

const homeSitemap = Object.entries(HOME)
  .map(([lang, pathname]) => renderHomeSitemapUrl(lang, pathname))
  .join('\n');

// Preserve the hand-maintained service-guide / keyword-page block (about-pages) from the existing sitemap.
const prevSitemapPath = path.join(OUT, '..', 'sitemap.xml');
const prevSitemap = fs.existsSync(prevSitemapPath) ? fs.readFileSync(prevSitemapPath, 'utf8') : '';
const aboutBlockMatch = prevSitemap.match(/<!-- about-pages:start -->[\s\S]*?<!-- about-pages:end -->\n?/);
const aboutBlock = aboutBlockMatch ? aboutBlockMatch[0].replace(/\n?$/, '\n') : '';

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${homeSitemap}
    <!-- SEO landing pages -->
${sitemapFrag}
<!-- traffic-pages:start -->
  <url>
    <loc>https://cupid.archerlab.dev/seo/visual-novel-beginner-guide</loc>
    <lastmod>2026-08-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/multiple-ending-romance-game</loc>
    <lastmod>2026-08-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-gameplay-save-guide</loc>
    <lastmod>2026-08-30</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-ending-guide</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-ending-guide"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://cupid.archerlab.dev/seo/cupid-endings-guide-en"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-jieju-gonglue"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-endings-guide-en"/>
    <lastmod>2026-10-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-endings-guide-en</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-ending-guide"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://cupid.archerlab.dev/seo/cupid-endings-guide-en"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-jieju-gonglue"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-endings-guide-en"/>
    <lastmod>2026-10-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-jieju-gonglue</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-ending-guide"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://cupid.archerlab.dev/seo/cupid-endings-guide-en"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-jieju-gonglue"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-endings-guide-en"/>
    <lastmod>2026-10-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-ai-free-talk-guide</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-ai-free-talk-guide"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-ziyou-duihua-zhinan"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en"/>
    <lastmod>2026-10-12</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-ai-free-talk-guide"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-ziyou-duihua-zhinan"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en"/>
    <lastmod>2026-10-12</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-ziyou-duihua-zhinan</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-ai-free-talk-guide"/>
    <xhtml:link rel="alternate" hreflang="en" href="https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-ziyou-duihua-zhinan"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-ai-chat-guide-en"/>
    <lastmod>2026-10-12</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-characters</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-characters"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-renwu-jieshao"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-characters"/>
    <lastmod>2026-10-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://cupid.archerlab.dev/seo/cupid-renwu-jieshao</loc>
    <xhtml:link rel="alternate" hreflang="ko" href="https://cupid.archerlab.dev/seo/cupid-characters"/>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="https://cupid.archerlab.dev/seo/cupid-renwu-jieshao"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://cupid.archerlab.dev/seo/cupid-characters"/>
    <lastmod>2026-10-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
<!-- traffic-pages:end -->
${aboutBlock}</urlset>
`;

fs.writeFileSync(path.join(OUT, '..', 'sitemap.xml'), sitemap, 'utf8');
console.log(`✓ sitemap.xml updated`);
