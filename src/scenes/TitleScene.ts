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

    this.add.text(width / 2, 293, "언더페일", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize: "25px",
      color: "#262a2b",
      fontStyle: "bold",
    }).setOrigin(0.5).setDepth(2);

    this.add.text(width / 2, 333, "모든 길은 선택에서 시작된다", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize: "13px",
      color: "#414342",
    }).setOrigin(0.5).setDepth(2);

    const startPlate = this.add.rectangle(width / 2, 407, 460, 54, 0x171a1c, 1)
      .setStrokeStyle(2, 0xf0ede5, 1)
      .setDepth(5)
      .setInteractive({ useHandCursor: true });

    const startMarker = this.add.text(width / 2 - 190, 407, "▶", {
      fontFamily: "monospace",
      fontSize: "17px",
      color: "#f0d35d",
    }).setOrigin(0.5).setDepth(6);

    const startLabel = this.add.text(width / 2 + 12, 407, "새로운 이야기를 시작한다", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', monospace",
      fontSize: "17px",
      color: "#f1eee5",
    }).setOrigin(0.5).setDepth(6).setInteractive({ useHandCursor: true });

    this.add.text(width / 2, 463, "Z  /  ENTER  /  SPACE  /  CLICK", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#353b3b",
    }).setOrigin(0.5).setDepth(2);

    let started = false;
    const start = (): void => {
      if (started) return;
      started = true;
      Atmosphere.unlock();
      Atmosphere.setMood("memory");
      Atmosphere.cue("confirm");
      this.cameras.main.fadeOut(260, 18, 20, 21);
      this.time.delayedCall(280, () => this.scene.start("NameEntryScene"));
    };

    this.launch = start;
    startPlate.on("pointerdown", start);
    startLabel.on("pointerdown", start);
    startMarker.setInteractive({ useHandCursor: true }).on("pointerdown", start);
  }

  update(): void {
    if (this.controls.justPressed("CONFIRM")) this.launch?.();
  }
}
