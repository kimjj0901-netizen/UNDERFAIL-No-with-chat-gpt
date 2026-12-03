import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { GameSession, type PotatiedApproach } from "../state/GameSession";

type Stage = "bridge" | "waterfall" | "chase" | "riverbank" | "raft" | "upperLanding";
type TargetId = "sanz" | "studentItem" | "bridgeExit" | "chamber" | "potatied" | "chaseGate" | "echoFlower" | "paprikaCall" | "raftDock" | "raftArrive";
type Target = { id: TargetId; label: string; x: number; y: number; radius: number };
type Dialogue = {
  speaker: string;
  lines: readonly string[];
  page: number;
  choices?: readonly string[];
  choiceIndex: number;
  onChoice?: (choice: number) => void;
};
type ChaseGate = { x: number; gapY: number; label: string };
const CHASE_GATES: readonly ChaseGate[] = [
  { x: 280, gapY: 310, label: "첫 번째 좌표 틈" },
  { x: 500, gapY: 420, label: "두 번째 좌표 틈" },
  { x: 720, gapY: 340, label: "마지막 좌표 틈" },
];
const POTATIED_CHOICES = [
  "체임버쌤은 정말 대단하다고 말한다",
  "방금 행동은 위험했다고 말한다",
  "그렇게 동경하는 이유를 더 묻는다",
  "그의 동경을 가볍게 놀린다",
] as const;
const POTATIED_APPROACHES: readonly PotatiedApproach[] = ["admire", "concern", "ask", "tease"];

export class WaterfallEntryScene extends Phaser.Scene {
  private stage: Stage = "bridge";
  private x = 72;
  private y = 442;
  private controls!: GameInput;
  private player!: Phaser.GameObjects.Image;
  private prompt!: Phaser.GameObjects.Text;
  private status!: Phaser.GameObjects.Text;
  private targets: Target[] = [];
  private nearest?: Target;
  private dialogue?: Dialogue;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private chaseObjects: Phaser.GameObjects.GameObject[] = [];
  private chaseBlockedGate = -1;
  private raftProgress = 0;
  private raftArrived = false;
  private chamberSilhouette?: Phaser.GameObjects.Image;
  private potatiedSprite?: Phaser.GameObjects.Image;

  constructor() {
    super("WaterfallEntryScene");
  }

