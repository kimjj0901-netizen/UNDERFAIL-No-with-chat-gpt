# UNDERFAIL 작업 로그

## 2026-11-26 — 스토리 중심 오프닝 리빌드

### 목표
스토리 색인의 시간순 진행을 기존 프로토타입보다 우선하여, 첫 번째 짧은 플레이 구간을 실제 게임 흐름으로 재구성한다.

### 이번 실행에서 확인
- 대상 저장소: `kimjj0901-netizen/UNDERFAIL-No-with-chat-gpt`
- 작업 브랜치: `feature/milestone-1-vertical-slice`
- Draft PR: #1
- 보호 원본: `CREATIVE_DECISION_WORKBOOK.md`, 스토리 색인 0~1.7
- 기술 스택: Phaser 4.2.1 + TypeScript + Vite

### 실제 구현
1. 이름 입력 이후의 프롤로그를 단순 학교 정문 설명에서 시간순 몽타주 구조로 교체.
2. 합주곡 혼합고등학교의 과거 → 폐교 문서/도장/사진 → 현재 배정 통지서의 흐름을 별도 비주얼 비트로 구현.
3. 꽃밭 장면을 새 Scene으로 분리.
4. 불리의 첫 조우를 별도 튜토리얼 전투 Scene으로 분리.
5. 튜토리얼 전투는 실제 위해 행위를 재현하지 않고 추상적 '유혹 표식'과 회피 패턴으로 표현.
6. ACT 행동을 반복하면 도미토리엘의 개입 및 구출 장면으로 연결.
7. 구출 뒤 교육복지실(RoomScene)로 진입하도록 실제 Scene 흐름을 연결.
8. 세션 상태에 불리 구출 여부와 튜토리얼 피격 횟수를 기록.
9. 첫 구간의 입력 처리 중 매 프레임 Key 객체를 새로 생성하던 문제를 제거.

### 검증 상태 (현재 최신 커밋 기준으로 갱신)
- Phaser 4.2.1 + TypeScript + Vite: 원격 package/architecture 설정에서 확인
- 최신 커밋 `3e308e55e84aa85c3ad6c8e09ba5ad793dfce540` GitHub Actions push run `45725638154`: PASS
- 최신 커밋 동일 SHA GitHub Actions PR run `45725644918`: PASS
- 두 workflow 모두 "TypeScript and production build" step: PASS
- 로컬 TypeScript / Vite 실행: NOT RUN (현재 작업 환경에서 로컬 npm 실행 미확보)
- 브라우저 직접 플레이: NOT RUN
- 시각 검토: REVIEW NEEDED
- 오디오 청취 검수: REVIEW NEEDED
- CI 통과는 타입 검사와 프로덕션 빌드를 의미하며, 브라우저 플레이·화면 품질 검수를 의미하지 않는다.

### 주의
- Phaser Graphics 기반 절차형 시각 자산은 이번 구간의 독립적인 게임 화면을 구성하기 위한 구현물이며, 최종 아트 패스 완료를 의미하지 않는다.
- 기존 교육복지실·도미토리엘 보스 구현은 보존되어 있으며, 이번 실행의 다음 품질 패스에서 스토리 색인 0~1.7의 세부 이벤트와 함께 재구성해야 한다.
- HP 0, SAVE/RESET, 루트 결말, 불리의 최종 정체는 확정하지 않았다.

### 다음 한 가지 실행 작업
**현재 진행: 교육복지반의 첫 방을 방 단위 탐험 구조로 교체했고, 첫 퍼즐·프로깃허브 튜토리얼·전교 2등 첫 상호작용의 골격을 데이터 파일과 Scene 로직으로 분리했다. 다음은 1.3 일반 조우와 1.7 너드스타블룩, 이후 생활 공간/출구 대립을 순서대로 연결한다.**


## 2026-11-26 — 오프닝 시각 자산 및 교육복지반 첫 방 통합 패스

### 브랜치 및 기준
- 대상 저장소: kimjj0901-netizen/UNDERFAIL-No-with-chat-gpt
- 작업 브랜치: feature/milestone-1-vertical-slice
- 작업 시작 시 기준점: e4fcca76226a0c6179ce1f58f3a11dd65eb0e3bc
- Draft PR #1은 open 상태이며 main에 병합하지 않는다.
- 기술 스택은 Phaser 4.2.1 + TypeScript + Vite로 유지한다.
- CREATIVE_DECISION_WORKBOOK.md와 스토리 색인 0~1.7 원문은 수정하지 않았다.

### 이번 통합 변경
1. 타이틀 배경, 과거 학교, 폐교 확인서/사진/도장, 현재 학교/배정 통지서, 꽃밭의 오리지널 SVG 자산을 추가한다.
2. 플레이어, 불리, 도미토리엘, 프로깃허브, 전교 2등의 분리된 SVG 캐릭터 자산을 추가한다.
3. 교육복지반 첫 방의 교실 배경을 독립 SVG 레이어로 교체하고, 주요 가구 및 퍼즐/캐릭터 충돌 영역을 별도로 정의한다.
4. 도미토리엘·프로깃허브·전교 2등에 절제된 유휴 모션을 추가한다.
5. 꽃잎 형태의 추상 문양을 불리의 공격 표식으로 사용하고, 플레이어 표식은 하트가 아닌 독립 나침반 씨앗 SVG로 교체한다. 피격 기록은 700ms 쿨다운으로 제한한다.
6. 도미토리엘 구출 시 독립 아크 효과와 캐릭터가 등장하도록 연출한다.
7. Web Audio로 낮은 음량의 단순 합성 분위기 톤/짧은 효과음을 제공한다. 이는 완성 음악이나 최종 사운드 디자인이 아니다.
8. 대화·이벤트 배열의 readonly 타입 호환성을 반영한다.

### 정사/미정 관리
- 202X년 풍화양상 중학교와 풍화양상 고등학교 표기는 충돌로 기록하고 어느 쪽도 임의 확정하지 않는다.
- 아스도어는 과거 폐교 문서에서 손·소매·도장 정도만 보이며 얼굴을 공개하지 않는다.
- 불리 ACT 2회 조건, 패턴 속도, 충돌 크기, 대사, 시각 자산은 [제안]/[PROTOTYPE]이며 루트 정사로 일반화하지 않는다.
- HP 0, SAVE/RESET, 루트 엔딩, 불리의 최종 목적/정체는 변경하지 않는다.
- 위험 소비물 모티프는 현실적 제품/사용 행위로 표현하지 않고 추상 문양으로 대체했다.

### 검증 상태
| 항목 | 상태 | 비고 |
|---|---|---|
| 원격 브랜치/PR 재확인 | PASS | PR #1 open Draft, 미병합 |
| 기술 스택 확인 | PASS | Phaser 4.2.1, TypeScript, Vite |
| 정사 문서 보호 확인 | PASS | workbook 및 index 원문 파일 변경 없음 |
| 이전 HEAD TypeScript/build | FAIL | e4fcca7 Actions에서 BullyBattleScene.ts 따옴표 문법 오류(TS1005) 확인 |
| 문법 오류 수정 | PENDING CI | 인용부호와 관련 로직 수정 후 Actions 대기 |
| 새 커밋의 CI | NOT RUN | 푸시 후 workflow run 확인 필요 |
| 브라우저 직접 플레이 | NOT RUN | 직접 브라우저 플레이 환경 미확보 |
| 시각 검토 | REVIEW NEEDED | SVG 제작만으로 실제 크기/가독성 승인 불가 |
| 사운드 최종 검수 | REVIEW NEEDED | 저음량 합성음 연결, 브라우저 청취 확인 불가 |

### 다음 실행 작업
**교육복지반 보존 구간 1.1~1.7을 원문과 대조하여, 첫 방의 퍼즐·프로깃허브·전교 2등·일반 조우·너드스타블룩이 사건 순서대로 실제 상호작용을 하도록 확장하고, 브라우저 전체 플레이 검증을 확보한다.**


## 2026-11-26 — 교육복지반 1.2 특수 조우 구현

### 구현
- SecondRankEncounterScene을 추가하고 main.ts의 Scene 목록에 등록했다.
- 프로깃허브 튜토리얼 완료 플래그 이후에만 전교 2등의 상호작용 타겟/캐릭터가 보이도록 RoomScene과 GameSession을 연결했다.
- 전교 2등 조우에 FIGHT / ACT / ITEM / MERCY 메뉴와 ACT 하위 선택 3개를 추가했다.
- FIGHT에서는 도미토리엘이 개입해 막아서고, ACT/MERCY에서는 학생이 대답을 피하고 떠난다.
- 모든 해결 경로 뒤 전교 2등 퇴장 문구와 도미토리엘 후속 대화가 이어지도록 조건부 상태를 연결했다.
- 퍼즐 정답 표식의 시각 반응을 별도 오버레이 원형 조명으로 추가했다.

