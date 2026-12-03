import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import { GameSession } from "../src/state/GameSession.ts";
import { PROTOTYPE_SNACK_STAND } from "../src/data/prototypeSnackContent.ts";
import { WELFARE_REGULAR_ENCOUNTERS } from "../src/data/welfareEncounterContent.ts";

beforeEach(() => {
  GameSession.startNew("  테스트 플레이어  ");
});

test("new game initializes and resets prototype currency and inventory", () => {
  assert.equal(GameSession.get().playerName, "테스트 플레이어");
  assert.equal(GameSession.get().prototypeCredits, PROTOTYPE_SNACK_STAND.startingCredits);
  assert.deepEqual(GameSession.get().inventory, {});
  assert.equal(GameSession.get().prototypeSnackStandVisited, false);

  GameSession.addItem(PROTOTYPE_SNACK_STAND.itemId, 2);
  GameSession.markPrototypeSnackStandVisited();
  GameSession.startNew("다음 플레이어");

  assert.equal(GameSession.get().prototypeCredits, PROTOTYPE_SNACK_STAND.startingCredits);
  assert.deepEqual(GameSession.get().inventory, {});
  assert.equal(GameSession.get().prototypeSnackStandVisited, false);
});

test("inventory supports add, has, and remove with safe quantity checks", () => {
  const itemId = PROTOTYPE_SNACK_STAND.itemId;

  assert.equal(GameSession.addItem(itemId, 2), true);
  assert.equal(GameSession.hasItem(itemId), true);
  assert.equal(GameSession.hasItem(itemId, 2), true);
  assert.equal(GameSession.hasItem(itemId, 3), false);
  assert.equal(GameSession.addItem(itemId, 0), false);
  assert.equal(GameSession.addItem(itemId, -1), false);
  assert.equal(GameSession.addItem(itemId, 1.5), false);

  assert.equal(GameSession.removeItem(itemId, 1), true);
  assert.equal(GameSession.hasItem(itemId, 2), false);
  assert.equal(GameSession.removeItem(itemId, 2), false);
  assert.equal(GameSession.removeItem(itemId, 1), true);
  assert.equal(GameSession.get().inventory[itemId], undefined);
});

test("prototype purchase changes currency and inventory together", () => {
  const itemId = PROTOTYPE_SNACK_STAND.itemId;
  const result = GameSession.purchasePrototypeItem(itemId, PROTOTYPE_SNACK_STAND.price);

  assert.equal(result, "purchased");
  assert.equal(GameSession.get().prototypeCredits, 3);
  assert.equal(GameSession.hasItem(itemId), true);
});

test("insufficient-funds purchase leaves both currency and inventory unchanged", () => {
  const itemId = PROTOTYPE_SNACK_STAND.itemId;
  GameSession.purchasePrototypeItem(itemId, PROTOTYPE_SNACK_STAND.price);

  const creditsBefore = GameSession.get().prototypeCredits;
  const quantityBefore = GameSession.get().inventory[itemId];

  assert.equal(GameSession.purchasePrototypeItem(itemId, PROTOTYPE_SNACK_STAND.price), "insufficient-funds");
  assert.equal(GameSession.get().prototypeCredits, creditsBefore);
  assert.equal(GameSession.get().inventory[itemId], quantityBefore);
});

test("invalid purchase input does not mutate session state", () => {
  const creditsBefore = GameSession.get().prototypeCredits;

  assert.equal(GameSession.purchasePrototypeItem(" ", 5), "invalid-item");
  assert.equal(GameSession.purchasePrototypeItem(PROTOTYPE_SNACK_STAND.itemId, -1), "invalid-price");
  assert.equal(GameSession.purchasePrototypeItem(PROTOTYPE_SNACK_STAND.itemId, 1.25), "invalid-price");
  assert.equal(GameSession.get().prototypeCredits, creditsBefore);
  assert.deepEqual(GameSession.get().inventory, {});
});


