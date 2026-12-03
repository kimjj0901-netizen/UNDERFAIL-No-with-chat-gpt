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