### 정사 경계
- 전교 2등의 퇴장 및 FIGHT 시 도미토리엘의 제지는 [사용자 확정] 사건 기능으로 처리한다.
- ACT 문구, 아이템 부재 반응, 화면 전환과 애니메이션은 [제안]이다.
- 특수 조우는 HP를 바꾸지 않는다. HP 0/사망/제압의 의미를 새로 정하지 않는다.
- 프로깃허브 완료/전교 2등 퇴장/도미토리엘 후속 대화 플래그는 회차 저장이 아닌 현재 세션 상태다.

### CI 및 검증
- 코드 커밋: 0651516d740f266f0f15a2a36cbbf420a0ab5bd7
- GitHub Actions push run 45725475793: PASS
- GitHub Actions PR run 45725482042: PASS
- CI workflow는 TypeScript 검사 및 Vite production build를 실행했다.
- 브라우저 직접 플레이: NOT RUN
- 시각 검수: REVIEW NEEDED
- 오디오 청취: REVIEW NEEDED

### 미완료
- 교육복지반 나머지 1.3~1.7 전체의 오브젝트·NPC·아이템·전화·너드스타블룩 상호작용
- 전교 2등 조우 외 일반 조우와 후속 분기
- 실제 브라우저에서 키보드/마우스/취소/반복 선택 검수
- 캐릭터 방향별 이동 프레임, 감정별 표정, 사운드 레벨 설정


## 2026-11-26 — 최신 커밋 검증 상태 확정

- 최신 HEAD: `3e308e55e84aa85c3ad6c8e09ba5ad793dfce540`
- GitHub Actions push run `45725638154`: completed / success
- GitHub Actions PR run `45725644918`: completed / success
- 두 run 모두 dependency install 및 `TypeScript and production build` 단계 성공.
- PR #1은 open Draft 상태, base는 main이며 병합되지 않았다.
- 변경 파일은 총 43개.
- `CREATIVE_DECISION_WORKBOOK.md`는 PR 변경 파일에 포함되지 않아 수정되지 않았다.
- 사용자 스토리 색인 파일은 이전 작업에서 저장소에 추가된 원본 사본이며, 이번 수정에서 내용/0~1.7 보존구간을 고치지 않았다.
- 브라우저 플레이, 실제 시각 크기 검수, 소리 청취는 이 세션에서 수행하지 않았으므로 각각 NOT RUN / REVIEW NEEDED다.

### 이어서 실행할 작업
**스토리 색인 1.3부터 1.7까지의 NPC·일반 조우·아이템·전화·너드스타블룩·생활 공간·출구 대립을 한 구역씩 원문 대조하고 구현한다. 특히 현재 RoomScene은 첫 퍼즐·프로깃허브·전교 2등 특수 조우의 첫 통합 패스까지이며 1.3~1.7 전체 구현이 완료된 상태가 아니다.**


## 2026-11-26 — 교육복지반 1.3~1.7 플레이 구간 구현

### 구현 파일
- src/data/welfareEncounterContent.ts: 일반 조우 데이터, 적별 ACT·반복 반응, 패턴 구성, 전화 대화, 프로깃허브별 설명, 복도 퍼즐, 너드스타블룩 반응 데이터.
- src/scenes/WelfareCorridorScene.ts: 탐험 복도, 상호작용 타겟, 여러 프로깃허브의 분리 배치, 전화, 대기 알림, 퍼즐, 너드스타블룩 길막/통로 해제.
- src/scenes/RegularEncounterScene.ts: 일반 조우 공통 엔진, 적별 ACT와 공격 패턴, FIGHT/ITEM/MERCY 흐름.
- src/scenes/NerdstablookEncounterScene.ts: 취향별 ACT와 부정 반응, 추상 종이 문양 회피, FIGHT 시 아픈 척했던 이유를 설명하는 특수 결말.
- src/scenes/RoomScene.ts: 전화와 복도 출입 연결, 안내 프로깃허브의 대사 건너뛰기 처리.
- src/state/GameSession.ts: 일반 조우 결과·복도 퍼즐·전화·프로깃허브 숨김·너드스타블룩 통로 해제 플래그.
- src/scenes/BootScene.ts, src/main.ts: SVG 자산 적재 및 신규 Scene 등록.
- public/assets/rooms/welfare_corridor.svg: 복도 배경.
- public/assets/items/welfare_phone.svg: 전화기.
- public/assets/characters/nerdstablook.svg: 너드스타블룩.
- public/assets/characters/welfare_timid.svg, welfare_rhythm.svg, welfare_prism.svg, welfare_sprout.svg, welfare_echo.svg: 일반 조우 캐릭터 5종.
- docs/design/WELFARE_1_3_TO_1_7_EVENT_GRAPH.md: 이벤트 그래프·분기·플래그·수동 QA.

### 스토리와 정사 경계
- [기초자료 확인] 일반 조우의 성격별 ACT, 여러 프로깃허브 NPC, 환경 퍼즐 반복/성공 반응, 도미토리엘 전화, 너드스타블룩의 길막·취향 ACT 기능을 색인 1.3~1.7에서 다시 대조했다.
- [제안] 새 적 표시 이름·캐릭터 외형·대사·패턴·복도 퍼즐 [2,0,1]·전화 60초 알림은 이번 독립 구현 제안이다.
- [제안/PROTOTYPE] 프로깃허브 대사 건너뛰기 3줄 누적 시 초기 안내 개체가 숨겨지는 규칙은 원문에 정확한 숫자가 없어 설정값 성격으로 분리했다.
- [제안/PROTOTYPE] 일반 조우는 서로 다른 ACT 2개 후 MERCY를 허용한다. FIGHT 반복은 일반 적이 물러나는 비살상 첫 패스다.
- [기초자료 확인] 너드스타블룩은 긍정 ACT에 따라 긴장이 풀리고, 취향을 무시하거나 조롱하면 공격이 강해지며, FIGHT에 대해 아픈 척했다고 설명한다. FIGHT의 세 번 선택 임계값은 연출용 제안이다.
- HP 0·사망·제압·SAVE/RESET·전 지역 처치 카운터를 새로 정의하지 않았다.
- 창작 워크북과 사용자 스토리 색인 0~1.7 원문은 수정하지 않았다.

### 코드 점검
- 새 Scene 세 개를 main.ts에 등록했다.
- 공유 SVG를 BootScene에 추가했다.
- 일반 조우의 ACT/response/dodge/ending 전환, 너드스타블룩의 finishAfterResponse 흐름, 퍼즐 분기, 안내 프로깃허브 건너뛰기, 너드스타블룩 통로 충돌을 정적 코드 수준에서 대조했다.
- 실제 브라우저 실행과 시각 검수는 수행하지 않았다.

### 테스트 상태
| 항목 | 상태 | 근거 |
|---|---|---|
| 정확한 repo/main/feature/PR 상태 확인 | PASS | GitHub ref/PR 조회 |
| 원본 문서 보호 | PASS | 이번 커밋 범위에 워크북·스토리 원문을 포함하지 않음 |
| 코드 정적 경로 점검 | PASS | Scene 등록·세션 메서드·데이터 연결 대조 |
| TypeScript 검사 | PASS | GitHub Actions run 45774025127, SHA 570c0d1 |
| Vite 프로덕션 빌드 | PASS | GitHub Actions run 45774025127, SHA 570c0d1 |
| 브라우저 전체 플레이 | NOT RUN | 직접 브라우저 플레이 도구를 사용하지 못함 |
| UI/충돌/키 입력 시각 검수 | REVIEW NEEDED | 실제 플레이 확인 필요 |
| 사운드 청취 | NOT RUN | 해당 구간의 개별 BGM/SFX 최종 믹스 미완료 |

### 이어서 할 작업
**GitHub Actions feature run 45774025127과 main run 45774399141에서 TypeScript와 Vite production build가 통과했다. main 통합은 2026-11-26에 완료했다. 브라우저 플레이는 NOT RUN이다. 다음 시간순 콘텐츠는 1.8 간식 바구니·거미 모양 과자 판매대이며, 1.9~1.14의 생활 공간과 출구 대립은 별도 구간으로 남긴다.**


