# UNDERFAIL Copilot Instructions

## 프로젝트 정체성

이 저장소는 **언더페일** 게임 프로젝트다. 최우선 창작 기준은 `CREATIVE_DECISION_WORKBOOK.md`다.

## 우선순위

1. 사용자가 직접 확정한 내용과 워크북 원문
2. `docs/CANON_BASELINE.md`의 정사 요약
3. 사용자가 승인한 기술·구현 결정
4. 현재 구현과 문서에 이미 존재하는 구조
5. 미승인 제안과 임시 프로토타입 값

미승인 아이디어를 정사처럼 확정하지 않는다. 문서 사이에 충돌이 있으면 임의로 선택하지 말고 충돌 지점을 보고한다.

## 기술 스택

- Phaser 4.2.1
- TypeScript
- Vite
- Phaser 단독 구조
- React / Three.js를 추가하지 않는다.

## 반드시 지킬 문서

작업 전 `CREATIVE_DECISION_WORKBOOK.md`, `docs/CANON_BASELINE.md`, `docs/TECH_ARCHITECTURE.md`, `docs/IMPLEMENTATION_ROADMAP.md`, 현재 마일스톤 문서와 실제 코드를 확인한다.

## 현재 진행 상황

- M0 및 교육복지실 첫 Vertical Slice는 이전 구현 이력으로 보존한다.
- M2A 공통 입력/UI 기준선과 박자 먼지 기준 조우는 2026-12-03 PR #2를 통해 main에 병합되었다.
- M2B 1.8 간식 코너도 2026-12-03 PR #4를 통해 main에 병합되었다.
- M2A 및 M2B의 TypeScript/Vite production build와 Node 자동 테스트는 GitHub Actions에서 통과했다.
- 두 구간 모두 실제 브라우저 조작·화면·오디오 검증은 미완료이므로 Browser QA를 완료로 표시하지 않는다.
- 과자 가격·화폐·아이템 효과는 PROTOTYPE이며 정사로 확정되지 않았다.

현재 단계와 의존성은 `docs/IMPLEMENTATION_ROADMAP.md`를 기준으로 판단한다. `docs/implementation/REBUILD_PLAN.md`는 과거 리빌드 기록으로 보존하며 최신 전체 로드맵을 대신하지 않는다.

## 자율 개발 원칙

- QA나 코드 조사만을 최종 산출물로 삼지 않는다. 확인한 결함은 범위 안에서 직접 수정하고, 독립적으로 진행 가능한 다음 수직 단면을 구현한다.
- Scene → 입력 → 상태 → 콘텐츠 데이터 → UI → 테스트까지 실제 플레이 흐름으로 연결한다.
- 한 기능의 필수 구현·오류 처리·테스트·회귀·문서·커밋을 하나의 의미 있는 작업 단위로 묶는다.
- 브라우저를 실행할 수 없으면 UNVERIFIED로 남기되 코드 구현과 자동 검증은 계속한다.
- 실제 브라우저를 확인하지 않고 Browser PASS를 주장하지 않는다.
- 일반적인 코드 구조 선택은 스스로 판단한다. 정사·핵심 인물 설정·루트·엔딩·HP 0·SAVE/RESET의 세계관 의미는 임의로 확정하지 않는다.
- 미승인 가격·화폐·아이템 효과·대사는 PROTOTYPE/PROPOSAL로 분리한다.
## 기본 Git 작업 정책 — main 직접 작업

- 이 프로젝트의 기본 작업 브랜치는 `main`이다.
- 일반적인 구현·수정·문서 작업은 별도 feature 브랜치나 PR을 만들지 않고 `main`에서 직접 진행한다.
- 작업 시작 시 저장소와 브랜치 상태를 확인하고, main의 최신 변경을 가져온 뒤 작업한다.
- 기존 사용자 변경이나 미커밋 파일이 있으면 절대 버리거나 강제로 덮어쓰지 않는다. 안전하게 보존하면서 main 기준으로 작업한다.
- 기능을 실제 구현하고 `npm test`, `npm run build`를 실행한 뒤 의미 있는 단위로 main에 커밋한다.
- 사용자가 별도로 요청하지 않는 한 PR 생성, feature 브랜치 분기, 브랜치 간 이동을 기본 절차로 만들지 않는다.
- force push, reset --hard, 사용자 변경 삭제는 금지한다.
- 사용자가 실행할 수 있도록 Repository / Branch / HEAD / Commit / 변경 파일 / 테스트 결과 / 실행 명령을 실제 값으로 보고한다.

## 반드시 지킬 미정 항목

