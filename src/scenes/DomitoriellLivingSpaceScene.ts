import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { GameSession } from "../state/GameSession";

type TargetId = "bed" | "kitchen" | "bookshelf" | "photo" | "key" | "notes" | "teacher" | "exit";

type Target = {
  id: TargetId;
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

/**
 * Story index 1.9–1.11 playable slice.
 * Room dressing and dialogue below are [PROPOSAL/PROTOTYPE], not canon.
 * The reversed frame intentionally does not reveal who is in the photo.
 */
export class DomitoriellLivingSpaceScene extends Phaser.Scene {
  private x = 480;
  private y = 448;
  private controls!: GameInput;
  private player!: Phaser.GameObjects.Image;
  private targets: Target[] = [];
  private nearest?: Target;
  private prompt!: Phaser.GameObjects.Text;
  private status!: Phaser.GameObjects.Text;
  private dialogue?: Dialogue;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super("DomitoriellLivingSpaceScene");
  }

  create(): void {
    const firstVisit = GameSession.enterDomitoriellLivingSpace();
    this.drawEnvironment();

    this.targets = [
      { id: "bed", label: "침대와 담요", x: 225, y: 356, radius: 78 },
      { id: "kitchen", label: "작은 부엌", x: 680, y: 352, radius: 78 },
      { id: "bookshelf", label: "책장", x: 455, y: 220, radius: 76 },
      { id: "photo", label: "뒤집힌 액자", x: 790, y: 224, radius: 68 },
      { id: "key", label: "교직원용 열쇠", x: 575, y: 410, radius: 66 },
      { id: "notes", label: "학생들의 쪽지", x: 350, y: 410, radius: 68 },
      { id: "teacher", label: "도미토리엘과 대화", x: 520, y: 310, radius: 82 },
      { id: "exit", label: "학교로 이어지는 출구", x: 855, y: 220, radius: 84 },
    ];

    this.player = this.add.image(this.x, this.y, "character-player")
      .setDisplaySize(42, 63)
      .setDepth(24);

    this.status = this.add.text(22, 514, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#d0c6ad",
    }).setDepth(40);
    this.prompt = this.add.text(480, 477, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "13px",
      color: "#f0dfba",
      backgroundColor: "#14231f",
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(41);

    this.controls = new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.clearDialogue());
    this.syncStatus();
    this.updateNearest();
    this.cameras.main.fadeIn(240, 0, 0, 0);

    this.openDialogue("내레이션", firstVisit
      ? [
          "교육복지실 안쪽에는 작지만 정돈된 생활 공간이 이어져 있다.",
          "복도에서 들리던 소리가 문 하나를 사이에 두고 조금 멀어진다.",
          "도미토리엘은 네가 잠시 쉬어 갈 수 있도록 자리를 비켜 준다.",
        ]
      : [
          "익숙한 물건들이 같은 자리에 놓여 있다.",
          "도미토리엘은 네가 돌아온 것을 알아보고 조용히 고개를 끄덕인다.",
        ]);
  }

  update(_time: number, delta: number): void {
    if (this.dialogue) {
      this.handleDialogue();
      return;
    }

    const dt = Math.min(Math.max(delta, 0), 40) / 1000;
    let dx = 0;
    let dy = 0;
    if (this.controls.isDown("LEFT")) dx -= 1;
    if (this.controls.isDown("RIGHT")) dx += 1;
    if (this.controls.isDown("UP")) dy -= 1;
    if (this.controls.isDown("DOWN")) dy += 1;

    if (dx || dy) {
      const length = Math.hypot(dx, dy) || 1;
      const nextX = Phaser.Math.Clamp(this.x + (dx / length) * 178 * dt, 76, 890);
      const nextY = Phaser.Math.Clamp(this.y + (dy / length) * 178 * dt, 112, 462);
      if (!this.collides(nextX, this.y)) this.x = nextX;
      if (!this.collides(this.x, nextY)) this.y = nextY;
      this.player.setPosition(this.x, this.y);
    }

    this.updateNearest();
    if (this.controls.justPressed("INTERACT") || this.controls.justPressed("CONFIRM")) {
      this.interact();
    }
  }

  private drawEnvironment(): void {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x172521, 1).fillRect(0, 0, 960, 540);
    g.fillStyle(0x293b33, 1).fillRoundedRect(34, 48, 892, 444, 12);
    g.fillStyle(0x34483d, 1).fillRect(50, 62, 860, 414);
    g.lineStyle(2, 0xc2ad7e, 0.8).strokeRoundedRect(34, 48, 892, 444, 12);

    // Warm window light and floorboards.
    g.fillStyle(0xc8b98d, 0.18).fillRoundedRect(76, 78, 178, 118, 8);
    g.lineStyle(2, 0xcbbd93, 0.7).strokeRoundedRect(76, 78, 178, 118, 8);
    g.lineBetween(165, 80, 165, 194);
    g.lineBetween(78, 137, 252, 137);
    g.fillStyle(0x172a25, 0.38).fillRect(50, 356, 860, 120);
    g.lineStyle(1, 0x708071, 0.28);
    for (let y = 380; y < 476; y += 24) g.lineBetween(50, y, 910, y);
    for (let x = 110; x < 910; x += 96) g.lineBetween(x, 356, x, 476);
    this.add.text(165, 208, "작은 창", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "10px",
      color: "#c6c9b1",
    }).setOrigin(0.5).setDepth(5);

    // Bed and folded blanket.
    g.fillStyle(0x243b39, 1).fillRoundedRect(150, 248, 150, 92, 10);
    g.fillStyle(0xd1c4a4, 1).fillRoundedRect(160, 256, 130, 74, 8);
    g.fillStyle(0x8a9c8b, 1).fillRoundedRect(166, 262, 118, 28, 6);
    g.fillStyle(0xeee2c3, 0.96).fillRoundedRect(170, 297, 108, 29, 6);
    g.lineStyle(2, 0x9d8b68, 0.9).strokeRoundedRect(150, 248, 150, 92, 10);
    this.add.text(225, 346, "잠자리", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#e4d6b5",
    }).setOrigin(0.5).setDepth(8);

    // Kitchen counter and kettle.
    g.fillStyle(0x4b3e2f, 1).fillRoundedRect(612, 248, 142, 88, 8);
    g.fillStyle(0xb49a72, 1).fillRoundedRect(620, 254, 126, 24, 5);
    g.fillStyle(0x30443c, 1).fillRoundedRect(636, 280, 92, 50, 5);
    g.lineStyle(2, 0xc0aa78, 0.9).strokeRoundedRect(612, 248, 142, 88, 8);
    g.fillStyle(0xd9caa4, 1).fillCircle(680, 266, 13);
    g.fillStyle(0xd9caa4, 1).fillCircle(680, 251, 5);
    g.lineStyle(3, 0xd9caa4, 1).lineBetween(691, 266, 704, 260);
    this.add.text(680, 346, "작은 부엌", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#e4d6b5",
    }).setOrigin(0.5).setDepth(8);

    // Bookshelf with a mix of reference books and creative interests.
    g.fillStyle(0x413628, 1).fillRoundedRect(402, 110, 110, 100, 5);
    g.lineStyle(2, 0xc3a878, 0.88).strokeRoundedRect(402, 110, 110, 100, 5);
    g.lineBetween(410, 158, 504, 158);
    const bookColors = [0x879b86, 0xb69b6e, 0x6b7e91, 0xc6b58e, 0x8f6f65];
    bookColors.forEach((color, index) => {
      const bx = 414 + index * 17;
      g.fillStyle(color, 1).fillRoundedRect(bx, 118, 12, 34, 2);
      g.fillStyle(color, 1).fillRoundedRect(bx, 166, 12, 34, 2);
    });
    this.add.text(457, 218, "책장", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#e4d6b5",
    }).setOrigin(0.5).setDepth(8);

    // Reversed photo: no face or family identity is revealed.
    g.fillStyle(0x5b4935, 1).fillRoundedRect(746, 102, 88, 110, 5);
    g.fillStyle(0x263a36, 1).fillRoundedRect(754, 110, 72, 94, 3);
    g.lineStyle(2, 0xc9b17d, 0.92).strokeRoundedRect(746, 102, 88, 110, 5);
    g.lineStyle(1, 0x8b9a87, 0.7).lineBetween(762, 124, 818, 190);
    g.lineBetween(818, 124, 762, 190);
    this.add.text(790, 224, "뒤집힌 액자", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "10px",
      color: "#d9c9a6",
    }).setOrigin(0.5).setDepth(8);

    // Student thank-you notes.
    g.fillStyle(0xc9b98f, 0.92).fillRoundedRect(302, 364, 92, 66, 4);
    g.lineStyle(2, 0x705b3e, 0.9).strokeRoundedRect(302, 364, 92, 66, 4);
    g.lineStyle(1, 0x8b7858, 0.8);
    for (let y = 379; y < 420; y += 13) g.lineBetween(312, y, 384, y);
    this.add.text(348, 442, "감사 쪽지", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "10px",
      color: "#e4d6b5",
    }).setOrigin(0.5).setDepth(8);

    // Vice-principal key tag.
    g.fillStyle(0xb9a477, 1).fillCircle(575, 404, 11);
    g.fillStyle(0x24342f, 1).fillCircle(575, 404, 5);
    g.lineStyle(3, 0xb9a477, 1).lineBetween(585, 404, 610, 404);
    this.add.text(575, 427, "교직원 열쇠", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "10px",
      color: "#e4d6b5",
    }).setOrigin(0.5).setDepth(8);

    // Exit to the school.
    g.fillStyle(0x1e342e, 1).fillRoundedRect(824, 264, 78, 174, 6);
    g.lineStyle(2, 0xd0b984, 0.95).strokeRoundedRect(824, 264, 78, 174, 6);
    g.fillStyle(0xd0b984, 1).fillCircle(887, 355, 4);
    this.add.text(863, 450, "학교로", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#f0dfba",
    }).setOrigin(0.5).setDepth(8);

    const teacher = this.add.image(520, 300, "character-domitoriell")
      .setDisplaySize(72, 98)
      .setDepth(18);
    this.tweens.add({
      targets: teacher,
      y: 297,
      duration: 2300,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
    this.add.text(520, 244, "도미토리엘", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#f0dfbd",
      backgroundColor: "#294644",
      padding: { x: 5, y: 3 },
    }).setOrigin(0.5).setDepth(19);

    this.add.text(480, 25, "도미토리엘의 생활 공간", {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "20px",
      color: "#f3e7ca",
      stroke: "#1a2b26",
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(30);
    this.add.text(480, 50, "1.9–1.11 CONTENT PROTOTYPE", {
      fontFamily: "monospace",
      fontSize: "9px",
      color: "#c0ad82",
    }).setOrigin(0.5).setDepth(30);
  }

  private collides(x: number, y: number): boolean {
    const obstacles = [
      { left: 145, top: 248, right: 300, bottom: 340 },
      { left: 610, top: 248, right: 754, bottom: 336 },
      { left: 402, top: 110, right: 512, bottom: 210 },
      { left: 824, top: 264, right: 902, bottom: 438 },
    ];
    return obstacles.some((box) => {
      const cx = Phaser.Math.Clamp(x, box.left, box.right);
      const cy = Phaser.Math.Clamp(y, box.top, box.bottom);
      return Math.hypot(x - cx, y - cy) < 13;
    });
  }

  private updateNearest(): void {
    let nearest: Target | undefined;
    let best = Infinity;
    for (const target of this.targets) {
      const distance = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
      if (distance <= target.radius && distance < best) {
        nearest = target;
        best = distance;
      }
    }
    this.nearest = nearest;
    this.prompt.setText(nearest ? "Z / ENTER / E  " + nearest.label + " 조사하기" : "");
  }

  private syncStatus(): void {
    const state = GameSession.get();
    this.status.setText(
      state.playerName + "  ·  HP " + state.hp + "/" + state.maxHp +
      "  ·  " + (state.domitoriellLivingSpaceRested ? "휴식함" : "휴식 가능"),
    );
  }

  private interact(): void {
    const target = this.nearest;
    if (!target) return;

    switch (target.id) {
      case "bed":
        this.openDialogue("침대와 담요", [
          "낮은 침대와 여분의 담요가 가지런히 정리되어 있다.",
          "잠깐 쉬어 가면 몸 상태를 회복할 수 있을 것 같다.",
        ], ["잠시 쉰다.", "지금은 쉬지 않는다."], (selected) => {
          if (selected === 0) {
            const restored = GameSession.restAtDomitoriellLivingSpace();
            this.syncStatus();
            this.openDialogue("도미토리엘", restored > 0
              ? [
                  "잠시 눈을 붙였다.",
                  "몸이 한결 가벼워졌다. HP가 " + restored + " 회복되었다.",
                ]
              : ["충분히 쉬었다. 지금은 더 쉴 필요가 없어 보인다."]);
          } else {
            this.openDialogue("도미토리엘", ["그래. 네가 편한 때 쉬어도 된단다."]);
          }
        });
        break;
      case "kitchen":
        this.openDialogue("작은 부엌", [
          "작은 부엌에는 따뜻한 차와 간단한 음식이 준비되어 있다.",
          "누군가를 오래 기다려 온 공간처럼 정돈되어 있다.",
        ]);
        break;
      case "bookshelf":
        this.openDialogue("책장", [
          "교육 관련 서적 사이로 그림과 음악, 운동에 관한 책도 꽂혀 있다.",
          "서로 다른 진로를 향한 흔적들이 한곳에 모여 있다.",
        ]);
        break;
      case "photo":
        this.openDialogue("뒤집힌 액자", [
          "액자가 뒤집힌 채 벽을 향하고 있다.",
          "뒷면에는 오래된 날짜만 희미하게 남아 있다. 사진 속 인물이 누구인지는 알 수 없다.",
        ]);
        break;
      case "key":
        this.openDialogue("교직원용 열쇠", [
          "교직원용 열쇠고리에 '교감'이라는 작은 표식이 달려 있다.",
          "도미토리엘이 이곳에서 어떤 역할을 맡고 있는지 다시 떠올리게 된다.",
        ]);
        break;
      case "notes":
        this.openDialogue("학생들의 쪽지", [
          "학생들이 남긴 짧은 감사 쪽지가 여러 장 붙어 있다.",
          "글씨와 종이는 제각각이지만, 누군가에게 이곳이 안전한 장소였다는 사실은 전해진다.",
        ]);
        break;
      case "teacher":
        this.openDialogue("도미토리엘", [
          "도미토리엘은 네 표정을 살피며 묻는다.",
          "“조금은 괜찮아졌니? 서두르지 않아도 된단다.”",
        ], [
          "왜 제가 나가는 걸 막으세요?",
          "제가 원하는 미래가 있어요.",
          "걱정해 주셔서 고마워요.",
        ], (selected) => {
          this.openDialogue("도미토리엘", selected === 0
            ? [
                "“네가 나가고 싶어 하는 마음을 모르는 건 아니란다.”",
                "“다만 바깥에서 네가 마주할 일을 생각하면 걱정이 앞서는구나.”",
              ]
            : selected === 1
              ? [
                  "“네가 원하는 미래를 네 손으로 고르고 싶다는 거지?”",
                  "“그 마음을 가볍게 생각하지는 않는단다.”",
                ]
              : ["“고맙구나. 네 마음도 조금 더 들려주렴.”"]);
        });
        break;
      case "exit":
        this.openDialogue("도미토리엘", [
          "문 너머로 학교의 소리가 다시 가까워진다.",
          "도미토리엘은 네가 떠나려는 것을 눈치채고 조용히 앞에 선다.",
          "그녀는 바깥의 위험을 걱정하지만, 네가 선택하려는 이유도 듣고 싶어 한다.",
        ], ["밖으로 나가겠다고 말한다.", "조금 더 머문다."], (selected) => {
          if (selected === 0) {
            this.cameras.main.fadeOut(220, 0, 0, 0);
            this.time.delayedCall(240, () => this.scene.start("BattleScene"));
          } else {
            this.openDialogue("도미토리엘", ["“그래. 준비가 되면 다시 말해 주렴.”"]);
          }
        });
        break;
    }
  }

  private openDialogue(
    speaker: string,
    lines: readonly string[],
    choices?: readonly string[],
    onChoice?: (selected: number) => void,
  ): void {
    this.clearDialogue();
    this.dialogue = { speaker, lines, page: 0, choices, choiceIndex: 0, onChoice };
    this.renderDialogue();
  }

  private handleDialogue(): void {
    const dialogue = this.dialogue;
    if (!dialogue) return;

    if (this.controls.justPressed("CANCEL")) {
      this.clearDialogue();
      return;
    }

    if (dialogue.page < dialogue.lines.length - 1) {
      if (this.controls.justPressed("CONFIRM")) {
        dialogue.page += 1;
        this.renderDialogue();
      }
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
        if (dialogue.onChoice) dialogue.onChoice(selected);
        else this.clearDialogue();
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
    panel.fillStyle(0x070d0d, 0.97).fillRoundedRect(42, 340, 876, 160, 12);
    panel.lineStyle(2, 0xc1ad79, 0.95).strokeRoundedRect(42, 340, 876, 160, 12);
    panel.lineStyle(1, 0x66796c, 0.74).strokeRoundedRect(52, 350, 856, 140, 8);
    this.dialogueObjects.push(panel);

    this.dialogueObjects.push(this.add.text(70, 360, dialogue.speaker, {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "14px",
      color: "#e5cb8b",
      fontStyle: "bold",
    }).setDepth(51));
    this.dialogueObjects.push(this.add.text(70, 390, dialogue.lines[dialogue.page] ?? "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "15px",
      color: "#f1ead7",
      wordWrap: { width: 800 },
      lineSpacing: 6,
    }).setDepth(51));

    if (dialogue.choices?.length) {
      dialogue.choices.forEach((choice, index) => {
        this.dialogueObjects.push(this.add.text(88, 430 + index * 20,
          (index === dialogue.choiceIndex ? "▶ " : "  ") + choice, {
            fontFamily: "'Noto Sans KR', sans-serif",
            fontSize: "13px",
            color: index === dialogue.choiceIndex ? "#f0d58f" : "#bbc5ba",
          }).setDepth(51));
      });
      this.dialogueObjects.push(this.add.text(890, 478, "↑↓ 선택 · Z / ENTER 확정 · X 취소", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: "#a9b29f",
      }).setOrigin(1, 0.5).setDepth(51));
    } else {
      this.dialogueObjects.push(this.add.text(890, 478, "Z / ENTER 다음 · X 닫기", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#a9b29f",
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
}