## 2026-11-26 — 1.3~1.7 코드 CI 검증

- Feature commit: `570c0d1f1b45793be0aeca33c359b643e92bd63d`
- GitHub Actions PR run: `45774025127` — completed / success.
- `TypeScript and production build` step: PASS.
- 세션 상태 메서드 호출과 신규 Scene의 등록·분기 연결은 정적 조회로 확인했다.
- 브라우저 직접 플레이, 실제 충돌 범위, 대화 UI 가독성, 오디오 청취는 수행하지 않았다: NOT RUN / REVIEW NEEDED.
- 이 검증은 해당 feature SHA에서 수행됐다. main 통합 뒤 main push workflow가 실행되면 그 결과도 별도로 확인한다.


## 2026-11-26 — main 직접 통합 및 최종 검증

- main 병합 커밋: `aa37f7b862db40c996b5a1c9c238a444859cf3d8`
- First parent: 기존 main `5f67e3ba474c97441fc798ef59cf5be234c43681`
- Second parent: 작업 브랜치 `a384ef3ebc3e06610ee073d33e3a9016a53a2d0a`
- main에만 존재하던 `package-lock.json` blob `0a5a0a1d312795dacda6bce35a7a4474ff6a8714`를 통합 tree에 포함했다.
- Phaser lockfile 버전: 4.2.1 확인.
- Draft PR #1: merged / closed, merge time 2026-11-26T07:19:00Z.
- GitHub Actions main push run `45774399141`: completed / success.
- main SHA `aa37f7b`의 TypeScript 검사: PASS.
- main SHA `aa37f7b`의 Vite production build: PASS.
- Feature SHA `a384ef3`의 push run `45774181390` 및 PR run `45774188958`: 모두 PASS.
- 브라우저 전체 플레이, UI/충돌 가독성 검수, 오디오 청취: NOT RUN / REVIEW NEEDED.
- main 통합 과정에서 force push 없이 expected SHA 검사를 사용했다.
- CREATIVE_DECISION_WORKBOOK.md 및 스토리 색인 0~1.7 원문은 수정하지 않았다.

### 다음 단계
**교육복지반 1.8 간식 바구니와 거미 모양 과자 판매대부터 원문 순서대로 이어서 구현한다. 브라우저 직접 플레이 검수도 그 다음 코드 변경의 승인 기준으로 남겨둔다.**

## 2026-11-26 — 공통 전투/조우 패널 프레임

- `drawEncounterPanel()`을 `src/ui/EncounterMenu.ts`에 추가.
- BattleScene, BullyBattleScene, SecondRankEncounterScene, RegularEncounterScene, NerdstablookEncounterScene에 적용.
- 짙은 청록 배경, 금색 외곽선, 낮은 대비 내부선을 공통 패널 규칙으로 사용.
- Scene별 위치와 크기는 캐릭터/보드/텍스트 배치를 고려해 개별 지정.
- 패널은 배경 역할이며 적별 내용 및 게임 로직은 Scene에 유지.
- 브라우저 실제 화면/긴 한국어/보드 전환 검수는 NOT RUN.

### 빌드 검증
- ACT Choice List 최초 커밋에서 readonly tuple -> string[] 타입 불일치가 발생해 CI 실패(run 45830548971).
- 입력 타입을 `readonly string[]`으로 변경.
- 수정 커밋 `09434ce5e6fb4a56d8f679f80180e0dcb4e0e634`, CI run 45830752017: success.
- 패널 UI는 다음 코드 커밋에서 CI 검증 예정.


## 2026-11-26 — 타이틀 선택 UI 및 시각 스타일 바이블

### 구현
- TitleScene의 시작 항목을 어두운 청록 선택 프레임 + 금색 테두리 + 선택 마커로 표현.
- Z/Enter/Space Confirm과 프레임/텍스트 클릭은 동일한 시작 콜백을 사용.
- 기존 단일 시작 기능만 시각적으로 강조했으며 가짜 Continue/Settings 항목은 추가하지 않음.

### 디자인 문서
- `docs/design/VISUAL_STYLE_BIBLE.md`: 현재 SVG에서 추출한 색상/장면 역할/시각 위계.
- `docs/design/UI_DESIGN_SYSTEM.md`: 타이틀, 패널, 전투 명령, 하위 선택 목록의 규칙.
- `docs/design/ASSET_PRODUCTION_SPEC.md`: 960×540 배경 및 캐릭터 에셋 시트 제작 규격 초안.
- [검증 한계] 이 규격은 현재 코드/에셋을 토대로 한 1차 제안이다. 브라우저 화면 캡처로 최종 승인하지 않았다.


## 2026-11-26 — Confirm/Interact 중복 소비 방지
- `INTERACT`는 E 전용 액션으로 분리.
- RoomScene/WelfareCorridorScene/FlowerFieldScene은 탐험 상태에서 E 또는 Confirm으로 상호작용.
- 대화가 활성화되면 Scene이 탐험 업데이트를 중단하고 Confirm은 대화 처리기에서만 사용.
- MENU는 Ctrl만 예약 입력으로 두고, C는 기존 전화 단축키로 유지.
- 이 변경으로 Confirm 키 별칭이 두 개의 액션 배열에서 동시에 소비되는 문제를 제거.


### 최신 입력 및 CI 기록 — 2026-11-26
- `GameInput.INTERACT`를 E-only로 분리해 Confirm과 같은 key object가 두 action에서 소비되는 위험 제거.
- RoomScene/WelfareCorridorScene/FlowerFieldScene은 탐험 상태에서 E 또는 Confirm으로 상호작용.
- 대화가 열리면 Scene 업데이트가 handleDialogue로 조기 반환하므로 Confirm은 대화만 진행.
- `MENU`는 Ctrl 예약, C는 전화 단축키.
- 최신 커밋: `a4ec9b21c5bfc20408bcfac48c24b8a03a93609c`.
- GitHub Actions run `45832181281`: completed / success; Install dependencies PASS; TypeScript and production build PASS.
- 브라우저 직접 입력/레이아웃 QA는 NOT RUN.

## 2026-11-26 — 리빌드 기준선 기록 보존 및 스크린샷 분석 확장

### 작업 대상과 기준
- 저장소: `kimjj0901-netizen/UNDERFAIL-No-with-chat-gpt`
- 작업 브랜치: `rebuild/input-and-visual-baseline`
- Draft PR: #2
- PR base: main `f0a8cd6a4e5280d75f8efb552710de3386610048`
- PR head는 후속 커밋마다 갱신되므로 현재 GitHub ref를 다시 확인한다.
- 보호 파일 `CREATIVE_DECISION_WORKBOOK.md`와 스토리 색인 0~1.7은 이번 변경 범위에 포함하지 않았다.

### 기록 보존
- PR 브랜치에서 `docs/WORK_LOG.md`가 49줄의 최신 기록만 남기고 main의 기존 제작 이력 213줄을 대체한 문제를 확인했다.
- main의 기존 전체 작업 로그를 보존하고, PR 브랜치에 추가된 새 작업 기록을 뒤에 이어 붙였다.
- 과거 실패/수정/통합 이력은 삭제하지 않았다.

### 입력 명세 정정
- `docs/TECH_ARCHITECTURE.md`의 입력 표에서 INTERACT를 E 전용으로 분리했다.
- 탐험 상태에서 Confirm도 조사로 사용할 수 있지만, 이는 Scene이 상태에 따라 별도로 라우팅하며 GameInput의 별칭이 중복되는 구조가 아니다.
- C는 기존 전화 호출, Ctrl은 아직 실제 메뉴 UI에 연결되지 않은 예약 액션으로 정리했다.
- `docs/design/INPUT_AND_CONTROL_SPEC.md`에서도 같은 규칙을 적용하고 공식 Undertale FAQ 출처를 `https://undertale.jp/help/`로 수정했다.
- 브라우저 기본 단축키와 Ctrl 조합은 실제 브라우저 테스트 전까지 미검증이다.

### 이미지 기반 조사 확장
- `docs/research/visual-reference/12_SCREENSHOT_ANALYSIS_CASES.md` 추가.
- 타이틀, 전투 화면, ACT 하위 메뉴, Ruins 생활 공간, Ruins 퍼즐, Snowdin 이동 경로, 보호자형 인물의 등장, 팬 제작 방향별 스프라이트 시트를 사례별로 분석했다.
- 이미지 카탈로그와 출처/라이선스 장부에 IMG-10~IMG-17 추가.
- 640×480은 MobyGames 페이지가 해당 타이틀 스크린샷에 표시한 크기이며, 게임 내부 논리 해상도로 단정하지 않는다.
- 팬 제작 스프라이트 이미지는 공식 자료가 아니며, 제작 체크리스트용 보조 예시로만 표시했다.
- 모든 Undertale 이미지는 분석 링크 용도다. 게임 에셋으로 복사하거나 배포하지 않는다.

