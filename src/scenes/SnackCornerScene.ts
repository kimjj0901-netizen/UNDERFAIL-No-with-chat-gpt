import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { GameSession } from "../state/GameSession";
import { PROTOTYPE_SNACK_STAND } from "../data/prototypeSnackContent";

type Target = {
  id: "basket" | "stand" | "exit";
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

export class SnackCornerScene extends Phaser.Scene {
  private x = 238;
  private y = 420;
  private controls!: GameInput;
  private player!: Phaser.GameObjects.Image;
  private targets: Target[] = [];
  private nearest?: Target;
  private prompt!: Phaser.GameObjects.Text;
  private status!: Phaser.GameObjects.Text;
  private dialogue?: Dialogue;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super("SnackCornerScene");
  }

  create(): void {
    this.drawEnvironment();

    this.targets = [
      { id: "basket", label: "간식 바구니", x: 370, y: 250, radius: 78 },
      { id: "stand", label: "거미 모양 과자 판매대", x: 700, y: 204, radius: 82 },
      { id: "exit", label: "복도로 돌아가기", x: 100, y: 420, radius: 72 },
    ];

    this.player = this.add.image(this.x, this.y, "character-player")
      .setDisplaySize(42, 63)
      .setDepth(24);

    this.status = this.add.text(22, 514, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "11px",
      color: "#c8c3ad",
    }).setDepth(40);
    this.prompt = this.add.text(480, 477, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "13px",
      color: "#ecd7a6",
      backgroundColor: "#0b171d",
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(41);

    this.controls = new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.clearDialogue());
    this.syncStatus();
    this.updateNearest();
    this.cameras.main.fadeIn(240, 0, 0, 0);
  }

  update(_time: number, delta: number): void {
    if (this.dialogue) {
      this.handleDialogue();
      return;
    }

    const speed = 178 * Math.min(Math.max(delta, 0), 40) / 1000;
    let dx = 0;
    let dy = 0;
    if (this.controls.isDown("LEFT")) dx -= 1;
    if (this.controls.isDown("RIGHT")) dx += 1;
    if (this.controls.isDown("UP")) dy -= 1;
    if (this.controls.isDown("DOWN")) dy += 1;

    if (dx || dy) {
      const length = Math.hypot(dx, dy) || 1;
      const nextX = Phaser.Math.Clamp(this.x + (dx / length) * speed, 70, 890);
      const nextY = Phaser.Math.Clamp(this.y + (dy / length) * speed, 120, 460);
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
    this.add.image(480, 270, "welfare-corridor")
      .setDisplaySize(960, 540)
      .setAlpha(0.52)
      .setDepth(0);
    this.add.rectangle(480, 270, 960, 540, 0x07151a, 0.52).setDepth(1);

    this.add.text(480, 27, "교육복지반 · 복도 모퉁이", {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "19px",
      color: "#efe4c9",
      stroke: "#1a3035",
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(30);
    this.add.text(480, 53, "1.8 CONTENT PROTOTYPE", {
      fontFamily: "monospace",
      fontSize: "9px",
      color: "#a8b9a6",
    }).setOrigin(0.5).setDepth(30);

    const graphics = this.add.graphics().setDepth(12);

    graphics.fillStyle(0x392f26, 1).fillRoundedRect(314, 248, 112, 72, 9);
    graphics.fillStyle(0x9b7548, 1).fillRoundedRect(320, 252, 100, 60, 7);
    graphics.lineStyle(3, 0xd1b27a, 0.9);
    graphics.strokeRoundedRect(314, 248, 112, 72, 9);
    graphics.lineBetween(330, 254, 340, 306);
    graphics.lineBetween(354, 254, 360, 306);
    graphics.lineBetween(380, 254, 380, 306);
    graphics.lineBetween(402, 254, 396, 306);
    graphics.fillStyle(0xd7b68a, 0.95);
    graphics.fillCircle(345, 248, 8);
    graphics.fillCircle(369, 244, 9);
    graphics.fillCircle(393, 249, 8);
    this.add.text(370, 335, "간식 바구니", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "12px",
      color: "#e3d2ae",
      backgroundColor: "#16251f",
      padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(15);

    graphics.fillStyle(0x172723, 0.98).fillRoundedRect(548, 244, 304, 116, 10);
    graphics.lineStyle(3, 0xc4aa79, 0.95).strokeRoundedRect(548, 244, 304, 116, 10);
    graphics.fillStyle(0x856849, 1).fillRoundedRect(568, 270, 264, 78, 6);
    graphics.fillStyle(0x243e37, 1).fillRoundedRect(574, 276, 252, 64, 4);
    graphics.lineStyle(2, 0xa99368, 0.9);
    graphics.lineBetween(588, 347, 580, 388);
    graphics.lineBetween(812, 347, 820, 388);

    // Original, geometric spider-shaped sweet icon.
    graphics.lineStyle(3, 0x4b3b41, 0.98);
    const legs: Array<[number, number, number, number]> = [
      [692, 214, 677, 202], [692, 220, 675, 220], [696, 226, 680, 239],
      [708, 214, 723, 202], [708, 220, 725, 220], [704, 226, 720, 239],
    ];
    for (const [x1, y1, x2, y2] of legs) graphics.lineBetween(x1, y1, x2, y2);
    graphics.fillStyle(0x8a5360, 1).fillCircle(700, 220, 13);
    graphics.fillStyle(0xf0d9bd, 1).fillCircle(696, 217, 2);
    graphics.fillCircle(704, 217, 2);

    graphics.fillStyle(0x17241f, 0.98).fillRoundedRect(596, 160, 208, 54, 8);
    graphics.lineStyle(2, 0xc4aa79, 0.9).strokeRoundedRect(596, 160, 208, 54, 8);
    this.add.text(700, 176, PROTOTYPE_SNACK_STAND.itemName, {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "15px",
      color: "#f0dcb5",
    }).setOrigin(0.5).setDepth(16);
    this.add.text(700, 197, `[PROTOTYPE] ${PROTOTYPE_SNACK_STAND.price} ${PROTOTYPE_SNACK_STAND.currencyLabel}`, {
      fontFamily: "monospace",
      fontSize: "9px",
      color: "#b8c5ae",
    }).setOrigin(0.5).setDepth(16);

    this.add.text(98, 385, "← 복도", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "12px",
      color: "#c8c5b5",
      backgroundColor: "#15221e",
      padding: { x: 7, y: 4 },
    }).setOrigin(0.5).setDepth(16);
    this.add.text(480, 435, PROTOTYPE_SNACK_STAND.prototypeNotice, {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "9px",
      color: "#a9b6a7",
      align: "center",
      wordWrap: { width: 800 },
    }).setOrigin(0.5).setDepth(16);
  }

  private collides(x: number, y: number): boolean {
    const obstacles = [
      { left: 548, top: 244, right: 852, bottom: 360 },
      { left: 314, top: 248, right: 426, bottom: 320 },
    ];
    return obstacles.some((obstacle) => {
      const closestX = Phaser.Math.Clamp(x, obstacle.left, obstacle.right);
      const closestY = Phaser.Math.Clamp(y, obstacle.top, obstacle.bottom);
      return Math.hypot(x - closestX, y - closestY) < 14;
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
    this.prompt.setText(nearest ? "Z / ENTER / E  " + nearest.label + "  조사하기" : "");
  }

  private interact(): void {
    const target = this.nearest;
    if (!target) return;

    switch (target.id) {
      case "basket":
        this.inspectBasket();
        break;
      case "stand":
        this.openStand();
        break;
      case "exit":
        this.scene.start("WelfareCorridorScene");
        break;
    }
  }

  private inspectBasket(): void {
    const quantity = GameSession.get().inventory[PROTOTYPE_SNACK_STAND.itemId] ?? 0;
    this.openDialogue("간식 바구니", [
      quantity > 0
        ? `바구니 옆에 네가 담아 둔 ${PROTOTYPE_SNACK_STAND.itemName} ${quantity}개가 보인다.`
        : "바구니 안에는 포장된 간식 몇 개가 가지런히 놓여 있다.",
      "상품의 가격과 남은 교환권은 판매대에서 확인할 수 있다.",
    ]);
  }

  private openStand(): void {
    const firstVisit = !GameSession.get().prototypeSnackStandVisited;
    GameSession.markPrototypeSnackStandVisited();
    const state = GameSession.get();
    const quantity = state.inventory[PROTOTYPE_SNACK_STAND.itemId] ?? 0;
    this.openDialogue(
      "거미 모양 과자 판매대",
      [
        firstVisit
          ? PROTOTYPE_SNACK_STAND.itemDescription
          : "전에 살펴본 판매대다. 과자는 여전히 진열되어 있다.",
        `가격은 ${PROTOTYPE_SNACK_STAND.price} ${PROTOTYPE_SNACK_STAND.currencyLabel}다. 현재 보유량은 ${state.prototypeCredits}개다.`,
        `가방에 든 ${PROTOTYPE_SNACK_STAND.itemName}: ${quantity}개. ${PROTOTYPE_SNACK_STAND.prototypeNotice}`,
      ],
      [`구매한다 · ${PROTOTYPE_SNACK_STAND.price}개`, "돌아간다"],
      (selected) => {
        if (selected === 0) this.purchaseSnack();
      },
    );
  }

  private purchaseSnack(): void {
    const result = GameSession.purchasePrototypeItem(
      PROTOTYPE_SNACK_STAND.itemId,
      PROTOTYPE_SNACK_STAND.price,
    );
    const state = GameSession.get();
    const quantity = state.inventory[PROTOTYPE_SNACK_STAND.itemId] ?? 0;
    this.syncStatus();

    if (result === "purchased") {
      this.openDialogue("구매 완료", [
        `${PROTOTYPE_SNACK_STAND.itemName}을(를) 가방에 담았다.`,
        `현재 보유량: ${quantity}개 · 남은 ${PROTOTYPE_SNACK_STAND.currencyLabel}: ${state.prototypeCredits}개.`,
        "아이템의 사용 효과는 아직 정해지지 않았다. 지금은 소지품에 보관된다.",
      ]);
      return;
    }

    if (result === "insufficient-funds") {
      this.openDialogue("구매할 수 없다", [
        `${PROTOTYPE_SNACK_STAND.currencyLabel}이 부족하다.`,
        "교환권과 소지품은 변경되지 않았다.",
      ]);
      return;
    }

    this.openDialogue("구매 처리 오류", [
      "가격 또는 상품 정보가 올바르지 않아 구매하지 않았다.",
      "교환권과 소지품은 변경되지 않았다.",
    ]);
  }

  private openDialogue(
    speaker: string,
    lines: readonly string[],
    choices?: readonly string[],
    onChoice?: (selected: number) => void,
  ): void {
    this.clearDialogue();
    this.prompt.setText("");
    this.dialogue = { speaker, lines, page: 0, choices, choiceIndex: 0, onChoice };
    this.renderDialogue();
  }

  private handleDialogue(): void {
    const dialogue = this.dialogue;
    if (!dialogue) return;

    if (this.controls.justPressed("CANCEL")) {
      this.clearDialogue();
      this.updateNearest();
      return;
    }

    if (dialogue.choices && dialogue.page >= dialogue.lines.length - 1) {
      if (this.controls.justPressed("UP")) {
        dialogue.choiceIndex = (dialogue.choiceIndex + dialogue.choices.length - 1) % dialogue.choices.length;
        this.renderDialogue();
      } else if (this.controls.justPressed("DOWN")) {
        dialogue.choiceIndex = (dialogue.choiceIndex + 1) % dialogue.choices.length;
        this.renderDialogue();
      } else if (this.controls.justPressed("CONFIRM")) {
        const selected = dialogue.choiceIndex;
        const onChoice = dialogue.onChoice;
        this.clearDialogue();
        onChoice?.(selected);
        if (!this.dialogue) this.updateNearest();
      }
      return;
    }

    if (this.controls.justPressed("CONFIRM")) {
      if (dialogue.page < dialogue.lines.length - 1) {
        dialogue.page += 1;
        this.renderDialogue();
      } else {
        this.clearDialogue();
        this.updateNearest();
      }
    }
  }

  private renderDialogue(): void {
    this.clearDialogueObjects();
    const dialogue = this.dialogue;
    if (!dialogue) return;

    const panel = this.add.graphics().setDepth(50);
    panel.fillStyle(0x07131a, 0.97).fillRoundedRect(40, 326, 880, 174, 12);
    panel.lineStyle(2, 0xc1ad79, 0.95).strokeRoundedRect(40, 326, 880, 174, 12);
    panel.lineStyle(1, 0x65776d, 0.72).strokeRoundedRect(50, 336, 860, 154, 8);
    this.dialogueObjects.push(panel);

    this.dialogueObjects.push(this.add.text(70, 346, dialogue.speaker, {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "15px",
      color: "#e5ca8b",
      fontStyle: "bold",
    }).setDepth(51));

    this.dialogueObjects.push(this.add.text(70, 377, dialogue.lines[dialogue.page] ?? "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "14px",
      color: "#f1ead8",
      wordWrap: { width: 810 },
      lineSpacing: 6,
    }).setDepth(51));

    if (dialogue.page < dialogue.lines.length - 1) {
      this.dialogueObjects.push(this.add.text(886, 479, "Z / ENTER ▶", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#aab39f",
      }).setOrigin(1, 0.5).setDepth(51));
    } else if (dialogue.choices) {
      dialogue.choices.forEach((choice, index) => {
        this.dialogueObjects.push(this.add.text(86, 430 + index * 22, (index === dialogue.choiceIndex ? "▶ " : "  ") + choice, {
          fontFamily: "'Noto Sans KR', sans-serif",
          fontSize: "13px",
          color: index === dialogue.choiceIndex ? "#f0d48f" : "#bbc4b9",
        }).setDepth(51));
      });
      this.dialogueObjects.push(this.add.text(886, 479, "↑↓ 선택 · Z / ENTER", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#aab39f",
      }).setOrigin(1, 0.5).setDepth(51));
    } else {
      this.dialogueObjects.push(this.add.text(886, 479, "Z / ENTER ▶", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#aab39f",
      }).setOrigin(1, 0.5).setDepth(51));
    }
  }

  private clearDialogue(): void {
    this.dialogue = undefined;
    this.clearDialogueObjects();
  }

  private clearDialogueObjects(): void {
    this.dialogueObjects.forEach((object) => object.destroy());
    this.dialogueObjects = [];
  }

  private syncStatus(): void {
    const state = GameSession.get();
    const quantity = state.inventory[PROTOTYPE_SNACK_STAND.itemId] ?? 0;
    this.status.setText(
      `[PROTOTYPE] ${PROTOTYPE_SNACK_STAND.currencyLabel} ${state.prototypeCredits}개  ·  ${PROTOTYPE_SNACK_STAND.itemName} ${quantity}개`,
    );
  }
}
