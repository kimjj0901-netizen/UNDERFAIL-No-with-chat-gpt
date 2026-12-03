import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { GameSession } from "../state/GameSession";

type Target = { id: string; label: string; x: number; y: number; radius: number };
type Dialogue = { speaker: string; lines: readonly string[]; page: number; choices?: readonly string[]; choiceIndex: number; onChoice?: (choice: number) => void };
type ChaseKind = "second" | "final";

const SECOND_GATES = [
  { x: 280, y: 310, label: "첫 번째 좌표 틈" },
  { x: 520, y: 410, label: "두 번째 좌표 틈" },
  { x: 760, y: 330, label: "마지막 좌표 틈" },
] as const;
const FINAL_GATES = [
  { x: 280, y: 400, label: "마지막 추격의 첫 좌표" },
  { x: 520, y: 300, label: "마지막 추격의 두 번째 좌표" },
  { x: 760, y: 390, label: "마지막 추격의 마지막 좌표" },
] as const;

const TITLES: Record<number, string> = {
  6: "다리 씨앗", 7: "소원 방", 8: "널빤지 길", 9: "수정 결정 방", 10: "가짜 복도",
  11: "관측 장치", 12: "굽이진 길", 13: "물가 주민", 14: "구관의 일반 조우",
  15: "울림 연습실", 16: "오래된 피아노", 17: "젖은 조각상", 18: "비 내리는 방",
  19: "먼 곳의 추격자", 20: "오래된 벽의 문자", 21: "다리 붕괴", 22: "폐자재 보관 구역",
  23: "전교 1등", 24: "공격 무효", 25: "팬클럽의 유도 표식", 26: "팬클럽 해산",
  27: "필기구의 빛", 28: "끝나지 않는 전투", 29: "만화 권유", 30: "보류된 특수 분기",
  31: "너드스타블룩과 출구", 32: "조용한 물가", 33: "작은 새의 지름길",
  34: "너드스타블룩의 개인 공간", 35: "빠나!!의 숨은 마을", 36: "어두운 결정 미로",
  37: "메아리 길", 38: "포테이티드의 선택", 39: "마지막 추격", 40: "체임버쌤 보스전 개시",
};

export class WaterfallContinuationScene extends Phaser.Scene {
  private stage = 6;
  private x = 76;
  private y = 438;
  private controls!: GameInput;
  private player!: Phaser.GameObjects.Image;
  private prompt!: Phaser.GameObjects.Text;
  private status!: Phaser.GameObjects.Text;
  private targets: Target[] = [];
  private nearest?: Target;
  private dialogue?: Dialogue;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private chaseObjects: Phaser.GameObjects.GameObject[] = [];
  private bossObjects: Phaser.GameObjects.GameObject[] = [];
  private bossChoice = 0;

  constructor() { super("WaterfallContinuationScene"); }