test("Domitoriell living space tracks first visit and restores missing HP once", () => {
  assert.equal(GameSession.enterDomitoriellLivingSpace(), true);
  assert.equal(GameSession.enterDomitoriellLivingSpace(), false);

  GameSession.get().hp = 5;
  assert.equal(GameSession.restAtDomitoriellLivingSpace(), 7);
  assert.equal(GameSession.get().hp, GameSession.get().maxHp);
  assert.equal(GameSession.get().domitoriellLivingSpaceRested, true);
  assert.equal(GameSession.restAtDomitoriellLivingSpace(), 0);
});

test("new game resets living-space and confrontation prototype flags", () => {
  GameSession.enterDomitoriellLivingSpace();
  GameSession.restAtDomitoriellLivingSpace();
  GameSession.markDomitoriellFightCommandUsed();

  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().domitoriellLivingSpaceVisited, false);
  assert.equal(GameSession.get().domitoriellLivingSpaceRested, false);
  assert.equal(GameSession.get().domitoriellFightCommandUsed, false);
});


test("post-departure welfare-room return is shown once and resets on new game", () => {
  assert.equal(GameSession.get().welfareRoomReturnedAfterDeparture, false);
  GameSession.markWelfareRoomReturnedAfterDeparture();
  assert.equal(GameSession.get().welfareRoomReturnedAfterDeparture, true);
  assert.equal(GameSession.consumeWelfareRoomReturnVisit(), true);
  assert.equal(GameSession.consumeWelfareRoomReturnVisit(), false);

  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().welfareRoomReturnedAfterDeparture, false);
  assert.equal(GameSession.get().welfareRoomReturnVisitPending, false);
});


test("Paprika first meeting and approach are tracked without a generic relationship score", () => {
  assert.equal(GameSession.get().paprikaIntroduced, false);
  assert.equal(GameSession.meetPaprika(), true);
  assert.equal(GameSession.meetPaprika(), false);
  GameSession.recordPaprikaApproach("help");
  assert.equal(GameSession.get().paprikaApproach, "help");
});

test("home-economics sequence puzzle rejects wrong order and preserves progress", () => {
  assert.equal(GameSession.useHomeEconomicsStation("balance"), "incorrect");
  assert.equal(GameSession.get().homeEconomicsPuzzleStep, 0);
  assert.equal(GameSession.get().homeEconomicsPuzzleMistakes, 1);

  assert.equal(GameSession.useHomeEconomicsStation("sort"), "advanced");
  assert.equal(GameSession.useHomeEconomicsStation("balance"), "advanced");
  assert.equal(GameSession.get().homeEconomicsPuzzleStep, 2);
  assert.equal(GameSession.get().homeEconomicsPuzzleSolved, false);

  assert.equal(GameSession.useHomeEconomicsStation("present"), "solved");
  assert.equal(GameSession.get().homeEconomicsPuzzleSolved, true);
  assert.equal(GameSession.useHomeEconomicsStation("sort"), "already-solved");
  assert.equal(GameSession.useHomeEconomicsStation("unknown"), "invalid-station");
});

test("new game resets Paprika and home-economics prototype progress", () => {
  GameSession.meetPaprika();
  GameSession.recordPaprikaApproach("ask");
  GameSession.useHomeEconomicsStation("sort");
  GameSession.startNew("새 플레이어");

  assert.equal(GameSession.get().paprikaIntroduced, false);
  assert.equal(GameSession.get().paprikaApproach, null);
  assert.equal(GameSession.get().homeEconomicsPuzzleStep, 0);
  assert.equal(GameSession.get().homeEconomicsPuzzleMistakes, 0);
  assert.equal(GameSession.get().homeEconomicsPuzzleSolved, false);
});


test("classroom tech puzzle follows power-reflection-resonance and keeps solved state", () => {
  assert.equal(GameSession.useClassroomTechStation("reflect"), "incorrect");
  assert.equal(GameSession.get().classroomTechPuzzleStep, 0);
  assert.equal(GameSession.useClassroomTechStation("power"), "advanced");
  assert.equal(GameSession.useClassroomTechStation("reflect"), "advanced");
  assert.equal(GameSession.useClassroomTechStation("resonance"), "solved");
  assert.equal(GameSession.useClassroomTechStation("power"), "already-solved");
});

