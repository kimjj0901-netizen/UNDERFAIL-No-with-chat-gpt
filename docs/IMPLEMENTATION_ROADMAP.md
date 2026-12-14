# UNDERFAIL 구현 로드맵

> 마지막 확인: 2026-12-01  
> 정사 문서 우선순위: `CREATIVE_DECISION_WORKBOOK.md` → `docs/CANON_BASELINE.md` → 승인된 기술/구현 결정.

## 상태 표기

- **IMPLEMENTED**: 코드가 저장소에 존재한다.
- **AUTOMATED VERIFIED**: 자동 테스트/빌드가 실행되어 통과했다.
- **BROWSER VERIFIED**: 실제 브라우저에서 플레이 경로를 확인했다.
- **PARTIALLY VERIFIED**: 일부 검증만 완료되었다.
- **PROTOTYPE**: 플레이 흐름 검증을 위한 임시 구현이며 정사/최종 디자인이 아니다.
- **UNVERIFIED**: 실행 환경 또는 증거가 없어 실제 확인되지 않았다.

## 현재 기준선

### M0 — 실행 기반
- Phaser 4.2.1 + TypeScript + Vite.
- 960×540 논리 화면, Phaser Scale FIT / 중앙 정렬.
- 기존 CI에서 TypeScript/Vite 프로덕션 빌드를 수행한다.

### M1 — 교육복지실 첫 Vertical Slice
- 타이틀, 이름 입력, 프롤로그, 초반 탐험/조우, 교육복지실 및 복도 흐름이 저장소에 존재한다.
- 세부 창작 결정은 워크북과 정사 기준 문서를 우선한다.

### M2A — 박자 먼지 기준 조우
- 공통 입력/UI 기준선과 박자 먼지 기준 조우가 PR #2를 통해 2026-12-03 `main`에 병합되었다.
- 병합 전 HEAD `db2533fbb447c2769dcedf1f4e760a5d584c85f8`에서 TypeScript/Vite production build 및 전투 로직 테스트가 통과했다.
- **브라우저 직접 플레이/키보드/포인터/화면/오디오 검증은 미실행**이다. 코드·자동 검증만 완료된 부분 검증 상태이며 브라우저 검증 완료로 취급하지 않는다.

## M2B — 스토리 1.8 간식 코너 최소 수직 단면

M2B 1.8 간식 코너는 2026-12-03 PR #4를 통해 `main`에 병합되었다. M2A의 미실행 브라우저 QA를 완료했다고 간주하지 않는다.

### 범위
1. WelfareCorridorScene에서 간식 코너에 진입한다.
2. 간식 바구니를 조사한다.
3. 거미 모양 과자 판매대를 조사하고 가격/현재 잔액/보유량을 확인한다.
4. 구매 성공 시 임시 교환권을 차감하고 아이템 수량을 증가시킨다.
5. 잔액 부족이면 화폐와 소지품이 모두 유지된다.
6. 같은 실행 세션에서 재방문하면 잔액과 소지품 수량이 보존되어 표시된다.
7. 복도로 돌아갈 수 있다.

### 임시값 — 정사 아님
- 아이템 ID: `spiderSweet`
- 표시명: 거미 모양 과자
- 임시 화폐 표시명: 임시 교환권
- 시작 잔액: 8개
- 가격: 5개
- 아이템 사용 효과/전투 효과: 미정, 이번 범위에 구현하지 않는다.
- 판매자 NPC 및 대사: 미정, 이번 범위에 새 인물을 만들지 않는다.

### 구현/자동 검증 조건
- [x] 코드: 복도에서 SnackCornerScene으로 진입/복귀하는 Scene 연결을 추가.
- [x] 코드: 이동, 바구니 조사, 판매대 구매/취소 입력 흐름을 연결.
- [x] 코드: 판매대 가격/잔액/보유량 표시와 구매 결과 UI를 연결.
- [x] 자동 테스트: 구매 성공 시 화폐/인벤토리 상태가 함께 변경됨을 검증.
- [x] 자동 테스트: 잔액 부족 및 잘못된 입력에서 상태가 바뀌지 않음을 검증.
- [x] 자동 테스트: 새 게임 초기화와 세션 데이터 초기화를 검증.
- [x] GitHub Actions run `46654220075`: production build PASS, Node tests 13/13 PASS.
- [ ] 브라우저 직접 QA: 실제 조작/화면/재방문을 확인하기 전까지 UNVERIFIED.