### 출처 기반 결론
- Toby Fox 개발자 기고는 전투 엔진을 다른 게임 요소보다 먼저 만들었다고 설명하고, 짧은 공격 패턴·적 조합·조우 빈도의 신선도를 중요 설계 요소로 언급한다.
- 공식 FAQ는 PC 키보드에서 Enter/Shift/Ctrl을 Z/X/C 대체 입력으로 사용할 수 있다고 안내한다.
- Phaser v4.2.1 공식 소스의 KeyboardPlugin.js와 JustDown.js를 직접 확인했다. Key capture는 KeyboardManager의 전역 상태이며 addKey 기본값은 capture 활성화, removeAllKeys 기본값은 capture를 해제하지 않는 것으로 확인했다.

### 검증 상태
- 입력/전투 UI 구현은 PR #2 선행 커밋에 포함되어 있다.
- 이번 세션의 추가 변경은 기록 보존, 문서 정정, 스크린샷 분석 자료다.
- GitHub Actions의 최신 브랜치 커밋 run은 실행/완료 상태를 조회해 아래에 갱신한다.
- 브라우저 직접 플레이, 실제 키보드 조작, 레이아웃 캡처, 사운드 청취: NOT RUN.
- TypeScript/Vite 빌드 성공은 브라우저 플레이·시각적 완성·게임 재미의 검증을 의미하지 않는다.


## 2026-11-26 — 리빌드 기준선 CI 검증

- PR #2 head `1e3d07a4c7baf2ec1f1249920c7832c7e6881167`.
- GitHub Actions run `45833696169`: completed / success.
- Install dependencies: PASS.
- TypeScript and production build: PASS.
- 이 run은 해당 SHA의 저장소 코드와 문서가 빌드되는지 검증한다.
- 브라우저 직접 플레이, 물리 키 입력, 화면 캡처/패널 겹침, 한국어 텍스트, 사운드 청취: NOT RUN.
- PR #2는 Draft / open 상태로 유지한다. 브라우저 실기 QA가 수행되지 않았으므로 main에 병합하지 않는다.

## 2026-11-26 — Phaser 4.2.1 키 캡처 수명주기 수정

### 발견한 문제
- `GameInput`이 `keyboard.addKey(code)`의 기본 옵션을 사용해 개별 키마다 전역 browser-key capture를 생성하고 있었다.
- Phaser v4.2.1에서 `addKey`의 `enableCapture` 기본값은 true다.
- Phaser의 KeyboardPlugin은 Scene에 소속되지만, 실제 key capture는 KeyboardManager 전역 상태다.
- KeyboardPlugin shutdown의 `removeAllKeys(true)`는 `removeCapture=false` 기본값을 사용한다. 따라서 TitleScene 종료 후에도 Z/Space 등의 브라우저 기본 키 캡처가 남을 가능성이 있다.
- NameEntryScene은 DOM input을 사용하므로, 이 상태가 남으면 Z 또는 Space가 문자열로 입력되지 않을 위험이 있다.

### 실제 코드 수정
- `src/input/GameInput.ts`의 모든 `addKey` 호출을 `addKey(code, false)`로 변경.
- 브라우저 스크롤을 발생시킬 수 있는 방향키와 Space만 GameInput이 활성화된 Scene 동안 명시적으로 capture.
- Scene의 SHUTDOWN 이벤트에서 해당 capture를 해제.
- 현재 게임 흐름에서 GameInput이 있는 플레이 Scene은 한 번에 하나만 활성화된다는 전제를 주석/문서에 명시.

### 테스트 계획
- `IN-20`: TitleScene 종료 뒤 NameEntry에서 Z를 문자로 입력.
- `IN-21`: NameEntry에서 Space와 방향키가 DOM input 기본 입력으로 동작.
- `IN-22`: GameInput Scene 종료 후 방향키/Space 캡처 해제.
- 위 테스트는 실제 브라우저 실행 전까지 NOT RUN이다.

### 근거
- Phaser 4.2.1 source: `src/input/keyboard/KeyboardPlugin.js`, `src/input/keyboard/keys/JustDown.js`.
- Source reference: https://github.com/phaserjs/phaser/blob/v4.2.1/src/input/keyboard/KeyboardPlugin.js
- Source reference: https://github.com/phaserjs/phaser/blob/v4.2.1/src/input/keyboard/keys/JustDown.js

## 2026-11-26 — 입력 QA 문서 형식 정리

- 입력 수용 테스트에 추가한 IN-20~IN-22 시나리오의 행 구분이 문자 그대로 `\\n`로 기록된 서식 오류를 수정했다.
- Phaser 4.2.1 입력 수명주기 절의 줄바꿈도 실제 Markdown 줄바꿈으로 교정했다.
- 문서 렌더링 전제의 코드/내용을 다시 확인했다. QA 행 3개가 별도 표 행으로 분리되며, 입력 명세의 3절 키 캡처 수명주기가 정상적인 Markdown 구조를 갖는다.
- 이 수정은 문서 형식만 정리하며 기능 동작의 브라우저 검증을 대신하지 않는다.
- IN-20~IN-22: NOT RUN.

## 2026-11-26 — 입력 리빌드 CI 결과 및 최종 브랜치 점검

- 코드 수정 커밋 dcfa4fca0df917f0f4a41178cb59d7721796eff3의 GitHub Actions run 45834341717: completed / success.
- 문서 서식 수정 커밋 a38d6e55e212c43bc33b4b70088406a92f62a970의 GitHub Actions run 45834756003: completed / success.
- 두 run 모두 dependency install 및 TypeScript / Vite production build 단계 PASS.
- 최신 브랜치 HEAD는 이 로그 추가 커밋에서 갱신되므로, PR metadata에서 다시 확인한다.
- IN-20~IN-22 (DOM name entry Z/Space 입력 및 global capture 해제): 브라우저 직접 테스트 NOT RUN.
- 전투 패널 겹침, 긴 한국어 대사, 선택 커서 표시, 화면 비율 및 실제 전투 템포: 브라우저 직접 테스트 NOT RUN / REVIEW NEEDED.
- PR #2는 Draft / open으로 유지. 브라우저 실기 QA 및 사용자 플레이 감각 확인 전 main에 병합하지 않는다.



## 2026-11-27 — Milestone 2A 첫 전투 규칙 통합: 박자 먼지 기준 조우

### 작업 목적과 판단
- 이전 조사 결과의 권고에 따라 전투 UI 재작성 대신, 기존 명령 UI 아래에서 실제 작동하는 전투 규칙을 먼저 연결했다.
- 첫 기준 조우는 rhythmMote(박자 먼지)로 선택했다. 기존 ACT watch가 “세 번의 짧은 빛과 한 번의 긴 빛” 단서를 제공하고, 현재 데이터가 리듬 회피 패턴을 보유해 관찰(ACT)과 FIGHT 타이밍을 같은 규칙으로 시험할 수 있기 때문이다.
- timidPeer는 고유 ACT와 비폭력 해결을 검증하기 좋은 후보지만, 타이밍 FIGHT를 캐릭터의 기존 단서와 결합할 근거는 rhythmMote보다 약했다.
- 작업은 PR #2의 기존 작업 브랜치 rebuild/input-and-visual-baseline에서만 진행했다. main에 병합하지 않았고 PR #2도 Draft 상태를 유지한다.

### 실제 코드 변경
- src/combat/EncounterFlowController.ts 추가
  - intro → command → act/item/fightTiming → response → telegraph → dodge → reaction → command/resolved 경로를 명시적으로 제한한다.
  - Scene 병합이나 캐릭터별 대사·행동의 범용화는 하지 않고, 상태 전이 검증 책임만 분리했다.
- src/combat/FixedStepRunner.ts 추가
  - 회피 시뮬레이션을 60Hz 고정 스텝으로 진행한다.
  - 프레임 지연 시 프레임당 최대 100ms / 최대 6스텝으로 catch-up을 제한한다.
  - 실제 충돌·이동·패턴 시간은 동일한 스텝을 사용하도록 RegularEncounterScene에서 연결했다.
