import { PROTOTYPE_SNACK_STAND } from "../data/prototypeSnackContent.ts";

export type PaprikaApproach = "help" | "listen" | "ask" | "leave";
export type ClassroomTechStation = "power" | "reflect" | "resonance";
export type PaprikaPracticeStation = "measure" | "arrange" | "present";
export type PotatiedApproach = "admire" | "concern" | "tease" | "ask";
export type OldWingStage = "bridge" | "waterfall" | "chase" | "riverbank" | "raft" | "upperLanding";

export interface GameSessionState {
  playerName: string;
  hp: number;
  maxHp: number;
  hasWarmTea: boolean;
  warmTeaUsed: boolean;
  inspectedObjects: string[];
  domitoriellIntroduced: boolean;
  domitoriellPeaceResolved: boolean;
  determinationCount: number;
  bullyRescued: boolean;
  bullyHits: number;
  openingPrologueViewed: boolean;
  bullyEncountered: boolean;
  openingRescued: boolean;
  proggithubTutorialDone: boolean;
  secondRankFled: boolean;
  domitoriellFollowUpPending: boolean;
  welfareEncounterResults: Record<string, "peaceful" | "withdrew">;
  welfareHallPuzzleStep: number;
  welfareHallPuzzleSolved: boolean;
  welfareHallPuzzleMistakes: number;
  welfarePhoneCallCount: number;
  welfareIdleCallSeen: boolean;
  proggithubSkippedLines: number;
  proggithubGuideHidden: boolean;
  nerdstablookResolved: boolean;
  nerdstablookFriendly: boolean;
  /** Temporary M2B test economy; not a canonical world rule. */
  prototypeCredits: number;
  inventory: Record<string, number>;
  prototypeSnackStandVisited: boolean;
  domitoriellLivingSpaceVisited: boolean;
  domitoriellLivingSpaceRested: boolean;
  domitoriellFightCommandUsed: boolean;
  welfareRoomReturnedAfterDeparture: boolean;
  welfareRoomReturnVisitPending: boolean;
  /** [PROTOTYPE] Paprika response; not a relationship/affection score. */
  paprikaIntroduced: boolean;
  paprikaApproach: PaprikaApproach | null;
  /** [PROTOTYPE] Home-economics sequence puzzle progress. */
  homeEconomicsPuzzleStep: number;
  homeEconomicsPuzzleMistakes: number;
  homeEconomicsPuzzleSolved: boolean;
  /** [PROTOTYPE] SANZ connection-room puzzle. */
  classroomTechPuzzleStep: number;
  classroomTechPuzzleMistakes: number;
  classroomTechPuzzleSolved: boolean;
  /** [PROTOTYPE] Paper-ball mini-game. */
  classroomPaperBallBestScore: number;
  classroomPaperBallAttempts: number;
  classroomPaperBallRewardClaimed: boolean;
  /** [PROTOTYPE] Paprika's later practice puzzle and non-romantic class event. */
  paprikaPracticeStep: number;
  paprikaPracticeMistakes: number;
  paprikaPracticeSolved: boolean;
  paprikaFriendshipEventSeen: boolean;
  reactivePropTouchCount: number;
  reactivePropCalmed: boolean;
  classroomTilePuzzleStep: number;
  classroomTilePuzzleMistakes: number;
  classroomTilePuzzleSolved: boolean;
  classroomSecretRoomVisited: boolean;
  paprikaContactExchanged: boolean;
  paprikaContactCount: number;
  oldWingStage: OldWingStage;
  oldWingStudentItemObtained: boolean;
  oldWingSanzVisited: boolean;
  chamberFirstSeen: boolean;
  potatiedMet: boolean;
  potatiedApproach: PotatiedApproach | null;
  firstChaseGateStep: number;
  firstChaseComplete: boolean;
  echoFlowerHeard: boolean;
  oldWingRaftDestination: string | null;
  /** [PROTOTYPE] Waterfall events 3.6–3.40 progress and local choices. */
  waterfallProgress: number;
  waterfallSequenceProgress: Record<string, number>;
  waterfallSequenceMistakes: Record<string, number>;
  waterfallSecondChaseStep: number;
  waterfallFinalChaseStep: number;
  waterfallTopRankReflections: number;
  waterfallFlags: string[];
  waterfallFlagCounts: Record<string, number>;
}

