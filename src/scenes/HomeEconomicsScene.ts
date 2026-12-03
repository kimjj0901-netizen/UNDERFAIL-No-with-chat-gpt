import Phaser from "phaser";
import { GameInput } from "../input/GameInput";
import {
  HOME_ECONOMICS_HINT,
  HOME_ECONOMICS_STATIONS,
  type HomeEconomicsStationId,
} from "../data/homeEconomicsContent.ts";
import { GameSession, type PaprikaApproach } from "../state/GameSession";

type TargetId = HomeEconomicsStationId | "paprika" | "hint" | "return" | "classroomWing" | "practiceMeasure" | "practiceArrange" | "practicePresent";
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
type SolidArea = { x: number; y: number; width: number; height: number };

const PAPRIKA_CHOICES = [
  "실습을 도와주겠다고 말한다",
  "수업 설명을 듣는다",
  "요리 실력에 대해 질문한다",
  "다른 길로 가겠다고 밝힌다",
] as const;
const PAPRIKA_APPROACHES: readonly PaprikaApproach[] = ["help", "listen", "ask", "leave"];

export class HomeEconomicsScene extends Phaser.Scene {
  private x = 480;
  private y = 454;
  private controls!: GameInput;
  private player!: Phaser.GameObjects.Image;
  private prompt!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private targets: Target[] = [];
  private nearest?: Target;
  private dialogue?: Dialogue;
  private dialogueObjects: Phaser.GameObjects.GameObject[] = [];
  private readonly solidAreas: readonly SolidArea[] = [
    { x: 166, y: 246, width: 628, height: 76 },
    { x: 798, y: 250, width: 80, height: 72 },
  ];

  constructor() {
    super("HomeEconomicsScene");
  }

  create(): void {
    this.add.image(480, 270, "home-economics-room").setDisplaySize(960, 540).setDepth(0);
    this.drawStations();

    this.add.image(830, 282, "character-paprika-prototype")
      .setDisplaySize(106, 154)
      .setDepth(18);
    this.add.text(830, 196, "PAPRIKA [PROTOTYPE]", {
      fontFamily: "monospace",
      fontSize: "10px",
      color: "#8e4b3e",
      backgroundColor: "#f1ead7",
      padding: { x: 5, y: 3 },
    }).setOrigin(0.5).setDepth(19);

    const exitArt = this.add.graphics().setDepth(14);
    exitArt.fillStyle(0x1a2824, 1).fillRoundedRect(430, 92, 100, 126, 8);
    exitArt.lineStyle(3, 0xbba77f, 0.95).strokeRoundedRect(430, 92, 100, 126, 8);
    exitArt.fillStyle(0x52655e, 1).fillRoundedRect(441, 103, 78, 104, 4);
    exitArt.fillStyle(0xd9c28e, 1).fillCircle(508, 160, 4);
    this.add.text(480, 72, "연결 복도", {
      fontFamily: "'Noto Serif KR', serif", fontSize: "12px", color: "#f1ead7",
    }).setOrigin(0.5).setDepth(15);

    this.add.text(480, 28, "가정실 · 실습 준비대", {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "20px",
      color: "#f1ead7",
      stroke: "#24332f",
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(30);

    this.progressText = this.add.text(480, 68, "", {
      fontFamily: "monospace",
      fontSize: "11px",
      color: "#f0e3c7",
      backgroundColor: "#263b35",
      padding: { x: 9, y: 5 },
    }).setOrigin(0.5).setDepth(30);
    this.refreshProgress();

    this.player = this.add.image(this.x, this.y, "character-player")
      .setDisplaySize(42, 63)
      .setDepth(24);

    this.prompt = this.add.text(480, 490, "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "12px",
      color: "#ead5a7",
      backgroundColor: "#17241f",
      padding: { x: 10, y: 6 },
    }).setOrigin(0.5).setDepth(42);

    this.targets = [
      ...HOME_ECONOMICS_STATIONS.map((station) => ({
        id: station.id,
        label: station.label,
        x: station.x,
        y: station.y,
        radius: 86,
      })),
      { id: "paprika", label: "파프리카 선생님", x: 830, y: 362, radius: 96 },
      { id: "hint", label: "실습 안내 카드", x: 118, y: 330, radius: 82 },
      { id: "return", label: "일반 교실 복도로 돌아가기", x: 72, y: 454, radius: 80 },
      { id: "classroomWing", label: "연결 복도로 나가기", x: 480, y: 178, radius: 74 },
      ...(GameSession.get().inspectedObjects.includes("classroom-wing-arrival") ? [
        { id: "practiceMeasure" as const, label: "실습 눈금 표식", x: 258, y: 455, radius: 78 },
        { id: "practiceArrange" as const, label: "배치 표식", x: 480, y: 455, radius: 78 },
        { id: "practicePresent" as const, label: "마지막 제출 표식", x: 702, y: 455, radius: 78 },
      ] : []),
    ];

    this.controls = new GameInput(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.clearDialogue());
    this.updateNearest();

    const paprikaOutcome = GameSession.get().welfareEncounterResults.paprika;
    if (paprikaOutcome && GameSession.inspect(`paprika-boss-return:${paprikaOutcome}`)) {
      this.openDialogue("내레이션", paprikaOutcome === "peaceful"
        ? ["파프리카는 실습대 옆에서 조용히 자료를 정리하고 있다.", "이번에는 네가 스스로 선택할 수 있도록 통로를 열어 두었다."]
        : ["파프리카는 실습대 뒤편에서 잠시 숨을 고른다.", "서로의 이야기를 충분히 나누지 못한 채 대치가 끝났다."]);
    }

    if (!GameSession.inspect("home-economics-arrival")) {
      this.openDialogue("내레이션", [
        "가정실에는 오래된 목재 선반과 크림색 타일, 정리 중인 실습 준비대가 놓여 있다.",
        "준비대에는 조리법 대신 모양과 색으로 구분하는 작은 표식들이 놓여 있다.",
        "앞치마를 두른 교사에게 말을 걸거나, 안내 카드와 세 개의 준비 표식을 조사할 수 있다.",
      ]);
    }

    this.cameras.main.fadeIn(260, 0, 0, 0);
  }

  update(_time: number, delta: number): void {
    if (this.dialogue) {
      this.handleDialogue();
      return;
    }

    const speed = 184 * Math.min(delta, 40) / 1000;
    let dx = 0;
    let dy = 0;
    if (this.controls.isDown("LEFT")) dx -= 1;
    if (this.controls.isDown("RIGHT")) dx += 1;
    if (this.controls.isDown("UP")) dy -= 1;
    if (this.controls.isDown("DOWN")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy) || 1;
      dx = (dx / length) * speed;
      dy = (dy / length) * speed;
      this.moveAxis(dx, 0);
      this.moveAxis(0, dy);
      if (dx !== 0) this.player.setFlipX(dx < 0);
      this.player.setPosition(this.x, this.y);
    }

    this.updateNearest();
    if (this.controls.justPressed("INTERACT") || this.controls.justPressed("CONFIRM")) {
      this.interact();
    }
  }