- src/combat/FightTiming.ts 추가
  - 박자 먼지 FIGHT의 판정 계산을 순수 함수로 분리했다.
  - 판정은 precise / steady / miss 3단계이며, 타깃은 3개의 짧은 박자 뒤 이어지는 긴 박자의 중앙으로 둔다.
  - ACT watch를 먼저 수행하면 판정 허용 범위가 넓어진다. 타이밍 수치는 현재 밸런스용 프로토타입이며 정사/최종 수치가 아니다.
- src/scenes/RegularEncounterScene.ts 수정
  - 해당 Scene에 상태 전이 검증기를 연결했다.
  - rhythmMote에서만 FIGHT 타이밍 시제품을 사용한다. 다른 일반 조우 및 전용 전투 Scene의 FIGHT는 아직 이 시스템으로 이관하지 않았다.
  - 적의 다음 행동을 420ms 동안 표시하는 telegraph 단계를 추가했다.
  - 회피는 고정 스텝으로 이동·패턴 시계·충돌을 함께 계산한다.
  - 겹친 탄환은 무적 시간과 무관하게 제거하고, 피격 피드백만 650ms 무적 간격으로 제한한다.
  - ACT watch 관찰 결과가 FIGHT 판정 창과 피드백에 영향을 준다.
  - ITEM 하위 목록을 추가해 따뜻한 차와 돌아가기를 선택할 수 있게 했다.
  - 전투 종료 Confirm을 GameInput 단일 입력 경로로 소비하고, 결과 기록 및 Scene 전환이 중복 실행되지 않도록 방어했다.
  - 일반 조우의 비현실적인 패턴은 시각적 피드백만 제공하며, HP 0·사망·제압 규칙을 추가하지 않았다.
- tests/combat.test.mjs 추가: Node 내장 테스트 러너로 7개 테스트를 작성했다.
- package.json: npm test 스크립트를 추가했다.
- .github/workflows/ci.yml: 프로덕션 빌드 뒤 npm test를 실행하도록 연결했다.
- 새 외부 라이브러리/런타임 의존성은 추가하지 않았다.

### 검증 결과
- PR #2 head: 1a34b96269589f8b2833d378934c511ea82ae914 (이 작업 로그 커밋으로 이후 갱신됨).
- GitHub Actions run 45854306185: completed / success.
- Node.js: v22.23.5.
- npm install: PASS, audit 0 vulnerabilities.
- npm run build: PASS (TypeScript 및 Vite production build).
- npm test: PASS, 7 tests / 7 pass / 0 fail.
- Vite는 minified JS chunk가 500 kB 기준을 넘는 경고를 출력했다. 현재 산출물 JS는 1,497.05 kB, gzip 403.18 kB다. 기능 실패는 아니지만 후속 번들 분할/초기 로딩 성능 검토 항목으로 남긴다.
- GitHub Actions는 actions/checkout@v4 및 setup-node@v4의 Node 20 런타임이 Node 24로 강제 전환되었다는 유지보수 경고를 표시했다. 이번 빌드 실패는 아니며 추후 공식 지원 버전 확인 후 업데이트할 항목이다.
- 브라우저 직접 플레이, 화면 캡처, 실키 입력, 체감 난도/타이밍 테스트, 960×540 외 크기 레이아웃 테스트, 사운드 테스트: NOT RUN.

### 범위와 미완료 사항
- 이번 변경은 전체 전투 엔진 완성이 아니라 RegularEncounterScene 안의 첫 번째 통합 기준 조우다.
- BattleScene, NerdstablookEncounterScene, BullyBattleScene, SecondRankEncounterScene은 아직 각자 전투/회피 흐름을 유지한다. 공통 상태 머신/회피 러너의 전체 이관은 미완료다.
- FIGHT 타이밍은 rhythmMote에만 연결했다. 다른 캐릭터의 전용 타이밍 규칙/장비별 판정은 미구현이다.
- ACT/ITEM/MERCY 전 데이터의 보편적 effect schema, 보유 아이템 전체 목록, 관계 상태의 장기 반영은 미구현이다.
- 공격 예고·패턴 난이도·충돌 크기·타이밍 허용 창은 실제 브라우저에서 반복 조정해야 한다.
- 픽셀/벡터 A/B 아트 비교, 스프라이트 시트, 음악/효과음, HP 0, SAVE/RESET 및 루트 규칙은 이번 작업 범위 밖이며 보류를 유지한다.
- 따라서 Milestone 2는 완료 판정하지 않는다. 다음 단계는 브라우저 실기 QA와 발견된 수정사항 반영, 이후 다른 조우로 공통 규칙을 점진적으로 확대하는 것이다.


## 2026-11-27 — 박자 단서/실제 발사 간격 정합성 수정 및 8개 테스트 검증

### 추가 검토에서 발견한 불일치
- rhythmMote의 ACT watch 대사는 짧은 빛 세 번 뒤 긴 빛 한 번이 반복된다고 알려 주지만, 앞선 구현에서는 dodge 발사 간격이 전부 동일했다.
- 이 상태는 관찰로 얻은 정보와 실제 패턴이 서로 다르므로 잘못된 설계였다.

### 수정
- FightTiming.ts에 RHYTHM_DODGE_INTERVALS_MS = [300, 300, 300, 900]을 단일 밸런스 데이터로 분리했다.
- RegularEncounterScene의 rhythm 패턴은 위 네 간격을 반복 사용한다.
- 이 네 간격의 합은 1,800ms로 FIGHT 타이밍 표시의 전체 순환 시간과 일치한다.
- 패턴 지속 시간이 끝나면 새 투사체를 더 생성하지 않도록 생성 루프를 제한했다.
- 테스트를 8개로 늘려 세 짧은 간격 + 긴 간격 구조와 총 시간이 FIGHT 시계와 일치하는지 검증했다.

### 최종 코드 검증
- 코드 HEAD: 4b1f7716458a99ff37dd35760fd3bce49db538cf.
- GitHub Actions run 45854830776: completed / success.
- TypeScript / Vite production build: PASS.
- Node.js 22.23.5 기준 npm test: 8 tests / 8 pass / 0 fail.
- Vite의 500 kB 초과 번들 경고는 지속된다. 기능 실패가 아니며 초기 로딩 최적화 대상으로 남긴다.
- 브라우저의 실제 입력, 타이밍 체감, 충돌·화면 QA는 여전히 NOT RUN이다.

### CI 유지보수
- workflow 내부 런타임 경고를 줄이기 위해 actions/checkout 및 actions/setup-node를 v7로 갱신했다.
- 프로젝트가 사용하는 Node.js 실행 버전은 계속 22로 유지한다. 액션 내부 런타임 갱신과 프로젝트 실행 버전 변경은 서로 다른 일이다.
- 이 CI 액션 갱신 커밋 이후의 새 실행은 이 기록 작성 시점에 아직 확인되지 않았으므로 별도 PASS로 주장하지 않는다.


## 2026-12-01 — M2B 1.8 간식 코너 수직 단면 구현

### 작업 판단
- PR #2 `rebuild/input-and-visual-baseline`은 Draft / open 상태로 유지한다.
- 해당 HEAD의 GitHub Actions에서 의존성 설치, TypeScript/Vite production build, 전투 로직 테스트가 모두 성공했다.
- M2A의 브라우저 직접 조작·화면·오디오 검증은 미실행이므로 M2A를 COMPLETE로 선언하지 않는다.
- 브라우저 검증과 독립적으로 구현 가능한 다음 콘텐츠를 별도 브랜치 `feature/m2b-1-8-snack-corner`에서 작업한다. 이 분리는 M2A가 브라우저 검증을 통과했다는 의미가 아니다.

### 구현
- WelfareCorridorScene에 선택형 간식 코너 진입 표식과 상호작용을 추가.
- SnackCornerScene에 이동, 바구니 조사, 거미 모양 과자 판매대, 구매/취소 선택, 잔액 부족 처리, 복도 복귀를 연결.
- GameSession에 최소 inventory 수량 API(add/remove/has)와 원자적 프로토타입 구매, 임시 교환권, 재방문 플래그를 추가.
- 임시 교환권 8개와 상품 가격 5개를 사용해 구매 성공 후 잔액 부족 경로를 같은 세션에서 확인할 수 있도록 했다.
- 가격·화폐·아이템 효과·판매자 설정은 PROTOTYPE이며 정사로 확정하지 않았다.
- `npm test`는 Node 내장 테스트 러너의 기본 탐색으로 변경하여 전투 테스트와 세션/인벤토리 테스트를 함께 실행하도록 했다.

