# M2B 1.8 — 간식 코너 Vertical Slice

상태: PROTOTYPE IMPLEMENTED / AUTOMATED VERIFIED / 브라우저 QA UNVERIFIED.

## 플레이 흐름

`WelfareCorridorScene` → `SnackCornerScene` → 바구니 조사 또는 판매대 조사 → 구매/취소 → 결과 확인 → 재방문 또는 복도 복귀.

## 현재 구현 범위

- 간식 코너 진입 표식과 Scene 연결.
- 플레이어 이동 및 E/Z/Enter 조사.
- 바구니 조사.
- 거미 모양 과자 판매대와 가격/잔액/보유량 표시.
- 구매 선택, 성공 및 잔액 부족 결과.
- GameSession의 임시 잔액 및 최소 수량 기반 inventory.
- 같은 실행 세션에서 재방문 상태 유지.
- 복도 복귀.

## PROTOTYPE 값

| 항목 | 값 | 의미 |
|---|---|---|
| Item ID | `spiderSweet` | 코드 식별자 |
| 표시명 | 거미 모양 과자 | 임시 콘텐츠명 |
| Currency | 임시 교환권 | 임시 시스템 라벨 |
| 시작 잔액 | 8개 | 성공 후 잔액 부족 경로 재현용 값 |
| 가격 | 5개 | 임시 가격 |
| 효과 | 미정 | 이번 단계에서는 소지품 추가/표시만 수행 |

가격·화폐·아이템 효과·스토리상 의미는 정사가 아니다. 저장/불러오기 영속성도 추가하지 않는다.

## 자동 테스트 범위

- 새 게임 초기화 시 임시 잔액/소지품/재방문 플래그 초기화.
- inventory add/remove/has 수량 경계.
- 구매 성공 후 잔액/수량 변경.
- 잔액 부족/가격 오류에서 상태 불변.
- 기존 전투 테스트와 함께 Node 내장 테스트 러너로 실행.

## 자동 검증 결과 — 2026-12-01

- Commit: `a72772d1ed91f323eb9e07a1c4fd0d4668a3f941`
- GitHub Actions run `46654220075`: completed / success.
- `npm run build`: PASS.
- `npm test`: 13 tests / 13 pass / 0 fail.
- Vite bundle warning: minified JavaScript chunk exceeds 500 kB. Build remains successful; actual loading performance is not yet browser-verified.
- An initial test run exposed an extensionless TypeScript import that Node 22 could not resolve. The source import now uses the explicit `.ts` extension and `tsconfig.app.json` enables `allowImportingTsExtensions`; the subsequent full run passed.

## 브라우저 QA 절차

1. 새 게임 시작 후 교육복지반 복도에서 간식 코너 표식 조사.
2. 바구니 조사 후 판매대까지 이동.
3. 판매대에서 가격/잔액/보유량 확인 후 구매.
4. 복도에 돌아갔다가 다시 진입하여 보유량·잔액 유지 확인.
5. 잔액이 부족한 상태에서 재구매를 시도해 상태가 변하지 않는지 확인.
6. 960×540 및 작은/큰 브라우저 창에서 텍스트 잘림·겹침 확인.

실제 브라우저를 실행하지 않은 경우 이 절차를 PASS로 바꾸지 않는다.

## 미정 사항

- 판매자 NPC, 성격, 대사.
- 아이템 효과와 전투 사용 여부.
- 실제 세계관 화폐와 가격.
- 바구니의 최종 역할, 판매대의 스토리상 의미.
- 본 콘텐츠를 정식 스토리 1.8로 확정할지 여부.
