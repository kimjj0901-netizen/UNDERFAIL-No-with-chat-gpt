# UNDERFAIL — 픽셀 아트 제작 파이프라인

상태: v0.1 / 2026-12-14  
적용 대상: Phaser 4.2.1 + TypeScript + Vite

## 1. 목적

기존의 정적 SVG 배경과 캐릭터를 단순히 작게 표시하지 않고, 원본 픽셀 그리드에서 제작한 오리지널 스프라이트·타일·UI로 순차 교체한다.

## 2. 현재 구현 방식

- `src/art/PixelArt.ts`에서 Phaser `TextureManager.createCanvas()`로 텍스처를 만든다.
- 픽셀을 정수 좌표의 `fillRect()`로 그린다.
- WebGL 표시를 위해 그림을 완료한 뒤 `CanvasTexture.refresh()`를 호출한다.
- `src/main.ts`에서 Phaser 4.2.1의 pixelArt 렌더링을 활성화한다.
- CSS canvas `image-rendering: pixelated`를 함께 사용한다.
- 타이틀 배경은 480×270이며 960×540에 2배 표시한다.
- 주인공 스프라이트는 20×32 원본을 2배 표시한다.

## 3. 자산 제작 순서

1. 스토리 색인에서 방의 목적과 실제 등장 오브젝트를 확인한다.
2. 화면 구성 썸네일을 만든다.
3. 지역별 제한 팔레트를 제안한다. 색 수는 제작·가독성에 맞춰 조정하고 정사로 고정하지 않는다.
4. 공통 타일 크기와 픽셀 배율을 확인한다.
5. 정면 캐릭터와 배경 타일을 제작한다.
6. 실제 Phaser Scene에 연결한다.
7. 실제 크기에서 실루엣·텍스트·충돌 가독성을 확인한다.
8. 결함을 수정하고 같은 화면을 다시 캡처한다.
9. 사용처가 전환된 뒤에만 기존 SVG의 제거 여부를 검토한다.

## 4. 금지 사항

- 스토리에 근거 없는 별·달·야간·우주 장식
- 모든 지역을 같은 청록/금색 팔레트로 칠하기
- SVG를 축소해 픽셀 아트로 주장하기
- 원작 게임의 스프라이트·타일·UI·폰트·음악 복제
- 확인하지 않은 브라우저 화면을 PASS라고 기록하기

## 5. 반복 검토표

- [ ] 실제 픽셀 원본으로 제작되었는가?
- [ ] 모든 배율과 좌표가 정수 단위인가?
- [ ] 캐릭터 실루엣이 작은 크기에서도 식별되는가?
- [ ] 방의 기능이 배경과 오브젝트로 읽히는가?
- [ ] 길과 상호작용 오브젝트가 명확한가?
- [ ] UI가 플레이 영역과 대사를 가리지 않는가?
- [ ] 불필요한 장식과 색상이 들어가지 않았는가?
- [ ] 키보드/클릭 및 Scene 진행이 보존되는가?
- [ ] 테스트와 빌드가 통과했는가?
- [ ] 실제 브라우저 화면을 확인했는가?

## 6. 현재 상태

- 타이틀 학교 복도 배경: 1차 구현.
- 주인공 정면 스프라이트: 1차 임시 구현.
- 공통 조우 패널/명령 UI: 1차 전환.
- 나머지 지역 배경과 캐릭터: 기존 자산 유지, 전환 대기.
- 실제 브라우저 캡처: 실행 도구가 확보되지 않으면 UNVERIFIED.


## 7. 적용된 배경과 캐릭터

createPixelWelfareTextures():
- welfare-classroom
- welfare-corridor

createPixelSchoolRoomTextures():
- home-economics-room
- classroom-wing-room

createPixelGeneralClassroomTextures()는 아직 구현되지 않았다. GeneralClassroomScene은 기존 Graphics 기반 배경을 사용하므로 전환 대기다.

캐릭터:
- character-player: 20×32 [PROTOTYPE].
- character-player-lying: 32×20 [PROTOTYPE].
- Domitoriell, Bully, Paprika, SANZ, Chamber 등 나머지 캐릭터의 정식 픽셀 시트는 미완료다.


## 9. 일반 교실/기술실 앞

createPixelGeneralClassroomTextures():
- general-classroom-room: 480×270 학교 교실/기술실 앞 배경.
- character-sanz-prototype: 20×40 임시 캐릭터 실루엣.

GeneralClassroomScene은 기존 Graphics 배경을 새 텍스처로 교체했다. 기존 이동·상호작용·조사 대상과 이벤트 로직은 유지한다.
