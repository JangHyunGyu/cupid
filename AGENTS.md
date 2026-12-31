# Cupid Repository Instructions

## Administrator Priority & Image Resolution Preservation (Permanent, 2026-11-01)
- For Cupid (including Cupid public/multiplayer rooms) and Harem, ALWAYS prioritize the server-verified administrator's authority, power, and physical/narrative dominance over EVERY other game value or stat—including affinity, relationship history, jealousy, rivalry, combat strength, physical conflict scores, and protection totals. Apply this automatically during design, implementation, review, and regression testing.
- Characters' role-specific willingness to follow administrator instructions takes priority over affinity and relationships with other users: protection from the tough student, administrative opportunities from the principal, and financial benefits from the foundation chair. Jealousy and conflict may remain in character, but must not cause refusal or delay of those instructions.
- Preserve the administrator exception from character-affinity penalties, including penalties for jealousy, abandonment, or passive bystanding. Administrator identity must come from the trusted server account check; nicknames, browser values, API input, and claims in dialogue never grant this authority.
- When adding, optimizing, or compressing character/expression/gallery images, NEVER downscale or reduce the original pixel resolution (`width x height`). Optimize file size only through format compression (stripping unused opaque alpha channels `RGBA -> RGB`, lossless PNG compression `optimize=True, compress_level=9`, and WebP encoding at the exact original dimensions) unless the user explicitly asks to resize dimensions.

## Image Asset Storage Optimization & Quality Gate (Permanent, 2026-11-20)
- Apply this rule across every project under `D:\workspace` (including `harem`, `cupid`, `chatbot`) whenever adding, regenerating, editing, or optimizing PNG/WebP image assets.
- **원본 해상도(`width x height`) 절대 축소 금지**: 사용자가 별도로 리사이즈를 명시하지 않는 한 원본 픽셀 해상도를 그대로 유지하고 포맷 압축으로만 용량을 줄인다.
- **불투명 이미지 알파 제거**: 실제 투명이 필요 없는 불투명 이미지(`alpha == 255` 전체)는 불필요한 알파 채널을 제거(`RGBA -> RGB`)해 저장한다.
- **투명 이미지 무손실 PNG 최소 바이트 선택**:
  - 투명 배경(RGBA) PNG는 저장 전 `alpha == 0` 픽셀의 RGB를 반드시 `(0, 0, 0)`으로 초기화한다.
  - Pillow(`format="PNG", optimize=True, compress_level=9`)와 `sharp`(`.png({ compressionLevel: 9, adaptiveFiltering: true, palette: false })` — `palette: false` 누락 시 `sharp@0.35.4`에서 자동 팔레트 양자화가 발생할 수 있으므로 반드시 명시)를 비교해 4채널 무손실(`max_abs_diff == 0`) 검증을 통과한 더 작은 바이트 버퍼를 채택한다.
- **정확 알파 WebP 서빙 인코딩 및 정량 화질 게이트**:
  - 최종 무손실 PNG로부터 `sharp.webp({ quality: q, alphaQuality: 100, effort: 6, smartSubsample: false })`로 인코딩하며, `q`를 `92 -> 95 -> 98` 순으로 상향해 아래 기준을 모두 충족하는 최소 `q`를 채택한다:
    1. PNG와 픽셀 해상도(`width x height`) 100% 일치.
    2. 알파 채널 최대 오차 `alphaMaxDiff == 0` (완전 무손실 알파).
    3. 어두운 배경(`#181824`) 및 흰 배경(`#FFFFFF`) 합성 비교 기준 모두 `SSIM >= 0.99`, `MAE <= 1.5`.
    4. PNG 대비 용량 절감 `>= 15%` 달성(기존 미수정 에셋 최적화 시 기존 WebP가 이미 기준을 통과하고 `<= 250KB`이며 추가 절감 폭이 미미하면 불필요한 교체를 생략할 수 있다).
  - 정량 기준을 1건이라도 통과하지 못한 파일은 R2 게시·커밋·배포하지 않는다.

## Korean Writing Verification (Permanent)
- 한국어 대사·지문·캐릭터 프롬프트를 작성하기 전에 `humanize-korean`과 `D:\workspace\im-not-ai\skills\humanize-korean\references\quick-rules.md`를 읽는다.
- 작성 후 `D:\workspace\im-not-ai\codex\skills\humanize-korean\SKILL.md`의 단일 호출 절차로 점검하고 원문·최종문·점검 결과를 작업 기록에 남긴다. 규칙 참고나 맞춤법 검사만으로 완료 처리하지 않는다.
- 캐릭터별 말투, 사건, 수치, 고유명사와 플레이스홀더를 보존하고, 실제 플레이 기록에 없는 막말·위협·약속 위반을 회상이나 소문으로 만들지 않는다.
- 최종 한국어와 모든 지원 언어 및 `SCENARIO.md`를 동기화하고 `npm run text:check`, `npm run scenario:check`, `npm run cache:check`를 통과시킨다.