사용자 승인 없이 다음을 확정하지 않는다.
- HP 0 이후 세계관상 결과
- 저장/불러오기/재시작의 세계관적 의미
- 몰살 루트의 진입 조건·처치 수·결과
- 불리의 최종 정체와 기능
- 보류된 인물의 동기, 대사, 결말
- 미승인 대사·패턴·관계 수치

임시 수치와 문구는 `PROTOTYPE ONLY` 또는 `PROPOSAL`로 표시하고 쉽게 교체할 수 있게 분리한다.

## Milestone 종료 보고

1. 변경한 파일과 핵심 변경점
2. 실행한 명령과 실제 결과
3. 브라우저에서 직접 확인한 동작과 미확인 항목
4. 미완성 항목과 알려진 버그
5. 정사가 아닌 임시 대사·수치·그래픽 목록
6. Repository / Branch / HEAD / Commit / Working tree / 실행 방법


## 시각 제작 기준 — 픽셀 아트 전환 (2026-12-14)

- 현재 아트 방향은 docs/design/VISUAL_STYLE_BIBLE.md 및 docs/design/PIXEL_ART_REBUILD_PLAN.md를 따른다.
- 스토리/방의 기능에 근거하지 않은 별·달·야간·우주·광원 장식을 임의 추가하지 않는다.
- 전체 게임을 동일한 청록/금색으로 칠하지 않는다. 지역마다 실제 방의 기능과 스토리에서 팔레트를 도출한다.
- SVG를 축소한 것만으로 픽셀 아트라고 주장하지 않는다. 직접 만든 픽셀 그리드 Canvas/PNG 에셋을 사용한다.
- Phaser 4.2.1의 render.pixelArt 설정을 유지한다. CanvasTexture를 갱신한 뒤에는 refresh()를 호출한다.
- 현재 논리 화면 960×540을 유지한다. 픽셀 자산의 배율은 정수 배율을 우선한다.
- 기존 SVG는 새 에셋과 사용처 전환을 확인하기 전까지 삭제하지 않는다.
- 이번 전환에서 실제로 교체한 항목과 아직 SVG인 항목을 구분해 보고한다.
- UNDERTALE의 제작 원리와 화면 위계만 참고하고 원작의 고유 자산을 복제하지 않는다.


## 픽셀 아트 전환 진행 상태 — 2026-12-14

- 타이틀·주인공·주인공 기상 포즈는 직접 만든 CanvasTexture다.
- 픽셀 배경으로 전환한 곳: 교육복지실, 교육복지실 연결 복도, 가정실, 일반 교실 연결 복도.
- src/ui/EncounterMenu.ts의 공통 조우 패널·명령·선택 목록은 직각 단색 프레임이다.
- HomeEconomicsScene와 ClassroomWingScene의 일부 프레임도 정리했다.
- GeneralClassroomScene, 꽃밭 배경, 구관 배경, 나머지 캐릭터는 아직 전환되지 않았다. 이 상태를 숨기지 말고 PIXEL ART REBUILD PLAN에 기록한다.
- 기존 SVG는 원본 보존용으로 남긴다. 새 CanvasTexture 키가 해당 Scene에서 실제 사용되는지 확인한 뒤에만 삭제 여부를 검토한다.
- 최신 시각 기준 커밋 ac87d96229ea6541ccac229b4d1402f8ef7d1e3a의 GitHub Actions run 49238364764: TypeScript/Vite production build PASS, Node tests 41/41 PASS.
- 실제 브라우저 캡처 QA는 수행하지 않았으므로 UNVERIFIED다.


## 픽셀 아트 전환 진행 상태 — 2026-12-14 (3차 갱신)

- 픽셀 배경 적용: 타이틀, 교육복지실, 교육복지실 연결 복도, 가정실, 일반 교실 연결 복도, 기술실 앞 일반 교실 구역.
- 픽셀 캐릭터 적용: 주인공 정면/누운 포즈, SANZ 임시 실루엣 [PROTOTYPE].
- 도미토리엘, 불리, 파프리카, 프로깃허브, 너드스타블룩 등 주요 캐릭터의 정식 시트는 아직 전환되지 않았다.
- 꽃밭과 오프닝 컷신, 물이 흐르는 구관 배경은 전환 대기다.
- 최신 코드 HEAD c560efcb463f56ad54a543219f93037f76f80f61의 GitHub Actions run 49238927437: TypeScript/Vite production build PASS, Node tests 41/41 PASS.
- 실제 브라우저 캡처 QA는 수행하지 않았으므로 UNVERIFIED다.
