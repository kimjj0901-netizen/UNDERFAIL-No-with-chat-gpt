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

    this.add.text(80, 151, "언더페일", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "56px",
      color: "#fff5e9",
      fontStyle: "bold",
      stroke: "#17283d",
      strokeThickness: 8,
      shadow: { offsetX: 3, offsetY: 4, color: "#101d30", blur: 0, fill: true },
    }).setDepth(2);
    this.add.rectangle(96, 229, 206, 5, 0xe96c59, 1).setDepth(2);
    this.add.rectangle(96, 239, 104, 2, 0x8cb8c2, 1).setDepth(2);

    const startMarker = this.add.text(84, 368, "▶", {
      fontFamily: "monospace", fontSize: "18px", color: "#ffd36f",
    }).setDepth(3);
    const startLabel = this.add.text(119, 370, "새 게임", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "19px", color: "#fff5e9", fontStyle: "bold",
    }).setDepth(3);
    this.add.text(84, 420, "Z  /  ENTER  /  SPACE  /  CLICK", {
      fontFamily: "monospace", fontSize: "11px", color: "#c0d5dc",
    }).setDepth(3);



    this.tweens.add({
      targets: [startMarker, startLabel],
      alpha: { from: 0.68, to: 1 },
      duration: 900,
      ease: "Sine.InOut",
      yoyo: true,
      repeat: -1,
    });

    const startZone = this.add.rectangle(272, 389, 430, 68, 0xffffff, 0.001)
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
