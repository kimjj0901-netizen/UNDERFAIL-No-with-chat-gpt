import Phaser from "phaser";
import { GameSession } from "../state/GameSession";

export class PrototypeEndScene extends Phaser.Scene {
  constructor() {
    super("PrototypeEndScene");
  }

  create(): void {
    const session = GameSession.get();
    this.cameras.main.setBackgroundColor("#10171b");
    const frame = this.add.graphics();
    frame.fillStyle(0x1e2c30, 1).fillRoundedRect(54, 42, 852, 456, 10);
    frame.lineStyle(2, 0xb6a77a, 0.95).strokeRoundedRect(54, 42, 852, 456, 10);
    frame.lineStyle(1, 0x60746c, 0.8).strokeRoundedRect(66, 54, 828, 432, 7);
    frame.fillStyle(0xd2bd8c, 0.13).fillCircle(480, 157, 92);

    this.add.text(480, 86, "교육복지실 밖에서", {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "30px",
      color: "#f1ead7",
    }).setOrigin(0.5);
    this.add.text(480, 124, session.playerName + "은(는) 스스로 선택한 길로 한 걸음 나아갔다.", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "14px",
      color: "#d4c69f",
    }).setOrigin(0.5);
    this.add.image(480, 220, "character-bully").setDisplaySize(92, 124).setDepth(10);

    const reaction = session.domitoriellFightCommandUsed
      ? [
          "불리: 선생님한테까지 맞서다니. 생각보다 쉽게 물러서지는 않네.",
          "불리: 뭐, 네가 어떤 길을 택했는지는 이제 네 몫이겠지.",
        ]
      : [
          "불리: 정말 말로 끝까지 설득한 거야?",
          "불리: 생각보다 고집이 세구나. 그 선생님도 결국 네 선택을 인정했네.",
        ];
    this.add.text(480, 312, "불리", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "13px",
      color: "#e5cb8b",
      backgroundColor: "#273b3b",
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5);
    this.add.text(480, 360, reaction.join("\n"), {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "15px",
      color: "#e9e4d4",
      align: "center",
      wordWrap: { width: 690 },
      lineSpacing: 8,
    }).setOrigin(0.5);

    this.add.text(480, 420,
      "휴식: " + (session.domitoriellLivingSpaceRested ? "생활 공간에서 쉬었다" : "쉬지 않았다") +
      "     ·     FIGHT 선택: " + (session.domitoriellFightCommandUsed ? "있음" : "없음"),
      {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#9eafa3",
        align: "center",
      },
    ).setOrigin(0.5);

    const continueText = this.add.text(300, 462, "[ Z / ENTER · 일반 교실 구역으로 ]", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#e3c77f",
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    continueText.on("pointerdown", () => this.scene.start("GeneralClassroomScene"));
    const returnText = this.add.text(590, 462, "[ W · 교육복지실로 돌아가기 ]", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#b6c5b6",
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    returnText.on("pointerdown", () => this.scene.start("RoomScene"));
    const titleText = this.add.text(820, 462, "[ R · 타이틀 ]", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#a8b8aa",
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    titleText.on("pointerdown", () => this.scene.start("TitleScene"));

    this.add.text(480, 490, "1.13 불리 반응 · 2.1 일반 교실 구역 진입은 플레이 가능한 프로토타입", {
      fontFamily: "monospace",
      fontSize: "9px",
      color: "#75877e",
    }).setOrigin(0.5);
    this.input.keyboard?.once("keydown-Z", () => this.scene.start("GeneralClassroomScene"));
    this.input.keyboard?.once("keydown-ENTER", () => this.scene.start("GeneralClassroomScene"));
    this.input.keyboard?.once("keydown-W", () => this.scene.start("RoomScene"));
    this.input.keyboard?.once("keydown-R", () => this.scene.start("TitleScene"));
  }
}