  private moveAxis(dx: number, dy: number): void {
    const nextX = Phaser.Math.Clamp(this.x + dx, 42, 918);
    const nextY = Phaser.Math.Clamp(this.y + dy, 174, 480);
    const box = {
      left: nextX - 12,
      right: nextX + 12,
      top: nextY + 12,
      bottom: nextY + 29,
    };
    const blocked = this.solidAreas.some((area) =>
      box.right > area.x &&
      box.left < area.x + area.width &&
      box.bottom > area.y &&
      box.top < area.y + area.height
    );
    if (!blocked) {
      this.x = nextX;
      this.y = nextY;
    }
  }

  private drawStations(): void {
    for (let index = 0; index < HOME_ECONOMICS_STATIONS.length; index += 1) {
      const station = HOME_ECONOMICS_STATIONS[index];
      const graphic = this.add.graphics().setDepth(16);
      graphic.fillStyle(0x263b35, 0.96).fillRoundedRect(station.x - 62, 326, 124, 48, 7);
      graphic.lineStyle(2, 0xc5b184, 0.94).strokeRoundedRect(station.x - 62, 326, 124, 48, 7);
      graphic.fillStyle(0xe4d4b1, 0.18).fillCircle(station.x, 350, 15);
      graphic.lineStyle(2, 0xd9c28e, 0.88).strokeCircle(station.x, 350, 15);
      this.add.text(station.x, 389, station.label, {
        fontFamily: "'Noto Sans KR', sans-serif",
        fontSize: "12px",
        color: "#f1ead7",
        backgroundColor: "#31453e",
        padding: { x: 6, y: 3 },
      }).setOrigin(0.5).setDepth(17);
      this.add.text(station.x, 410, String(index + 1).padStart(2, "0"), {
        fontFamily: "monospace",
        fontSize: "9px",
        color: "#d9c28e",
      }).setOrigin(0.5).setDepth(17);
    }
  }