### 자동 검증 결과 — 2026-12-01 / main 병합 — 2026-12-03
- Commit: `a72772d1ed91f323eb9e07a1c4fd0d4668a3f941`
- GitHub Actions run `46654220075`: completed / success.
- `npm run build`: PASS (TypeScript + Vite production build).
- `npm test`: 13 tests / 13 pass / 0 fail (기존 전투 8개 + GameSession/인벤토리 5개).
- Vite의 minified JS chunk가 500 kB 권고선을 넘는 경고는 남아 있다. 빌드 실패는 아니며 브라우저 로딩 성능은 별도 확인 대상이다.
- 브라우저 직접 플레이/레이아웃/키 입력: UNVERIFIED.
- PR #4 merge commit: `4e8d0a9eef36a92fb3e917e2d3fd44db1fac50b5`.
- M2B는 현재 main에서 실행 가능하나, 수동 브라우저 QA는 별도 수행이 필요하다.

## M2C — 스토리 1.9~1.14 도미토리엘 생활 공간과 출구 대립

### 구현 반영 — 2026-12-03
- [x] 1.9 생활 공간 Scene: 이동, 충돌, 침대, 부엌, 책장, 뒤집힌 액자, 교직원 열쇠, 학생 쪽지, 도미토리엘, 출구.
- [x] 1.10 휴식 및 HP 상태 확인: 세션에서 한 번 휴식하고 HP 회복.
- [x] 1.11 출구 선택 및 마지막 설득 진입.
- [x] 1.12 기존 BattleScene을 출구와 연결하고 ACT/MERCY 비폭력 해결을 유지.
- [x] 1.13 현재 플레이의 FIGHT 선택 여부에 따른 불리 반응 분기.
- [x] 1.14 교육복지실 재방문 후 도미토리엘 대화 변화.
- [x] 새 게임 초기화와 휴식 상태를 위한 세션 자동 테스트 2개 추가.

### 검증
- Commit: `183f2a689fd3aad884dbe9b2a40b9e2123cefd26`.
- GitHub Actions run `47054880263`: completed / success.
- TypeScript 및 Vite production build: PASS.
- Node 테스트: 15/15 PASS, 0 FAIL.
- Vite 번들 크기 약 1.52 MB 경고가 남아 있다. 빌드 실패는 아니지만 브라우저 초기 로딩 성능을 확인해야 한다.
- 실제 브라우저 이동·충돌·대화·전투·반응형 화면 확인: **UNVERIFIED**.

### 정사/프로토타입 경계
- 방 소품의 세부 외형, 임시 문구, 휴식 1회 제한, 불리의 후속 반응은 [제안/PROTOTYPE].
- 가족사진 속 인물, 불리의 최종 목적, HP 0의 세계관 의미, SAVE/RESET 인식 여부는 미정으로 보존.
- 일반 교실·가정실 및 체임버쌤까지의 후속 지역을 구현 완료했다고 주장하지 않는다.

## Git 작업 기준

- 기본 브랜치: `main`.
- 일반 작업은 main에서 직접 진행하며 feature 브랜치/PR을 기본 생성하지 않는다.
- 시작 전 `git status`로 사용자 변경을 보존하고 `git pull --ff-only origin main`으로 최신 main을 반영한다.
- 작업 완료 후 테스트·빌드를 통과시키고 main에 커밋한다.

## 실행

프로젝트 루트에서:

```bash
npm install
npm run dev
```

자동 검사:

```bash
npm test
npm run build
```


## M2D — 일반 교실 구역 첫 진입 및 재방문 (2026-12-03)

- [x] 불리 반응 이후 Z/ENTER 또는 화면 클릭으로 GeneralClassroomScene 진입.
- [x] 일반 교실 복도와 기술실 표본장 배경 구현.
- [x] SANZ 첫 만남 및 재대화 분기.
- [x] SAN 수지 표본 첫 조사/재조사 분기. SAN은 스티렌-아크릴로니트릴 공중합체의 약칭을 가리킨다.
- [x] 교육복지실 복귀와 도미토리엘의 1회성 복귀 대사.
- [x] 전교 2등 및 너드스타블룩 재방문 대사/외형 변화.
- SANZ 실루엣과 세부 대사는 [제안/PROTOTYPE]. 최종 캐릭터 외형/연출은 확정하지 않는다.
- 자동 테스트/빌드 결과는 새 커밋의 Actions를 확인한 뒤 기록한다.
- 브라우저 직접 플레이, 화면 비율, 실제 키 입력, 충돌, 오디오: UNVERIFIED.


