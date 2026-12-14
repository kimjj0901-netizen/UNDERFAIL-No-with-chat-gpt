import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { Atmosphere } from "../audio/Atmosphere";
import { GameSession } from "../state/GameSession";

export class FlowerFieldScene extends Phaser.Scene {
  private controls!: GameInput;
  private prompt?: Phaser.GameObjects.Text;
  private bully?: Phaser.GameObjects.Image;
  private player?: Phaser.GameObjects.Image;
  private opened = false;

  constructor() {
    super("FlowerFieldScene");
  }

  create(): void {
    this.controls = new GameInput(this);
    Atmosphere.setMood("uneasy");
    Atmosphere.cue("warning");
    GameSession.markBullyEncountered();

    this.add.image(480, 270, "opening-flower-field-pixel")
      .setDisplaySize(960, 540)
      .setDepth(0);

    const lyingPose = this.add.image(302, 397, "character-player-lying")
      .setDisplaySize(96, 60)
      .setDepth(12);

    this.player = this.add.image(302, 397, "character-player")
      .setDisplaySize(60, 96)
      .setAlpha(0)
      .setDepth(12);

    this.tweens.add({
      targets: lyingPose,
      alpha: 0,
      duration: 360,
      delay: 840,
      ease: "Linear",
    });
    this.tweens.add({
      targets: this.player,
      alpha: 1,
      y: 382,
      duration: 360,
      delay: 840,
      ease: "Sine.Out",
    });

    this.bully = this.add.image(1004, 355, "character-bully-pixel")
      .setDisplaySize(112, 168)
      .setDepth(13);

    this.tweens.add({
      targets: this.bully,
      x: 712,
      duration: 1000,
      delay: 550,
      ease: "Cubic.Out",
    });

    this.add.text(52, 38, "낯선 꽃밭", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "16px",
      color: "#f0ead8",
      stroke: "#35473b",
      strokeThickness: 4,
    }).setDepth(20);

    this.add.text(480, 108, "꽃잎 사이에서 정신을 차렸다.", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "22px",
      color: "#f1eadb",
      stroke: "#35473b",
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(20);

    this.add.text(712, 250, "불리", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "13px",
      color: "#f2e6cb",
      backgroundColor: "#35483b",
      padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(20);

    this.prompt = this.add.text(480, 492, "Z / ENTER / E  —  앞의 사람에게 다가가기", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#f0e4c9",
      stroke: "#35473b",
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(25);

    this.tweens.add({
      targets: this.bully,
      y: "-=1",
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });

    this.input.on("pointerdown", this.startEncounter, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off("pointerdown", this.startEncounter, this);
    });
  }

  update(): void {
    if (this.opened) return;
    if (this.controls.justPressed("INTERACT") || this.controls.justPressed("CONFIRM")) this.startEncounter();
  }

  private startEncounter(): void {
    if (this.opened) return;
    this.opened = true;
    this.prompt?.setText("불리가 다가온다...");
    Atmosphere.cue("warning");
    this.tweens.add({
      targets: this.bully,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 220,
      yoyo: true,
      repeat: 1,
    });
    this.cameras.main.fadeOut(340, 35, 43, 37);
    this.time.delayedCall(360, () => this.scene.start("BullyBattleScene"));
  }
}