test("paper-ball score is bounded and the reward is one-time", () => {
  assert.equal(GameSession.recordClassroomPaperBallResult(4), false);
  assert.equal(GameSession.recordClassroomPaperBallResult(2), true);
  assert.equal(GameSession.get().classroomPaperBallBestScore, 2);
  const credits = GameSession.get().prototypeCredits;
  assert.equal(GameSession.claimClassroomPaperBallReward(), true);
  assert.equal(GameSession.get().prototypeCredits, credits + 2);
  assert.equal(GameSession.claimClassroomPaperBallReward(), false);
});

test("new game resets classroom technology and paper-ball state", () => {
  GameSession.useClassroomTechStation("power");
  GameSession.recordClassroomPaperBallResult(3);
  GameSession.claimClassroomPaperBallReward();
  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().classroomTechPuzzleStep, 0);
  assert.equal(GameSession.get().classroomTechPuzzleSolved, false);
  assert.equal(GameSession.get().classroomPaperBallBestScore, 0);
  assert.equal(GameSession.get().classroomPaperBallAttempts, 0);
  assert.equal(GameSession.get().classroomPaperBallRewardClaimed, false);
});


test("Paprika follow-up practice puzzle is ordered, retryable, and persists solved state", () => {
  assert.equal(GameSession.usePaprikaPracticeStation("arrange"), "incorrect");
  assert.equal(GameSession.get().paprikaPracticeStep, 0);
  assert.equal(GameSession.usePaprikaPracticeStation("measure"), "advanced");
  assert.equal(GameSession.usePaprikaPracticeStation("arrange"), "advanced");
  assert.equal(GameSession.usePaprikaPracticeStation("present"), "solved");
  assert.equal(GameSession.usePaprikaPracticeStation("measure"), "already-solved");
});

test("Paprika friendship event can be recorded only once", () => {
  assert.equal(GameSession.markPaprikaFriendshipEventSeen(), true);
  assert.equal(GameSession.markPaprikaFriendshipEventSeen(), false);
});

test("new game resets Paprika follow-up puzzle and friendship event", () => {
  GameSession.usePaprikaPracticeStation("measure");
  GameSession.markPaprikaFriendshipEventSeen();
  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().paprikaPracticeStep, 0);
  assert.equal(GameSession.get().paprikaPracticeSolved, false);
  assert.equal(GameSession.get().paprikaFriendshipEventSeen, false);
});


test("Paprika encounter is a distinct three-step ACT resolution with a custom pattern", () => {
  const paprika = WELFARE_REGULAR_ENCOUNTERS.paprika;
  assert.equal(paprika.resolveAt, 3);
  assert.equal(paprika.pattern, "cook");
  assert.deepEqual(paprika.actOptions.map((act) => act.id), ["recognize", "question", "explain"]);
  assert.equal(paprika.actOptions.every((act) => act.advances), true);
});


test("reactive classroom prop becomes overexcited after repeated touches and settles with space", () => {
  assert.equal(GameSession.recordReactivePropAction("touch"), "lively");
  assert.equal(GameSession.recordReactivePropAction("touch"), "lively");
  assert.equal(GameSession.recordReactivePropAction("touch"), "overexcited");
  assert.equal(GameSession.recordReactivePropAction("distance"), "settled");
  assert.equal(GameSession.recordReactivePropAction("touch"), "settled");
});

test("classroom tile path requires the five-tile route and retries after mistakes", () => {
  assert.equal(GameSession.advanceClassroomTile(0,2), "advanced");
  assert.equal(GameSession.advanceClassroomTile(1,1), "incorrect");
  assert.equal(GameSession.get().classroomTilePuzzleStep,0);
  assert.equal(GameSession.advanceClassroomTile(0,2), "advanced");
  assert.equal(GameSession.advanceClassroomTile(1,2), "advanced");
  assert.equal(GameSession.advanceClassroomTile(1,1), "advanced");
  assert.equal(GameSession.advanceClassroomTile(2,1), "advanced");
  assert.equal(GameSession.advanceClassroomTile(2,0), "solved");
  assert.equal(GameSession.get().classroomTilePuzzleSolved,true);
});

