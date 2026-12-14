import Phaser from "phaser";
import { Atmosphere } from "../audio/Atmosphere";
import { GameSession } from "../state/GameSession";

export class NameEntryScene extends Phaser.Scene {
  private submitted = false;
  private nameInput?: HTMLInputElement;
  private domObject?: Phaser.GameObjects.DOMElement;
  private errorText?: Phaser.GameObjects.Text;

  constructor() {
    super("NameEntryScene");
  }

  create(): void {
    this.add.image(480, 270, "underfail-name-entry-pixel")
      .setDisplaySize(960, 540)
      .setDepth(0);
    this.add.rectangle(480, 295, 620, 370, 0x101d30, 0.92)
      .setStrokeStyle(3, 0x8ecbd2, 0.96).setDepth(1);
    this.add.rectangle(480, 119, 620, 5, 0xe96c59, 1).setDepth(2);

    this.add.text(480, 148, "이름을 적어 주세요", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "29px",
      color: "#fff5e9",
      fontStyle: "bold",
    }).setOrigin(0.5).setDepth(2);

    this.add.text(480, 199, "이 이야기에서 당신을 부를 이름입니다.", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "15px",
      color: "#b9d3dc",
    }).setOrigin(0.5).setDepth(2);

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 12;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = "이름 입력";
    input.setAttribute("aria-label", "주인공 이름");
    input.className = "underfail-name-input";
    this.nameInput = input;
    this.domObject = this.add.dom(480, 295, input).setDepth(3);
    input.focus();

    const submit = this.add.text(480, 378, "이 이름으로 시작  ▶", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "17px",
      color: "#fff0dc",
      fontStyle: "bold",
    }).setOrigin(0.5).setDepth(3).setInteractive({ useHandCursor: true });

    this.add.rectangle(480, 404, 198, 2, 0xe96c59, 0.95).setDepth(3);
    submit.on("pointerdown", () => this.submitName());
    input.addEventListener("keydown", this.handleInputKey);
    input.addEventListener("input", this.handleInputEdit);

    this.add.text(480, 444, "ENTER로 확정", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#b9d3dc",
    }).setOrigin(0.5).setDepth(3);

    this.errorText = this.add.text(480, 462, "", {
      fontFamily: "'Noto Sans KR', 'Malgun Gothic', sans-serif",
      fontSize: "13px",
      color: "#9b4d43",
    }).setOrigin(0.5).setDepth(4);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      input.removeEventListener("keydown", this.handleInputKey);
      input.removeEventListener("input", this.handleInputEdit);
      this.domObject?.destroy();
      this.nameInput = undefined;
      this.domObject = undefined;
    });
  }

  private handleInputEdit = (): void => {
    this.errorText?.setText("");
  };

  private handleInputKey = (event: KeyboardEvent): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      this.submitName();
    }
  };

  private submitName(): void {
    if (this.submitted) return;
    const name = this.nameInput?.value.trim() ?? "";
    if (!name) {
      this.errorText?.setText("이름을 입력해 주세요.");
      this.nameInput?.focus();
      return;
    }

    this.submitted = true;
    Atmosphere.cue("paper");
    GameSession.startNew(name);
    this.cameras.main.fadeOut(240, 48, 52, 45);
    this.time.delayedCall(260, () => this.scene.start("PrologueScene"));
  }
}
