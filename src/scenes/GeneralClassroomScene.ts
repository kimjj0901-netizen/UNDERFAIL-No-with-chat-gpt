import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { GameSession } from "../state/GameSession";

type Target = {
  id: "sanz" | "specimen" | "return" | "homeEconomics";
  label: string;
  x: number;
  y: number;
  radius: number;
};
type Dialogue = {
  speaker: string;
  lines: readonly string[];
  page: number;
  choices?: readonly string[];
  choiceIndex: number;
  onChoice?: (selected: number) => void;
};

export class GeneralClassroomScene extends Phaser.Scene {
  private x = 480;
  private y = 438;
  private controls!: GameInput;
  private player!: Phaser.GameObjects.Image;
  private prompt!: Phaser.GameObjects.Text;
  private targets: Target[] = [];
  private nearest?: Target;
  private dialogue?: Dialogue;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];

  constructor() { super("GeneralClassroomScene"); }

  create(): void {
    this.drawEnvironment();
    this.targets = [
      { id: "sanz", label: "기술실 앞의 SANZ", x: 670, y: 276, radius: 88 },
      { id: "specimen", label: "SAN 수지 표본", x: 340, y: 280, radius: 76 },
      { id: "return", label: "교육복지실 쪽으로 돌아가기", x: 86, y: 438, radius: 76 },
      { id: "homeEconomics", label: "가정실로 들어가기", x: 874, y: 438, radius: 82 },
    ];
    this.player = this.add.image(this.x, this.y, "character-player").setDisplaySize(40, 64).setDepth(24);
    this.prompt = this.add.text(480, 480, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "13px",
      color: "#ead5a7",
      backgroundColor: "#101c21",
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(41);
    this.controls = new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.clearDialogue());
    this.updateNearest();
    if (!GameSession.inspect("general-classroom-arrival")) {
      this.openDialogue("내레이션", [
        "도미토리엘이 비켜선 문을 지나 일반 교실 구역으로 들어왔다.",
        "복도에는 여러 교실과 실습실이 이어져 있다. 기술실 문 너머로 금속 부품이 부딪히는 소리가 들린다.",
        "가까운 표본장과 기술실 앞의 교사를 살펴볼 수 있다.",
      ]);
    }
    this.cameras.main.fadeIn(260, 0, 0, 0);
  }

  update(_time: number, delta: number): void {
    if (this.dialogue) { this.handleDialogue(); return; }
    const speed = 180 * Math.min(delta, 40) / 1000;
    let dx = 0;
    let dy = 0;
    if (this.controls.isDown("LEFT")) dx -= 1;
    if (this.controls.isDown("RIGHT")) dx += 1;
    if (this.controls.isDown("UP")) dy -= 1;
    if (this.controls.isDown("DOWN")) dy += 1;
    if (dx || dy) {
      const length = Math.hypot(dx, dy) || 1;
      this.x = Phaser.Math.Clamp(this.x + dx / length * speed, 54, 906);
      this.y = Phaser.Math.Clamp(this.y + dy / length * speed, 108, 470);
      this.player.setPosition(this.x, this.y);
    }
    this.updateNearest();
    if (this.controls.justPressed("INTERACT") || this.controls.justPressed("CONFIRM")) this.interact();
  }

  private drawEnvironment(): void {
    this.add.image(480, 270, "general-classroom-room")
      .setDisplaySize(960, 540)
      .setDepth(0);

    this.add.text(348, 143, "TECH LAB", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#f0ede5",
      backgroundColor: "#343b38",
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(3);

    this.add.text(342, 315, "RESIN SAMPLE", {
      fontFamily: "monospace",
      fontSize: "9px",
      color: "#eee9dc",
      backgroundColor: "#343b38",
      padding: { x: 3, y: 2 },
    }).setOrigin(0.5).setDepth(4);

    this.add.image(673, 250, "character-sanz-prototype")
      .setDisplaySize(60, 120)
      .setDepth(16);
    this.add.text(673, 326, "SANZ [PROTOTYPE]", {
      fontFamily: "monospace",
      fontSize: "10px",
      color: "#eee9dc",
      backgroundColor: "#343b38",
      padding: { x: 5, y: 3 },
    }).setOrigin(0.5).setDepth(17);

    this.add.text(877, 386, "가정실", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize: "14px",
      color: "#f1eee5",
      backgroundColor: "#343b38",
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(4);
    this.add.text(877, 406, "HOME", {
      fontFamily: "monospace",
      fontSize: "9px",
      color: "#eee9dc",
    }).setOrigin(0.5).setDepth(4);

    this.add.text(480, 30, "일반 교실 구역 · 기술실 앞", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize: "19px",
      color: "#292d2b",
    }).setOrigin(0.5).setDepth(5);
    this.add.text(480, 514, "이동: 방향키 / WASD  ·  조사: E / Z / ENTER", {
      fontFamily: "monospace",
      fontSize: "10px",
      color: "#f0ede5",
      backgroundColor: "#343b38",
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(40);
  }
  private updateNearest(): void {
    let nearest: Target | undefined;
    let best = Infinity;
    for (const target of this.targets) {
      const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
      if (distance <= target.radius && distance < best) { nearest = target; best = distance; }
    }
    this.nearest = nearest;
    this.prompt.setText(nearest ? "E / Z / ENTER  " + nearest.label + " 조사하기" : "");
  }

  private interact(): void {
    const target = this.nearest;
    if (!target) return;
    if (target.id === "homeEconomics") {
      this.scene.start("HomeEconomicsScene");
      return;
    }
    if (target.id === "sanz") {
      const first = GameSession.inspect("general-sanz-first");
      this.openDialogue("SANZ · 기술 교사", first
        ? [
            "기술실 앞에서 부품을 정리하던 교사가 고개를 든다.",
            "“새로 온 학생인가? 길은 저쪽인데, 표지판이 조금 헷갈리게 되어 있지.”",
            "그는 작업 장갑을 벗으며 자신을 SANZ라고 소개한다.",
          ]
        : [
            "SANZ는 작업대에서 시선을 들어 짧게 인사한다.",
            "“또 왔네. 이번에는 필요한 걸 찾았어?”",
          ]);
      return;
    }
    if (target.id === "specimen") {
      const first = GameSession.inspect("san-resin-card");
      this.openDialogue("기술실 재료 표본장", first
        ? [
            "투명한 표본과 오래된 재료 설명 카드가 놓여 있다.",
            "카드에는 SAN이라는 약자가 적혀 있다.",
            "스티렌과 아크릴로니트릴을 포함하는 공중합체의 약칭이다. SANZ라는 이름과 닮았다.",
          ]
        : ["표본 카드의 약자는 여전히 SAN이다.", "SANZ라는 이름과 연결되는 단서가 적혀 있다."]);
      return;
    }
    this.openDialogue("교육복지실로 돌아가기", [
      "도미토리엘이 있는 교육복지실 쪽으로 돌아갈 수 있다.",
      "살펴본 내용은 기억해 두자. 다시 이곳으로 돌아와도 괜찮다.",
    ], ["돌아간다", "조금 더 둘러본다"], (choice) => {
      if (choice === 0) {
        GameSession.markWelfareRoomReturnedAfterDeparture();
        this.scene.start("RoomScene");
      }
    });
  }

  private openDialogue(speaker: string, lines: readonly string[], choices?: readonly string[], onChoice?: (selected: number) => void): void {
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
    panel.fillStyle(0x091316, 0.97).fillRoundedRect(40, 326, 880, 174, 12);
    panel.lineStyle(2, 0xbca477, 0.96).strokeRoundedRect(40, 326, 880, 174, 12);
    panel.lineStyle(1, 0x6d8176, 0.66).strokeRoundedRect(50, 336, 860, 154, 8);
    this.dialogueObjects.push(panel);
    this.dialogueObjects.push(this.add.text(70, 346, dialogue.speaker, {
      fontFamily: "'Noto Serif KR', serif", fontSize: "15px", color: "#e4c98d", fontStyle: "bold",
    }).setDepth(51));
    this.dialogueObjects.push(this.add.text(70, 377, dialogue.lines[dialogue.page] ?? "", {
      fontFamily: "'Noto Sans KR', sans-serif", fontSize: "14px", color: "#f0eadb",
      wordWrap: { width: 810 }, lineSpacing: 6,
    }).setDepth(51));
    if (dialogue.choices?.length) {
      dialogue.choices.forEach((choice, index) => {
        this.dialogueObjects.push(this.add.text(82, 430 + index * 23,
          (index === dialogue.choiceIndex ? "▶ " : "  ") + choice, {
            fontFamily: "'Noto Sans KR', sans-serif", fontSize: "13px",
            color: index === dialogue.choiceIndex ? "#eed394" : "#bac4b8",
          }).setDepth(51));
      });
      this.dialogueObjects.push(this.add.text(886, 479, "↑↓ 선택 · Z / ENTER 확정 · X 취소", {
        fontFamily: "monospace", fontSize: "10px", color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(51));
    } else {
      this.dialogueObjects.push(this.add.text(886, 479, "Z / ENTER 다음 · X 닫기", {
        fontFamily: "monospace", fontSize: "10px", color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(51));
    }
  }

  private clearDialogue(): void { this.dialogue = undefined; this.clearDialogueObjects(); }
  private clearDialogueObjects(): void {
    for (const object of this.dialogueObjects) object.destroy();
    this.dialogueObjects = [];
  }
}