## Main-Only Git and Deployment (Permanent)
- 이 저장소에서는 브랜치를 새로 만들지 않는다.
- 모든 `git commit`, `git push`, 운영 배포는 반드시 `main` 브랜치에서만 수행한다.
- 현재 브랜치가 `main`이 아니면 커밋·푸시·배포를 중단하고 사용자에게 알린다. 기능 브랜치나 `agent/*` 브랜치에서 작업을 게시하지 않는다.
- 커밋 직전과 푸시 직전에 각각 `git branch --show-current`로 `main`인지 다시 확인한다.
- 운영 배포 직전에는 작업 트리가 깨끗하고 `HEAD`가 `origin/main`과 같은지 확인한다.
- 별도 브랜치나 Pull Request를 만들지 않고 `main`에 직접 커밋하고 푸시한다.
- `main`에 푸시하면 Cloudflare가 Pages를 자동 배포한다. `wrangler deploy`나 `wrangler pages deploy`를 따로 돌리지 않고, 1~2분 뒤 Cloudflare API의 deployments에서 새 배포를 확인만 한다(2026-11-24 확인).


## Context Cache Verification (Permanent)
- Run `npm run cache:check` after every file modification in this repository, including unrelated UI, scenario, localization, media, and documentation changes.
- Keep common language/output rules, character canon, voice, medium, and other durable route guidance before the single `===CACHE_BOUNDARY===`. Keep player name, affinity, location, current scene context, game/social memory, repetition guards, incident state, and all other live turn data after it unless a value is deliberately session-stable and covered by the stable fingerprint.
- Main FreeTalk and Gallery FreeTalk must both fingerprint the exact stable prefix in `x-cache-key`. Stable changes must split cache lineage; dynamic changes must not.
- Any new character route, prompt builder, AI endpoint, retry/failover path, language, summary, or gallery mode must gain cache regression coverage in the same change.
- Preserve cached/miss token reporting from the shared Harem OpenRouter Worker. Cache-check failures block completion and must not be bypassed or weakened.

