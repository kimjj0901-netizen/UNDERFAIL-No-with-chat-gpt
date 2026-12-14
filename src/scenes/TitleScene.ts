import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { Atmosphere } from "../audio/Atmosphere";

export class TitleScene extends Phaser.Scene {
  private controls!: GameInput;
  private launch?: () => void;

  constructor() {
    super("TitleScene");
  }

  create(): void {
    this.controls = new GameInput(this);
    const { width, height } = this.scale;

    this.add.image(width / 2, height / 2, "underfail-title-pixel")
      .setDisplaySize(width, height)
      .setDepth(0);

    this.add.text(78, 174, "언더페일", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "54px",
      color: "#f1ead7",
      fontStyle: "bold",
      stroke: "#29332f",
      strokeThickness: 6,
      shadow: {
        offsetX: 3,
        offsetY: 4,
        color: "#1d2723",
        blur: 0,
        fill: true,
      },
    }).setDepth(2);

    this.add.text(84, 248, "모든 길은 선택에서 시작된다", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "15px",
      color: "#c9c9b8",
    }).setDepth(2);

    this.add.rectangle(88, 294, 92, 3, 0xc0a477, 1).setDepth(2);

    const startMarker = this.add.text(84, 376, "▶", {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#e3c58e",
    }).setDepth(3);

    const startLabel = this.add.text(119, 378, "새로운 이야기를 시작한다", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "18px",
      color: "#f0eadb",
      fontStyle: "bold",
    }).setDepth(3);

    this.add.text(84, 427, "Z  /  ENTER  /  SPACE  /  CLICK", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#aaaE9e",
    }).setDepth(3);

    this.tweens.add({
      targets: [startMarker, startLabel],
      alpha: { from: 0.68, to: 1 },
      duration: 900,
      ease: "Sine.InOut",
      yoyo: true,
      repeat: -1,
    });

    const startZone = this.add.rectangle(272, 397, 410, 62, 0xffffff, 0.001)
      .setDepth(4)
      .setInteractive({ useHandCursor: true });

    let started = false;
    const start = (): void => {
      if (started) return;
      started = true;
      Atmosphere.unlock();
      Atmosphere.setMood("memory");
      Atmosphere.cue("confirm");
      this.cameras.main.fadeOut(420, 26, 32, 29);
      this.time.delayedCall(440, () => this.scene.start("NameEntryScene"));
    };

    this.launch = start;
    startZone.on("pointerdown", start);
  }

  update(): void {
    if (this.controls.justPressed("CONFIRM")) this.launch?.();
  }
}