  create(): void {
    this.stage = Phaser.Math.Clamp(GameSession.get().waterfallProgress, 6, 40);
    if (this.stage === 21) this.x = [72, 320, 560, 800][GameSession.get().waterfallSecondChaseStep] ?? 72;
    else if (this.stage === 39) this.x = [72, 320, 560, 800][GameSession.get().waterfallFinalChaseStep] ?? 72;
    else this.x = 76;
    this.y = 438;

    this.add.image(480, 270, this.backgroundKey()).setDisplaySize(960, 540).setDepth(0);
    this.drawEnvironment();
    this.drawStageCharacters();
    this.player = this.add.image(this.x, this.y, "character-player").setDisplaySize(40, 60).setDepth(35);
    this.prompt = this.add.text(480, 500, "", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "12px", color: "#ead5a7",
      backgroundColor: "#101c21", padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(80);
    this.status = this.add.text(480, 66, "", {
      fontFamily: "monospace", fontSize: "10px", color: "#e4d4b1",
      backgroundColor: "#172b31", padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(50);

    this.controls = new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.clearDialogue();
      this.clearChaseObjects();
      this.clearBossObjects();
      this.input.off("pointerdown", this.handlePointerDown, this);
    });
    this.input.on("pointerdown", this.handlePointerDown, this);

    if (this.stage === 21 || this.stage === 39) this.drawChaseGates();
    if (this.stage === 40) this.drawChamberBattleUi();
    else this.buildTargets();

    this.refreshStatus();
    this.updateNearest();
    const entryFlag = "waterfall-entered-" + this.stage;
    if (!GameSession.hasWaterfallFlag(entryFlag)) {
      GameSession.markWaterfallFlag(entryFlag);
      this.openStageIntro();
    }
  }

  update(_time: number, delta: number): void {
    if (this.dialogue) { this.handleDialogue(); return; }
    if (this.stage === 40) { this.handleBossMenu(); return; }

    let dx = 0;
    let dy = 0;
    if (this.controls.isDown("LEFT")) dx -= 1;
    if (this.controls.isDown("RIGHT")) dx += 1;
    if (this.controls.isDown("UP")) dy -= 1;
    if (this.controls.isDown("DOWN")) dy += 1;
    if (dx || dy) {
      const length = Math.hypot(dx, dy) || 1;
      const distance = Math.min(Math.max(delta, 0), 50) * 0.19;
      const nextX = Phaser.Math.Clamp(this.x + dx / length * distance, 36, 924);
      const nextY = Phaser.Math.Clamp(this.y + dy / length * distance, 184, 478);
      if ((this.stage === 21 || this.stage === 39) &&
          !this.tryCrossChaseGate(this.x, nextX, nextY, this.stage === 21 ? "second" : "final")) {
        this.player.setPosition(this.x, this.y);
        this.updateNearest();
        return;
      }
      this.x = nextX;
      this.y = nextY;
      this.player.setPosition(this.x, this.y);
      if (dx) this.player.setFlipX(dx < 0);
    }
    if (this.controls.justPressed("INTERACT") || this.controls.justPressed("CONFIRM")) this.interact();
    this.updateNearest();
  }

  private backgroundKey(): string {
    if ([6, 8, 21, 39].includes(this.stage)) return "waterfall-platforms";
    if ([7, 11, 19].includes(this.stage)) return "waterfall-observatory";
    if ([9, 10, 36, 37].includes(this.stage)) return "waterfall-crystals";
    if ([17, 18, 32, 33].includes(this.stage)) return "waterfall-rain-room";
    if (this.stage === 22 || (this.stage >= 23 && this.stage <= 30)) return "waterfall-scrap-storage";
    if (this.stage === 35) return "waterfall-village";
    if (this.stage === 40) return "waterfall-chamber-arena";
    return "waterfall-deep-hall";
  }

  private drawEnvironment(): void {
    const art = this.add.graphics().setDepth(12);
    if (this.stage === 6) {
      for (let i = 0; i < 3; i += 1) {
        art.fillStyle(0x91b7a6, 0.58).fillEllipse(280 + i * 190, 400 - (i % 2) * 34, 82, 25);
        art.lineStyle(2, 0xe0cfaa, 0.75).strokeEllipse(280 + i * 190, 400 - (i % 2) * 34, 82, 25);
      }
    } else if ([7, 11, 19].includes(this.stage)) {
      art.lineStyle(7, 0xc8b98e, 0.7).strokeCircle(690, 280, 95);
      art.lineStyle(3, 0x8ba99d, 0.9).strokeCircle(690, 280, 58);
      art.lineBetween(690, 280, 790, 228);
    } else if ([9, 10, 36, 37].includes(this.stage)) {
      for (let i = 0; i < 7; i += 1) {
        const cx = 150 + i * 112;
        art.fillStyle(i % 2 ? 0x719b9a : 0x8ca99b, 0.38).fillTriangle(cx, 170, cx - 28, 285, cx + 34, 302);
        art.lineStyle(2, 0xd2c49a, 0.6).strokeTriangle(cx, 170, cx - 28, 285, cx + 34, 302);
      }
    } else if (this.stage === 17 || this.stage === 18) {
      for (let i = 0; i < 8; i += 1) art.lineStyle(2, 0x9ab8b0, 0.34).lineBetween(70 + i * 115, 175, 50 + i * 118, 485);
      art.fillStyle(0x647a70, 0.85).fillEllipse(690, 390, 130, 50);
      art.fillStyle(0xc4b58d, 0.86).fillRoundedRect(642, 282, 96, 126, 16);
    } else if (this.stage === 22 || (this.stage >= 23 && this.stage <= 30)) {
      for (let i = 0; i < 8; i += 1) {
        const px = 70 + (i % 4) * 220;
        const py = 218 + Math.floor(i / 4) * 170;
        art.lineStyle(3, 0x9c9b83, 0.62).strokeRect(px, py, 118, 58);
        art.lineBetween(px + 12, py + 14, px + 104, py + 45);
      }
    } else if (this.stage === 40) {
      art.lineStyle(3, 0xc4b184, 0.65).strokeCircle(480, 270, 170);
      art.strokeCircle(480, 270, 112);
      art.lineBetween(310, 270, 650, 270);
      art.lineBetween(480, 100, 480, 440);
    } else {
      for (let i = 0; i < 6; i += 1) art.fillStyle(0x8ab7a6, 0.22).fillEllipse(150 + i * 130, 450 - (i % 2) * 85, 82, 16);
    }
  }

  private drawStageCharacters(): void {
    if (this.stage === 18 || this.stage === 38) {
      this.add.image(730, 340, "character-potatied-prototype").setDisplaySize(94, 138).setDepth(25);
    }
    if ([19, 21, 39].includes(this.stage)) {
      this.add.image(790, 245, "character-chamber-shadow").setDisplaySize(105, 154).setDepth(24).setAlpha(0.82);
    }
    if (this.stage >= 23 && this.stage <= 28) {
      this.add.image(760, 280, "character-top-rank-prototype").setDisplaySize(96, 128).setDepth(26);
    }
    if ([29, 31, 34].includes(this.stage)) {
      this.add.image(760, 310, "character-nerdstablook").setDisplaySize(90, 116).setDepth(26);
    }
  }

  private openStageIntro(): void {
    const intros: Record<number, readonly string[]> = {
      6: ["뗏목에서 내리자 물 위에 씨앗처럼 생긴 발판이 떠오른다.", "발판은 물결의 방향과 놓인 순서에 반응한다. 주변을 살펴 순서대로 조사하자. [PROTOTYPE]"],
      7: ["작은 전망실은 물소리가 닿지 않는 듯 조용하다.", "낡은 망원경과 누군가 적어 둔 소원 쪽지가 남아 있다."],
      8: ["널빤지 길이 수로를 따라 여러 갈래로 이어진다.", "어느 길을 택해도 앞으로 갈 수 있지만, 지나가는 풍경과 포테이티드의 반응이 달라진다."],
      9: ["벽의 틈 안쪽에서 수정 결정이 은은하게 빛난다.", "상자를 꺼내려 할수록 조금씩 더 안쪽으로 미끄러지는 것 같다."],
      10: ["복도 끝은 평범한 벽처럼 보인다.", "모서리 하나가 잠깐 어긋난 듯하다. 희귀한 통로일 수도 있지만, 반드시 찾을 필요는 없다."],
      11: ["오래된 관측 장치 옆에 익숙한 기술 점검 흔적이 보인다.", "SANZ는 눈앞에서 확인한 일만 알고 있을 것이다."],
      12: ["수로는 여러 번 굽어져 있어 다음 방이 보이지 않는다.", "오래된 교구 상자와 이전 학생이 남긴 물건이 보인다."],
      13: ["물이 얕아지는 둥근 수조 옆에서 누군가 혼잣말을 길게 이어 간다.", "말을 걸면 구관의 물길과 오래된 방에 관한 이야기를 들을 수 있을 것 같다."],
      14: ["구관의 거주자들은 저마다 물길과 공간을 다른 방식으로 받아들인다.", "먼저 상대가 무엇을 중요하게 여기는지 살펴보자. [PROTOTYPE]"],
      15: ["빈 연습실에서 한 학생이 목소리를 내다가 중간에 멈춘다.", "노래를 강요하기보다 그가 편한 속도를 찾게 도와주자."],
      16: ["물이 새는 방 한가운데 오래된 피아노가 놓여 있다.", "건반 옆의 짧은 표식은 네 개의 음을 어떤 순서로 눌러야 하는지 암시한다."],
      17: ["빗물이 천장에서 떨어져 작은 조각상을 적시고 있다.", "벽 쪽 걸이에 오래된 우산 하나가 걸려 있다."],
      18: ["비 내리는 통로 끝에서 포테이티드가 다시 나타난다.", "그는 여전히 체임버쌤을 동경하지만 너와 함께 걸으며 생각을 조금씩 말한다."],
      19: ["난간 너머 아주 먼 곳에서 체임버쌤의 실루엣이 다시 보인다.", "물길과 벽이 가로막혀 있어 지금 당장 다가갈 수는 없다."],
      20: ["가장 오래된 벽에는 여러 시대의 표식이 겹쳐 있다.", "읽을 수 있는 부분만 기록하자. 이 흔적만으로 학교의 모든 과거를 단정할 수는 없다."],
      21: ["다리 끝에서 좌표 표식이 한꺼번에 빛난다. 체임버쌤이 다시 길을 막았다.", "열린 틈을 순서대로 통과하자. 실패해도 체력은 줄지 않는다."],
      22: ["주인공은 낡은 매트와 교구 상자 사이에서 정신을 차린다.", "포테이티드는 가까운 곳에 있고 주변에는 오래된 학생 물품이 남아 있다. 부상이나 사망 결과는 확정되지 않는다."],
      23: ["폐자재 보관 구역 안쪽에서 한 학생이 걸어 나온다.", "그는 교육복지실에서 만난 전교 2등과 네가 상호작용한 일을 공부 방해로 받아들였다고 말한다."],
      24: ["전교 1등은 네 행동을 이미 전부 공부했다며 일반적인 공격은 통하지 않는다고 선언한다.", "직접 공격해도 피해는 들어가지 않는다. 다른 방법을 살펴보자. [PROTOTYPE]"],
      25: ["전교 1등이 팬클럽의 빛 표식을 불러낸다.", "표식은 네 이동을 따라온다. 지나온 경로를 바꾸어 방향을 되돌릴 수 있다."],
      26: ["자기 편의 표식이 자신에게 향하자 전교 1등은 팬클럽을 물러나게 한다.", "이제 자신이 직접 상대하겠다고 선언한다."],
      27: ["전교 1등이 마지막으로 필기구 모양의 추상 표식을 한꺼번에 펼친다.", "실제 물건이 아닌 빛의 좌표를 순서대로 통과하자."],
      28: ["마지막 표식이 사라졌지만 전교 1등은 여전히 물러서지 않는다.", "두 사람 모두 다음 행동을 정하지 못한 채 전투가 교착 상태에 빠진다."],
      29: ["조용히 지켜보던 너드스타블룩이 다가와 자신이 좋아하는 만화 이야기를 꺼낸다.", "전교 1등은 예상하지 못한 권유에 당황한다."],
      30: ["몰살 진행의 정확한 명칭·조건·조우 소진 규칙은 아직 확정되지 않았다.", "현재 프로토타입에서는 이 분기를 비활성화하고 기본 진행을 유지한다."],
      31: ["너드스타블룩은 네가 괜찮은지 조심스럽게 묻는다.", "전교 1등이 떠난 방향과 폐자재 구역의 출구가 보인다."],
      32: ["폐자재 구역을 벗어나자 물소리만 남은 조용한 물가가 나타난다.", "잠깐 머물며 주변을 살펴볼 수 있다."],
      33: ["작은 새 한 마리가 좁은 바위 틈을 오가며 짧은 길을 보여 준다.", "지름길은 이미 지나온 곳을 왕복할 수 있는 선택형 이동이다. [PROTOTYPE]"],
      34: ["너드스타블룩이 자신의 개인 공간으로 너를 초대한다.", "책과 작은 그림, 여러 권의 만화가 가지런히 쌓여 있다."],
      35: ["물길 옆 동굴 안에 작은 상점과 오래된 기록을 살피는 주민들이 있다.", "발광 구조물 뒤편으로 빠나!!의 작은 마을이 이어진다."],
      36: ["어두운 결정 미로에서는 가까운 길도 한눈에 보이지 않는다.", "전망실에서 본 반사와 오래된 벽의 표식이 방향을 찾는 단서가 된다."],
      37: ["막다른 벽 앞에 두 송이 메아리 꽃이 피어 있다.", "두 꽃이 되풀이하는 서로 다른 음성과 벽의 흔적을 함께 살피자."],
      38: ["포테이티드는 체임버쌤이 다시 나타난 것을 보고 잠시 멈춘다.", "이번에는 누군가의 판단을 그대로 따르기보다 스스로 무엇을 할지 결정해야 한다."],
      39: ["체임버쌤은 더는 멀리서 지켜보지 않는다. 마지막 좌표 표식이 길을 가로막는다.", "세 개의 열린 틈을 통과하면 정면으로 마주하게 된다."],
      40: ["체임버쌤이 넓은 대결 공간의 반대편에 선다.", "수학 교사이자 학년부장인 그녀는 공간의 표식과 거리로 전장을 정돈한다.", "정식 보스전 UI가 열렸다. 첫 턴을 시작할 준비가 되었다. [PROTOTYPE]"],
    };
    this.open("내레이션", intros[this.stage] ?? ["구관의 다음 구역으로 이동했다."]);
  }

  private buildTargets(): void {
    this.targets = [];
    const add = (id: string, label: string, x: number, y: number, radius = 98): void => {
      this.targets.push({ id, label, x, y, radius });
    };
    const exit = (label = "다음 구역으로 이동"): void => add("exit", label, 890, 440, 88);
    switch (this.stage) {
      case 6:
        add("seed-0", "첫 번째 씨앗 발판", 270, 395);
        add("seed-1", "두 번째 씨앗 발판", 470, 365);
        add("seed-2", "세 번째 씨앗 발판", 670, 395);
        exit("발판을 건너 다음 방으로");
        break;
      case 7:
        add("telescope", "망원경으로 먼 곳 보기", 690, 300, 116);
        add("wish-note", "소원 쪽지 읽기", 330, 390);
        exit("전망실에서 나가기");
        break;
      case 8:
        add("plank-route", "널빤지 길의 갈림길 조사", 530, 390, 120);
        exit("널빤지 길을 따라 이동");
        break;
      case 9:
        add("crystal-box", "수정 틈의 상자 조사", 690, 330, 125);
        exit("수정 결정 방에서 나가기");
        break;
      case 10:
        add("false-wall", "벽의 어긋난 모서리 조사", 720, 330, 130);
        exit("수로 복도로 돌아가기");
        break;
      case 11:
        add("sanz-device", "관측 장치 살펴보기", 690, 340, 120);
        exit("관측실에서 나가기");
        break;
      case 12:
        add("old-equipment", "이전 학생의 장비 조사", 340, 380, 110);
        add("old-note", "장비에 붙은 메모 읽기", 620, 370, 100);
        exit("굽이진 길을 계속 걷기");
        break;
      case 13:
        add("water-resident", "물가 주민에게 말 걸기", 650, 390, 130);
        exit("수조 옆을 지나가기");
        break;
      case 14:
        if (!GameSession.hasWaterfallFlag("encounter-showoff")) add("enemy-showoff", "과시형 조우", 205, 360, 110);
        if (!GameSession.hasWaterfallFlag("encounter-cleaner")) add("enemy-cleaner", "청결형 조우", 410, 360, 110);
        if (!GameSession.hasWaterfallFlag("encounter-shape")) add("enemy-shape", "형태 변화형 조우", 615, 360, 110);
        if (!GameSession.hasWaterfallFlag("encounter-banana")) add("enemy-banana", "빠나!! 조우", 780, 270, 100);
        exit("조우를 해결하고 이동");
        break;
      case 15:
        if (!GameSession.hasWaterfallFlag("singer-resolved")) add("singer", "노래를 어려워하는 학생", 620, 360, 125);
        exit("연습실에서 나가기");
        break;
      case 16:
        for (let i = 0; i < 4; i += 1) add("piano-" + i, "피아노 건반 " + (i + 1), 250 + i * 150, 380, 72);
        add("piano-hint", "악보 조각 조사", 150, 280, 86);
        if (GameSession.hasWaterfallFlag("piano-room-open")) add("piano-hidden-room", "열린 숨은 방 조사", 710, 280, 110);
        exit("피아노 방에서 나가기");
        break;
      case 17:
        if (!GameSession.hasWaterfallFlag("umbrella-taken")) add("umbrella", "벽에 걸린 우산 가져가기", 280, 355);
        if (GameSession.hasWaterfallFlag("umbrella-taken") && !GameSession.hasWaterfallFlag("statue-covered")) add("statue", "조각상에 우산 씌우기", 690, 385, 120);
        exit("비 내리는 방을 지나가기");
        break;
      case 18:
        if (!GameSession.hasWaterfallFlag("potatied-joined")) add("potatied-companion", "포테이티드와 다시 이야기하기", 620, 365, 130);
        exit("포테이티드와 함께 이동");
        break;
      case 19:
        add("chamber-distant", "먼 곳의 체임버쌤 관찰", 730, 270, 125);
        exit("전망 난간에서 내려가기");
        break;
      case 20:
        for (let i = 0; i < 3; i += 1) add("glyph-" + i, "오래된 벽의 표식 " + (i + 1), 300 + i * 185, 340 + (i % 2) * 35, 92);
        exit("오래된 벽을 지나가기");
        break;
      case 21:
      case 39:
        break;
      case 22:
        add("scrap-recover", "주변을 살피고 일어나기", 620, 390, 125);
        break;
      case 23:
        add("top1-appear", "전교 1등과 대화하기", 700, 370, 130);
        break;
      case 24:
        if (!GameSession.hasWaterfallFlag("top1-tested-attack")) add("top1-attack", "FIGHT로 공격 시도", 680, 350, 120);
        add("top1-observe", "전교 1등의 태도 관찰", 400, 350, 112);
        exit("다음 행동으로");
        break;
      case 25: {
        const count = GameSession.get().waterfallTopRankReflections;
        if (count < 2) {
          const armed = GameSession.hasWaterfallFlag("top1-orb-armed-" + count);
          add(armed ? "fan-reflect" : "fan-orb",
            armed ? "반대편 좌표로 이동해 표식 반사하기" : "유도 표식을 이쪽 좌표로 끌어오기",
            armed ? 770 : 310, armed ? 275 : 365, 118);
        }
        exit("반사 패턴을 마치고 이동");
        break;
      }
      case 26:
        if (!GameSession.hasWaterfallFlag("top1-fans-dismissed")) add("fans-dismiss", "팬클럽에게 물러나 달라고 말하기", 690, 360, 135);
        exit("전교 1등의 직접 대결");
        break;
      case 27:
        for (let i = 0; i < 3; i += 1) add("final-mark-" + i, "안전 좌표 " + (i + 1), 300 + i * 180, 365, 82);
        exit("마지막 패턴을 넘기기");
        break;
      case 28:
        add("stalemate", "교착 상태 확인하기", 680, 360, 120);
        exit("다음 장면으로");
        break;
      case 29:
        add("nerd-comic", "너드스타블룩의 만화 권유 듣기", 640, 360, 145);
        break;
      case 30:
        add("inactive-route", "보류된 분기 확인", 650, 360, 130);
        exit("기본 진행으로 돌아가기");
        break;
      case 31:
        if (!GameSession.hasWaterfallFlag("nerdstablook-followup-seen")) add("nerd-followup", "너드스타블룩과 이야기하기", 630, 360, 135);
        exit("폐자재 구역 출구로 이동");
        break;
      case 32:
        add("quiet-water", "물가에 잠시 머무르기", 650, 370, 125);
        exit("물가를 떠나기");
        break;
      case 33:
        add("small-bird", "작은 새에게 지름길 묻기", 540, 350, 125);
        exit("다음 구역으로 이동");
        break;
      case 34:
        add("nerd-room", "책장과 만화 살펴보기", 640, 360, 130);
        exit("개인 공간에서 나가기");
        break;
      case 35:
        add("banana-village", "빠나!! 마을 주민 만나기", 300, 360, 120);
        add("village-history", "구관의 옛 기록 읽기", 540, 340, 115);
        add("village-shop", "작은 상점 이용하기", 760, 390, 110);
        exit("마을에서 나가기");
        break;
      case 36:
        for (let i = 0; i < 4; i += 1) add("maze-" + i, "결정 표식 " + (i + 1), 240 + i * 150, 355 + (i % 2) * 42, 78);
        add("maze-hint", "관측 기록 확인", 130, 260, 88);
        exit("미로의 출구 찾기");
        break;
      case 37:
        if (!GameSession.hasWaterfallFlag("echo-left-heard")) add("echo-left", "첫 번째 메아리 꽃", 360, 365, 100);
        if (!GameSession.hasWaterfallFlag("echo-right-heard")) add("echo-right", "두 번째 메아리 꽃", 670, 365, 100);
        exit("열린 메아리 길로 이동");
        break;
      case 38:
        add("potatied-choice", "포테이티드의 결정을 듣기", 650, 360, 140);
        break;
      default:
        break;
    }
  }

  private updateNearest(): void {
    let nearest: Target | undefined;
    let best = Infinity;
    for (const target of this.targets) {
      const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
      if (distance <= target.radius && distance < best) { nearest = target; best = distance; }
    }
    this.nearest = nearest;
    this.prompt.setText(nearest ? "E / Z / ENTER  " + nearest.label : "");
  }

  private interact(): void {
    const target = this.nearest;
    if (!target) return;
    const id = target.id;
    if (id === "exit") { this.tryExitStage(); return; }

    if (id.startsWith("seed-")) {
      const result = GameSession.useWaterfallSequence("seed", Number(id.slice(-1)));
      if (result === "solved") {
        GameSession.markWaterfallFlag("seed-bridge-solved");
        this.open("수로 발판", ["세 개의 씨앗 발판이 순서대로 떠오르며 작은 다리를 이룬다.", "물길의 흐름을 읽어 발판을 연결했다."]);
      } else if (result === "advanced") this.open("수로 발판", ["발판 하나가 물 위로 떠오른다.", "물결이 다음 위치를 가리키는 듯하다."]);
      else this.open("수로 발판", ["발판이 잠시 가라앉았다. 순서를 다시 관찰하고 시도할 수 있다."]);
      return;
    }
    if (id === "telescope") {
      GameSession.markWaterfallFlag("telescope-viewed");
      this.open("망원경", ["렌즈를 맞추자 멀리 떨어진 구관의 높은 다리가 보인다.", "다리 아래쪽에는 물이 모이는 자리와 작은 발광 표식이 있다.", "이 관측 기록은 나중에 어두운 결정 미로에서 방향을 찾는 힌트가 될 수 있다."]);
      return;
    }
    if (id === "wish-note") {
      GameSession.markWaterfallFlag("wish-note-read");
      this.open("소원 쪽지", ["“길이 멀어도 내가 가고 싶은 곳은 내가 정할 수 있기를.”", "종이의 모서리는 물에 젖었지만 글씨는 남아 있다."]);
      return;
    }
    if (id === "plank-route") {
      this.open("널빤지 길", ["왼쪽은 천천히 돌아가는 길이고, 오른쪽은 짧지만 물결을 거슬러야 한다.", "어느 쪽을 고르든 다음 공간으로 이어진다."], ["천천히 돌아가는 길", "짧은 길을 택한다"], (choice) => {
        GameSession.markWaterfallFlag(choice === 0 ? "plank-route-long" : "plank-route-short");
        this.open("널빤지 길", [choice === 0 ? "발걸음을 늦추자 물길의 흐름이 또렷하게 보인다." : "짧은 길을 골랐다. 포테이티드는 잠시 주변을 살피고 따라온다."]);
      });
      return;
    }
    if (id === "crystal-box") {
      const count = this.recordExamineCount("crystal-box");
      this.open("수정 결정", count === 1 ? ["상자는 벽 안쪽에 끼어 있다. 손을 뻗자 조금 더 안쪽으로 미끄러진다."] :
        count === 2 ? ["상자는 그대로 반짝인다. 이번에는 틈의 가장자리를 살펴보자."] :
        ["상자는 꺼내지 못했지만 안쪽에 작은 종이 조각이 끼어 있다.", "별다른 보상은 없지만 이런 방에도 누군가의 흔적이 남아 있다."]);
      return;
    }
    if (id === "false-wall") {
      if (GameSession.hasWaterfallFlag("rare-corridor-revealed")) {
        GameSession.markWaterfallFlag("rare-corridor-seen");
        this.open("가짜 복도 [희귀 PROTOTYPE]", ["벽은 잠깐 통로처럼 보였다가 다시 원래 자리로 돌아온다.", "안쪽에는 정체를 알 수 없는 작은 표식만 남아 있다. 특정 인물이나 디버그 스톤의 정체를 뜻하지 않는다.", "짧은 웃음소리가 메아리처럼 지나간다."]);
      } else {
        const count = this.recordExamineCount("false-wall");
        if (count >= 2 && !GameSession.hasWaterfallFlag("false-wall-checked")) {
          GameSession.markWaterfallFlag("false-wall-checked");
          if (Phaser.Math.Between(1, 6) === 1) GameSession.markWaterfallFlag("rare-corridor-revealed");
        }
        this.open("벽의 모서리", ["손으로 두드려 보아도 평범한 벽처럼 단단하다.", GameSession.hasWaterfallFlag("rare-corridor-revealed") ? "잠시 뒤 벽의 가장자리가 안쪽으로 물러나며 좁은 틈이 나타났다." : "지금은 아무 일도 일어나지 않는다. 다른 길을 계속 가도 된다."]);
      }
      return;
    }
    if (id === "sanz-device") {
      const knowsResin = GameSession.get().inspectedObjects.includes("san-resin-card");
      GameSession.markWaterfallFlag("sanz-observation-visited");
      this.open("SANZ · 기술 교사 [PROTOTYPE]", ["SANZ는 낡은 관측 장치 옆에서 연결 부품을 확인하고 있다.", knowsResin ? "“SAN 표본을 기억하는구나. 이 장치는 빛이 지나간 자리만 기록해.”" : "“이 장치가 모든 걸 보는 건 아니야. 바로 앞에서 남은 흔적 정도만 읽을 수 있지.”", GameSession.hasWaterfallFlag("telescope-viewed") ? "“망원경의 반사 흔적을 봤다면, 어두운 곳에서도 표식을 찾을 수 있을 거야.”" : "“렌즈 방향이 어긋났네. 전망실에 들를 일이 있으면 한 번 살펴봐.”"]);
      return;
    }
    if (id === "old-equipment") {
      if (!GameSession.hasWaterfallFlag("old-equipment-taken")) {
        GameSession.markWaterfallFlag("old-equipment-taken");
        GameSession.addItem("oldStudentFieldKit", 1);
        this.open("이전 학생의 물품", ["낡은 작은 수납 케이스 안에 물에 강한 메모지와 표시용 조각이 들어 있다.", "누군가 여러 공간을 관찰하며 썼던 것 같다. [PROTOTYPE]", "아이템을 얻었다: 오래된 현장 키트. 특정 진로를 강요하는 물건은 아니다."]);
      } else this.open("이전 학생의 물품", ["케이스는 비어 있다. 이미 현장 키트를 챙겼다."]);
      return;
    }
    if (id === "old-note") {
      this.open("접힌 메모", ["“길을 선택하는 건 네 몫이다. 다만 선택한 뒤에는 왜 그 길을 골랐는지 스스로 기억해 두렴.”", "이름은 지워져 있다. 메모의 주인을 확정할 수는 없다."]);
      return;
    }
    if (id === "water-resident") {
      this.open("물가 주민 [PROTOTYPE]", ["“여기 물길은 말이지, 위쪽에서 내려왔다가 아래쪽에서 돌아가고, 또 돌아서…”", "주민은 구관의 오래된 수조와 막힌 길에 관해 한참 설명한다.", "“결론은 말이야, 천천히 살피면 길이 보인다는 거지!”"], ["고맙다고 말한다", "조금 더 듣는다"], () => {
        GameSession.markWaterfallFlag("water-resident-met");
        this.open("물가 주민", ["주민은 만족한 듯 고개를 끄덕이고 다시 물길 이야기를 시작한다."]);
      });
      return;
    }
    if (id.startsWith("enemy-")) { this.handleRegularEncounter(id.slice(6)); return; }
    if (id === "singer") {
      this.open("연습실의 학생 [PROTOTYPE]", ["“노래를 끝까지 부르려고 하면 목소리가 작아져. 다른 사람이 들으면 웃을 것 같아.”"], ["짧게 허밍한다", "박자를 맞춰 준다", "조용히 격려한다", "부담 주지 않고 기다린다"], (choice) => {
        const marker = choice === 0 || choice === 2 ? 0 : 1;
        const result = GameSession.useWaterfallSequence("singer", marker);
        if (result === "solved") {
          GameSession.markWaterfallFlag("singer-resolved");
          this.buildTargets();
          this.open("연습실의 학생", ["학생은 짧은 음을 끝까지 이어 부른다.", "“조금은 할 수 있을 것 같아. 기다려 줘서 고마워.”"]);
        } else if (result === "advanced") this.open("연습실의 학생", ["학생은 네 박자에 맞춰 조금 더 편하게 숨을 고른다."]);
        else this.open("연습실의 학생", ["학생은 다시 고개를 숙인다. 편한 속도를 찾아 다시 시도할 수 있다."]);
      });
      return;
    }
    if (id.startsWith("piano-")) {
      const result = GameSession.useWaterfallSequence("piano", Number(id.slice(-1)));
      if (result === "solved") {
        GameSession.markWaterfallFlag("piano-room-open");
        this.buildTargets();
        this.open("오래된 피아노", ["네 개의 음이 새로운 짧은 음형으로 이어진다.", "벽 한쪽의 작은 문이 열린다. [오리지널 PROTOTYPE]"]);
      } else this.open("오래된 피아노", [result === "advanced" ? "짧은 음 하나가 물방울 소리와 겹친다." : "음형이 흐트러졌다. 메아리와 악보 조각을 다시 살펴보자."]);
      return;
    }
    if (id === "piano-hint") {
      this.open("악보 조각", ["짧은 선 하나, 높은 점 하나, 그리고 다시 낮아지는 표시가 그려져 있다.", "이 음형은 원작 음악과 무관한 새 퍼즐이다."]);
      return;
    }
    if (id === "piano-hidden-room") {
      GameSession.markWaterfallFlag("piano-hidden-room-visited");
      GameSession.addItem("waterEchoCharm", 1);
      this.open("피아노 뒤의 숨은 방", ["작은 방 안에는 물방울이 울릴 때마다 빛나는 조각이 놓여 있다.", "누군가 남긴 짧은 기록에는 “남이 고른 길이 아니라, 네가 고른 길을 걸어라”라고 적혀 있다.", "아이템을 얻었다: 물결 메아리 장식. [PROTOTYPE]"]);
      return;
    }
    if (id === "umbrella") {
      GameSession.markWaterfallFlag("umbrella-taken");
      this.buildTargets();
      this.open("낡은 우산", ["우산을 펼치자 빗물이 천천히 바깥으로 흘러내린다.", "조각상에 씌워 줄 수 있을 것 같다."]);
      return;
    }
    if (id === "statue") {
      GameSession.markWaterfallFlag("statue-covered");
      this.open("젖은 조각상", ["우산을 조각상 위에 씌우자 물방울이 작은 종처럼 울린다.", "바닥의 장치가 짧은 오리지널 음형을 되풀이한다. 오래된 학생들의 흔적처럼 들린다."]);
      return;
    }
    if (id === "potatied-companion") {
      this.open("포테이티드 [PROTOTYPE]", ["“체임버쌤은 왜 그렇게 멀리까지 쫓아오는 걸까? 위험을 막으려는 건지, 그냥 규칙을 지키려는 건지 모르겠어.”"], ["먼저 이야기를 듣는다", "행동이 위험했다고 말한다", "같이 주변을 살핀다", "혼자 생각할 시간을 준다"], (choice) => {
        const keys = ["potatied-listened", "potatied-risk-pointed", "potatied-scouted", "potatied-space-given"];
        GameSession.markWaterfallFlag(keys[choice] ?? keys[0]);
        GameSession.markWaterfallFlag("potatied-joined");
        this.buildTargets();
        this.open("포테이티드", [choice === 0 ? "“내가 생각을 정리할 수 있게 들어줘서 고마워.”" : choice === 1 ? "“막으려다가 더 위험해질 수도 있겠네.”" : choice === 2 ? "“같이 살펴보면 놓치는 게 줄어들겠지.”" : "포테이티드는 잠시 혼자 생각한 뒤 다시 네 곁으로 온다."]);
      });
      return;
    }
    if (id === "chamber-distant") {
      GameSession.markWaterfallFlag("chamber-seen-again");
      this.open("내레이션", ["체임버쌤은 물길 건너편의 표식을 확인한 뒤 다른 복도로 사라진다.", "그녀는 이쪽에서 일어난 모든 일을 본 것은 아니다. 멀리서 확인할 수 있었던 움직임만 알 수 있다.", "포테이티드는 그 모습을 보며 잠시 말이 없어진다."]);
      return;
    }
    if (id.startsWith("glyph-")) {
      const index = Number(id.slice(-1));
      GameSession.markWaterfallFlag("old-wall-glyph-" + index);
      const lines = ["벽에는 여러 학생이 함께 모여 만든 원형 문양이 남아 있다.", "덧칠된 층 아래로 오래된 모임의 표식이 보인다.", "이름이 지워진 명판에는 여러 진로를 뜻하는 기호가 나란히 새겨져 있다."];
      this.open("오래된 벽", [lines[index] ?? "물에 닳아 읽을 수 없는 문양이다.", "이 기록만으로 교장의 과거와 실패 원인을 단정할 수는 없다."]);
      return;
    }
    if (id === "scrap-recover") {
      this.open("폐자재 보관 구역", ["주변을 살피자 포테이티드는 먼지를 털고 일어난다.", "무엇을 먼저 확인했는지에 따라 둘 사이의 말이 조금 달라질 수 있다."], ["포테이티드가 괜찮은지 확인한다", "주변의 오래된 물품을 살핀다", "먼저 출구를 찾는다"], (choice) => {
        GameSession.markWaterfallFlag("scrap-response-" + choice);
        this.open("내레이션", [choice === 0 ? "포테이티드는 고개를 끄덕인다. “괜찮아. 놀랐을 뿐이야.”" : choice === 1 ? "낡은 교구와 이전 학생의 물품이 안전하게 쌓여 있다." : "벽의 모서리 너머로 희미한 출구 표식이 보인다."], undefined, () => this.completeEvent(22));
      });
      return;
    }
    if (id === "top1-appear") {
      this.open("전교 1등 [PROTOTYPE]", ["“내 쌍둥이와 무슨 일이 있었는지 들었어. 네가 공부를 방해했다며?”", "그의 주장은 전교 2등의 실제 감정과 같다고 확인된 것은 아니다."], ["당시 행동을 설명한다", "장난스럽게 반박한다", "사과한다", "아무 말 하지 않는다"], (choice) => {
        GameSession.markWaterfallFlag("top1-arrival-response-" + choice);
        this.completeEvent(23);
      });
      return;
    }
    if (id === "top1-attack") {
      GameSession.markWaterfallFlag("top1-tested-attack");
      this.buildTargets();
      this.open("전투 내레이션", ["FIGHT를 선택했다. 타이밍 판정은 성공했지만 전교 1등에게 피해가 들어가지 않는다.", "“네가 뭘 할지 이미 공부했어. 그런 공격은 통하지 않아.”"]);
      return;
    }
    if (id === "top1-observe") {
      this.open("전교 1등", ["그는 네 움직임을 기록하듯 시선을 옮긴다.", "공격이 통하지 않는 이유를 말로만 주장하고 있다. 다른 행동을 시도해 보자."]);
      return;
    }
    if (id === "fan-orb") {
      const count = GameSession.get().waterfallTopRankReflections;
      GameSession.markWaterfallFlag("top1-orb-armed-" + count);
      this.buildTargets();
      this.open("팬클럽의 유도 표식", ["빛의 표식 하나가 네 이동을 따라온다.", "반대편의 열린 좌표까지 이동하면 표식이 전교 1등 쪽으로 되돌아간다."]);
      return;
    }
    if (id === "fan-reflect") {
      const count = GameSession.get().waterfallTopRankReflections;
      if (!GameSession.hasWaterfallFlag("top1-orb-armed-" + count)) {
        this.open("유도 표식", ["먼저 유도 표식을 이쪽 좌표로 끌어와야 한다."]);
        return;
      }
      const reflected = GameSession.recordWaterfallReflection();
      GameSession.markWaterfallFlag("top1-orb-reflected-" + reflected);
      this.buildTargets();
      this.open("유도 공격 반사", ["네가 자리를 옮기자 빛의 표식이 경로를 바꾸어 전교 1등 쪽으로 되돌아간다.", "전교 1등은 자기 편의 움직임을 예상하지 못한 듯 당황한다.", "반사 성공: " + reflected + "/2"]);
      return;
    }
    if (id === "fans-dismiss") {
      GameSession.markWaterfallFlag("top1-fans-dismissed");
      this.buildTargets();
      this.open("전교 1등", ["“이제 됐어. 다들 물러나. 직접 하는 편이 낫겠군.”", "팬클럽은 무대 뒤로 물러나고 전교 1등이 홀로 남는다."]);
      return;
    }
    if (id.startsWith("final-mark-")) {
      const result = GameSession.useWaterfallSequence("final", Number(id.slice(-1)));
      if (result === "solved") {
        GameSession.markWaterfallFlag("top1-final-pattern-cleared");
        this.buildTargets();
        this.open("마지막 빛의 표식", ["세 개의 안전 좌표를 순서대로 통과했다.", "필기구 모양의 추상 표식이 사라진다."]);
      } else this.open("마지막 빛의 표식", [result === "advanced" ? "안전 좌표 하나를 찾았다. 다음 표식이 다른 위치에 나타난다." : "표식의 순서가 어긋났다. 처음부터 다시 확인할 수 있다."]);
      return;
    }
    if (id === "stalemate") {
      GameSession.markWaterfallFlag("top1-stalemate-seen");
      this.open("전교 1등", ["“이건 끝나지 않아. 네가 물러나지 않는다면 나도 멈출 이유가 없지.”", "두 사람 모두 다음 행동을 정하지 못해 전투가 교착 상태에 빠진다."]);
      return;
    }
    if (id === "nerd-comic") {
      GameSession.markWaterfallFlag("nerdstablook-intervened");
      this.open("너드스타블룩", ["“저기… 혹시 만화 좋아해? 이 책은 처음엔 조용한데, 뒤로 갈수록 정말 좋아져.”", "전교 1등은 예상하지 못한 취향 이야기에 말문이 막힌다.", "그는 책을 받아 들고는 당황한 채 자리를 떠난다. 전투는 여기서 끝난다."], undefined, () => this.completeEvent(29));
      return;
    }
    if (id === "inactive-route") {
      this.open("보류된 분기", ["몰살 진행의 정확한 명칭·조건·조우 소진 규칙과 전교 1등의 특수 행동은 아직 확정되지 않았다.", "임의의 처치 카운터를 만들지 않았으며 이 분기는 현재 비활성이다."], undefined, () => GameSession.markWaterfallFlag("mass-route-inactive-seen"));
      return;
    }
    if (id === "nerd-followup") {
      GameSession.markWaterfallFlag("nerdstablook-followup-seen");
      this.buildTargets();
      this.open("너드스타블룩", ["“그, 만화는… 괜찮았지? 내가 나서도 되는 상황인지 확신이 없었어.”", "그는 네가 직접 선택한 행동을 대신 결정하지 않았다는 점을 조심스럽게 말한다."]);
      return;
    }
    if (id === "quiet-water") {
      GameSession.markWaterfallFlag("quiet-water-visited");
      this.open("조용한 물가", ["물은 천천히 흘러가고 잠깐 전의 긴장이 멀어진다.", "작은 발광 조각이 물 위를 지나가지만 어디에서 왔는지는 알 수 없다."]);
      return;
    }
    if (id === "small-bird") {
      GameSession.markWaterfallFlag("bird-shortcut-unlocked");
      this.open("작은 새", ["작은 새가 좁은 바위 틈을 몇 번 오간다.", "짧은 길을 기억해 두었다. 이 장면을 재방문하면 지름길을 사용할 수 있다. [PROTOTYPE]"]);
      return;
    }
    if (id === "nerd-room") {
      this.open("너드스타블룩의 개인 공간", ["책장에는 조용한 성장 이야기, 엉뚱한 모험 만화, 오래된 단편집이 꽂혀 있다.", "너드스타블룩은 자신이 좋아하는 책을 하나 추천해도 되냐고 묻는다."], ["성장 이야기를 고른다", "엉뚱한 모험을 고른다", "오래된 단편을 고른다"], (choice) => {
        GameSession.markWaterfallFlag("nerd-room-book-" + choice);
        this.open("너드스타블룩", ["“그 책을 골랐구나. 어떤 부분이 좋았는지 나중에 이야기해 줘.”", "짧은 책갈피를 얻었다. [PROTOTYPE]"]);
      });
      return;
    }
    if (id === "banana-village") {
      GameSession.markWaterfallFlag("banana-village-met");
      this.open("빠나!! 주민 [PROTOTYPE]", ["“빠나!! 오늘의 교리는 간단해. 바나나도 껍질만 보고 속을 판단하면 안 된다는 거야!”", "주민들은 교사나 학생 어느 쪽의 편도 들지 않고 자기들만의 마을을 꾸리고 있다."]);
      return;
    }
    if (id === "village-history") {
      GameSession.markWaterfallFlag("village-history-read");
      this.open("오래된 기록", ["낡은 기록에는 여러 학생이 서로 다른 관심사를 가지고 이 구관을 사용했다는 흔적이 남아 있다.", "기록은 학교의 과거를 암시하지만 아스도어의 구체적 실패 원인을 확정하지는 않는다."]);
      return;
    }
    if (id === "village-shop") {
      const result = GameSession.purchasePrototypeItem("oldWingWaterMap", 2);
      this.open("빠나!! 상점 [PROTOTYPE]", [result === "purchased" ? "임시 교환권 두 개를 사용했다. 아이템을 얻었다: 오래된 물길 지도." : result === "insufficient-funds" ? "교환권이 부족하다. 아무것도 소비하지 않았다." : "지금은 거래할 수 없다."]);
      return;
    }
    if (id.startsWith("maze-")) {
      const result = GameSession.useWaterfallSequence("maze", Number(id.slice(-1)));
      if (result === "solved") {
        GameSession.markWaterfallFlag("crystal-maze-solved");
        this.buildTargets();
        this.open("어두운 결정 미로", ["네 개의 표식이 같은 방향으로 빛나고 벽이 천천히 갈라진다.", "관측실에서 본 반사 방향이 길을 찾는 데 도움이 되었다."]);
      } else this.open("어두운 결정 미로", [result === "advanced" ? "결정 하나가 빛을 받아 다음 방향을 가리킨다." : "표식의 순서가 어긋났다. 길을 잃지는 않았으니 다시 시도하자."]);
      return;
    }
    if (id === "maze-hint") {
      this.open("관측 기록", [GameSession.hasWaterfallFlag("telescope-viewed") ? "전망실에서 본 빛은 오른쪽 위로 꺾인 뒤 아래쪽으로 돌아 나왔다." : "아직 전망실의 관측 기록이 없다. 바닥의 발광 흔적도 단서가 될 수 있다.", GameSession.hasWaterfallFlag("old-wall-glyph-2") ? "오래된 벽의 명판에는 네 개의 점이 꺾이는 순서로 새겨져 있다." : "벽의 문양을 조사하면 순서에 관한 단서를 더 얻을 수 있을 것 같다."]);
      return;
    }
    if (id === "echo-left" || id === "echo-right") {
      GameSession.markWaterfallFlag(id + "-heard");
      this.buildTargets();
      this.open("메아리 꽃", [id === "echo-left" ? "꽃은 낮은 목소리로 “서두르지 않아도 된다”는 말을 되풀이한다." : "다른 꽃은 높은 잔향으로 “네가 선택한 이유를 잊지 말아라”는 말을 되풀이한다.", "목소리의 주인은 확인되지 않는다. 메아리는 과거의 일부만 남긴다."]);
      return;
    }
    if (id === "potatied-choice") {
      this.open("포테이티드", ["“체임버쌤을 존경하는 마음은 남아 있어. 하지만 그분의 모든 행동을 따라야 하는 건 아니겠지.”"], ["도와주겠다고 말한다", "위험을 피하라고 경고한다", "스스로 판단하도록 기다린다"], (choice) => {
        GameSession.markWaterfallFlag("potatied-final-choice-" + choice);
        GameSession.markWaterfallFlag("potatied-self-choice");
        this.open("포테이티드", [choice === 0 ? "“고마워. 나도 내가 할 수 있는 일을 선택해 볼게.”" : choice === 1 ? "“알겠어. 위험을 무시하지 않고 내가 판단해 볼게.”" : "포테이티드는 잠시 생각한 뒤 스스로 앞으로 나아갈 길을 고른다."], undefined, () => this.completeEvent(38));
      });
    }
  }

  private handleRegularEncounter(kind: string): void {
    const data: Record<string, { name: string; subject: string; choices: readonly string[] }> = {
      showoff: { name: "과시형 교구 [PROTOTYPE]", subject: "자신의 움직임을 자랑하고 싶어 한다.", choices: ["실력을 인정한다", "움직임을 관찰한다", "과장을 장난스럽게 받아준다"] },
      cleaner: { name: "청결형 주민 [PROTOTYPE]", subject: "물때와 먼지가 신경 쓰이는 듯하다.", choices: ["얼룩을 살핀다", "정리를 돕는다", "쉬어도 괜찮다고 말한다"] },
      shape: { name: "형태 변화형 물의 존재 [PROTOTYPE]", subject: "고정된 모습을 유지하지 못해 불안해한다.", choices: ["형태를 관찰한다", "모양을 존중한다", "천천히 변해도 괜찮다고 말한다"] },
      banana: { name: "빠나!! [PROTOTYPE]", subject: "엉뚱한 바나나 교리를 나누고 싶어 한다.", choices: ["같이 장난친다", "교리를 물어본다", "바나나를 칭찬한다"] },
    };
    const encounter = data[kind];
    if (!encounter) return;
    this.open(encounter.name, [encounter.subject, "공격 대신 상대가 원하는 반응을 찾아보자. 이 조우는 대화와 ACT로 해결할 수 있다."], encounter.choices, (choice) => {
      GameSession.markWaterfallFlag("encounter-" + kind);
      this.buildTargets();
      this.open(encounter.name, [choice === 0 ? "상대는 네 반응에 만족한 듯 긴장을 풀었다." : choice === 1 ? "상대의 행동을 살핀 덕분에 걱정하던 부분을 이해했다." : "상대는 네 말에 웃으며 한 걸음 물러섰다.", "조우가 비폭력적으로 해결되었다."]);
    });
  }

  private tryExitStage(): void {
    const requirements: Record<number, [string, string]> = {
      6: ["seed-bridge-solved", "씨앗 발판을 순서대로 연결하자."],
      15: ["singer-resolved", "학생이 편하게 자신의 목소리를 낼 수 있도록 도와주자."],
      16: ["piano-room-open", "피아노의 네 음을 순서대로 연주하자."],
      17: ["statue-covered", "조각상 위에 우산을 씌워 주자."],
      18: ["potatied-joined", "포테이티드와 다시 이야기하자."],
      22: ["scrap-recovered", "주변을 먼저 살펴보자."],
      24: ["top1-tested-attack", "전교 1등에게 FIGHT를 한 번 시도해 보자."],
      26: ["top1-fans-dismissed", "전교 1등이 팬클럽을 물러나게 해야 한다."],
      27: ["top1-final-pattern-cleared", "안전 좌표 세 곳을 순서대로 통과해야 한다."],
      28: ["top1-stalemate-seen", "전투의 교착 상태를 확인하자."],
      31: ["nerdstablook-followup-seen", "너드스타블룩과 이야기를 나누자."],
      32: ["quiet-water-visited", "잠시 물가에 머물러 보자."],
      36: ["crystal-maze-solved", "결정 표식의 순서를 찾아 출구를 열자."],
    };
    const requirement = requirements[this.stage];
    if (requirement && !GameSession.hasWaterfallFlag(requirement[0])) {
      this.open("진행 확인", [requirement[1]]);
      return;
    }
    if (this.stage === 14 && !["showoff", "cleaner", "shape", "banana"].every((kind) => GameSession.hasWaterfallFlag("encounter-" + kind))) {
      this.open("구관의 일반 조우", ["아직 해결하지 않은 조우가 남아 있다. 상대의 관심사를 살펴보고 대화로 풀어 보자."]);
      return;
    }
    if (this.stage === 25 && GameSession.get().waterfallTopRankReflections < 2) {
      this.open("팬클럽의 유도 표식", ["유도 표식을 두 번 전교 1등 쪽으로 되돌려야 다음 단계로 넘어갈 수 있다."]);
      return;
    }
    if (this.stage === 37 && !GameSession.hasWaterfallFlag("echo-left-heard")) {
      this.open("메아리 길", ["첫 번째 메아리 꽃을 조사하자."]);
      return;
    }
    if (this.stage === 37 && !GameSession.hasWaterfallFlag("echo-right-heard")) {
      this.open("메아리 길", ["두 번째 메아리 꽃도 조사해야 열린 길을 찾을 수 있다."]);
      return;
    }
    this.completeEvent(this.stage);
  }

  private completeEvent(eventId: number): void {
    if (!GameSession.advanceWaterfallEvent(eventId)) {
      this.open("진행 상태", ["이벤트 순서가 맞지 않아 다음 구역으로 넘어가지 않았다.", "현재 구간을 유지한다."]);
      return;
    }
    if (eventId === 22) GameSession.markWaterfallFlag("scrap-recovered");
    this.scene.restart();
  }

  private recordExamineCount(id: string): number {
    const key = "examine-count-" + id;
    const count = GameSession.getWaterfallFlagCount(key) + 1;
    GameSession.setWaterfallFlagCount(key, count);
    return count;
  }

  private tryCrossChaseGate(previousX: number, nextX: number, nextY: number, kind: ChaseKind): boolean {
    const gates = kind === "second" ? SECOND_GATES : FINAL_GATES;
    for (let index = 0; index < gates.length; index += 1) {
      const gate = gates[index];
      if (previousX < gate.x && nextX >= gate.x) {
        const expected = kind === "second" ? GameSession.get().waterfallSecondChaseStep : GameSession.get().waterfallFinalChaseStep;
        if (index !== expected || Math.abs(nextY - gate.y) > 34) {
          this.x = gate.x - 30;
          this.open("체임버쌤의 좌표 표식", [gate.label + "이 길을 가로막았다.", "열린 틈에 맞춰 위아래로 이동한 뒤 다시 지나가자. 실패해도 체력은 줄지 않는다."]);
          return false;
        }
        if (!GameSession.advanceWaterfallChase(kind, index)) return false;
        this.drawChaseGates();
        const step = kind === "second" ? GameSession.get().waterfallSecondChaseStep : GameSession.get().waterfallFinalChaseStep;
        if (step >= 3 && kind === "second") {
          this.open("다리 붕괴", ["마지막 표식이 바뀌자 다리의 일부가 물 아래로 내려앉는다.", "길을 막으려던 행동이 오히려 위험한 상황을 만들었다."], ["포테이티드를 붙잡으려 한다", "자신을 보호한다", "떨어지는 물건을 잡으려 한다"], (choice) => {
            GameSession.markWaterfallFlag("bridge-fall-choice-" + choice);
            this.completeEvent(21);
          });
        } else if (step >= 3) {
          this.open("마지막 추격", ["마지막 좌표 표식이 차례로 꺼지고 더는 우회할 길이 남지 않는다.", "체임버쌤이 바로 앞을 가로막는다. 앞선 행동이 그녀의 표정에 남아 있다."], ["내가 나아갈 이유를 말한다", "체임버쌤에게 판단 근거를 묻는다"], (choice) => {
            GameSession.markWaterfallFlag("chamber-final-approach-" + choice);
            this.completeEvent(39);
          });
        }
      }
    }
    return true;
  }

  private drawChaseGates(): void {
    this.clearChaseObjects();
    const kind: ChaseKind = this.stage === 21 ? "second" : "final";
    const gates = kind === "second" ? SECOND_GATES : FINAL_GATES;
    const step = kind === "second" ? GameSession.get().waterfallSecondChaseStep : GameSession.get().waterfallFinalChaseStep;
    for (let i = 0; i < gates.length; i += 1) {
      const gate = gates[i];
      const graphic = this.add.graphics().setDepth(18);
      graphic.fillStyle(0x132b33, 0.72);
      if (gate.y - 36 > 200) graphic.fillRect(gate.x - 10, 200, 20, gate.y - 36 - 200);
      if (gate.y + 36 < 480) graphic.fillRect(gate.x - 10, gate.y + 36, 20, 480 - gate.y - 36);
      graphic.lineStyle(3, 0xc5b184, i < step ? 0.3 : 0.9);
      graphic.lineBetween(gate.x, 200, gate.x, gate.y - 36);
      graphic.lineBetween(gate.x, gate.y + 36, gate.x, 480);
      graphic.lineStyle(2, 0xd6e1cd, 0.7).strokeCircle(gate.x, gate.y, 24);
      this.chaseObjects.push(graphic);
      this.chaseObjects.push(this.add.text(gate.x, 182, String(i + 1), { fontFamily: "monospace", fontSize: "12px", color: "#f0e1bb" }).setOrigin(0.5).setDepth(19));
    }
    this.chaseObjects.push(this.add.text(480, 112, "위/아래 이동으로 열린 좌표에 맞추기 · 실패해도 HP 감소 없음", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "12px", color: "#f1ead7",
      backgroundColor: "#172b31", padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(45));
  }

  private drawChamberBattleUi(): void {
    const panel = this.add.graphics().setDepth(60);
    panel.fillStyle(0x0b151d, 0.96).fillRoundedRect(72, 332, 816, 166, 9);
    panel.lineStyle(3, 0xd1bd8e, 0.94).strokeRoundedRect(72, 332, 816, 166, 9);
    panel.lineStyle(1, 0x728e87, 0.8).strokeRoundedRect(82, 342, 796, 146, 6);
    this.bossObjects.push(panel);
    this.bossObjects.push(this.add.image(750, 228, "character-chamber-shadow").setDisplaySize(150, 220).setDepth(35));
    this.bossObjects.push(this.add.text(92, 350, "체임버쌤 · 수학 교사 / 학년부장", {
      fontFamily: "'Noto Serif KR', serif", fontSize: "17px", color: "#e6d5a9", fontStyle: "bold",
    }).setDepth(62));
    this.bossObjects.push(this.add.text(92, 382, "HP  " + GameSession.get().hp + " / " + GameSession.get().maxHp + "       상대 상태  미확인", {
      fontFamily: "monospace", fontSize: "12px", color: "#f1ead7",
    }).setDepth(62));
    this.bossObjects.push(this.add.text(92, 414, "첫 턴 준비 완료 · 표식과 공간의 변화를 관찰하자.", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "12px", color: "#c5d2c1",
    }).setDepth(62));
    ["FIGHT", "ACT", "ITEM", "MERCY"].forEach((option, index) => {
      this.bossObjects.push(this.add.text(112 + index * 182, 458, (index === this.bossChoice ? "▶ " : "  ") + option, {
        fontFamily: "monospace", fontSize: "17px", color: index === this.bossChoice ? "#f0d18f" : "#c4d0c5",
      }).setDepth(63));
    });
    GameSession.markWaterfallChamberBossStarted();
  }

  private handleBossMenu(): void {
    if (this.controls.justPressed("LEFT") || this.controls.justPressed("UP")) {
      this.bossChoice = (this.bossChoice + 3) % 4;
      this.refreshBossChoice();
    } else if (this.controls.justPressed("RIGHT") || this.controls.justPressed("DOWN")) {
      this.bossChoice = (this.bossChoice + 1) % 4;
      this.refreshBossChoice();
    } else if (this.controls.justPressed("CONFIRM")) {
      const option = ["FIGHT", "ACT", "ITEM", "MERCY"][this.bossChoice];
      const lines: Record<string, readonly string[]> = {
        FIGHT: ["체임버쌤의 공간 표식이 전장을 가로지른다.", "이번 구현 범위는 보스전 개시까지만이므로 실제 공격 턴은 여기서 진행하지 않는다."],
        ACT: ["체임버쌤에게 판단 근거와 책임의 의미를 물을 수 있다.", "ACT 계열 행동은 첫 턴 입력 대기 상태다."],
        ITEM: ["현재 인벤토리를 열 수 있는 상태다.", "아이템 사용 효과와 전투 턴 처리는 다음 범위에서 다룬다."],
        MERCY: ["체임버쌤은 아직 대화를 멈출 생각이 없어 보인다.", "비폭력 해결 조건은 이후 전투 단계에서 다룬다."],
      };
      this.open(option, lines[option] ?? ["첫 턴이 준비되어 있다."]);
    } else if (this.controls.justPressed("CANCEL")) {
      this.open("전투", ["체임버쌤과의 정식 보스전이 시작된 상태다.", "이번 프로토타입의 종료점은 전투 메뉴와 첫 턴 준비까지다."]);
    }
  }

  private refreshBossChoice(): void {
    this.clearBossObjects();
    this.drawChamberBattleUi();
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.stage === 40 || this.dialogue) return;
    let nearest: Target | undefined;
    let best = Infinity;
    for (const target of this.targets) {
      const distance = Phaser.Math.Distance.Between(pointer.worldX, pointer.worldY, target.x, target.y);
      if (distance <= target.radius && distance < best) { nearest = target; best = distance; }
    }
    if (nearest) { this.nearest = nearest; this.interact(); }
  }