test("new game resets reactive prop and optional classroom puzzle state", () => {
  GameSession.recordReactivePropAction("touch");
  GameSession.advanceClassroomTile(0,2);
  GameSession.markClassroomSecretRoomVisited();
  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().reactivePropTouchCount,0);
  assert.equal(GameSession.get().reactivePropCalmed,false);
  assert.equal(GameSession.get().classroomTilePuzzleStep,0);
  assert.equal(GameSession.get().classroomTilePuzzleSolved,false);
  assert.equal(GameSession.get().classroomSecretRoomVisited,false);
});

test("large patrol and secret encounter definitions have distinct patterns", () => {
  assert.equal(WELFARE_REGULAR_ENCOUNTERS.largePatrol.pattern,"approach");
  assert.equal(WELFARE_REGULAR_ENCOUNTERS.largePatrol.resolveAt,2);
  assert.equal(WELFARE_REGULAR_ENCOUNTERS.secretMote.pattern,"secret");
});


test("old-wing progress and optional Paprika contact are stored independently", () => {
  assert.equal(GameSession.get().oldWingStage, "bridge");
  assert.equal(GameSession.get().paprikaContactExchanged, false);
  assert.equal(GameSession.markPaprikaContactExchanged(), true);
  assert.equal(GameSession.markPaprikaContactExchanged(), false);
  assert.equal(GameSession.recordPaprikaContact(), 1);
  assert.equal(GameSession.markOldWingStudentItemObtained(), true);
  assert.equal(GameSession.markOldWingStudentItemObtained(), false);
  assert.equal(GameSession.markChamberFirstSeen(), true);
  assert.equal(GameSession.markChamberFirstSeen(), false);
  GameSession.setOldWingStage("waterfall");
  assert.equal(GameSession.get().oldWingStage, "waterfall");
});

test("Potatied approach and first chase require three ordered gates", () => {
  assert.equal(GameSession.meetPotatied("concern"), true);
  assert.equal(GameSession.meetPotatied("admire"), false);
  assert.equal(GameSession.get().potatiedApproach, "admire");
  assert.equal(GameSession.advanceFirstChaseGate(1), false);
  assert.equal(GameSession.advanceFirstChaseGate(0), true);
  assert.equal(GameSession.advanceFirstChaseGate(1), true);
  assert.equal(GameSession.advanceFirstChaseGate(2), true);
  assert.equal(GameSession.get().firstChaseComplete, true);
  assert.equal(GameSession.markEchoFlowerHeard(), true);
  assert.equal(GameSession.markEchoFlowerHeard(), false);
});

test("new game resets old-wing stages, relationship contact, and chase progress", () => {
  GameSession.markPaprikaContactExchanged();
  GameSession.meetPotatied("ask");
  GameSession.advanceFirstChaseGate(0);
  GameSession.markEchoFlowerHeard();
  GameSession.setOldWingStage("chase");
  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().paprikaContactExchanged, false);
  assert.equal(GameSession.get().oldWingStage, "bridge");
  assert.equal(GameSession.get().potatiedMet, false);
  assert.equal(GameSession.get().firstChaseGateStep, 0);
  assert.equal(GameSession.get().echoFlowerHeard, false);
});


test("Paprika private contact is opt-in and increments only after exchanging contact", () => {
  assert.equal(GameSession.recordPaprikaContact(), 0);
  GameSession.markPaprikaContactExchanged();
  assert.equal(GameSession.recordPaprikaContact(), 1);
  assert.equal(GameSession.recordPaprikaContact(), 2);
});

test("old-wing student item, SANZ revisit, raft destination, and stage transitions persist", () => {
  assert.equal(GameSession.markOldWingStudentItemObtained(), true);
  assert.equal(GameSession.markOldWingStudentItemObtained(), false);
  assert.equal(GameSession.markOldWingSanzVisited(), true);
  assert.equal(GameSession.markOldWingSanzVisited(), false);
  assert.equal(GameSession.boardOldWingRaft("상류 선착장"), true);
  assert.equal(GameSession.get().oldWingRaftDestination, "상류 선착장");
  assert.equal(GameSession.get().oldWingStage, "raft");
  GameSession.setOldWingStage("upperLanding");
  assert.equal(GameSession.get().oldWingStage, "upperLanding");
});