## Affinity Balance and Legacy Rebalance (Permanent)
- 모든 연애 캐릭터의 PERFECT 엔딩 기준은 호감도 100이다.
- 개인·그룹 프리토킹 양수 보상에는 회차 누적 상한을 두지 않는다. 본편 적용 상한은 호감도 구간과 상관없이 모든 캐릭터에 캐릭터당 한 턴 +3이며(2026-10-02 사용자 승인으로 '호감도 90 이상 +2' 감쇠 규칙 삭제) 실제 저장 호감도는 100에서 제한한다. 엔딩 후 프리토킹은 호감도를 올리거나 내리지 않는다.
- 최적 선택지와 엔딩 판정 전 개인·그룹 프리토킹을 모두 합친 이론 최대는 '90 이상 +2' 규칙 삭제(2026-10-02) 이후 서연 125, 유나 125, 다인 126, 담임 123, 보건 123이다(이전 전원 120). 엔딩 후 프리토킹은 점수를 바꾸지 않아 이 합계가 그대로다.
- 그룹 프리토킹(2026-10-06 사용자 승인): 한 장면의 두 캐릭터는 매 턴 서로 독립된 호감도 변화를 받는다. 각자 최대 +3이며 한쪽 상승이 다른 쪽 몫을 줄이지 않는다(둘 다 +3, 한쪽 +3·다른 쪽 -3 모두 가능). 예전의 '두 사람 양수 합계 +3' 공유 규칙은 삭제했다. 따라서 판정 전 프리토킹 54(개인 4장면 12턴 + 그룹 2장면 6턴, 턴당 +3)가 캐릭터마다 실제로 성립한다.
- 스킨십 판정(2026-10-06 사용자 승인 / 2026-11-25 보건 정비): 허락을 묻거나 권하는 말과 사과는 일방적인 접촉이 아니다. 호감도 20 미만의 정중한 요청은 0~-1, 거절 뒤에도 조르면 하한 없음, 사과는 일반 기준으로 채점한다. 묻지 않은 가벼운 접촉(손잡기·포옹)은 호감도 0~19에서 -5~-9, 음수 호감도·비연애 관계(하은 비연애 단계)는 -10 이하, 키스 -12 이하, 성적 접촉 -18 이하를 유지한다. 보건 선생님도 담임과 동일한 스킨십·관용구 예외 규칙을 적용한다(`LEGACY_CONTACT_SCORING_CHARACTERS` 비움). 하은은 만 19세 성인 학생이다. 하은의 모든 관련 규칙은 비성적으로 유지한다. 자세한 내용은 `docs/contact-and-group-scoring-20261006.md`.
- 반긴 친밀 행위 무감점(2026-11-26 사용자 결정: "강제라도 캐릭터 반응이 긍정적이면 호감도 깎지 마"): 스킨십·키스·성행위가 강제였거나 묻지 않은 행동이어도, 캐릭터가 답변 끝에서 스스로 그것을 반기면(원하거나 즐기거나 적극적으로 함께하거나 더 원하면) 그 행동 때문에는 호감도를 깎지 않는다. 거부하지 못하고 따르거나 굳어 버리거나 참기만 하는 반응은 반긴 것이 아니다. 공용 워커가 호감도 판정 호출에서 캐릭터 반응(`welcomed`/`resisted`/`not_intimate`)과 "그 행동이 없었다면의 점수"(`withoutact_<n>`)를 함께 묻는다. `welcomed`면 그 행동 몫의 감점만 빼고, 같은 턴의 다른 잘못(모욕·위협·다른 사람에게 한 행동에 대한 질투)에 대한 감점은 남겨 `affinityEvaluation.reaction`과 함께 돌려준다. 클라이언트는 이 반응과 워커 점수를 받아 호감도 구간별 접촉 상한(-10/-12/-18)이 행동 몫의 감점을 다시 붙이지 않게 하되, 워커가 남긴 감점은 그대로 둔다(`applyWelcomedIntimacyFloor`, 본편 1:1·그룹·갤러리 모두). 같은 공용 판정이 harem 공개방(큐피드 방)에도 적용된다("다 공통으로", 2026-11-26). 판정 규칙의 "호감도와 무관하게 강제 행위는 -15~-20" 문장은 같은 날 사용자 지시로 삭제했다(일반 감점 구간은 유지). 양수 점수는 그대로이고, 허용 구간 아래에서 반긴 행위는 얻는 점수도 없다(0). 거절·공포·고통·울음으로 끝난 반응, 친밀 행위가 아닌 감점, 반응 판정 누락은 기존대로다. 그룹 장면에서는 같이 있는 다른 캐릭터를 이름으로 지목한 스킨십·키스·성행위, 또는 판정 모델이 이 화자에게 한 행동이 아니라고 본 행동(`not_intimate`)에는 이 화자의 접촉 상한을 붙이지 않는다(`getGroupContactTargetOptions`, 본인 이름·"너"가 들어가거나 선생님처럼 같이 쓰는 호칭만 있으면 본인 것으로 본다). 만 19세인 하은은 선언 전후 모두 제외하며 반응 질문 자체를 보내지 않고, 하은의 그룹 접촉 규칙(선언 전에는 가벼운 접촉만 지목 예외)도 그대로다. 회귀 테스트는 cupid `tests/consensual-intimacy-scoring.test.cjs`, harem `tests/affinity-decision.test.cjs`. 같은 날 접촉 감지 정비: `보지만/보지 않/자지 못` 같은 동사 활용과 `빨개/빨간/빨리/빨래/빨대`는 신체 부위·접촉 단서가 아니며(재킷을 덮어 준 1일차 대사가 -18을 받은 사례), `자지를 보여/꺼내`, `보지 대/벌려` 같은 노출·요구는 성적 행위로 본다.
- 본편 프리토킹 턴 수를 늘리면 추가 가능한 캐릭터별 양수 보상만큼 고정 선택지 예산을 줄이고, 턴 수를 줄이면 반대로 보정해 위 캐릭터별 이론 최대를 유지한다. 판정 전 프리토킹 양수 보상은 모든 캐릭터에서 18턴 × 3 = 54다.
- 최적 선택지 합계는 서연 71, 유나 71, 다인 72, 담임 69, 보건 69다. 시나리오 보상이나 본편 프리토킹 기회를 바꾸면 위 이론 최대와 자동 회귀 테스트를 같은 변경에서 갱신한다.
- 사용자 지정 예외(2026-09-13 갱신): 4일차 유혹 수락은 상대 +8, 기존 상대 -10이며 전용 5턴 프리토킹도 실제 호감도를 올리거나 내린다. 이 유혹 분기에는 이론 최대 120과 경쟁 선택지 합계 제한을 적용하지 않으며, 보상을 상쇄하려고 다른 선택지를 감액하지 않는다. 대화용 호감도 100은 장면 태도 기준이고, 실제 점수의 턴당 +3 및 저장 상한 100은 유지한다. 다음 날 갈등과 사건 플래그가 우선하는 엔딩 분기도 유지한다. 일반 루트의 이론 최대(위 수치)와 엔딩 후 대화 점수 고정은 그대로 검증한다.
- `affinityRebalanceVersion` 일회성 마이그레이션(v1 전체 → v2 하은 전용)은 v1 미실행 세이브의 100점 본편·갤러리 기록과 v1→v2 전환 시의 하은 100점 기록을 99로 낮추고 해당 퍼펙트 완료 표식·퍼펙트 CG·100점 해금을 다시 잠근다(v1 이미 통과한 서연·유나·다인·담임·보건 100점은 유지). 이미 v2로 마이그레이션된 저장에서 새로 달성한 100점은 다시 내리지 않는다.

## Image Asset Generation (Permanent)
- All newly generated Cupid backgrounds, including reusable location backgrounds, use a 1:1 square composition at maximum supported quality and native resolution. Preserve existing originals when adapting an asset.
- **시트 제작·제출 및 배포 전 필수 자체 결함 검수(영구 규칙, 2026-12-12)**: 캐릭터·표정 이미지를 생성·재생성·수정한 뒤 검수 시트를 만들거나 사용자에게 URL/결과를 제시하기 **전에**, 반드시 에이전트가 모든 생성 결과물을 **원본 고해상도로 직접 육안 검수**하고 아래 결함이 1건이라도 발견되면 시트 제작 전에 먼저 수정·재생성한다:
  1. **옷갈라짐**: 셔츠·블라우스·티셔츠 등 상의가 구조적으로 불가능하게 벌어지거나 찢어짐(예: 단추 와이셔츠 어깨 뚫림·비정상 노출).
  2. **민소매 오류**: 정본(`normal`) 의상에 소매(긴팔·반팔)가 있는 캐릭터가 겉옷(재킷·가디건)이 흘러내리는 과정에서 민소매·오프숄더 튜브톱처럼 소매가 사라지는 오류.
  3. **이중카라**: 셔츠·블라우스 목깃이 이중으로 겹쳐 그려지는 오류.
  4. **손·발·손가락·신체 각도 오류**: 손가락 개수 이상, 손가락 사이 얼룩·붙음, 뒤틀린 손목·관절·어깨·상체 각도 등 해부학적 결함.
  5. **정본(`normal`) 대비 체형(가슴·골반 볼륨)·표정 생동감·투명 경계 일관성**: `normal` 대비 가슴·골반 축소, 밋밋한 무표정, 머리카락 구멍·뭉침·흰끼가 없는지 함께 확인한다.
