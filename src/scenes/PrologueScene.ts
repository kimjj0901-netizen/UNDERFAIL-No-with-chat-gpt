import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import { OPENING_PAGES } from "../data/openingContent";
import { Atmosphere } from "../audio/Atmosphere";
import { GameSession } from "../state/GameSession";

interface OpeningLayout {
  texture: string;
  panelX: number;
  panelY: number;
  panelWidth: number;
  panelHeight: number;
  panelColor: number;
  panelAlpha: number;
  strokeColor: number;
  strokeAlpha: number;
  textX: number;
  kickerY: number;
  bodyY: number;
  pageX: number;
  pageY: number;
  continueX: number;
  continueY: number;
  wrapWidth: number;
  kickerSize: number;
  bodySize: number;
  kickerColor: string;
  bodyColor: string;
  pageColor: string;
  fromX: number;
  toX: number;
  fromY: number;
  toY: number;
  fromScale: number;
  toScale: number;
  duration: number;
  ease: string;
}

const OPENING_LAYOUTS: OpeningLayout[] = [
  {
    texture: "opening-past-school-pixel",
    panelX: 56, panelY: 44, panelWidth: 450, panelHeight: 150,
    panelColor: 0x202b28, panelAlpha: 0.88, strokeColor: 0x697367, strokeAlpha: 0.55,
    textX: 82, kickerY: 64, bodyY: 112, pageX: 82, pageY: 174,
    continueX: 480, continueY: 179, wrapWidth: 390,
    kickerSize: 27, bodySize: 18, kickerColor: "#e8d9b7", bodyColor: "#f0ead9", pageColor: "#b7b9a8",
    fromX: -4, toX: 0, fromY: 0, toY: 0, fromScale: 2, toScale: 2.015,
    duration: 2500, ease: "Sine.Out",
  },
  {
    texture: "opening-past-school-detail-pixel",
    panelX: 58, panelY: 285, panelWidth: 450, panelHeight: 190,
    panelColor: 0x29332e, panelAlpha: 0.92, strokeColor: 0x8f8b77, strokeAlpha: 0.6,
    textX: 84, kickerY: 307, bodyY: 354, pageX: 84, pageY: 439,
    continueX: 480, continueY: 455, wrapWidth: 398,
    kickerSize: 24, bodySize: 17, kickerColor: "#ead9b5", bodyColor: "#f0ead8", pageColor: "#c1c1ae",
    fromX: 7, toX: -3, fromY: 0, toY: 0, fromScale: 2.04, toScale: 2,
    duration: 2100, ease: "Sine.InOut",
  },
  {
    texture: "opening-closure-pixel",
    panelX: 38, panelY: 382, panelWidth: 884, panelHeight: 136,
    panelColor: 0x1c2524, panelAlpha: 0.95, strokeColor: 0xa39a80, strokeAlpha: 0.7,
    textX: 68, kickerY: 395, bodyY: 438, pageX: 68, pageY: 499,
    continueX: 892, continueY: 502, wrapWidth: 812,
    kickerSize: 24, bodySize: 16, kickerColor: "#ead9b7", bodyColor: "#f0e8d5", pageColor: "#c7c3b0",
    fromX: 0, toX: 0, fromY: 5, toY: 0, fromScale: 2.02, toScale: 2,
    duration: 900, ease: "Quad.Out",
  },
  {
    texture: "opening-present-pixel",
    panelX: 592, panelY: 42, panelWidth: 324, panelHeight: 192,
    panelColor: 0x29332e, panelAlpha: 0.9, strokeColor: 0x879083, strokeAlpha: 0.6,
    textX: 618, kickerY: 62, bodyY: 110, pageX: 618, pageY: 200,
    continueX: 892, continueY: 214, wrapWidth: 278,
    kickerSize: 21, bodySize: 15, kickerColor: "#eadfca", bodyColor: "#f0eadb", pageColor: "#d0cbb9",
    fromX: -5, toX: 0, fromY: 0, toY: 0, fromScale: 2, toScale: 2.025,
    duration: 3000, ease: "Sine.InOut",
  },
  {
    texture: "opening-present-detail-pixel",
    panelX: 42, panelY: 365, panelWidth: 570, panelHeight: 158,
    panelColor: 0x222c29, panelAlpha: 0.93, strokeColor: 0x879083, strokeAlpha: 0.55,
    textX: 70, kickerY: 380, bodyY: 426, pageX: 70, pageY: 498,
    continueX: 586, continueY: 505, wrapWidth: 518,
    kickerSize: 22, bodySize: 17, kickerColor: "#e8dfcb", bodyColor: "#f0eadb", pageColor: "#c5c4b5",
    fromX: 0, toX: 5, fromY: 0, toY: 0, fromScale: 2.04, toScale: 2,
    duration: 2200, ease: "Sine.Out",
  },
];

