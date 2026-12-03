# M2I Research Record — Old-wing approach and first Waterfall slice

Status: implemented prototype; automated checks pending this commit; browser QA UNVERIFIED.

## Charter

- Objective: connect story events 2.19–2.21 and prototype 3.1–3.5A.
- Type: descriptive investigation and source-to-code handoff.
- Q1: What does the source index require for the bridge, old-wing entry, first sight of Chamber, Potatied, first chase, echo flower, private contact and raft?
- Q2: What can be reused from the current Phaser scenes, GameInput and GameSession?
- Q3: How can the chase and scene progress be made persistent and retryable without adding lethal consequences?
- Q4: How can uncertain character details remain prototype content?

## Source hierarchy

1. User's story index v5 and creative workbook.
2. Repository main source, tests and prior commits.
3. Official Phaser v4.2.1 release page (2026-07-09) and project-pinned APIs.
4. Toby Fox's original Game Developer design article for encounter principles only; it does not define this region's map, dialogue or puzzle answers.

## Findings ledger

| ID | Finding | Evidence | Use |
|---|---|---|---|
| F1 | 2.19 asks for a long bridge that makes distance and walking itself part of the scene, with SANZ reappearing. | Story index v5, event 2.19 | Long traversable bridge, optional SANZ conversation |
| F2 | 2.20 suggests an earlier student's belongings, possible equipment/collectibles/tools; exact items and locations remain proposals. | Story index v5, event 2.20 | One optional folded rhythm chart item, marked PROTOTYPE |
| F3 | 2.21 transitions into the old water building with water ambience and old construction. | Story index v5, event 2.21 | Separate bridge/old-wing backgrounds and Scene transition |
| F4 | 3.1 first sight of Chamber is distant and should establish presence before a direct boss encounter. | Story index v5, event 3.1 | Distant temporary silhouette and observation, not boss transition |
| F5 | Potatied admires Chamber and should not be a static lore terminal. | Story index v5, event 3.2 and character notes | Four separate approach choices recorded as a local response, not a global affection score |
| F6 | 3.3 is a chase with space blocking and route choice. | Story index v5, event 3.3 | Three coordinate gaps that the player physically navigates; failed passage returns to the preceding segment without HP loss |
| F7 | Echo flowers replay earlier voice fragments and information. | Story index v5, event 3.4 | Repeatable echo dialogue; no invented identity for the voice |
| F8 | 3.5-A is conditional on whether the player exchanged contact with Paprika. | Story index v5, event 3.5-A | Contact is optional and explicit; no omniscient school-wide tracking |
| F9 | 3.5 includes a small raft and water-channel movement. | Story index v5, event 3.5 | Destination choice and prototype raft transit |

## Exclusions

- Undertale exact map layouts, text, assets, melodies and encounter scripts are excluded.
- Exact Chamber design, Paprika motives, the echo voice's identity, student-item canon and later raft destinations are not settled; new implementation remains [PROTOTYPE].
- No firearms, real-world weapons, dangerous substances or graphic injury.
- No SAVE/RESET awareness, HP=0 lore, mass-route counters or death rules introduced.

## Implementation mapping

- `WaterfallEntryScene`: event stages bridge → waterfall → chase → riverbank → raft → upper landing.
- `GameSession`: stage persistence, optional item and contact flags, Potatied approach, first sight, ordered chase gates, echo replay flag and raft destination.
- `GameInput`: existing directional input and confirmation; no duplicate global input layer.
- Visual assets: original SVG background/silhouettes created for this implementation, not reused Undertale assets.

## Acceptance checks

- [x] The long bridge is traversable.
- [x] SANZ reappears with prior specimen/tech-state-aware dialogue.
- [x] Optional student item is acquired once and is tracked in the session.
- [x] Old-wing transition is a separate scene/state.
- [x] Chamber first appears at a distance as a temporary silhouette.
- [x] Potatied has four distinct response approaches.
- [x] First chase requires the player to navigate three ordered coordinate gaps.
- [x] Failed chase passage does not reduce HP and can be retried.
- [x] Echo flower has first/repeat dialogue.
- [x] Paprika contact is only available after explicit exchange.
- [x] Raft choice and travel stage are wired.
- [ ] GitHub Actions build/tests — verify after commit.
- [ ] Browser manual QA — not performed.
