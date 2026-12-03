import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";

import { GameSession } from "../src/state/GameSession.ts";
import { PROTOTYPE_SNACK_STAND } from "../src/data/prototypeSnackContent.ts";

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