## M2E~M2I — 학교 구역에서 물이 흐르는 구관 입구까지 (2026-12-03)

### 구현 상태
- M2E 2.3~2.4: 파프리카 첫 만남, 가정실 첫 순서 퍼즐 — IMPLEMENTED / AUTOMATED VERIFIED.
- M2F 2.5~2.7: 단독·2인 순찰 조우, SANZ 연결 장치 퍼즐, 종이 공 놀이, 간식 판매 — IMPLEMENTED / AUTOMATED VERIFIED.
- M2G 2.8 및 2.15~2.18: 파프리카 후속 실습 퍼즐, 전용 ACT 보스 조우, 결과 반응, 비로맨틱 친교 이벤트 — IMPLEMENTED / AUTOMATED VERIFIED. 세부 대사·동기·퍼즐 규칙은 PROTOTYPE.
- M2H 2.11~2.14: 반응형 교구, 큰 순찰자, 타일 경로, 선택형 비밀 조우 — IMPLEMENTED / AUTOMATED VERIFIED. 타일 이동은 플레이어 방향키 입력 방식.
- M2I 2.19~2.21 및 3.1~3.5 일부: 긴 연결 다리, 학생의 접힌 리듬 표, 구관 입구, 체임버쌤 원거리 목격, 포테이티드 첫 만남, 3개 좌표 틈을 통과하는 첫 추격, 메아리 꽃, 파프리카 개인 연락 선택, 수로 뗏목 탑승 흐름 — IMPLEMENTED / AUTOMATED VERIFIED.

### 정사와 범위 경계
- 창작 워크북과 스토리 색인 v5 원본은 수정하지 않았다.
- 새 대사, 방 배치, 퍼즐 순서, 아이템 효과, SANZ/포테이티드/체임버쌤 임시 외형은 [PROTOTYPE].
- 체임버쌤은 원거리 실루엣으로만 표현했다. 실제 무기나 총기 연출은 없다. 체임버 보스전 전체는 아직 구현되지 않았다.
- 파프리카 개인 연락은 사용자가 별도로 선택했을 때만 열리는 [PROTOTYPE]이며 전역 감시 시스템으로 확장하지 않는다.
- HP 0, SAVE/RESET 인식, 몰살 규칙, 불리·아스도어의 미정 설정은 건드리지 않았다.

### 검증 경계
- 해당 커밋의 TypeScript/Vite build 및 Node tests는 GitHub Actions 결과 확인 후 기록한다.
- 브라우저 직접 플레이, 입력 타이밍, 레이아웃, 실제 충돌, 화면 크기 변경 및 사운드는 BROWSER VERIFIED가 아니다. UNVERIFIED로 유지한다.


## M2J — Waterfall 3.6–3.40 end-to-end prototype (2026-12-03)

- [x] 3.6–3.20: 발판/전망실/물길/수정/희귀 복도/SANZ/수집 장비/주민/일반 조우 대화/노래 학생/피아노/우산/포테이티드/역사 흔적의 프로토타입 흐름.
- [x] 3.21–3.30: 두 번째 추격·낙하 선택, 폐자재 보관 구역, 전교 1등의 단계형 상호작용, 너드스타블룩의 개입, 비활성 몰살 확장 지점.
- [x] 3.31–3.40: 후속 대화·조용한 물가·지름길 해금 플래그·너드스타블룩 책 선택·빠나!! 마을·결정 미로·포테이티드 선택·마지막 추격·체임버쌤 보스 UI 개시 프로토타입.
- [x] GameSession의 이벤트 순서, 퍼즐 시퀀스, 좌표 추격, 반사 횟수, 플래그/카운터 및 새 게임 초기화를 테스트한다.
- [x] 구관 전용 배경 SVG와 전교 1등 임시 실루엣을 추가했다.
- [x] GitHub Actions run 111 (`47066333107`, commit `34a68e7`): TypeScript/Vite build PASS, Node tests 41/41 PASS.
- [ ] 브라우저 직접 QA: UNVERIFIED.
- [ ] 3.14 개별 실시간 회피 패턴, 3.33 실제 지름길 왕복 연결, 3.34 별도 미니게임: 미구현.
- [ ] 체임버쌤 보스전의 실제 턴/해결·결말: 범위 밖.

> 상태는 코드 연결 및 자동 검증을 뜻하며, 전 구간의 브라우저 실플레이 검증이나 아트 최종 완료를 뜻하지 않는다.

> 모든 신규 콘텐츠는 [PROTOTYPE]이다. 스토리 색인 v5와 창작 워크북 원본을 수정하지 않았다.


