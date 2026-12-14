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
    panelX: 44, panelY: 40, panelWidth: 430, panelHeight: 162,
    panelColor: 0x17283d, panelAlpha: 0.91, strokeColor: 0x8ecbd2, strokeAlpha: 0.9,
    textX: 68, kickerY: 62, bodyY: 111, pageX: 68, pageY: 185,
    continueX: 452, continueY: 190, wrapWidth: 376,
    kickerSize: 27, bodySize: 18, kickerColor: "#ffd36f", bodyColor: "#fff5e9", pageColor: "#b9dce0",
    fromX: -3, toX: 0, fromY: 0, toY: 0, fromScale: 2, toScale: 2.015,
    duration: 2500, ease: "Sine.Out",
  },
  {
    texture: "opening-past-school-detail-pixel",
    panelX: 530, panelY: 36, panelWidth: 410, panelHeight: 212,
    panelColor: 0x25223e, panelAlpha: 0.93, strokeColor: 0xe98a68, strokeAlpha: 0.95,
    textX: 554, kickerY: 60, bodyY: 108, pageX: 554, pageY: 220,
    continueX: 916, continueY: 232, wrapWidth: 354,
    kickerSize: 22, bodySize: 17, kickerColor: "#ffd28a", bodyColor: "#fff2e7", pageColor: "#e6c5b5",
    fromX: 5, toX: -2, fromY: 0, toY: 0, fromScale: 2.04, toScale: 2,
    duration: 2100, ease: "Sine.InOut",
  },
  {
    texture: "opening-closure-pixel",
    panelX: 38, panelY: 382, panelWidth: 884, panelHeight: 136,
    panelColor: 0x111a2b, panelAlpha: 0.96, strokeColor: 0xe96c59, strokeAlpha: 1,
    textX: 68, kickerY: 395, bodyY: 438, pageX: 68, pageY: 499,
    continueX: 892, continueY: 502, wrapWidth: 812,
    kickerSize: 24, bodySize: 16, kickerColor: "#ff8876", bodyColor: "#fff3e8", pageColor: "#d9c3bd",
    fromX: 0, toX: 0, fromY: 5, toY: 0, fromScale: 2.02, toScale: 2,
    duration: 900, ease: "Quad.Out",
  },
  {
    texture: "opening-present-pixel",
    panelX: 600, panelY: 42, panelWidth: 320, panelHeight: 204,
    panelColor: 0x172b43, panelAlpha: 0.94, strokeColor: 0x8ecbd2, strokeAlpha: 0.9,
    textX: 622, kickerY: 62, bodyY: 108, pageX: 622, pageY: 220,
    continueX: 894, continueY: 229, wrapWidth: 274,
    kickerSize: 20, bodySize: 15, kickerColor: "#aee1df", bodyColor: "#fff5e9", pageColor: "#c0d9dc",
    fromX: -5, toX: 0, fromY: 0, toY: 0, fromScale: 2, toScale: 2.025,
    duration: 3000, ease: "Sine.InOut",
  },
  {
    texture: "opening-present-detail-pixel",
    panelX: 42, panelY: 366, panelWidth: 565, panelHeight: 158,
    panelColor: 0x20223c, panelAlpha: 0.95, strokeColor: 0xe96c59, strokeAlpha: 0.95,
    textX: 68, kickerY: 380, bodyY: 428, pageX: 68, pageY: 500,
    continueX: 585, continueY: 506, wrapWidth: 508,
    kickerSize: 22, bodySize: 17, kickerColor: "#ffb56f", bodyColor: "#fff3e8", pageColor: "#d8c6c0",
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
      .setAlpha(1);

    this.tweens.add({
      targets: this.backdrop,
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