### 검증 및 수정 이력
- 첫 전체 테스트에서 새 `GameSession.ts`가 extensionless `prototypeSnackContent` import를 사용해 Node 22의 ESM resolver가 모듈을 찾지 못했다. 기존 테스트를 약화하지 않고 import에 `.ts`를 명시하고 `tsconfig.app.json`에 `allowImportingTsExtensions: true`를 설정했다.
- 최종 HEAD `a72772d1ed91f323eb9e07a1c4fd0d4668a3f941`의 GitHub Actions push run `46654220075`: completed / success.
- `npm install`: PASS, 0 vulnerabilities.
- `npm run build`: PASS (TypeScript + Vite production build).
- `npm test`: 13 tests / 13 pass / 0 fail (기존 전투 8개 + GameSession/인벤토리 5개).
- Vite minified JS chunk >500 kB warning은 남아 있으며, 빌드는 성공했지만 실제 초기 로딩 성능은 브라우저에서 검증되지 않았다.
- 브라우저 직접 플레이/화면 캡처/실제 키 입력: UNVERIFIED.


## 2026-12-03 — main 직접 작업 체계로 전환

### 병합
- 기본 저장소: `kimjj0901-netizen/UNDERFAIL-No-with-chat-gpt`
- 기본 브랜치: `main`
- PR #2 (M2A input/visual baseline): merged, merge commit `55b5fee285f0cd33cdb99000980a9bdc114d765c`.
- PR #4 (M2B 1.8 snack-corner vertical slice): merged, merge commit `4e8d0a9eef36a92fb3e917e2d3fd44db1fac50b5`.
- PR #3은 동일한 변경을 기존 중간 브랜치 대상으로 열어둔 중복 Draft였으므로 병합하지 않고 closed 처리했다.
- main에 M2A와 M2B 변경이 모두 반영되었다.

### 검증 상태
- M2A의 병합 전 GitHub Actions는 PASS였으나 브라우저 직접 플레이/입력/레이아웃/오디오 QA는 미실행이다.
- M2B의 main 대상 동일 HEAD Actions: production build PASS, Node 13/13 PASS.
- 브라우저 QA는 여전히 UNVERIFIED이며 이 로그는 실제 플레이 검증 완료를 의미하지 않는다.
- 임시 교환권, 시작 잔액, 상품 가격, 아이템 효과 등은 PROTOTYPE으로 유지한다.

### 이후 Git 운영
- 사용자 요청에 따라 기본 개발 브랜치를 main으로 고정한다.
- 일반 구현은 feature 브랜치/PR을 생성하지 않고 main에서 직접 진행한다.
- 기존 사용자 변경을 보호하고 테스트 및 빌드 통과 후 의미 있는 커밋을 남긴다.


## 2026-12-03 — M2C 1.9~1.14 실제 플레이 흐름 구현

### 구현
- 스토리 색인 v5의 1.8 간식 코너 다음 흐름을 코드로 이어 붙였다.
- 새 DomitoriellLivingSpaceScene에 플레이어 이동, 장애물 충돌, 근접 조사, 대화/선택지 처리를 추가했다.
- 침대, 부엌, 책장, 뒤집힌 액자, 교직원용 열쇠, 학생 쪽지, 도미토리엘, 학교 출구를 배치했다.
- 침대 휴식은 세션 중 한 번 HP를 회복한다.
- 출구 선택은 기존 BattleScene으로 연결되며, 기존 ACT/MERCY 비폭력 해결 로직을 사용한다.
- FIGHT 선택 여부를 세션에 기록하여 PrototypeEndScene의 불리 반응을 분기한다.
- 교육복지실 재방문 때 도미토리엘이 다른 반응을 보이도록 연결했다.

### 변경 파일
- src/scenes/DomitoriellLivingSpaceScene.ts (new)
- src/state/GameSession.ts
- src/scenes/RoomScene.ts
- src/scenes/BattleScene.ts
- src/main.ts
- src/scenes/PrototypeEndScene.ts
- tests/game-session.test.mjs

### 자동 검증
- Commit `183f2a689fd3aad884dbe9b2a40b9e2123cefd26`
- GitHub Actions run `47054880263`: completed / success
- TypeScript / Vite production build: PASS
- Node tests: 15 passed / 0 failed
- Vite JS bundle: approximately 1.52 MB; size warning remains.
- Browser QA: UNVERIFIED. Actual gameplay and responsive layout have not been manually checked.

### 보호한 미정 요소
- 가족사진의 정체, 불리의 최종 목적, HP 0 및 SAVE/RESET의 세계관 의미는 확정하지 않았다.
- 새로 작성한 방 배치와 대사는 [제안/PROTOTYPE]으로 유지한다.


## 2026-12-03 — M2D 일반 교실 구역 첫 진입과 재방문 변화

### 실제 구현
- PrototypeEndScene에서 불리 반응 후 일반 교실 구역으로 진행하는 Z/ENTER 및 화면 클릭 경로를 연결했다.
- GeneralClassroomScene에 일반 교실 복도, 기술실 앞의 SANZ, SAN 수지 표본장, 교육복지실 복귀 문을 만들었다.
- SANZ 첫 대화와 재대화, SAN 수지 표본 첫 조사와 재조사를 GameSession의 조사 기록으로 구분했다.
- 교육복지실로 돌아오면 1회 표시되는 도미토리엘의 복귀 대화를 추가했다.
- 전교 2등 및 너드스타블룩의 재방문 반응과 복도 표시를 추가했다.
- SANZ 실루엣과 상세 대사, 표본장 배치는 [제안/PROTOTYPE]으로 유지했다.

### 정사 경계
- 사용자 확정: SANZ는 기술 교사이며 SAN 수지에서 이름 유래 기믹을 얻는다.
- 신규 외형과 대사는 최종 디자인이나 정사로 확정하지 않는다.
- 창작 워크북과 스토리 색인 0–1.7은 수정하지 않았다.

### 검증 상태
- GitHub Actions의 자동 테스트/빌드는 새 커밋의 실행 결과 확인 후 기록한다.
- 실제 브라우저 플레이, UI 배치, 화면 비율, 충돌, 키보드 및 오디오 검증은 확인 전까지 UNVERIFIED다.


## 2026-12-03 — M2E~M2I: 파프리카·연결 복도·구관 첫 진입

### M2E — 2.3~2.4
- 파프리카 첫 만남과 네 가지 태도 선택을 추가했다.
- 가정실 전용 배경 및 파프리카 임시 실루엣을 추가했다.
- 분류 → 균형 → 제출 순서 퍼즐, 실패 힌트, 세션 상태를 구현했다.

### M2F — 2.5~2.7
- 기존 일반 조우 엔진의 Scene 복귀 경로 및 전투 배경을 옵션으로 확장했다.
- 단독/짝 순찰 조우, SANZ의 전원 → 반사 → 공명 장치 퍼즐, 종이 공 타이밍 미니게임, 간이 간식 판매를 구현했다.
- 종이 공의 작은 보상은 한 번만 지급되도록 제한했다.

### M2G — 2.8 및 2.15~2.18의 프로토타입 플레이 흐름
- 파프리카 후속 실습 표식 퍼즐, 파프리카 전용 ACT 세 가지와 별도 추상 회피 패턴을 추가했다.
- 평화 해결 후 대화 및 교사-학생 사이의 비로맨틱한 신뢰/존중 이벤트를 추가했다.
- 정해지지 않은 동기, 외형, 세부 해결 방식은 [PROTOTYPE]으로 남겼다.

### M2H — 2.11~2.14
- 반복 조사에 따라 움직임이 커졌다가 거리를 주면 진정하는 반응형 교구를 추가했다.
- 큰 순찰자 전투와 별도의 접근형 공격 패턴을 추가했다.
- 방향키로 직접 이동하는 3×3 타일 경로 퍼즐을 구현했다.
- 숨은 문과 선택형 메아리 조우를 추가했다.
- 타일 퍼즐의 자동 이동 버그를 별도 수정 커밋으로 제거했다.

### M2I — 2.19~2.21 및 3.1~3.5 일부
- 구관 전 긴 연결 다리 Scene과 SANZ 재등장 상호작용을 추가했다.
- 접힌 리듬 표 아이템을 선택적으로 획득할 수 있다.
- 물이 흐르는 구관의 입구와 원거리 체임버쌤 실루엣을 추가했다. 외형은 임시이며 최종 디자인은 확정하지 않았다.
- 포테이티드 첫 만남과 네 가지 대화 접근을 추가했다. 범용 호감도는 만들지 않았다.
- 세 개의 추상 좌표 장벽을 실제 이동으로 통과하는 첫 추격 구간을 추가했다. 실패는 HP 감소나 사망 없이 직전 구간에서 다시 시도하게 한다.
- 메아리 꽃 상호작용과 반복 조사 반응을 추가했다.
- 파프리카 친교 이벤트에서 개인 연락 교환을 선택했을 때만 구관에서 개별 연락이 활성화되는 프로토타입을 추가했다.
- 작은 뗏목 목적지 선택 및 이동/도착 흐름을 추가했다.