export class PrologueScene extends Phaser.Scene {
  private controls!: GameInput;
  private page = 0;
  private backdrop!: Phaser.GameObjects.Image;
  private panel!: Phaser.GameObjects.Rectangle;
  private kicker!: Phaser.GameObjects.Text;
  private bodyText!: Phaser.GameObjects.Text;
  private pageText!: Phaser.GameObjects.Text;
  private continuation!: Phaser.GameObjects.Text;
  private advancing = false;

  constructor() {
    super("PrologueScene");
  }

  create(): void {
    this.controls = new GameInput(this);
    this.backdrop = this.add.image(480, 270, "opening-past-school-pixel")
      .setDisplaySize(960, 540)
      .setDepth(0);

    this.panel = this.add.rectangle(203, 92, 350, 140, 0x202b28, 0.88)
      .setStrokeStyle(1, 0x697367, 0.55)
      .setDepth(10);

    this.kicker = this.add.text(50, 40, "", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "23px",
      color: "#e8d9b7",
      fontStyle: "bold",
    }).setDepth(11);

    this.bodyText = this.add.text(50, 83, "", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "16px",
      color: "#f0ead9",
      wordWrap: { width: 306 },
      lineSpacing: 7,
    }).setDepth(11);

    this.pageText = this.add.text(50, 133, "", {
      fontFamily: "monospace",
      fontSize: "10px",
      color: "#b7b9a8",
      letterSpacing: 1,
    }).setDepth(11);

    this.continuation = this.add.text(360, 145, "Z / ENTER  ▶", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#e1d4b8",
    }).setOrigin(1, 0.5).setDepth(11);

    this.input.on("pointerdown", this.advance, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off("pointerdown", this.advance, this);
    });

    this.renderPage();
    this.cameras.main.fadeIn(360, 0, 0, 0);
  }

  update(): void {
    if (this.controls.justPressed("CONFIRM")) this.advance();
  }

  private renderPage(): void {
    const page = OPENING_PAGES[this.page];
    const layout = OPENING_LAYOUTS[this.page];

    this.tweens.killTweensOf(this.backdrop);
    this.backdrop
      .setTexture(layout.texture)
      .setPosition(480 + layout.fromX, 270 + layout.fromY)
      .setScale(layout.fromScale)
      .setAlpha(0.86);

    this.tweens.add({
      targets: this.backdrop,
      alpha: 1,
      x: 480 + layout.toX,
      y: 270 + layout.toY,
      scale: layout.toScale,
      duration: layout.duration,
      ease: layout.ease,
    });

    this.panel
      .setPosition(layout.panelX + layout.panelWidth / 2, layout.panelY + layout.panelHeight / 2)
      .setSize(layout.panelWidth, layout.panelHeight)
      .setFillStyle(layout.panelColor, layout.panelAlpha)
      .setStrokeStyle(1, layout.strokeColor, layout.strokeAlpha);

    this.kicker
      .setPosition(layout.textX, layout.kickerY)
      .setFontSize(layout.kickerSize)
      .setColor(layout.kickerColor)
      .setText(page.kicker);

    this.bodyText
      .setPosition(layout.textX, layout.bodyY)
      .setFontSize(layout.bodySize)
      .setColor(layout.bodyColor)
      .setWordWrapWidth(layout.wrapWidth)
      .setLineSpacing(6)
      .setText(page.body);

    this.pageText
      .setPosition(layout.pageX, layout.pageY)
      .setColor(layout.pageColor)
      .setText(page.pageLabel);

    this.continuation
      .setPosition(layout.continueX, layout.continueY)
      .setText(this.page === OPENING_PAGES.length - 1 ? "꽃밭으로  ▶" : "Z / ENTER  ▶");

    if (this.page === 2) {
      Atmosphere.cue("paper");
    }
    Atmosphere.setMood(page.mood);
  }

  private advance(): void {
    if (this.advancing) return;
    this.advancing = true;
    this.time.delayedCall(190, () => { this.advancing = false; });

    if (this.page < OPENING_PAGES.length - 1) {
      this.page += 1;
      this.renderPage();
      return;
    }

    GameSession.markPrologueViewed();
    this.cameras.main.fadeOut(620, 35, 40, 34);
    Atmosphere.cue("warning");
    this.time.delayedCall(650, () => this.scene.start("FlowerFieldScene"));
  }
}