  private open(speaker: string, lines: readonly string[], choices?: readonly string[], onChoice?: (choice: number) => void): void {
    this.clearDialogue();
    this.dialogue = { speaker, lines, page: 0, choices, choiceIndex: 0, onChoice };
    this.renderDialogue();
  }

  private handleDialogue(): void {
    const dialogue = this.dialogue;
    if (!dialogue) return;
    if (this.controls.justPressed("CANCEL")) { this.clearDialogue(); return; }
    if (dialogue.page < dialogue.lines.length - 1) {
      if (this.controls.justPressed("CONFIRM")) { dialogue.page += 1; this.renderDialogue(); }
      return;
    }
    if (dialogue.choices?.length) {
      if (this.controls.justPressed("UP")) {
        dialogue.choiceIndex = (dialogue.choiceIndex - 1 + dialogue.choices.length) % dialogue.choices.length;
        this.renderDialogue();
      } else if (this.controls.justPressed("DOWN")) {
        dialogue.choiceIndex = (dialogue.choiceIndex + 1) % dialogue.choices.length;
        this.renderDialogue();
      } else if (this.controls.justPressed("CONFIRM")) {
        const selected = dialogue.choiceIndex;
        const callback = dialogue.onChoice;
        this.clearDialogue();
        callback?.(selected);
      }
      return;
    }
    if (this.controls.justPressed("CONFIRM")) {
      const callback = dialogue.onChoice;
      this.clearDialogue();
      callback?.(0);
    }
  }

