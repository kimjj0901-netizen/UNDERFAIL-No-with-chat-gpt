# 조우 대화 패널 시스템 v0.2

상태: 픽셀 프레임 1차 구현 / 브라우저 검수 전

## 목적
전투와 특수 조우에서 대사·상태·명령이 같은 시각 언어로 읽히도록 단순한 픽셀 스타일 패널을 제공한다.

## 공통 시각 언어
src/ui/EncounterMenu.ts의 drawEncounterPanel():
- 어두운 단색 바탕.
- 밝고 직선적인 2px 외곽선.
- 직각 모서리.
- 그라데이션, 둥근 모서리, 금색 내부 장식선 사용 안 함.

## 적용 Scene
- BattleScene
- BullyBattleScene
- SecondRankEncounterScene
- RegularEncounterScene
- NerdstablookEncounterScene

## 개별화 원칙
- 패널 위치와 크기는 해당 장면의 캐릭터와 회피 영역에 맞게 설정한다.
- 공통 패널이라고 적의 표정, 배경, 공격 보드까지 같아지는 것은 아니다.
- 장면별 대사와 해결 로직은 각 Scene이 소유한다.

## 검수 항목
- 한국어 대사 잘림.
- 명령 행과 패널 경계 겹침.
- 작은 화면에서 UI가 화면 밖으로 나가는지.
- 회피 보드와 대화 패널이 동시에 남는지.
- Scene 재진입 후 패널이 중복 생성되는지.

실제 브라우저 캡처 QA가 실행되기 전까지 시각 검수 상태는 UNVERIFIED다.