## M2K — 픽셀 아트 시각 기준선 (2026-12-14)

### 1차 적용
- Phaser 4.2.1 pixelArt 렌더링과 CSS pixelated 표시를 적용했다.
- 타이틀 배경을 학교 복도 픽셀 캔버스로 바꿨다. 별·달·밤하늘·언덕·광원 중심의 기존 SVG는 더 이상 타이틀에서 사용하지 않는다. 기존 파일은 보존한다.
- 주인공 이미지를 20×32 픽셀 그리드의 임시 스프라이트로 바꾸었다.
- 공통 조우 패널과 명령 행을 단색·직각 프레임으로 바꾸었다.
- 기존 Scene 좌표 960×540과 입력/이벤트 흐름은 유지한다.

### 현재 범위와 미완료
- 이 변경은 전면 에셋 교체 완료가 아니라 첫 시각 기준선이다.
- 나머지 캐릭터와 지역 배경은 아직 기존 SVG 자산이다.
- 한국어 전용 픽셀 글꼴은 도입하지 않았다. 시스템 한글 폰트의 가독성을 우선한다.
- 실제 브라우저 캡처 QA가 없으면 시각 품질은 UNVERIFIED다.
- 전체 타일셋·방별 팔레트·방향별 캐릭터 애니메이션은 후속 구간이다.
- 상세 절차: docs/design/PIXEL_ART_PIPELINE.md, docs/design/PIXEL_ART_REBUILD_PLAN.md.


## M2L — 픽셀 아트 공간 전환 2차 (2026-12-14)

### 실제 적용
- src/art/PixelArt.ts에서 직접 그린 480×270 CanvasTexture를 사용한다.
- 타이틀: 학교 복도 픽셀 배경. 이전 별·달·밤하늘 SVG는 사용하지 않는다.
- 주인공: 20×32 픽셀 스프라이트. 꽃밭 기상 장면은 별도 32×20 누운 포즈에서 정면 스프라이트로 교차 전환한다.
- 교육복지실과 연결 복도: welfare-classroom, welfare-corridor 키를 픽셀 배경으로 대체.
- 가정실과 일반 교실 연결 복도: home-economics-room, classroom-wing-room 키를 픽셀 배경으로 대체.
- 공통 조우 UI는 단색 직각 프레임으로 바꾸고 기존 명령 입력 및 선택 callback을 유지한다.
- 주인공 표시 크기는 탐험 Scene 10곳에서 픽셀 원본의 2배 또는 3배 정수 배율에 맞췄다.
- 기존 논리 해상도 960×540, Scene 이벤트, 상호작용 ID, 충돌 좌표, 전투 로직은 변경하지 않았다.

### 검증
- GitHub Actions run 49238364764, HEAD ac87d96229ea6541ccac229b4d1402f8ef7d1e3a: completed / success.
- TypeScript 및 Vite production build: PASS.
- Node test suite: 41 tests / 41 pass / 0 fail.
- 실제 브라우저 플레이·캡처·화면 크기별 시각 QA: UNVERIFIED.

### 아직 남은 시각 전환
- 꽃밭 배경 및 오프닝 컷신 배경.
- GeneralClassroomScene의 현재 Graphics 기반 배경.
- 물이 흐르는 구관의 모든 배경.
- 도미토리엘, 불리, 파프리카, 프로깃허브, 너드스타블룩 등 주요 캐릭터의 정식 픽셀 시트.
- 방향별 걷기, 대기, 감정별 표정, 대화 포즈.
- 모든 Scene의 조사 프롬프트/상태 UI 통일.
- 실제 브라우저 시각 QA.


## M2M — 픽셀 아트 일반 교실/기술실 앞 전환 (2026-12-14)

- GeneralClassroomScene의 Graphics 기반 배경을 480×270 CanvasTexture로 교체했다.
- 사물함, 기술실 입구, SAN 수지 표본장, 작업대, 가정실 연결문 배치를 유지했다.
- SANZ의 임시 Graphics 실루엣을 20×40 픽셀 CanvasTexture로 교체했다. [PROTOTYPE] 상태 유지.
- 조사 텍스트, 상호작용 ID, 이벤트 흐름은 유지했다.
- GitHub Actions run 49238927437, HEAD c560efcb463f56ad54a543219f93037f76f80f61: completed / success.
- TypeScript/Vite production build PASS, Node tests 41/41 PASS.
- 브라우저 직접 플레이/캡처는 UNVERIFIED.