const initialState = (): GameSessionState => ({
  playerName: "",
  hp: 12,
  maxHp: 12,
  hasWarmTea: false,
  warmTeaUsed: false,
  inspectedObjects: [],
  domitoriellIntroduced: false,
  domitoriellPeaceResolved: false,
  determinationCount: 0,
  bullyRescued: false,
  bullyHits: 0,
  openingPrologueViewed: false,
  bullyEncountered: false,
  openingRescued: false,
  proggithubTutorialDone: false,
  secondRankFled: false,
  domitoriellFollowUpPending: false,
  welfareEncounterResults: {},
  welfareHallPuzzleStep: 0,
  welfareHallPuzzleSolved: false,
  welfareHallPuzzleMistakes: 0,
  welfarePhoneCallCount: 0,
  welfareIdleCallSeen: false,
  proggithubSkippedLines: 0,
  proggithubGuideHidden: false,
  nerdstablookResolved: false,
  nerdstablookFriendly: false,
  prototypeCredits: PROTOTYPE_SNACK_STAND.startingCredits,
  inventory: {},
  prototypeSnackStandVisited: false,
  domitoriellLivingSpaceVisited: false,
  domitoriellLivingSpaceRested: false,
  domitoriellFightCommandUsed: false,
  welfareRoomReturnedAfterDeparture: false,
  welfareRoomReturnVisitPending: false,
  paprikaIntroduced: false,
  paprikaApproach: null,
  homeEconomicsPuzzleStep: 0,
  homeEconomicsPuzzleMistakes: 0,
  homeEconomicsPuzzleSolved: false,
  classroomTechPuzzleStep: 0,
  classroomTechPuzzleMistakes: 0,
  classroomTechPuzzleSolved: false,
  classroomPaperBallBestScore: 0,
  classroomPaperBallAttempts: 0,
  classroomPaperBallRewardClaimed: false,
  paprikaPracticeStep: 0,
  paprikaPracticeMistakes: 0,
  paprikaPracticeSolved: false,
  paprikaFriendshipEventSeen: false,
  reactivePropTouchCount: 0,
  reactivePropCalmed: false,
  classroomTilePuzzleStep: 0,
  classroomTilePuzzleMistakes: 0,
  classroomTilePuzzleSolved: false,
  classroomSecretRoomVisited: false,
  paprikaContactExchanged: false,
  paprikaContactCount: 0,
  oldWingStage: "bridge",
  oldWingStudentItemObtained: false,
  oldWingSanzVisited: false,
  chamberFirstSeen: false,
  potatiedMet: false,
  potatiedApproach: null,
  firstChaseGateStep: 0,
  firstChaseComplete: false,
  echoFlowerHeard: false,
  oldWingRaftDestination: null,
  waterfallProgress: 6,
  waterfallSequenceProgress: {},
  waterfallSequenceMistakes: {},
  waterfallSecondChaseStep: 0,
  waterfallFinalChaseStep: 0,
  waterfallTopRankReflections: 0,
  waterfallFlags: [],
  waterfallFlagCounts: {},
});

let state = initialState();