  create(): void {
    this.stage = GameSession.get().oldWingStage;
    if (this.stage === "upperLanding") {
      this.scene.start("WaterfallContinuationScene");
      return;
    }
    this.x = this.stage === "bridge" ? 72 : this.stage === "chase"
      ? [72, 320, 540, 760][GameSession.get().firstChaseGateStep] ?? 72
      : 72;
    this.y = this.stage === "chase" ? 430 : 442;

    if (this.stage === "bridge") this.drawBridge();
    else if (this.stage === "waterfall" || this.stage === "chase" || this.stage === "riverbank" || this.stage === "upperLanding") {
      this.drawWaterfallSpace();
    } else {
      this.drawRaftRide();
    }

    this.player = this.add.image(this.x, this.y, "character-player")
      .setDisplaySize(42, 63)
      .setDepth(28);
    this.prompt = this.add.text(480, 494, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "12px",
      color: "#ead5a7",
      backgroundColor: "#101c21",
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(60);
    this.status = this.add.text(480, 68, "", {
      fontFamily: "monospace",
      fontSize: "10px",
      color: "#e4d4b1",
      backgroundColor: "#172b31",
      padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(45);
    this.controls = new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.clearDialogue();
      this.clearChaseObjects();
    });

    this.buildTargets();
    this.refreshStatus();
    this.updateNearest();

    if (this.stage === "bridge" && !GameSession.inspect("old-wing-bridge-arrival")) {
      this.open("내레이션", [
        "가정실 너머의 오래된 연결 다리는 생각보다 길다. 아래쪽으로 흐르는 물소리가 발걸음을 따라온다.",
        "다리 중간에서 SANZ가 낡은 표지판을 살펴보고 있다. 바닥에는 누군가 두고 간 접힌 종이도 보인다.",
        "서두르지 않아도 된다. 지나온 길을 돌아볼 수 있다.",
      ]);
    } else if (this.stage === "waterfall" && GameSession.markChamberFirstSeen()) {
      this.open("내레이션", [
        "문 너머는 사용하지 않는 학교 건물이었다. 천장 틈으로 물이 떨어지고, 바닥의 얕은 수로가 빛을 옮긴다.",
        "멀리 한 사람이 누군가에게 길을 비키라고 말한다. 그녀는 바닥에 남은 표식을 확인한 뒤, 다른 통로로 사라진다.",
        "그 장면은 짧았지만, 이 구역이 누군가의 관리 아래 있다는 사실은 분명했다.",
      ]);
    } else if (this.stage === "chase") {
      this.open("내레이션", [
        "체임버쌤의 모습은 보이지 않는다. 대신 바닥에 남은 기하학적 표식이 길을 가로막는다.",
        "빛의 틈을 통과해 세 개의 좌표 표식을 지나가야 한다. 부딪혀도 다치지는 않지만, 현재 구간의 시작점으로 돌아온다.",
      ]);
    } else if (this.stage === "riverbank" && !GameSession.get().echoFlowerHeard) {
      this.open("내레이션", [
        "수로 옆의 발광 식물들이 낮게 흔들린다. 잎 안쪽에 오래된 목소리가 남아 있는 듯하다.",
        "조금 떨어진 곳에 작은 뗏목과 선착장이 보인다.",
      ]);
    } else if (this.stage === "raft") {
      this.raftProgress = 0;
      this.raftArrived = false;
      this.open("수로 운반부", [
        `뗏목은 ${GameSession.get().oldWingRaftDestination ?? "다음 선착장"}을 향해 천천히 움직이기 시작했다.`,
        "물길이 넓어지며 구관의 천장과 벽이 멀어진다.",
      ]);
    } else if (this.stage === "upperLanding") {
      this.open("내레이션", [
        "뗏목이 오래된 상류 선착장에 닿았다.",
        "물 위에는 납작한 씨앗 모양의 발판이 드문드문 떠 있다. 다음 방으로 가려면 물길의 흐름을 살펴봐야 할 것 같다.",
      ]);
    }

    this.cameras.main.fadeIn(300, 0, 0, 0);
  }

  update(_time: number, delta: number): void {
    if (this.dialogue) {
      this.handleDialogue();
      return;
    }
    if (this.stage === "raft") {
      this.updateRaft(delta);
      return;
    }
    const speed = 182 * Math.min(Math.max(delta, 0), 40) / 1000;
    let dx = 0;
    let dy = 0;
    if (this.controls.isDown("LEFT")) dx -= 1;
    if (this.controls.isDown("RIGHT")) dx += 1;
    if (this.controls.isDown("UP")) dy -= 1;
    if (this.controls.isDown("DOWN")) dy += 1;
    if (dx || dy) {
      const previousX = this.x;
      const length = Math.hypot(dx, dy) || 1;
      const nextX = Phaser.Math.Clamp(this.x + (dx / length) * speed, 38, 920);
      const nextY = Phaser.Math.Clamp(this.y + (dy / length) * speed, this.stage === "chase" ? 252 : 142, 480);
      if (this.stage === "chase") {
        if (!this.tryCrossChaseGates(previousX, nextX, nextY)) return;
      }
      this.x = nextX;
      this.y = nextY;
      if (dx !== 0) this.player.setFlipX(dx < 0);
      this.player.setPosition(this.x, this.y);
    }
    this.updateNearest();

    if (this.stage === "chase" && this.x > 900 && GameSession.get().firstChaseComplete) {
      GameSession.setOldWingStage("riverbank");
      this.scene.restart();
      return;
    }
    if (this.controls.justPressed("INTERACT") || this.controls.justPressed("CONFIRM")) this.interact();
  }

  private drawBridge(): void {
    this.add.image(480, 270, "old-wing-bridge").setDisplaySize(960, 540).setDepth(0);
    this.add.text(480, 28, "오래된 연결 다리 · [PROTOTYPE]", {
      fontFamily: "'Noto Serif KR', serif", fontSize: "19px", color: "#f1ead7",
      stroke: "#14262b", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(40);
    this.add.text(480, 520, "이동: 방향키 / WASD · 조사: E / Z / ENTER", {
      fontFamily: "monospace", fontSize: "10px", color: "#c1c6b7",
    }).setOrigin(0.5).setDepth(42);
    this.add.text(452, 380, "SANZ", {
      fontFamily: "monospace", fontSize: "10px", color: "#e2cf9f",
    }).setOrigin(0.5).setDepth(15);
    const sanzShape=this.add.graphics().setDepth(16);
    sanzShape.fillStyle(0x17262b,1).fillRoundedRect(427,330,46,66,10);
    sanzShape.fillStyle(0xb68f70,1).fillCircle(450,319,18);
    sanzShape.fillStyle(0x20292b,1).fillEllipse(450,307,40,17);
    sanzShape.fillStyle(0xe1d7bd,1).fillCircle(444,319,2);
    sanzShape.fillStyle(0xe1d7bd,1).fillCircle(456,319,2);
    this.add.circle(690, 414, 13, 0xd8c59c, 0.95).setStrokeStyle(2, 0x5c655b).setDepth(18);
    this.add.text(690, 442, "접힌 종이", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "10px", color: "#e4d4b1",
    }).setOrigin(0.5).setDepth(18);
    const gate = this.add.graphics().setDepth(20);
    gate.fillStyle(0x1a292d, 0.92).fillRoundedRect(866, 336, 70, 146, 7);
    gate.lineStyle(3, 0xbba77f, 0.9).strokeRoundedRect(866, 336, 70, 146, 7);
    gate.lineStyle(2, 0x87a79b, 0.7).lineBetween(884, 350, 884, 465);
    gate.lineStyle(2, 0x87a79b, 0.7).lineBetween(918, 350, 918, 465);
    this.add.text(901, 316, "구관", {
      fontFamily: "'Noto Serif KR', serif", fontSize: "13px", color: "#f1ead7",
    }).setOrigin(0.5).setDepth(21);
  }

  private drawWaterfallSpace(): void {
    this.add.image(480, 270, "waterfall-entrance").setDisplaySize(960, 540).setDepth(0);
    this.add.text(480, 28, this.stage === "chase" ? "수로 복도 · 추격 구간" : this.stage === "riverbank" ? "물가 · 발광 식물 군락" : "물이 흐르는 구관", {
      fontFamily: "'Noto Serif KR', serif", fontSize: "19px", color: "#f1ead7",
      stroke: "#14262b", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(40);
    this.add.text(480, 520, "이동: 방향키 / WASD · 조사: E / Z / ENTER", {
      fontFamily: "monospace", fontSize: "10px", color: "#c1c6b7",
    }).setOrigin(0.5).setDepth(42);

    if (this.stage === "waterfall") {
      this.chamberSilhouette = this.add.image(775, 224, "character-chamber-shadow")
        .setDisplaySize(74, 118).setAlpha(0.82).setDepth(14);
      this.add.text(775, 294, "CHAMBER [SILHOUETTE]", {
        fontFamily: "monospace", fontSize: "8px", color: "#d4d4c5",
      }).setOrigin(0.5).setDepth(15);
      this.potatiedSprite = this.add.image(566, 360, "character-potatied-prototype")
        .setDisplaySize(80, 116).setDepth(20);
      this.add.text(566, 425, "POTATIED [PROTOTYPE]", {
        fontFamily: "monospace", fontSize: "8px", color: "#f0d9a3",
        backgroundColor: "#263d3c", padding: { x: 4, y: 2 },
      }).setOrigin(0.5).setDepth(21);
      const trace = this.add.graphics().setDepth(12);
      trace.lineStyle(2, 0xb7c9be, 0.72).strokeCircle(772, 322, 18);
      trace.lineStyle(1, 0xd7c69b, 0.52).lineBetween(750, 322, 794, 322);
      trace.lineBetween(772, 300, 772, 344);
      this.add.text(771, 360, "좌표 흔적", {
        fontFamily: "'Noto Sans KR', sans-serif", fontSize: "9px", color: "#d8d5c6",
      }).setOrigin(0.5).setDepth(13);
    }

    if (this.stage === "chase") this.drawChaseGates();

    if (this.stage === "riverbank") {
      this.add.image(370, 332, "welfare-echo").setDisplaySize(76, 62).setAlpha(0.92).setDepth(15);
      this.add.image(406, 302, "welfare-sprout").setDisplaySize(46, 56).setAlpha(0.85).setDepth(15);
      this.add.text(380, 386, "메아리 꽃", {
        fontFamily: "'Noto Sans KR', sans-serif", fontSize: "11px", color: "#f1ead7",
      }).setOrigin(0.5).setDepth(16);
      this.add.ellipse(854, 444, 150, 42, 0x7c8a83, 0.92).setStrokeStyle(4, 0xc1b28d, 0.9).setDepth(14);
      this.add.rectangle(854, 444, 7, 40, 0x435a5d, 1).setDepth(15);
      this.add.text(854, 395, "뗏목 선착장", {
        fontFamily: "'Noto Sans KR', sans-serif", fontSize: "12px", color: "#f1ead7",
      }).setOrigin(0.5).setDepth(16);
    }

    if (this.stage === "upperLanding") {
      this.add.ellipse(700, 424, 170, 44, 0x8ca49a, 0.9).setStrokeStyle(3, 0xd8c59c, 0.9).setDepth(14);
      for (let i = 0; i < 5; i += 1) {
        this.add.ellipse(280 + i * 98, 398 - (i % 2) * 34, 62, 22, 0x9ab7a6, 0.9)
          .setStrokeStyle(2, 0xe0cfaa, 0.8).setDepth(15 + i);
      }
      this.add.text(480, 450, "물 위에 떠오른 씨앗 발판", {
        fontFamily: "'Noto Sans KR', sans-serif", fontSize: "11px", color: "#f1ead7",
      }).setOrigin(0.5).setDepth(22);
    }
  }

  private drawChaseGates(): void {
    this.clearChaseObjects();
    for (let index = 0; index < CHASE_GATES.length; index += 1) {
      const gate = CHASE_GATES[index];
      const g = this.add.graphics().setDepth(18);
      g.fillStyle(0x173039, 0.76);
      if (gate.gapY - 38 > 246) g.fillRect(gate.x - 9, 246, 18, gate.gapY - 38 - 246);
      if (gate.gapY + 38 < 476) g.fillRect(gate.x - 9, gate.gapY + 38, 18, 476 - gate.gapY - 38);
      g.lineStyle(3, 0xb9cdbf, index < GameSession.get().firstChaseGateStep ? 0.32 : 0.88);
      g.lineBetween(gate.x, 246, gate.x, gate.gapY - 38);
      g.lineBetween(gate.x, gate.gapY + 38, gate.x, 476);
      g.lineStyle(1, 0xd9c28e, 0.65).strokeCircle(gate.x, gate.gapY, 28);
      this.chaseObjects.push(g);
      const label = this.add.text(gate.x, 236, String(index + 1), {
        fontFamily: "monospace", fontSize: "10px", color: "#e8d9b6",
      }).setOrigin(0.5).setDepth(19);
      this.chaseObjects.push(label);
    }
    const hint = this.add.text(480, 110, "빛의 틈을 지나가자 · 위/아래 이동으로 안전한 좌표를 맞추기", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "11px", color: "#e4d4b1",
      backgroundColor: "#172b31", padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(45);
    this.chaseObjects.push(hint);
  }

  private drawRaftRide(): void {
    this.add.image(480, 270, "waterfall-entrance").setDisplaySize(960, 540).setDepth(0);
    this.add.text(480, 28, "수로 이동 · [PROTOTYPE]", {
      fontFamily: "'Noto Serif KR', serif", fontSize: "19px", color: "#f1ead7",
      stroke: "#14262b", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(40);
    for (let i = 0; i < 6; i += 1) {
      this.add.ellipse(80 + i * 150, 350 + (i % 2) * 60, 118, 18, 0x8aaba5, 0.25).setDepth(10);
    }
    this.add.ellipse(480, 400, 210, 58, 0x927b59, 0.96).setStrokeStyle(4, 0xd0c29f, 0.95).setDepth(18);
    this.add.rectangle(480, 395, 160, 20, 0xb79b6d, 1).setStrokeStyle(2, 0x604f3d).setDepth(19);
    this.add.text(480, 330, `목적지: ${GameSession.get().oldWingRaftDestination ?? "미정"}`, {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "13px", color: "#f1ead7",
      backgroundColor: "#183038", padding: { x: 8, y: 5 },
    }).setOrigin(0.5).setDepth(25);
    this.add.text(480, 470, "물이 흐르는 동안 잠시 기다리자.", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "12px", color: "#e4d4b1",
    }).setOrigin(0.5).setDepth(25);
  }

  private buildTargets(): void {
    if (this.stage === "bridge") {
      this.targets = [
        { id: "sanz", label: "SANZ와 이야기하기", x: 450, y: 390, radius: 92 },
        { id: "studentItem", label: "접힌 학생의 물건 조사", x: 690, y: 414, radius: 74 },
        { id: "bridgeExit", label: "구관 입구로 이동", x: 900, y: 424, radius: 84 },
      ];
    } else if (this.stage === "waterfall") {
      this.targets = [
        { id: "chamber", label: "멀리 있는 체임버쌤 관찰", x: 775, y: 252, radius: 106 },
        { id: "potatied", label: "포테이티드와 이야기하기", x: 566, y: 388, radius: 112 },
        { id: "chaseGate", label: "수로 안쪽으로 이동", x: 900, y: 448, radius: 82 },
      ];
    } else if (this.stage === "riverbank") {
      this.targets = [
        { id: "echoFlower", label: "메아리 꽃 조사", x: 380, y: 340, radius: 96 },
        ...(GameSession.get().paprikaContactExchanged
          ? [{ id: "paprikaCall" as const, label: "파프리카에게 개인 연락", x: 150, y: 410, radius: 90 }]
          : []),
        { id: "raftDock", label: "수로 운반부에게 말 걸기", x: 850, y: 444, radius: 112 },
      ];
    } else if (this.stage === "raft") {
      this.targets = this.raftArrived
        ? [{ id: "raftArrive", label: "상류 선착장에 내리기", x: 480, y: 402, radius: 140 }]
        : [];
    } else if (this.stage === "upperLanding") {
      this.targets = [{ id: "raftArrive", label: "선착장과 발판 살펴보기", x: 700, y: 420, radius: 120 }];
    } else {
      this.targets = [];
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
    this.prompt.setText(nearest ? `E / Z / ENTER  ${nearest.label}` : "");
  }

  private interact(): void {
    const target = this.nearest;
    if (!target) return;
    if (target.id === "sanz") {
      const first = GameSession.markOldWingSanzVisited();
      const knowsSample = GameSession.get().inspectedObjects.includes("san-resin-card");
      const techSolved = GameSession.get().classroomTechPuzzleSolved;
      this.open("SANZ · 기술 교사 [PROTOTYPE]", first
        ? [
            "SANZ는 오래된 다리의 금속 지지대를 살펴보다가 네 쪽으로 고개를 돌린다.",
            knowsSample
              ? "“오, SAN 표본까지 봤구나. 재료 표기란 게 은근히 오래 남는 법이지.”"
              : "“구관 쪽으로 가는 길인가? 물에 젖은 표식은 잘 안 보이니 조심해.”",
            techSolved
              ? "그는 연결 장치가 안정적으로 작동하는 것을 확인하고 작게 고개를 끄덕인다."
              : "“연결 장치 쪽은 아직 점검 중이야. 급하면 발밑 표식부터 살펴봐.”",
          ]
        : [
            "SANZ는 난간에 기대어 물의 흐름을 바라본다.",
            "“아직도 이 다리를 건너는구나. 오래된 구조물은 가끔 자기만의 박자를 가지고 있어.”",
          ]);
      return;
    }
    if (target.id === "studentItem") {
      if (!GameSession.markOldWingStudentItemObtained()) {
        this.open("접힌 종이", ["이미 챙긴 물건이다. 종이에는 오래된 연습 순서와 작은 낙서가 남아 있다."]);
        return;
      }
      GameSession.addItem("oldStudentRhythmChart", 1);
      this.open("학생이 두고 간 물건", [
        "종이에는 짧은 박자 표시와 여러 번 지운 흔적이 남아 있다.",
        "누군가 연습하던 예체능 수업의 일정표처럼 보인다. [PROTOTYPE]",
        "아이템을 얻었다: 접힌 리듬 표. 이후 퍼즐의 선택형 단서로 사용할 수 있다.",
      ]);
      return;
    }
    if (target.id === "bridgeExit") {
      if (!GameSession.get().oldWingStudentItemObtained) {
        this.open("오래된 다리", [
          "난간 아래에 무언가 접힌 종이가 걸려 있다.",
          "주변을 조금 더 살펴보는 편이 좋겠다.",
        ], ["종이를 챙긴다", "그대로 지나간다"], (choice) => {
          if (choice === 0) this.interactById("studentItem");
          else this.enterWaterfall();
        });
      } else {
        this.enterWaterfall();
      }
      return;
    }
    if (target.id === "chamber") {
      GameSession.markChamberFirstSeen();
      this.open("내레이션", [
        "멀리 있는 체임버쌤은 누군가에게 통행을 멈추라고 말한 뒤, 바닥의 기하학적 표식을 확인한다.",
        "그녀는 공간을 가로지르는 표식을 잠시 바꾸고 다른 복도로 이동한다. 무슨 장치를 썼는지는 이 거리에서 알 수 없다.",
        "그 모습을 지켜보던 포테이티드는 감탄한 듯 고개를 든다.",
      ]);
      return;
    }
    if (target.id === "potatied") {
      const previous = GameSession.get().potatiedApproach;
      const first = !GameSession.get().potatiedMet;
      const intro = first
        ? [
            "“방금 지나간 선생님 봤어? 체임버쌤이야. 정말 멋지지 않아?”",
            "포테이티드는 체임버쌤의 단호한 태도와 정확한 움직임을 동경하는 듯하다.",
          ]
        : [
            "포테이티드는 물가의 흔적을 바라보다 네 쪽으로 돌아선다.",
            previous === "concern" ? "“그때 네가 걱정했던 건 기억해. 그래도 난 아직 체임버쌤을 존경해.”"
              : previous === "tease" ? "“놀리는 건 그만해 줘. 그래도 네가 왜 그렇게 생각하는지는 들어 볼게.”"
              : previous === "ask" ? "“내가 뭘 존경하냐고? 실력이랑, 망설이지 않는 모습.”"
              : "“체임버쌤은 정말 대단하다고 생각해.”",
          ];
      this.open("포테이티드 · 학생 [PROTOTYPE]", intro, POTATIED_CHOICES, (choice) => {
        const approach = POTATIED_APPROACHES[choice];
        if (!approach) return;
        GameSession.meetPotatied(approach);
        const lines: Record<PotatiedApproach, readonly string[]> = {
          admire: ["“그치? 나도 언젠가는 그렇게 정확하게 판단하고 싶어.”", "포테이티드는 기뻐하지만, 아직 체임버쌤의 행동을 깊게 따져 보지는 않는다."],
          concern: ["“위험할 수도 있다고? 음… 그런 생각은 해 본 적이 별로 없어.”", "포테이티드는 바로 반박하지 않고 잠시 바닥의 물을 바라본다."],
          ask: ["“책임을 지는 태도랑 공간을 읽는 능력이 멋지다고 생각해.”", "그는 동경하는 이유를 말하면서도 확신이 조금 흔들리는 듯하다."],
          tease: ["“그렇게 말하면 좀 속상한데.”", "포테이티드는 대화를 끊지는 않는다. 다만 잠시 거리를 둔다."],
        };
        this.open("포테이티드", lines[approach]);
      });
      return;
    }
    if (target.id === "chaseGate") {
      if (!GameSession.get().potatiedMet) {
        this.open("수로 복도", ["앞쪽에서 좌표 표식이 잠깐 빛난다.", "포테이티드에게 먼저 말을 걸어 보자."]);
        return;
      }
      GameSession.setOldWingStage("chase");
      this.scene.restart();
      return;
    }
    if (target.id === "echoFlower") {
      const first = GameSession.markEchoFlowerHeard();
      this.open("메아리 꽃", first
        ? [
            "잎이 흔들리자 오래된 안내 음성이 낮은 잔향과 함께 되살아난다.",
            "“천천히 가도 괜찮아. 길은 서두르는 사람에게만 열리는 게 아니란다.”",
            "목소리는 누구의 것인지 분명하지 않다. 꽃은 소리의 끝부분만 다시 울린다.",
          ]
        : [
            "메아리 꽃은 같은 소리를 짧게 되풀이한다.",
            "이번에는 문장의 마지막 음절과 물 흐르는 소리만 남는다.",
          ]);
      return;
    }
    if (target.id === "paprikaCall") {
      const count = GameSession.recordPaprikaContact();
      if (count === 0) return;
      const peaceful = GameSession.get().welfareEncounterResults.paprika === "peaceful";
      this.open("개인 연락 · 파프리카 [PROTOTYPE]", count === 1
        ? peaceful
          ? ["“낯선 곳까지 갔다고 들은 건 아니고… 네가 잘 지내고 있는지 궁금해서 연락했어.”", "“가정실에서 했던 실습처럼, 모든 순서를 완벽히 따를 필요는 없어. 네가 직접 판단해 봐.”"]
          : ["“그때는 서로 이야기할 틈이 별로 없었지. 그래도 길을 나섰으니 조심하렴.”"]
        : ["“또 연락했구나. 지금은 주변을 잘 살펴보고 있니?”"]);
      return;
    }
    if (target.id === "raftDock") {
      this.open("수로 운반부 [PROTOTYPE]", [
        "작은 뗏목을 지키던 운반부는 물길을 한참 바라보다가 손짓한다.",
        "“상류로 가면 오래된 발판이 있고, 전망실 쪽으로 가면 멀리까지 볼 수 있지.”",
      ], ["상류 선착장으로 간다", "전망실 앞에서 내린다", "아직 타지 않는다"], (choice) => {
        if (choice === 0) {
          GameSession.boardOldWingRaft("상류 선착장");
          this.scene.restart();
        } else if (choice === 1) {
          GameSession.boardOldWingRaft("전망실 앞");
          this.scene.restart();
        }
      });
      return;
    }
    if (target.id === "raftArrive") {
      if (this.stage === "raft") {
        GameSession.setOldWingStage("upperLanding");
        this.scene.start("WaterfallContinuationScene");
      } else {
        this.open("상류 선착장", [
          "뗏목에서 내려 물 위에 떠오른 씨앗 모양 발판을 살펴본다.",
          "발판은 물결의 흐름에 맞춰 떠오르고 가라앉는다. [다음 구간 준비]",
        ]);
      }
    }
  }

  private interactById(id: TargetId): void {
    const target = this.targets.find((entry) => entry.id === id);
    if (!target) return;
    const previous = this.nearest;
    this.nearest = target;
    this.interact();
    this.nearest = previous;
  }

  private enterWaterfall(): void {
    GameSession.setOldWingStage("waterfall");
    this.cameras.main.fadeOut(360, 0, 0, 0);
    this.time.delayedCall(380, () => this.scene.restart());
  }

  private tryCrossChaseGates(previousX: number, nextX: number, nextY: number): boolean {
    for (let index = 0; index < CHASE_GATES.length; index += 1) {
      const gate = CHASE_GATES[index];
      if (previousX < gate.x && nextX >= gate.x) {
        const expected = GameSession.get().firstChaseGateStep;
        if (index !== expected || Math.abs(nextY - gate.gapY) > 34) {
          this.x = gate.x - 30;
          this.player.setPosition(this.x, this.y);
          this.open("체임버쌤의 좌표 표식", [
            `${gate.label}이 길을 가로막았다.`,
            "표식의 열린 틈에 맞춰 위아래로 이동한 뒤 다시 지나가자. 실패해도 체력은 줄지 않는다.",
          ]);
          return false;
        }
        if (!GameSession.advanceFirstChaseGate(index)) return false;
        this.refreshStatus();
        this.drawChaseGates();
        if (GameSession.get().firstChaseComplete) {
          this.open("추격", [
            "세 개의 표식을 통과하자 빛의 장벽이 차례로 사라진다.",
            "물가 쪽에 잠시 숨을 고를 수 있는 공간이 나타났다.",
          ]);
        }
      }
    }
    return true;
  }

  private updateRaft(delta: number): void {
    this.raftProgress += Math.min(Math.max(delta, 0), 50);
    if (!this.raftArrived && this.raftProgress >= 3200) {
      this.raftArrived = true;
      this.targets = [{ id: "raftArrive", label: "상류 선착장에 내리기", x: 480, y: 402, radius: 160 }];
      this.open("수로 운반부", [
        `${GameSession.get().oldWingRaftDestination ?? "목적지"}에 도착했다.`,
        "이제 뗏목에서 내릴 수 있다.",
      ]);
    }
  }

  private refreshStatus(): void {
    const state = GameSession.get();
    const item = state.oldWingStudentItemObtained ? "소지품 확인" : "다리의 물건 미확인";
    const chase = `${state.firstChaseGateStep}/3`;
    this.status.setText(this.stage === "bridge"
      ? `연결 다리 · ${item}`
      : this.stage === "chase"
        ? `좌표 표식 ${chase}`
        : this.stage === "riverbank"
          ? `구관 · 메아리 ${Number(state.echoFlowerHeard)}/1`
          : "구관 탐험 · [PROTOTYPE]");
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
    if (this.controls.justPressed("CONFIRM")) this.clearDialogue();
  }

  private renderDialogue(): void {
    this.clearDialogueObjects();
    const dialogue = this.dialogue;
    if (!dialogue) return;
    const panel = this.add.graphics().setDepth(50);
    panel.fillStyle(0x0b1920, 0.98).fillRoundedRect(40, 324, 880, 178, 12);
    panel.lineStyle(2, 0xbba77f, 0.96).strokeRoundedRect(40, 324, 880, 178, 12);
    panel.lineStyle(1, 0x718c85, 0.7).strokeRoundedRect(50, 334, 860, 158, 8);
    this.dialogueObjects.push(panel);
    this.dialogueObjects.push(this.add.text(70, 344, dialogue.speaker, {
      fontFamily: "'Noto Serif KR', serif", fontSize: "15px", color: "#e4c98d", fontStyle: "bold",
    }).setDepth(51));
    this.dialogueObjects.push(this.add.text(70, 376, dialogue.lines[dialogue.page] ?? "", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "13px", color: "#f1ead7",
      wordWrap: { width: 810 }, lineSpacing: 5,
    }).setDepth(51));
    if (dialogue.choices?.length) {
      dialogue.choices.forEach((choice, index) => {
        this.dialogueObjects.push(this.add.text(82, 420 + index * 18,
          (index === dialogue.choiceIndex ? "▶ " : "  ") + choice, {
            fontFamily: "'Noto Sans KR', sans-serif", fontSize: "11px",
            color: index === dialogue.choiceIndex ? "#eed394" : "#bac4b8",
          }).setDepth(51));
      });
      this.dialogueObjects.push(this.add.text(886, 482, "↑↓ 선택 · Z / ENTER 확정 · X 취소", {
        fontFamily: "monospace", fontSize: "9px", color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(51));
    } else {
      this.dialogueObjects.push(this.add.text(886, 482, "Z / ENTER 다음 · X 닫기", {
        fontFamily: "monospace", fontSize: "9px", color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(51));
    }
  }

  private clearDialogue(): void {
    this.dialogue = undefined;
    this.clearDialogueObjects();
  }

  private clearDialogueObjects(): void {
    for (const object of this.dialogueObjects) object.destroy();
    this.dialogueObjects = [];
  }

  private clearChaseObjects(): void {
    for (const object of this.chaseObjects) object.destroy();
    this.chaseObjects = [];
  }
}