  private refreshProgress(): void {
    const state = GameSession.get();
    const count = state.homeEconomicsPuzzleStep;
    this.progressText.setText(
      state.homeEconomicsPuzzleSolved
        ? "준비대 정리 완료 · [PROTOTYPE]"
        : `실습 준비 진행 ${count}/3 · [PROTOTYPE]`
    );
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
    this.prompt.setText(nearest ? `E / Z / ENTER  ${nearest.label} 조사하기` : "");
  }

  private interact(): void {
    const target = this.nearest;
    if (!target) return;

    if (target.id === "practiceMeasure" || target.id === "practiceArrange" || target.id === "practicePresent") {
      this.usePaprikaPractice(target.id === "practiceMeasure" ? "measure" : target.id === "practiceArrange" ? "arrange" : "present");
      return;
    }

    if (target.id === "classroomWing") {
      if (!GameSession.get().homeEconomicsPuzzleSolved) {
        this.openDialogue("잠긴 연결문", [
          "문 옆의 작은 표식이 아직 희미하게 깜빡인다.",
          "실습 준비대의 순서를 완성해야 연결 통로가 열린다.",
        ]);
      } else {
        this.scene.start("ClassroomWingScene");
      }
      return;
    }

    if (target.id === "return") {
      this.openDialogue("가정실 출입문", [
        "일반 교실 구역으로 돌아갈 수 있다.",
        "실습 준비대의 진행 상황은 이번 실행 동안 유지된다.",
      ], ["복도로 돌아간다", "조금 더 둘러본다"], (choice) => {
        if (choice === 0) this.scene.start("GeneralClassroomScene");
      });
      return;
    }

    if (target.id === "hint") {
      const first = GameSession.inspect("home-economics-hint");
      this.openDialogue("실습 안내 카드", first
        ? [
            "카드에는 조리법 대신 세 가지 준비 표식의 순서가 적혀 있다.",
            HOME_ECONOMICS_HINT,
            "표식은 준비대 왼쪽부터 오른쪽에 놓여 있지만, 정답 순서는 카드에 적힌 설명을 따라야 한다.",
          ]
        : [
            "안내 카드에는 '나누기 → 균형 맞추기 → 제출하기'라는 순서가 적혀 있다.",
            "실습 준비대의 세 표식을 순서대로 조사하면 된다.",
          ]);
      return;
    }

    if (target.id === "paprika") {
      this.interactPaprika();
      return;
    }

    if (!GameSession.get().paprikaIntroduced) {
      this.openDialogue("실습 준비대", [
        "아직 준비대의 규칙을 듣지 못했다.",
        "먼저 파프리카 선생님에게 말을 걸어 실습 설명을 들어보자.",
      ]);
      return;
    }

    this.interactStation(target.id);
  }