### 정사/안전/미정 경계
- 신규 외형·대사·아이템·세부 규칙은 [제안/PROTOTYPE]이며 원본 창작 워크북과 스토리 색인 v5는 수정하지 않았다.
- 체임버쌤은 수학적 표식/기하학적 공간 제어로만 표현했으며 무기·총기 모델이나 현실 전술은 포함하지 않았다.
- 최종 체임버쌤 디자인, 이후 지역의 정사 세부 사항은 사용자 확정 전까지 미정이다.

### 검증 상태
- GitHub Actions 자동 빌드/테스트 결과를 해당 커밋의 run으로 확인한다.
- 브라우저 직접 플레이, 화면·텍스트·반응형·키보드 QA 및 오디오 청취는 증거가 없으므로 UNVERIFIED다.


## 2026-12-03 — M2J: Waterfall 3.6–3.40 end-to-end prototype

### 실제 구현 범위
- 뗏목 도착 뒤 WaterfallContinuationScene으로 이어지는 진행 경로를 연결했다.
- 3.6 씨앗 발판, 3.7 망원경/소원 쪽지, 3.8 널빤지 길, 3.9 수정 결정 조사, 3.10 조건부 희귀 복도와 3.11 SANZ 관측 장치 상호작용을 추가했다.
- 3.12 이전 학생 장비, 3.13 물가 주민, 3.14 네 종류의 개별 ACT 조우, 3.15 노래 학생, 3.16 오리지널 피아노 음형, 3.17 우산/조각상, 3.18 포테이티드 동행, 3.19 원거리 체임버쌤, 3.20 오래된 벽 기록을 구현했다.
- 3.21 두 번째 좌표 추격과 안전한 낙하 선택, 3.22 폐자재 보관 구역, 3.23–3.29 전교 1등의 단계형 대립/유도 표식 반사/너드스타블룩의 만화 개입을 구현했다.
- 3.30 몰살 분기는 명칭·조건·결과를 임의 확정하지 않고 비활성 안내만 표시한다.
- 3.31–3.35 후속 대화, 조용한 물가, 작은 새 지름길 기록, 너드스타블룩 개인 공간, 빠나!! 마을/상점/역사 기록을 연결했다.
- 3.36 결정 미로, 3.37 메아리 길, 3.38 포테이티드의 자기 결정, 3.39 마지막 좌표 추격, 3.40 체임버쌤 보스전 UI와 첫 턴 준비 상태를 구현했다.
- 새 배경 SVG와 전교 1등 임시 캐릭터 SVG를 추가했다.

### 정사/미정 경계
- 신규 방·퍼즐·대사·적 외형·아이템은 [PROTOTYPE]이며 스토리 색인 v5와 창작 워크북 원본은 수정하지 않았다.
- SAVE/RESET 인식, HP 0의 세계관 결과, 몰살 카운터, 체임버쌤 보스전의 실제 턴/결말은 확정하지 않았다.
- 현실 무기·전술·위험한 소비물 및 그래픽한 상해 묘사는 추가하지 않았다.

### 검증 상태
- GitHub Actions run 111 (`47066333107`, commit `34a68e7`): SUCCESS.
- TypeScript 검사 및 Vite production build: PASS.
- Node test suite: 41 passed / 0 failed / 0 skipped.
- 추가 테스트는 이벤트 진행 순서, 퍼즐 시퀀스 재시도, 추격 게이트 순서, 플래그/카운터 유효성, 새 게임 초기화를 검증한다.
- 브라우저 직접 플레이/화면 크기/오디오/포인터 QA: UNVERIFIED. Scene 전체를 처음부터 끝까지 실제 브라우저로 플레이한 증거는 없다.

### 남은 프로토타입 한계
- 3.14의 네 조우는 각자 다른 주제와 선택 대화를 갖지만, 각각 독립된 실시간 회피 전투 패턴까지 구현한 것은 아니다.
- 3.33의 작은 새는 지름길 해금 플래그와 설명까지 구현했으며, 실제 왕복 경로 이동은 아직 연결하지 않았다.
- 3.34는 책 선택 상호작용이며 별도 미니게임은 아직 없다.
- 3.40은 보스 등장 UI와 첫 턴 대기 메뉴까지다. 메뉴 항목은 범위 종료를 알리는 프로토타입 설명을 표시하며 체임버쌤의 실제 전투 턴은 구현하지 않았다.


## 2026-12-14 — 픽셀 아트 시각 기준선 1차 적용

### 조사와 설계
- 현재 main의 타이틀 SVG, 주인공 SVG, 공통 조우 UI 및 시각 디자인 문서를 확인했다.
- Phaser 4.2.1 공식 문서와 v4.2.1 소스에서 pixelArt 렌더링, TextureManager.createCanvas(), CanvasTexture.getContext(), CanvasTexture.refresh()를 확인했다.
- Undertale 제작자 인터뷰에서 전투 패턴 다양성과 조우 반복 피로도에 관한 설명을 확인하고, 캐릭터 디자인 글에서 낮은 해상도와 표정 변화의 표현 역할을 확인했다.
- 기존 960×540 논리 좌표를 유지하고 대표 캔버스 자산은 480×270 원본을 2배 표시하는 방향으로 시험했다.

### 구현
- src/art/PixelArt.ts: 학교 복도 타이틀 배경과 주인공 임시 픽셀 스프라이트를 원본 픽셀 그리드에서 직접 생성한다.
- src/scenes/BootScene.ts: 기존 타이틀/플레이어 SVG 대신 새 CanvasTexture를 생성한다. 원본 SVG 파일은 삭제하지 않았다.
- src/scenes/TitleScene.ts: 근거 없는 밤하늘·별·달·광원 구성 대신 학교 복도와 단순 메뉴를 표시한다.
- src/main.ts, src/style.css: 픽셀 렌더링 및 CSS image-rendering 설정.
- src/ui/EncounterMenu.ts: 공통 패널/명령 행/선택 목록의 둥근 카드 스타일을 직각 단색 프레임으로 변경.
- 주인공 표시 크기를 새 20×32 스프라이트에 맞게 탐험 Scene 10곳에서 정리했다.
- 디자인 바이블, UI 규칙, 에셋 제작 규격, 픽셀 제작 파이프라인, 전환 계획을 갱신했다.

### 검증 경계
- Phaser 4.2.1 CanvasTexture API와 pixelArt 설정: 공식 문서 및 v4.2.1 소스 확인.
- GitHub Actions: 이 커밋 이후 확인 예정.
- 브라우저 직접 플레이/캡처: 미실행 시 UNVERIFIED로 유지.
- 나머지 지역 SVG/캐릭터의 전면 교체: 미완료.


## 2026-12-14 — 픽셀 아트 공간 전환 2차

### 구현
- src/art/PixelArt.ts에 학교 실내 배경을 위한 직접 제작 CanvasTexture를 추가했다.
- 교육복지실, 교육복지실 연결 복도, 가정실, 일반 교실 연결 복도를 480×270 픽셀 원본 배경으로 교체했다.
- 각 배경의 텍스처 key는 유지해 기존 Scene과 전투 배경 참조를 보존했다.
- BootScene은 더 이상 해당 방의 SVG를 로드하지 않고, CanvasTexture를 생성한다. SVG 원본 파일은 삭제하지 않았다.
- HomeEconomicsScene의 실습 표식과 연결문 프레임, ClassroomWingScene의 주요 카드형 장식은 직각 프레임으로 전환했다.
- FlowerFieldScene의 회전 기상 모션을 별도 누운 픽셀 포즈와 정면 스프라이트의 교차 페이드로 교체했다. 스토리 기능은 유지하고 픽셀 회전 왜곡을 피했다.

### 적용 범위
- 타이틀·주인공·기상 포즈.
- 교육복지실 및 복도.
- 가정실 및 일반 교실 연결 복도.
- 공통 전투 패널·명령·선택 목록.
- 10개 탐험 Scene의 주인공 표시 크기 정수 배율 조정.