export const GameSession = {
  get(): GameSessionState {
    return state;
  },

  startNew(playerName: string): void {
    state = { ...initialState(), playerName: playerName.trim() };
  },

  hasItem(itemId: string, quantity = 1): boolean {
    if (!itemId.trim() || !Number.isSafeInteger(quantity) || quantity <= 0) return false;
    return (state.inventory[itemId] ?? 0) >= quantity;
  },

  addItem(itemId: string, quantity = 1): boolean {
    if (!itemId.trim() || !Number.isSafeInteger(quantity) || quantity <= 0) return false;
    const nextQuantity = (state.inventory[itemId] ?? 0) + quantity;
    if (!Number.isSafeInteger(nextQuantity)) return false;
    state.inventory[itemId] = nextQuantity;
    return true;
  },

  removeItem(itemId: string, quantity = 1): boolean {
    if (!itemId.trim() || !Number.isSafeInteger(quantity) || quantity <= 0) return false;
    const currentQuantity = state.inventory[itemId] ?? 0;
    if (currentQuantity < quantity) return false;
    const nextQuantity = currentQuantity - quantity;
    if (nextQuantity === 0) delete state.inventory[itemId];
    else state.inventory[itemId] = nextQuantity;
    return true;
  },

  purchasePrototypeItem(
    itemId: string,
    price: number,
  ): "purchased" | "insufficient-funds" | "invalid-price" | "invalid-item" {
    if (!Number.isSafeInteger(price) || price < 0) return "invalid-price";
    if (!itemId.trim()) return "invalid-item";

    const nextQuantity = (state.inventory[itemId] ?? 0) + 1;
    if (!Number.isSafeInteger(nextQuantity)) return "invalid-item";
    if (state.prototypeCredits < price) return "insufficient-funds";

    // Validate all conditions before mutating either balance or inventory.
    state.prototypeCredits -= price;
    state.inventory[itemId] = nextQuantity;
    return "purchased";
  },

  markPrototypeSnackStandVisited(): void {
    state.prototypeSnackStandVisited = true;
  },

  /** Returns true only on the first visit to this prototype living space. */
  enterDomitoriellLivingSpace(): boolean {
    const firstVisit = !state.domitoriellLivingSpaceVisited;
    state.domitoriellLivingSpaceVisited = true;
    return firstVisit;
  },

  /** [PROTOTYPE] One optional rest restores HP; this does not define canon. */
  restAtDomitoriellLivingSpace(): number {
    if (state.domitoriellLivingSpaceRested) return 0;
    const restored = Math.max(0, state.maxHp - state.hp);
    state.hp = state.maxHp;
    state.domitoriellLivingSpaceRested = true;
    return restored;
  },

  markDomitoriellFightCommandUsed(): void {
    state.domitoriellFightCommandUsed = true;
  },

  markWelfareRoomReturnedAfterDeparture(): void {
    state.welfareRoomReturnedAfterDeparture = true;
    state.welfareRoomReturnVisitPending = true;
  },

  consumeWelfareRoomReturnVisit(): boolean {
    if (!state.welfareRoomReturnVisitPending) return false;
    state.welfareRoomReturnVisitPending = false;
    return true;
  },

  inspect(id: string): boolean {
    if (state.inspectedObjects.includes(id)) return false;
    state.inspectedObjects.push(id);
    return true;
  },

  acquireWarmTea(): boolean {
    if (state.hasWarmTea || state.warmTeaUsed) return false;
    state.hasWarmTea = true;
    return true;
  },

  useWarmTea(): boolean {
    if (!state.hasWarmTea || state.warmTeaUsed) return false;
    state.warmTeaUsed = true;
    state.hasWarmTea = false;
    state.hp = Math.min(state.maxHp, state.hp + 5);
    return true;
  },

  expressDetermination(): number {
    state.determinationCount += 1;
    return state.determinationCount;
  },

  resolveDomitoriellPeacefully(): void {
    state.domitoriellPeaceResolved = true;
  },

  markPrologueViewed(): void {
    state.openingPrologueViewed = true;
  },

  markBullyEncountered(): void {
    state.bullyEncountered = true;
  },

  completeOpeningRescue(): void {
    state.bullyRescued = true;
    state.openingRescued = true;
  },

  markProggithubTutorialDone(): void {
    state.proggithubTutorialDone = true;
  },

  markSecondRankFled(): void {
    state.secondRankFled = true;
    state.domitoriellFollowUpPending = true;
  },

  consumeDomitoriellFollowUp(): boolean {
    if (!state.domitoriellFollowUpPending) return false;
    state.domitoriellFollowUpPending = false;
    return true;
  },

  recordWelfareEncounter(id: string, outcome: "peaceful" | "withdrew"): void {
    state.welfareEncounterResults[id] = outcome;
  },

  advanceWelfareHallPuzzle(): number {
    if (state.welfareHallPuzzleSolved) return state.welfareHallPuzzleStep;
    state.welfareHallPuzzleStep = Math.min(3, state.welfareHallPuzzleStep + 1);
    if (state.welfareHallPuzzleStep >= 3) state.welfareHallPuzzleSolved = true;
    return state.welfareHallPuzzleStep;
  },

  resetWelfareHallPuzzle(): void {
    state.welfareHallPuzzleStep = 0;
    state.welfareHallPuzzleMistakes += 1;
  },

  recordWelfarePhoneCall(): number {
    state.welfarePhoneCallCount += 1;
    return state.welfarePhoneCallCount;
  },

  markWelfareIdleCallSeen(): void {
    state.welfareIdleCallSeen = true;
  },

  recordProggithubDialogueSkip(remainingLines: number): boolean {
    // [제안/PROTOTYPE] The skip threshold is not a canon rule from the source index.
    if (remainingLines > 0) state.proggithubSkippedLines += remainingLines;
    if (state.proggithubSkippedLines >= 3) state.proggithubGuideHidden = true;
    return state.proggithubGuideHidden;
  },

  resolveNerdstablook(friendly: boolean): void {
    state.nerdstablookResolved = true;
    state.nerdstablookFriendly = friendly;
  },

  /** [PROTOTYPE] Returns true on the first meeting with Paprika in this run. */
  meetPaprika(): boolean {
    const firstMeeting = !state.paprikaIntroduced;
    state.paprikaIntroduced = true;
    return firstMeeting;
  },

  /** [PROTOTYPE] Stores the player's approach without inventing an affinity score. */
  recordPaprikaApproach(approach: PaprikaApproach): void {
    state.paprikaApproach = approach;
  },

  /** [PROTOTYPE] A safe ordering puzzle made from abstract preparation markers. */
  useHomeEconomicsStation(
    stationId: string,
  ): "advanced" | "solved" | "incorrect" | "already-solved" | "invalid-station" {
    const order = ["sort", "balance", "present"] as const;
    if (!order.includes(stationId as (typeof order)[number])) return "invalid-station";
    if (state.homeEconomicsPuzzleSolved) return "already-solved";

    const expected = order[state.homeEconomicsPuzzleStep];
    if (stationId !== expected) {
      state.homeEconomicsPuzzleMistakes += 1;
      return "incorrect";
    }
    state.homeEconomicsPuzzleStep += 1;
    if (state.homeEconomicsPuzzleStep >= order.length) {
      state.homeEconomicsPuzzleStep = order.length;
      state.homeEconomicsPuzzleSolved = true;
      return "solved";
    }
    return "advanced";
  },

  /** [PROTOTYPE] Light → reflection → resonance order. */
  useClassroomTechStation(stationId: string):
    "advanced" | "solved" | "incorrect" | "already-solved" | "invalid-station" {
    const order: readonly ClassroomTechStation[] = ["power", "reflect", "resonance"];
    if (!order.includes(stationId as ClassroomTechStation)) return "invalid-station";
    if (state.classroomTechPuzzleSolved) return "already-solved";
    if (stationId !== order[state.classroomTechPuzzleStep]) {
      state.classroomTechPuzzleMistakes += 1;
      return "incorrect";
    }
    state.classroomTechPuzzleStep += 1;
    if (state.classroomTechPuzzleStep >= order.length) {
      state.classroomTechPuzzleStep = order.length;
      state.classroomTechPuzzleSolved = true;
      return "solved";
    }
    return "advanced";
  },

  recordClassroomPaperBallResult(score: number): boolean {
    if (!Number.isSafeInteger(score) || score < 0 || score > 3) return false;
    state.classroomPaperBallAttempts += 1;
    state.classroomPaperBallBestScore = Math.max(state.classroomPaperBallBestScore, score);
    return true;
  },

  claimClassroomPaperBallReward(): boolean {
    if (state.classroomPaperBallRewardClaimed || state.classroomPaperBallBestScore < 2) return false;
    const nextCredits = state.prototypeCredits + 2;
    if (!Number.isSafeInteger(nextCredits)) return false;
    state.prototypeCredits = nextCredits;
    state.classroomPaperBallRewardClaimed = true;
    return true;
  },

  usePaprikaPracticeStation(stationId: string):
    "advanced" | "solved" | "incorrect" | "already-solved" | "invalid-station" {
    const order: readonly PaprikaPracticeStation[] = ["measure", "arrange", "present"];
    if (!order.includes(stationId as PaprikaPracticeStation)) return "invalid-station";
    if (state.paprikaPracticeSolved) return "already-solved";
    if (stationId !== order[state.paprikaPracticeStep]) {
      state.paprikaPracticeMistakes += 1;
      return "incorrect";
    }
    state.paprikaPracticeStep += 1;
    if (state.paprikaPracticeStep >= order.length) {
      state.paprikaPracticeStep = order.length;
      state.paprikaPracticeSolved = true;
      return "solved";
    }
    return "advanced";
  },

  markPaprikaFriendshipEventSeen(): boolean {
    if (state.paprikaFriendshipEventSeen) return false;
    state.paprikaFriendshipEventSeen = true;
    return true;
  },

  recordReactivePropAction(action: "touch" | "pause" | "distance"):
    "lively" | "overexcited" | "settled" {
    if (state.reactivePropCalmed) return "settled";
    if (action === "touch") {
      state.reactivePropTouchCount = Math.min(3, state.reactivePropTouchCount + 1);
      return state.reactivePropTouchCount >= 3 ? "overexcited" : "lively";
    }
    if (state.reactivePropTouchCount >= 2) {
      state.reactivePropCalmed = true;
      return "settled";
    }
    return "lively";
  },

  advanceClassroomTile(x: number, y: number):
    "advanced" | "solved" | "incorrect" | "already-solved" | "invalid-tile" {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 2 || y < 0 || y > 2) return "invalid-tile";
    if (state.classroomTilePuzzleSolved) return "already-solved";
    const route = [[0,2],[1,2],[1,1],[2,1],[2,0]] as const;
    const expected = route[state.classroomTilePuzzleStep];
    if (!expected || expected[0] !== x || expected[1] !== y) {
      state.classroomTilePuzzleMistakes += 1;
      state.classroomTilePuzzleStep = 0;
      return "incorrect";
    }
    state.classroomTilePuzzleStep += 1;
    if (state.classroomTilePuzzleStep >= route.length) {
      state.classroomTilePuzzleStep = route.length;
      state.classroomTilePuzzleSolved = true;
      return "solved";
    }
    return "advanced";
  },

  markClassroomSecretRoomVisited(): boolean {
    if (state.classroomSecretRoomVisited) return false;
    state.classroomSecretRoomVisited = true;
    return true;
  },

  markPaprikaContactExchanged(): boolean {
    if (state.paprikaContactExchanged) return false;
    state.paprikaContactExchanged = true;
    return true;
  },

  recordPaprikaContact(): number {
    if (!state.paprikaContactExchanged) return 0;
    state.paprikaContactCount += 1;
    return state.paprikaContactCount;
  },

  setOldWingStage(stage: OldWingStage): void {
    state.oldWingStage = stage;
  },

  markOldWingStudentItemObtained(): boolean {
    if (state.oldWingStudentItemObtained) return false;
    state.oldWingStudentItemObtained = true;
    return true;
  },

  markOldWingSanzVisited(): boolean {
    const firstVisit = !state.oldWingSanzVisited;
    state.oldWingSanzVisited = true;
    return firstVisit;
  },

  markChamberFirstSeen(): boolean {
    if (state.chamberFirstSeen) return false;
    state.chamberFirstSeen = true;
    return true;
  },

  meetPotatied(approach: PotatiedApproach): boolean {
    const firstMeeting = !state.potatiedMet;
    state.potatiedMet = true;
    state.potatiedApproach = approach;
    return firstMeeting;
  },

  advanceFirstChaseGate(gateIndex: number): boolean {
    if (!Number.isInteger(gateIndex) || gateIndex < 0 || gateIndex > 2) return false;
    if (state.firstChaseComplete || gateIndex !== state.firstChaseGateStep) return false;
    state.firstChaseGateStep += 1;
    if (state.firstChaseGateStep >= 3) state.firstChaseComplete = true;
    return true;
  },

  markEchoFlowerHeard(): boolean {
    if (state.echoFlowerHeard) return false;
    state.echoFlowerHeard = true;
    return true;
  },

  /** [PROTOTYPE] Advance documented waterfall events in order; event 3.40 is the end. */
  advanceWaterfallEvent(eventId: number): boolean {
    if (!Number.isInteger(eventId) || eventId < 6 || eventId >= 40) return false;
    if (state.waterfallProgress !== eventId) return false;
    state.waterfallProgress = eventId + 1;
    return true;
  },

  markWaterfallFlag(flag: string): boolean {
    const key = flag.trim();
    if (!key || key.length > 100 || state.waterfallFlags.includes(key)) return false;
    state.waterfallFlags.push(key);
    return true;
  },

  hasWaterfallFlag(flag: string): boolean {
    return state.waterfallFlags.includes(flag);
  },

  getWaterfallFlagCount(flag: string): number {
    return state.waterfallFlagCounts[flag] ?? 0;
  },

  setWaterfallFlagCount(flag: string, count: number): boolean {
    if (!flag.trim() || !Number.isSafeInteger(count) || count < 0) return false;
    state.waterfallFlagCounts[flag] = count;
    return true;
  },

  useWaterfallSequence(
    sequenceId: string,
    marker: number,
  ): "advanced" | "solved" | "incorrect" | "already-solved" | "invalid-sequence" {
    const sequences: Record<string, number[]> = {
      seed: [1, 2, 0],
      piano: [0, 2, 1, 3],
      singer: [0, 1],
      final: [1, 0, 2],
      maze: [1, 2, 0, 3],
    };
    const order = sequences[sequenceId];
    if (!order || !Number.isInteger(marker) || marker < 0 || marker > 3) return "invalid-sequence";
    const current = state.waterfallSequenceProgress[sequenceId] ?? 0;
    if (current >= order.length) return "already-solved";
    if (order[current] !== marker) {
      state.waterfallSequenceProgress[sequenceId] = 0;
      state.waterfallSequenceMistakes[sequenceId] = (state.waterfallSequenceMistakes[sequenceId] ?? 0) + 1;
      return "incorrect";
    }
    const next = current + 1;
    state.waterfallSequenceProgress[sequenceId] = next;
    return next >= order.length ? "solved" : "advanced";
  },

  advanceWaterfallChase(kind: "second" | "final", gateIndex: number): boolean {
    if (!Number.isInteger(gateIndex) || gateIndex < 0 || gateIndex > 2) return false;
    const current = kind === "second" ? state.waterfallSecondChaseStep : state.waterfallFinalChaseStep;
    if (current !== gateIndex || current >= 3) return false;
    if (kind === "second") state.waterfallSecondChaseStep += 1;
    else state.waterfallFinalChaseStep += 1;
    return true;
  },

  recordWaterfallReflection(): number {
    state.waterfallTopRankReflections = Math.min(2, state.waterfallTopRankReflections + 1);
    return state.waterfallTopRankReflections;
  },

  markWaterfallChamberBossStarted(): boolean {
    return this.markWaterfallFlag("chamber-boss-started");
  },

  boardOldWingRaft(destination: string): boolean {
    if (!destination.trim()) return false;
    state.oldWingRaftDestination = destination.trim();
    state.oldWingStage = "raft";
    return true;
  },
};