  private renderDialogue(): void {
    this.clearDialogueObjects();
    const dialogue = this.dialogue;
    if (!dialogue) return;
    const panel = this.add.graphics().setDepth(70);
    panel.fillStyle(0x0b1920, 0.98).fillRoundedRect(40, 318, 880, 184, 12);
    panel.lineStyle(2, 0xbba77f, 0.96).strokeRoundedRect(40, 318, 880, 184, 12);
    panel.lineStyle(1, 0x718c85, 0.7).strokeRoundedRect(50, 328, 860, 164, 8);
    this.dialogueObjects.push(panel);
    this.dialogueObjects.push(this.add.text(70, 338, dialogue.speaker, {
      fontFamily: "'Noto Serif KR', serif", fontSize: "15px", color: "#e4c98d", fontStyle: "bold",
    }).setDepth(71));
    this.dialogueObjects.push(this.add.text(70, 370, dialogue.lines[dialogue.page] ?? "", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "13px", color: "#f1ead7",
      wordWrap: { width: 810 }, lineSpacing: 5,
    }).setDepth(71));
    if (dialogue.choices?.length) {
      dialogue.choices.forEach((choice, index) => {
        this.dialogueObjects.push(this.add.text(82, 410 + index * 19, (index === dialogue.choiceIndex ? "▶ " : "  ") + choice, {
          fontFamily: "'Noto Sans KR', sans-serif", fontSize: "11px",
          color: index === dialogue.choiceIndex ? "#eed394" : "#bac4b8",
        }).setDepth(71));
      });
      this.dialogueObjects.push(this.add.text(886, 482, "↑↓ 선택 · Z / ENTER 확정 · X 취소", {
        fontFamily: "monospace", fontSize: "9px", color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(71));
    } else {
      this.dialogueObjects.push(this.add.text(886, 482, "Z / ENTER 다음 · X 닫기", {
        fontFamily: "monospace", fontSize: "9px", color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(71));
    }
  }

  private refreshStatus(): void {
    this.status.setText("구관  3." + this.stage + "  ·  " + (TITLES[this.stage] ?? "탐험"));
  }

  private clearDialogueObjects(): void {
    for (const object of this.dialogueObjects) object.destroy();
    this.dialogueObjects = [];
  }

  private clearDialogue(): void {
    this.dialogue = undefined;
    for (const object of this.dialogueObjects) object.destroy();
    this.dialogueObjects = [];
  }
  private clearChaseObjects(): void {
    for (const object of this.chaseObjects) object.destroy();
    this.chaseObjects = [];
  }
  private clearBossObjects(): void {
    for (const object of this.bossObjects) object.destroy();
    this.bossObjects = [];
  }
}