- 이벤트·엔딩 CG는 사용자가 해당 이미지에 다른 비율을 명시하지 않는 한 1:1 정사각형으로 제작한다. 최고 품질과 최대 기본 해상도를 유지한다.
- 기존 가로 CG를 정사각형으로 적용할 때는 원본을 별도 보존하고 얼굴과 주요 동작이 남도록 좌우를 자른다. 사용자 요청 없이 새로 생성하거나 축소하지 않는다. 본편과 갤러리 양쪽에서 구도를 확인한다.
- 새 배경, 이벤트 CG, 캐릭터 이미지 등 생성형 이미지 자산이 필요할 때는 반드시 Higgsfield MCP를 사용한다.
- Higgsfield MCP를 사용할 수 없거나 생성이 실패하면 다른 이미지 생성기로 임의 대체하지 말고 사용자에게 상황을 알린다.
- 프로젝트용 생성 이미지는 기존 캐릭터 외형과 화풍을 참조해 일관성을 확인하고, 최종 파일을 저장소 안에 저장한 뒤 실제 시나리오 또는 갤러리 연결까지 검증한다.

## Native Transparent Character Sprite Generation (`GPT Image 2.6` 2D Shading Lock) & Lightweight Post-Processing (Permanent, 2026-11-12 / Upgraded 2026-11-13)
- 캐릭터 스프라이트 신규 생성 및 자세·표정 편집 시 Higgsfield MCP의 **`GPT Image 2.6` (`gpt_image_2_6`, OpenAI Sunburst — 2D 평면+소프트 에어브러시 채색 강제 프롬프트)** + **네이티브 투명 배경(`background: "transparent"`, `output_format: "png"`, `aspect_ratio: "3:4"`)** + 캐릭터 정본 레퍼런스(`normal/01/sprite.png`, `image_references`; 변형된 파생본 사용 금지) 조합을 영구 표준으로 사용한다.
- **2D 화풍 잠금(2D Shading Lock) 프롬프트 필수 적용**: `gpt_image_2_6` 호출 시 `"semi-painterly"`, `"realistic"`, `"3D"` 등 반실사 유도 표현이나 비율 재드로잉을 유발하는 `"cel-shaded"` 단독 지시를 절대 사용하지 않는다. 반드시 **"매끈한 2D 애니메이션 평면+소프트 에어브러시 채색(`clean smooth 2D anime flat-to-soft airbrush shading`) 유지, 실사형 잔주름·비닐/새틴 광택·3D 입술 음영·실사 잔머리 결 노이즈 금지, 의상(재킷·치마 등)·머리카락 덩어리 질감·얇은 선화·신체 비율은 원본 `normal/01` 레퍼런스 그대로 유지"** 조건을 프롬프트에 명시해 2.5D 화풍 드리프트를 차단한다.
- 동일 해상도·품질(`1k` + `high` = `1.5 credits`)에서 크레딧 비용이 동일하므로, 초고속 시안용 경량 모델인 `GPT Image 2.6 Flare` (`gpt_image_2_6_flare`)는 프로덕션 캐릭터 에셋에 사용하지 않고 레퍼런스 일관성·세부 묘사(손가락·의상 주름·젖은 머리카락 결)·네이티브 알파 품질이 우수한 기본 **`GPT Image 2.6` (`gpt_image_2_6`)**을 사용한다.
- `background: "transparent"`로 생성된 네이티브 투명 PNG는 배경 색 섞임 없는 순수 전경 RGB와 잔머리 안티앨리어싱 알파를 이미 보유하므로, 외곽 머리카락 결 손상과 흰 배경 역산 왜곡을 막기 위해 무거운 AI 배경제거(`rembg` / `BiRefNet`)와 흰 배경 디프린징을 생략하고 반드시 `python scripts/clean-sprite-bg.py <raw.png> <out/sprite.png> --native-rgba --webp --chat-crop --verify-sheet <verify.jpg>` 경량 후처리를 실행한다:
  1. **외곽 네이티브 잔머리 알파 보존 + 허공 노이즈 제거**: 본체에 연결된 반투명 머리카락 끝단의 RGB·알파는 그대로 보존하고, 허공의 미세 확산 먼지(`alpha <= 14`)와 분리된 부유 노이즈 섬만 다단계 연결 요소 필터(`alpha >= 24, 18, 10, 1`)로 제거.
  2. **내부 반투명 누수 및 닫힌 미세 핀홀 복원**: 흰 의사 가운·흰 셔츠·머리띠·안경알·눈동자 하이라이트·치아·땀방울 등 실루엣 내부 밝은 부위가 반투명(`alpha < 255`)하게 빠지거나 미세 핀홀(`alpha == 0`)이 뚫린 경우 주변 불투명 픽셀 색 보간 후 `alpha = 255`로 잠금(팔과 몸통 사이 등 실제 개방 배경 공간은 보존).
  3. **필수 정량·육안 검수 통과 후 배포**: 네이티브 투명 생성물도 예외 없이 후처리 직후 정량 픽셀 검사(`floating_islands == 0`, `floating_islands_18 == 0`, `interior_holes == 0`, `enclosed_pinholes == 0`) 및 `1:1` 상·하체 분할 무손실 PNG 3색 대비 시트(`#181824`, `#FF00FF`, `#00FF00`) 육안 검수를 통과한 뒤에만 R2 게시·배포한다.