  private interactPaprika(): void {
    const previousOutcome = GameSession.get().welfareEncounterResults.paprika;
    if (previousOutcome) {
      if (previousOutcome === "peaceful" && !GameSession.get().paprikaFriendshipEventSeen) {
        this.openDialogue("파프리카 · 수업 자료실 [PROTOTYPE]", [
          "파프리카는 수업 자료를 정리하다가 네게 자리를 권한다.",
          "“네가 무엇을 선택하든, 배운 것을 네 방식으로 써먹으면 되는 거야.”",
          "이 시간은 교사와 학생이 서로의 생각을 존중하는 짧은 친교 시간이다.",
        ], ["수업 자료를 함께 살핀다", "내 진로 이야기를 나눈다", "필요할 때 연락하기로 한다", "다음에 다시 온다"], (choice) => {
          if (choice === 0 || choice === 1) {
            GameSession.markPaprikaFriendshipEventSeen();
            this.openDialogue("파프리카", choice === 0
              ? ["그녀는 수업 자료의 구성과 학생마다 다른 배움의 속도를 이야기한다.", "파프리카는 다음 수업부터 설명을 조금 더 분명히 하겠다고 말한다."]
              : ["너는 네가 어떤 길을 선택하고 싶은지 이야기한다.", "파프리카는 정답을 대신 정해 줄 수는 없지만, 스스로 생각하는 과정을 응원한다고 답한다."]);
          } else if (choice === 2) {
            GameSession.markPaprikaFriendshipEventSeen();
            GameSession.markPaprikaContactExchanged();
            this.openDialogue("파프리카", [
              "파프리카는 학교 안에서 쓰는 개인 연락용 메모를 건넨다. [PROTOTYPE]",
              "“급한 일이 아니어도 괜찮아. 다만 수업 시간에는 수업에 집중하고, 필요할 때만 연락하렴.”",
            ]);
          }
        });
        return;
      }
      this.openDialogue("파프리카", previousOutcome === "peaceful"
        ? ["“네가 선택한 길을 응원할게. 수업 자료가 필요하면 언제든 살펴봐.”"]
        : ["“그날은 서로의 이야기를 충분히 나누지 못했지. 그래도 네가 직접 생각해 보길 바란다.”"]);
      return;
    }

    if (GameSession.get().paprikaPracticeSolved) {
      this.openDialogue("파프리카 · 실습 평가 [PROTOTYPE]", [
        "파프리카는 정리된 실습 표식을 보고 고개를 끄덕인다.",
        "“좋아. 이번엔 네가 무엇을 배웠는지 이야기해 보자.”",
      ], ["실습 평가를 시작한다", "조금 더 둘러본다"], (choice) => {
        if (choice === 0) this.scene.start("RegularEncounterScene", {
          enemyId: "paprika",
          returnScene: "HomeEconomicsScene",
          backgroundKey: "home-economics-room",
        });
      });
      return;
    }
    const firstMeeting = GameSession.meetPaprika();
    const previousApproach = GameSession.get().paprikaApproach;
    const firstLines = [
      "실습 준비대 앞에 서 있던 교사가 손에 든 표식 카드를 내려놓는다.",
      "“아하! 새로운 학생이구나. 가정실의 준비 과정은 꽤 체계적이지. 자, 내 수업부터 소개해 줄게!”",
      "그녀는 정리된 준비대를 자랑스럽게 가리키지만, 네가 어떻게 생각하는지도 궁금해하는 눈치다.",
    ];
    const repeatLines = [
      "파프리카는 준비대의 표식 카드를 다시 가지런히 놓는다.",
      previousApproach === "help"
        ? "“지난번에 도와주겠다고 했지? 그 말, 기억하고 있어.”"
        : previousApproach === "listen"
          ? "“설명을 잘 들어줬으니 이번엔 직접 살펴봐도 좋겠어!”"
          : previousApproach === "ask"
            ? "“내 실습 말이지? 흠흠, 궁금한 게 더 있으면 물어봐도 좋아.”"
            : previousApproach === "leave"
              ? "“다른 길을 찾는다고 했지. 그래도 이 준비대는 안전하게 정리하고 가렴.”"
              : "“실습 표식은 순서대로 확인하면 돼. 서두를 필요는 없어.”",
    ];

    this.openDialogue(
      "파프리카 · 가정 교사 [PROTOTYPE]",
      firstMeeting ? firstLines : repeatLines,
      PAPRIKA_CHOICES,
      (selected) => {
        const approach = PAPRIKA_APPROACHES[selected];
        if (!approach) return;
        GameSession.recordPaprikaApproach(approach);
        const responses: Record<PaprikaApproach, readonly string[]> = {
          help: [
            "“도와주겠다고? 좋아! 그럼 준비대의 표식을 함께 정리해 보자.”",
            "파프리카는 네게 세 가지 표식이 어떤 순서로 놓여야 하는지 찾아보라고 한다.",
          ],
          listen: [
            "“좋아, 설명을 듣겠다는 태도는 훌륭하지!”",
            "그녀는 준비 표식을 차례대로 확인하면 된다고 말한다. 자세한 단서는 안내 카드에 있다.",
          ],
          ask: [
            "“내 실력 말이야? 물론 자신 있지!”",
            "파프리카는 표식들이 올바른 순서로 놓이면 준비대가 반응한다고 설명한다.",
          ],
          leave: [
            "“다른 길로 가고 싶다는 건 알겠어. 그래도 이 실습 구역은 정리하고 지나가렴.”",
            "그녀는 길을 완전히 막지는 않지만, 준비대의 순서를 확인해 달라고 부탁한다.",
          ],
        };
        this.openDialogue("파프리카", responses[approach]);
      }
    );
  }