### 검증
- 최신 HEAD: ac87d96229ea6541ccac229b4d1402f8ef7d1e3a.
- GitHub Actions run 49238364764: completed / success.
- TypeScript/Vite production build: PASS.
- Node tests: 41/41 PASS.
- 브라우저 직접 플레이 및 실제 화면 캡처: NOT RUN / UNVERIFIED.
- 다른 주요 캐릭터와 구관 배경 등 전체 프로젝트의 픽셀 아트 전환은 미완료다.


## 2026-12-14 — 일반 교실·기술실 앞 픽셀 전환

### 구현
- PixelArt.ts에 GeneralClassroomScene용 480×270 배경 CanvasTexture를 추가했다.
- 기존 사물함, 기술실 입구, SAN 수지 표본장, 작업대, 가정실 연결문 위치를 유지했다.
- SANZ의 벡터 실루엣을 20×40 임시 픽셀 스프라이트로 교체했다. 최종 디자인이 아니라 [PROTOTYPE]으로 표시한다.
- GeneralClassroomScene의 이동·상호작용·표본 조사 로직은 유지하고 배경 표현만 교체했다.

### 검증
- HEAD: c560efcb463f56ad54a543219f93037f76f80f61.
- GitHub Actions run 49238927437: completed / success.
- TypeScript/Vite production build PASS.
- Node test suite: 41 tests, 41 pass, 0 fail.
- 브라우저 직접 플레이 및 실제 화면 캡처: NOT RUN / UNVERIFIED.

### 정사 보호
- CREATIVE_DECISION_WORKBOOK.md 및 스토리 색인 v5는 변경하지 않았다.
- GitHub compare 결과 보호 원본 파일은 변경 목록에 포함되지 않았다.


## 2026-12-14 — M2N: 도입부 전체 픽셀 리빌드

### 구현
- `src/art/IntroPixelArt.ts`: 타이틀·이름 입력·오프닝 5페이지·꽃밭·불리·도미토리엘·불리 전투 효과의 원본 픽셀 CanvasTexture 제작.
- `src/scenes/TitleScene.ts`: 배정 통지서 중심 타이틀, 텍스트형 시작 선택, 키보드/포인터 입력과 전환 연출.
- `src/scenes/NameEntryScene.ts`: 종이 질감 배경에 맞춰 이름 입력 화면을 재구성하고 DOM input 및 기존 입력 검증 보존.
- `src/scenes/PrologueScene.ts`: 원본 `OPENING_PAGES` 5개 콘텐츠 및 순서를 그대로 유지하며 페이지별 배치·카메라 이동·패널 레이아웃 차별화.
- `src/scenes/FlowerFieldScene.ts`: 꽃밭 배경과 불리 스프라이트를 픽셀 키로 교체하고 기존 기상·상호작용 흐름 보존.
- `src/scenes/BullyBattleScene.ts`: 전투 배경, 불리, 주인공 표식, 투사 문양, 구출 아크, 도미토리엘을 도입부 픽셀 키로 교체. 전투 상태 흐름과 ACT/회피/구출 조건은 유지.
- `src/scenes/BootScene.ts`: 새 CanvasTexture를 생성하되 기존 SVG 에셋은 계속 로드·보존.
- `src/style.css`: 이름 입력을 종이 UI에 맞는 직각 밑줄 형식으로 조정.

### 정사 보호
- `CREATIVE_DECISION_WORKBOOK.md`는 수정하지 않았다.
- `docs/story/UNDERFAIL_START_TO_CHAMBER_BATTLE_DIALOGUE_INDEX_v5.md`는 수정하지 않았다.
- `src/data/openingContent.ts`의 다섯 페이지 텍스트·페이지 순서는 수정하지 않았다.
- 신규 불리·도미토리엘 픽셀 캐릭터는 기존 원화 기반 [PROTOTYPE]이다.
- 공통 전투 에셋과 다른 Scene의 기존 SVG 참조는 유지했다.

### 검증
- GitHub Actions run 49241902294 / commit `4e06a8e9addd71641a0bc7e9e3327bcebf9dba45`: completed / success.
- TypeScript + Vite production build: PASS (Vite built in 4.30s).
- Node test suite: 41 tests / 41 pass / 0 fail / 0 skipped.
- 브라우저 직접 플레이/화면 캡처/오디오 검수: UNVERIFIED.


## 2026-12-14 — M2O: 오프닝 비주얼 4단계 검토 및 2차 수정

### 1차 검토 — 화면 구성과 장면 정체성
- 타이틀의 학교 복도/벽면 표지, 이름 입력의 사물함 복도, 과거 학교, 폐교 장면, 현재 학교, 꽃밭이 서로 다른 장면으로 분리되는지 코드의 좌표와 배경 구조를 검토했다.
- 과거 학교의 첫 페이지 패널이 학교 건물의 중심부를 거의 가리는 문제를 발견했다. 1페이지 패널 투명도를 0.91에서 0.72로 낮춰 배경의 주요 실루엣이 비쳐 보이도록 수정했다.
- 2페이지·4페이지·5페이지의 패널도 각각 0.82/0.84/0.85로 조정하여 장면별 배경 노출량을 구분했다. 폐교 확인서 장면은 이야기의 핵심 시각 소재이므로 높은 패널 대비를 유지했다.

### 2차 검토 — 색채·실루엣·픽셀 배율
- 과거 학교/현재 학교/꽃밭/전투의 팔레트가 서로 다른 온도와 대비를 갖는지 색상 상수와 배경 드로잉을 비교했다.
- 불리 스프라이트의 표시 크기는 84×126으로 native 28×42의 3배 정수 배율임을 확인했다.
- 1차 구현에서 불리의 이름표가 축소된 스프라이트 머리 위에서 과도하게 떨어져 있음을 발견했다. 이름표 y 좌표를 250에서 270으로 내려 캐릭터 표시 상단과의 간격을 줄였다.
- 실제 픽셀 외형의 미술적 승인과 표정 애니메이션은 브라우저 화면 또는 최종 캐릭터 시트가 없으므로 미완료로 남긴다.

### 3차 검토 — 입력·UI·진행 기능
- 이름 입력의 HTML input, 12자 제한, 한글 입력 경로, Enter 처리, 마우스 제출, 빈 값 검증 및 Scene 종료 시 이벤트 제거를 확인했다.
- 에러 메시지의 기준 y=474가 이름 입력 패널의 아래 테두리(y=475)와 너무 가까운 문제를 발견했다. 패널 높이를 360에서 370으로 늘리고 에러 메시지 위치를 y=462로 옮겼다.
- 불리 전투의 새 명령 바는 포인터 hit-area를 세그먼트별로 생성하고 기존 메뉴 인덱스/콜백을 호출한다. 키보드 좌우 이동 및 기존 명령 실행 코드는 유지된다.
- 공용 drawEncounterCommandRow 함수는 그대로 유지해 다른 전투 Scene에 대한 변경 영향을 차단했다.

### 4차 검토 — 스토리·정사·회귀 및 CI
- src/data/openingContent.ts의 5개 OPENING_PAGES 원문 및 순서가 변경되지 않았음을 원격 blob SHA로 확인했다.
- 보호 파일 CREATIVE_DECISION_WORKBOOK.md와 docs/story/UNDERFAIL_START_TO_CHAMBER_BATTLE_DIALOGUE_INDEX_v5.md는 커밋 변경 목록에 없다.
- 기존 SVG 파일/로드 경로는 삭제하지 않았다.
- GitHub Actions run 49245921715 / commit 7eaca560c5770a85de6645f9fc5e93a03a1668a4: completed / success.
- TypeScript + Vite production build: PASS (Vite 3.50s; 40 modules transformed).
- Node test suite: 41 passed / 0 failed / 0 skipped.
- Vite bundle size warning: main JavaScript chunk is 1,675.93 kB, above the 500 kB advisory threshold. This warning is not a build failure and was not caused/solved in this task.
- npm run lint: package.json에 스크립트가 없어 실행하지 않았다.
- 실제 브라우저 플레이, 화면 크기별 스크린샷, 입력 동작 수동 확인, 오디오 청취: UNVERIFIED.

### 남은 제한
- 이 네 차례 검토는 원격 소스, 좌표, 변경 diff 및 CI 로그에 근거한 검토다. 브라우저 스크린샷을 직접 관찰한 미술 QA로 간주하지 않는다.
- 타이틀/이름 입력/프롤로그/꽃밭/불리 전투의 최종 시각 승인 상태는 미완료이며 [PROTOTYPE]으로 유지한다.