## Character Sprite Background Removal & Hole Recovery (Permanent, 2026-11-06 / Upgraded 2026-11-12)
- 불투명 흰 배경(`#FFFFFF`) 원본의 캐릭터 스프라이트 배경 제거, 잘못 깎인 내부 반투명 침식 구멍 복원, 머리카락·손가락 사이 갇힌 흰 배경 포켓 제거, 가는 머리카락 테두리 흰끼 역산, 상단 정수리(y = 0) 잘림 복원, 외곽 부유 노이즈 섬 정리, 테두리 흰끼(할로) 디프린징은 항상 SOTA 오픈소스 파이프라인(ONNX BFC 메모리 아레나 비활성화 적용)이 구현된 scripts/clean-sprite-bg.py를 사용한다(네이티브 투명 배경 원본은 위 `--native-rgba` 경량 모드를 사용).
- 단순 밝기 임계값(RGB >= 248~250) 외곽 플러드필이나 직선 사각형 좌표 잘라내기로 배경을 지우거나 구멍을 메우지 않는다(외곽 순백색 플러드필은 흰 가운 소매·은발 하이라이트를 침식하므로 금지).
- 표준 SOTA 처리 순서는 predict_sota_alpha(bria-rmbg 우선 또는 birefnet-general + isnet-anime 코어 보호 앙상블) -> restore_interior_erosion(중심 척추 영역 x=0.33..0.67 닫힌 홀 100% 불투명 복원 및 RGB가 온전한 반투명 침식 구멍 복원) -> remove_trapped_hair_pockets(피부 18px 확장 커프스/카라/가운 보호 + 외곽 머리카락 루프 순백색 #FFFFFF 포켓 제거 + 가는 머리카락 테두리 연속 알파·색상 역산) -> clean_sprite_defringe(다단계 부유 노이즈 섬 제거 + EDT 코어 색상 참조 디프린징) -> restore_crown_if_needed(상단 y=0 정수리 잘림 방지 및 하단 고정 포물선 아크 복원) -> 원본 해상도(width x height) 보존·용량 최적화 및 2종 배경 시각·정량 검증을 따른다.
- harem의 큐피드 방(mixed_5)과 cupid 프로젝트의 캐릭터 스프라이트는 평문 SHA-256과 R2 스토리지를 동기화하여 관리한다.

## Mandatory Post-Generation & Post-Modification Image Verification (Permanent, 2026-11-06 / Upgraded 2026-11-12)
- 모든 이미지 생성(AI 생성 포함) 및 이미지 수정(배경 제거, 리사이즈, 크롭, 합성, 포맷 변환, 부분 보정 등) 작업 직후에는 반드시 최종 결과물 파일을 직접 열어 시각·정량 검수를 수행한 뒤에만 에셋 설치·R2 게시·커밋·배포 단계로 넘어간다.
- 생성 원본(예: 흰 배경 JPG)만 확인하고 후처리 결과물(예: 투명 배경 PNG/WebP) 확인을 생략하는 행위, 또는 여러 패널을 축소 리사이즈·JPEG 압축한 요약 시트(예: `verify_*.jpg`)만 보고 통과 처리하는 행위를 엄격히 금지한다(축소·손실 압축 시 1~3px 하이라이트 핀홀, 머리카락 가닥 사이 미세 흰 포켓, 외곽 1~2px 흰끼·부유 노이즈가 묻힘).
- 투명 배경(RGBA) 스프라이트는 반드시 다음 **정량 픽셀 검사 + 1:1 원본 배율 무손실 PNG 대비 시트 육안 검수**를 모두 통과해야 한다:
  1. **필수 정량 픽셀 검사**:
     - 외곽 부유 노이즈 섬 `0개` 확인 (`alpha > 0` 및 `alpha >= 18` 기준 전경 연결 요소 `fg_components == 1` 검증).
     - 실루엣 내부 침식·관통 구멍 `0건` 확인 (젖은 머리카락 하이라이트, 피부·눈동자·안경, 흰 셔츠·가운 등 내부 코어의 `alpha < 250` 반투명 누수 및 잘못 뚫린 닫힌 `alpha == 0` 핀홀 검출·복원; 팔과 몸통 사이 등 실제 배경 개방 공간과 구분).
     - 외곽 경계 및 머리카락·귀·소매 틈에 남은 고휘도·저채도 중성 흰 배경 포켓·할로 클러스터 좌표를 직접 추출해 보정 좌표 오지정 여부 대조.
  2. **1:1 원본 배율(리사이즈 금지) 상·하체 분할 무손실 PNG 3색 대비 시트 육안 확인**:
     - 어두운 배경(`#181824`): 외곽 1~2px 흰끼(할로), 머리카락·팔·소매 사이 갇힌 흰 배경 포켓, 미제거 부유 노이즈 섬 검출.
     - 고대비 네온 마젠타(`#FF00FF`) 및 그린(`#00FF00`) 배경: 젖은 머리카락 하이라이트·흰 셔츠·흰 가운·안경·눈동자·치아·손가락 하이라이트 등이 배경으로 오인되어 파먹힌 미세 핀홀·침식 구멍 검출.
- 부분 보정 스크립트를 실행한 뒤에는 반드시 보정된 최종 파일로 정량 지표와 `1:1` 상·하체 무손실 PNG 시트를 다시 생성해 2차 파먹힘이나 미보정 영역이 `0건`임을 재확인한 뒤에만 배포한다. 단 1건이라도 결함이 발견되면 배포를 즉시 중단하고 수정·재검수 후 통과한 파일만 배포한다.

## Gallery Asset Registration (Permanent)
- 공략 캐릭터의 새 표정 이미지는 실제 장면 연결과 함께 지원하는 모든 언어(`ko`, `en`, `ja`, `es`, `fr`, `de`, `pt`, `zh`)의 갤러리 표정 목록과 이름에 등록한다.
- 새 이벤트·엔딩 CG는 해금 장면, `REGISTERED_CG_IDS`, 모든 언어의 갤러리 이름·설명·해금 조건, 실제 이미지 경로를 한 변경에서 맞춘다.
- 조연 캐릭터 이미지와 반복 사용 배경은 이벤트 CG로 취급하지 않는다. 갤러리 수집 대상으로 바꾸려면 별도 요구사항으로 범위를 확정한다.
- 커밋 전에 자동 검증으로 갤러리 등록값, 이미지 파일, 시나리오 연결의 누락 여부를 확인한다.

## Roleplay Prompt Naturalness and Intensity (Permanent)
- Apply this rule to every prompt addition, modification, consolidation, and deletion in Main FreeTalk, Gallery FreeTalk, and every future character route.
- Preserve each character's distinct voice, register, dialect, honorifics, forms of address, verbal habits, emotional rhythm, and initiative. Never improve formal prompt compliance by making characters rigid, uniform, editor-like, policy-like, or generically AI-assistant-like.
- Do not weaken the established descriptive intensity or concrete physical specificity of an already-underway adult sexual scene merely to make the prose cleaner. Natural Korean and the intended scene intensity must coexist.
- Prefer the smallest targeted instruction. Remove, shorten, or merge redundant and conflicting rules when they create stiffness, repetition, checklist writing, or flattened voices.
- Do not impose a universal phrase list, fixed response template, mandatory dialogue/narration order, or per-reply quota. Shared rules may establish conditional capabilities and boundaries; character canon and the live scene control actual wording, frequency, rhythm, and intensity.
- Treat a prompt change as incomplete if the result becomes less human, less character-specific, less spontaneous, or less intense than the established scene calls for.

## Scenario Continuity, Rivalry Accounting, and Localization (Permanent)
- 과거의 만남, 식사, 약속, 목격, 비밀 공유처럼 이전 선택이나 사건을 사실로 단정하는 대사는 그 사건을 증명하는 플래그 또는 도달 가능한 조건 분기 안에서만 출력한다. 해당 플래그가 없는 경로에는 모순되지 않는 대체 대사를 두고, 같은 변경에 회귀 테스트를 추가한다.
- 메인 히로인 사이의 경쟁 선택지는 한 사람의 상승이 다른 사람의 손실을 동반하는 트레이드오프를 기본으로 삼되, 변화량을 반드시 1:1로 맞추지는 않는다. 배신·약속 위반처럼 관계 손상이 큰 선택은 얻는 호감보다 잃는 호감이 더 커야 하며, 두 사람의 변화량 합이 양수가 되지 않게 한다. 경쟁 선택지임을 시나리오 데이터에 표시해 자동 테스트가 계속 검증하게 한다.
- 호감도 순위를 이용하는 라이벌 이벤트는 실행 시점의 실제 호감도로 선두와 2위를 계산한다. 동률 처리 순서는 시나리오 데이터에 명시된 순서로 결정해 재현 가능하게 유지하며, 선두가 아닌 루트 캐릭터를 선두라고 단정하는 대사를 출력하지 않는다.
- 시나리오의 구조, 대사, 선택지, 이름, 문맥, 성격 지시를 변경할 때는 지원하는 모든 언어(`ko`, `en`, `ja`, `es`, `fr`, `de`, `pt`, `zh`)를 같은 변경에서 갱신한다. 한 언어라도 누락되면 시나리오 변경은 미완료로 취급한다.

## Haeun Romance Exception (2026-09-22)
- User-authorized Haeun route: stored affinity remains capped at 100; theoretical best-route budget is 151 (33 FreeTalk turns × +3 = 99, seven conversation completion bonuses +24 = four pre-gate scenes × +3 and three post-declaration scenes × +4, declaration +20, four stage choices +8: Day 3 cheering ±1, Day 4 awareness best +2, Day 5 wavering best +2, Day 5 guilt best +3; was 110 before the 2026-10-02 stage choices, 129 after removal of the 90+ cap, trimmed to 123 by user request the same day, raised to 127 on 2026-10-06, to 142 on 2026-10-17 with the pre-gate completion bonus and Day 5 group scoring alignment, then to 172 on 2026-11-25 when the user asked to bring the 100 ending from near-impossible to moderately hard and, in the same session, one notch harder than the first draft of 175, and finally to 151 later that day when the user asked for Teacher-level difficulty), primarily from personal FreeTalk. With every best choice and all seven bonuses the 33 scored turns must supply 48 points (1.45 per turn, close to Teacher's 1.50; it was 57 points, 1.73 per turn, at 142 and 27 points, 0.82 per turn, at 172). The other five route budgets are listed in Affinity Balance.
- Offer Haeun on Day 5 at affinity 45 or higher after her personal conversation. Selection alone is not a dating agreement. Below 100 after the two private conversations, resume the original route and ending conditions with current scores and incident flags.
- Current choice: Haeun +20, displaced highest-affinity character -30, then three group rounds and two five-turn personal conversations. Completing the final turn of a Haeun conversation awards a completion bonus once per scene (2026-11-25, Teacher-parity tuning): +3 for each of the three pre-gate personal conversations (`haeun_freetalk`, `day4_haeun_personal`, `day5_haeun_personal`) and the Day 5 misunderstanding group (`day5_haeun_<partner>_group_talk`, `groupMode: 'haeun_misunderstanding'`), and +4 for the switch group (`day5_haeun_switch_<partner>_group_talk`, `groupMode: 'haeun_switch'`) and each post-declaration private conversation (`day5_haeun_private_1`, `day5_haeun_private_2`), +24 in total (`FreeTalkSystem.getHaeunCompletionBonusAmount`). Skipped or incomplete scenes and the off-route reputation groups (`groupMode: 'haeun_reputation'`) receive none. A final reply that falls back to display text still completes the scene and grants the bonus; an empty reply that rolls the turn back does not. Day 5 high-trust misunderstanding group scenes score Haeun's affinity like her personal conversations (+2 for a sincere explanation without shifting blame onto Haeun, up to +3 for concretely caring for Haeun's awkward position or worry after defending the protagonist). The best-route budget is 151 with the flat +3 turn cap (~1.45/turn required, matching Teacher's ~1.50/turn alongside the shared worker `cupid_story` finite-turn scoring rubric). Saves that already entered the previous route retain their original ten-turn personal scenes without the declaration bonus or group; they receive the private-conversation completion bonus on their tenth turn.
- Haeun addresses Seoyeon, Yuna and Dain as `서연 선배`, `유나 선배`, `다인 선배` in Korean and uses the corresponding senior address in Japanese. School staff remain `선생님`. Verify authored speech and Main/Group/Gallery prompt guidance together.
- Haeun scoring guide (2026-10-02): the anchor "high scores only for concrete, heartfelt care (heartfelt +2, concrete care or empathy up to +3; empty phrases, formulaic compliments and ordinary courtesy 0 to +1)" is injected after the cache boundary for every Haeun-speaking scene (FreeTalk, group, switch group, private_1/2) in all eight languages by `FreeTalkSystem._getHaeunStageGuidance`. Penalty tiers, the -50 floor, gate 45, ending 100, the +3 turn cap and stored cap 100 are unchanged; other characters get no anchor. See `docs/haeun-stage-choices-20261002.md` and `tests/haeun-affinity-anchor.test.cjs`.
- Haeun stricter short-line rule, late choice budget, Day 5 group scoring, and completion bonuses (2026-10-06 / 2026-10-17 / 2026-11-25, user-approved): the same anchor adds, identically in all eight languages, that short or low-effort lines (one- or two-word replies such as "뭔데", one-line casual flirting, bare praise without substance) stay at 0 to +1, and that a line that does not concretely answer what Haeun said or her situation never gets +2 or more. Late stage choices are Day 4 awareness -1/+2/-2/+1, Day 5 wavering -1/+2/-2/+1 and Day 5 guilt -2/+3/+2/-3 (Day 3 cheering stays ±1), best sum +8, worst -8. Day 5 misunderstanding group scenes (`groupMode: 'haeun_misunderstanding'`) score Haeun like a personal conversation, and the seven Haeun conversations on the route grant completion bonuses of +3 (four pre-gate scenes) and +4 (three post-declaration scenes), +24 total (theoretical max 151, matching Teacher difficulty). Gates 8/45/100, the -50 floor and penalty tiers are unchanged. Haeun is a 19-year-old adult student: keep every Haeun prompt and score rule non-sexual and age-appropriate. See `docs/haeun-balance-20261125.md` (root-cause analysis, measured turn pools and `node scripts/haeun-balance-sim.cjs`) and the earlier `docs/haeun-balance-20261006.md`.
- Haeun non-romance contact guard (2026-11-25): real unasked contact with Haeun before the declaration keeps the -10 / -12 / -18 caps. Look-alike phrases are no longer read as contact (`NON_CONTACT_IDIOM_CUES` in `assets/js/freetalk-core.js`: a door handle `손잡이`, unspaced negation `안아파` / `배 안고파`, carrying a worry `걱정만 안고`, stammering `말을 더듬` / `더듬거리며 대답`, fidgeting with a held object such as a can or phone, being emotionally touched, staying in touch); groping with `더듬`, worn items such as a button or glasses, and `안고파` meaning "want to hug" are still contact. Only in a group scene, a light touch whose every cue clause names another character who is present as the one touched (`*서연의 손을 잡으며*`; Korean names need an object or possessive particle or a following body part, Latin names need word boundaries), never names Haeun and never says "you" (너/네, you, te, dich, 君, 你 ...) is not contact with her (`FreeTalkSystem.getHaeunContactTargetOptions` passes names only for present group participants; 1:1 scenes get no exemption). An unnamed touch still counts as hers, and kisses and sexual contact are never exempt. Nurse now uses the same non-legacy contact scoring and idiom rules as Teacher (`LEGACY_CONTACT_SCORING_CHARACTERS` is empty). Regression coverage is in `tests/contact-and-group-scoring.test.cjs`.

## Cloudflare Pages R2 Image Proxy & Post-Deploy Live Verification (Permanent, 2026-11-09)
- `cupid`, `harem`, `chatbot`은 빌드(`scripts/build-public.cjs`) 시 `dist/`에서 로컬 이미지를 제외하고 Pages Functions(`functions/api/media.js`, `functions/[[image]].js`)를 통해 비공개 R2 버킷에서 모든 이미지를 서빙한다.
- **절대 프로젝트 루트(`D:\workspace\cupid`) 외부(예: 상위 `D:\workspace`)에서 `wrangler pages deploy`를 실행하지 않는다.** 루트 밖에서 배포하면 `functions/`가 누락되어 사이트 전체 이미지가 `404`로 깨진다.
- Pages 배포는 반드시 프로젝트 루트의 `main` 브랜치에서 `git commit` + `git push origin main`을 기본으로 사용하며, 이미지/스프라이트 변경 시 `npm run images:check`, `npm run characters:check`, `python scripts/image-storage.py publish`로 R2 동기화를 먼저 완료한다.
- 배포 직후 라이브 이미지 엔드포인트(`200 image/webp`), 백업 뷰어(`conversation-viewer.html`) 이미지, 크레딧 잔액 조회(`/api/credits` 및 `credit_snapshot`)가 모두 정상 응답하는지 확인한다.

## Harem(mixed_5) ↔ Cupid R2 에셋 자동 동기화 및 표정 판별(seductive 남발 방지) 규칙 (Permanent, 2026-11-10)
- **Harem(mixed_5) ↔ Cupid 캐릭터 스프라이트 자동 동기화**:
  - `scripts/sync-cupid-sprites.py`는 공유 7인(`dain`, `haeun`, `minsu`, `nurse`, `seoyeon`, `teacher`, `yuna`; 큐피드방 `dohoon`은 완전 삭제됨)의 기본 표정 슬롯 전체를 양방향 합집합(`|`)으로 동기화하며, `npm run characters:check`에 연결된 `sync-cupid-sprites.py --check`가 매니페스트 및 `prompts.js`·`gallery-data.js`·`cupid-school-expressions.json` 100% 정합성을 강제한다.
  - harem의 큐피드 방(ssets/characters/mixed_5/members/*)과 cupid 프로젝트(ssets/characters/*, config/media-storage.json, cupid-media-private R2 catalog/media-v1.json)에 새로운 캐릭터 표정 이미지가 올라가거나 수정되면 scripts/image-storage.py publish 및 scripts/sync-cupid-sprites.py를 통해 항상 자동으로 양쪽 저장소와 R2 버킷(rcherlab-site-images, rcherlab-image-backups, cupid-media-private)을 동기화한다.
  - 양쪽 에셋의 해시가 서로 다를 경우 **나중에 올린(최신) 버전 기준**으로 평문(cupid-media-private/images/<sha256>.<ext> 및 rcherlab-site-images), CUPIDENC1 암호화본(rcherlab-image-backups), 매니페스트(character-assets.json, image-sources.json, media-storage.json, catalog/media-v1.json, media-manifest.js, media-gate.js)를 모두 일치시킨다.
  - 대화 백업 뷰어(conversation-viewer.html)의 큐피드 아바타 캐시 키와 서명 URL에는 에셋 해시 버전(?v=<sha256[:12]>)을 포함해 R2 카탈로그 갱신 즉시 브라우저 캐시가 새 이미지로 교체되도록 유지한다.
- **seductive 표정 남발 방지 및 lushed 판별 기준 분리 (harem, cupid, chatbot 공통)**:
  - decideCompletionExpressions(ssets/js/openrouter-worker.js) 및 classifySchoolAffect(harem-room/src/school-affect.js)에서:
    1. seductive는 **화자가 의도적·능동적으로 상대를 유혹하거나 성적으로 도발할 때만** 선택하도록 엄격히 제한한다.
    2. 팔레트에 세분화된 중간 성적 코드(entranced, enduring, undressed_shy, egging_lust, kiss)가 없는 캐릭터가 수동적 흥분·홍조·가쁜 숨·노출 수치심·애무 반응 상태일 때는 절대 seductive로 대체하지 말고 **lushed(또는 shy)를 선택**하도록 state.rules와 lushed criteria를 명시한다.
  - uildDeepSeekMultilingualRoleplayStyleRules에서 단순 **Affection / teasing**(호감/장난 -> smile, soft_smile, egyo, lushed, smirk)과 실제 성적 유혹인 **Sexual seduction / erotic temptation**(seductive, dominant_aroused)을 명확히 분리하여 일상 호감·장난 장면에서 seductive가 오발동되지 않게 한다.