  private usePaprikaPractice(stationId: "measure" | "arrange" | "present"): void {
    const result = GameSession.usePaprikaPracticeStation(stationId);
    const state = GameSession.get();
    if (result === "already-solved") {
      this.openDialogue("가정실 후속 실습", ["추가 실습 표식은 이미 정리되어 있다."]);
    } else if (result === "incorrect") {
      this.openDialogue("가정실 후속 실습", state.paprikaPracticeMistakes >= 2
        ? ["표식이 흔들리다 다시 제자리에 놓였다.", "[힌트] 먼저 눈금을 확인하고, 모양을 맞춘 다음, 결과를 제출하자."]
        : ["표식들이 서로 다른 순서로 빛난다.", "파프리카가 남긴 메모를 다시 살펴보자."]);
    } else if (result === "advanced") {
      this.openDialogue("가정실 후속 실습", ["마법 눈금이 일정하게 맞춰졌다.", "다음 표식을 살펴보자."]);
    } else if (result === "solved") {
      this.openDialogue("가정실 후속 실습", [
        "세 장의 표식 카드가 안정적으로 정렬되었다.",
        "실습대 위의 마법 장치가 조용해졌다. [PROTOTYPE]",
        "파프리카는 이번에는 네가 스스로 규칙을 찾아낸 점을 인정한다.",
      ]);
    }
  }

  private interactStation(stationId: HomeEconomicsStationId): void {
    const station = HOME_ECONOMICS_STATIONS.find((entry) => entry.id === stationId);
    if (!station) return;
    const result = GameSession.useHomeEconomicsStation(stationId);
    this.refreshProgress();

    if (result === "already-solved") {
      this.openDialogue("실습 준비대", [
        "세 가지 표식은 이미 올바른 순서로 정리되어 있다.",
        "열린 통로를 통해 가정실 밖으로 돌아갈 수 있다.",
      ]);
      return;
    }

    if (result === "incorrect") {
      const mistakes = GameSession.get().homeEconomicsPuzzleMistakes;
      this.openDialogue("실습 준비대", mistakes >= 2
        ? [
            "표식이 잠깐 흐려졌다가 원래 자리로 돌아왔다.",
            `[힌트] ${HOME_ECONOMICS_HINT}`,
          ]
        : [
            "표식이 맞지 않는 순서로 반응했다. 아직 준비대가 열리지 않는다.",
            "안내 카드를 조사하거나 다른 표식부터 살펴보자.",
          ]);
      return;
    }

    if (result === "advanced") {
      const nextStation = HOME_ECONOMICS_STATIONS[GameSession.get().homeEconomicsPuzzleStep];
      this.openDialogue("실습 준비대", [
        station.success,
        nextStation
          ? `다음에는 '${nextStation.label}'을 확인해야 할 것 같다.`
          : "준비대가 마지막 반응을 기다리고 있다.",
      ]);
      return;
    }

    if (result === "solved") {
      this.openDialogue("실습 준비대", [
        station.success,
        "세 표식이 차례대로 빛나자 문 옆의 잠금 표시가 풀렸다.",
        "파프리카는 조금 놀란 듯하다. “오호, 생각보다 꼼꼼하네!”",
      ]);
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
        const callback = dialogue.onChoice;
        this.clearDialogue();
        callback?.(selected);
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
    panel.fillStyle(0x13231f, 0.98).fillRoundedRect(40, 308, 880, 206, 12);
    panel.lineStyle(2, 0xbba77f, 0.98).strokeRoundedRect(40, 308, 880, 206, 12);
    panel.lineStyle(1, 0x758476, 0.68).strokeRoundedRect(50, 318, 860, 186, 8);
    this.dialogueObjects.push(panel);

    this.dialogueObjects.push(this.add.text(70, 326, dialogue.speaker, {
      fontFamily: "'Noto Serif KR', serif",
      fontSize: "15px",
      color: "#e4c98d",
      fontStyle: "bold",
    }).setDepth(51));

    this.dialogueObjects.push(this.add.text(70, 354, dialogue.lines[dialogue.page] ?? "", {
      fontFamily: "'Noto Sans KR', sans-serif",
      fontSize: "13px",
      color: "#f1ead7",
      wordWrap: { width: 810 },
      lineSpacing: 4,
    }).setDepth(51));

    if (dialogue.choices?.length) {
      dialogue.choices.forEach((choice, index) => {
        this.dialogueObjects.push(this.add.text(82, 416 + index * 20,
          (index === dialogue.choiceIndex ? "▶ " : "  ") + choice, {
            fontFamily: "'Noto Sans KR', sans-serif",
            fontSize: "12px",
            color: index === dialogue.choiceIndex ? "#eed394" : "#bac4b8",
          }).setDepth(51));
      });
      this.dialogueObjects.push(this.add.text(886, 492, "↑↓ 선택 · Z / ENTER 확정 · X 취소", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: "#b1bdaf",
      }).setOrigin(1, 0.5).setDepth(51));
    } else {
      this.dialogueObjects.push(this.add.text(886, 492, "Z / ENTER 다음 · X 닫기", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: "#b1bdaf",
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