test("old-wing chase cannot skip a coordinate gate or advance twice", () => {
  assert.equal(GameSession.advanceFirstChaseGate(0), true);
  assert.equal(GameSession.advanceFirstChaseGate(0), false);
  assert.equal(GameSession.advanceFirstChaseGate(2), false);
  assert.equal(GameSession.get().firstChaseGateStep, 1);
});


test("Waterfall event progression is ordered and stops at the Chamber boss opening", () => {
  assert.equal(GameSession.get().waterfallProgress, 6);
  assert.equal(GameSession.advanceWaterfallEvent(7), false);
  for (let eventId = 6; eventId < 40; eventId += 1) {
    assert.equal(GameSession.advanceWaterfallEvent(eventId), true);
  }
  assert.equal(GameSession.get().waterfallProgress, 40);
  assert.equal(GameSession.advanceWaterfallEvent(40), false);
});

test("Waterfall puzzle sequences reject wrong markers and can be retried", () => {
  assert.equal(GameSession.useWaterfallSequence("seed", 0), "incorrect");
  assert.equal(GameSession.useWaterfallSequence("seed", 1), "advanced");
  assert.equal(GameSession.useWaterfallSequence("seed", 2), "advanced");
  assert.equal(GameSession.useWaterfallSequence("seed", 0), "solved");
  assert.equal(GameSession.useWaterfallSequence("seed", 1), "already-solved");
  assert.equal(GameSession.useWaterfallSequence("unknown", 1), "invalid-sequence");
});

test("Waterfall chase gates cannot be skipped and final chase is independent", () => {
  assert.equal(GameSession.advanceWaterfallChase("second", 1), false);
  assert.equal(GameSession.advanceWaterfallChase("second", 0), true);
  assert.equal(GameSession.advanceWaterfallChase("second", 0), false);
  assert.equal(GameSession.advanceWaterfallChase("second", 1), true);
  assert.equal(GameSession.advanceWaterfallChase("second", 2), true);
  assert.equal(GameSession.get().waterfallSecondChaseStep, 3);
  assert.equal(GameSession.advanceWaterfallChase("final", 0), true);
  assert.equal(GameSession.get().waterfallFinalChaseStep, 1);
});

test("Waterfall flags, counters, and reflection limits reject invalid values", () => {
  assert.equal(GameSession.markWaterfallFlag("telescope-viewed"), true);
  assert.equal(GameSession.markWaterfallFlag("telescope-viewed"), false);
  assert.equal(GameSession.hasWaterfallFlag("telescope-viewed"), true);
  assert.equal(GameSession.setWaterfallFlagCount("crystal", 3), true);
  assert.equal(GameSession.getWaterfallFlagCount("crystal"), 3);
  assert.equal(GameSession.setWaterfallFlagCount("crystal", -1), false);
  assert.equal(GameSession.recordWaterfallReflection(), 1);
  assert.equal(GameSession.recordWaterfallReflection(), 2);
  assert.equal(GameSession.recordWaterfallReflection(), 2);
});

test("new game resets Waterfall exploration, chase, and boss state", () => {
  GameSession.advanceWaterfallEvent(6);
  GameSession.markWaterfallFlag("piano-room-open");
  GameSession.advanceWaterfallChase("second", 0);
  GameSession.recordWaterfallReflection();
  GameSession.markWaterfallChamberBossStarted();
  GameSession.startNew("새 플레이어");
  assert.equal(GameSession.get().waterfallProgress, 6);
  assert.deepEqual(GameSession.get().waterfallFlags, []);
  assert.deepEqual(GameSession.get().waterfallSequenceProgress, {});
  assert.equal(GameSession.get().waterfallSecondChaseStep, 0);
  assert.equal(GameSession.get().waterfallFinalChaseStep, 0);
  assert.equal(GameSession.get().waterfallTopRankReflections, 0);
  assert.equal(GameSession.hasWaterfallFlag("chamber-boss-started"), false);
});
