# Wayfarer | 01 • Project Director

## Paste into the chat

> This is Wayfarer 01 | Project Director in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-01-Director.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Reconcile the four status entries and return a short prioritized checklist with owners, blockers and the next decision. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Current status

December 18, 2026 CT. [16.27](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1) matches main and gh-pages. The prior director snapshot stopped at 16.18. Use the [gameplay design](Wayfarer-Gameplay-Design-Bible.md) for intent and [release notes](https://github.com/Lingsch/games/blob/afdf364/wayfarer/js/news.js) for shipped features. December 14 master checklist numbers were proposals.

- 16.19–23 added Saltmarrow market stock, selected shutters and harvests, touch targeting and corrected clocks. Gameplay reports four exits and timing regressions passed. Individual props still vary. The earlier vase report predates this work.
- 16.24–27 delivered 16 visual ancestries on four backgrounds, selected Vale and coast writing, Harry’s apple, Follow the Baskets and character fitting. Writing at [975abf9](https://github.com/Lingsch/games/tree/975abf9/wayfarer-script) has further drafts. H08 retest 03 awaits results. Older integrated dialogue does not imply full manuscript coverage.
- Rod retired the marked apple. [Live code](https://github.com/Lingsch/games/blob/afdf364/wayfarer/js/inscriptions.js) still has it. [Art 10–13](https://github.com/Lingsch/games/tree/b9e6d25/wayfarer/art/studies/character-market-10-13) contains a separate removal and four pending patches. Preserve the conversation-led basket investigation.
- [14 axe, mace and hammer moves](https://github.com/Lingsch/games/blob/b9e6d25/wayfarer/art/animations/weapons/03-hd/Timing.csv) remain outside the [live clip map](https://github.com/Lingsch/games/blob/afdf364/wayfarer/js/combat.js). Art 13 addresses other weapons.

## Master checklist

Rod approved the December 18 sequence. This coordination update changes documentation only. The latest Gameplay chat proposed workshop, paid work and shop reactions. Its older file suggests registrar records. Art suggested waterfront equipment. Prioritize one playable route before expanding either queue.

| Priority | Owner | Work and completion evidence |
|---|---|---|
| 1 • Pending integration | Gameplay | Apply retirement first, then Art 10–13 in delivery order. Check all eight ordinary apples, old saves, basket dialogue, equipment and crowds. Record what ships. |
| 2 • Proposed campaign check | Director | Have Gameplay trace one ordinary route from fresh save through a Vale storyline, escape and a regional intervention. Compare two choices after reload. Record where a player loses direction, where choices matter and what breaks. Rank findings before adding features. |
| 3 • Proposed combat | Gameplay | Integrate the 14 existing moves. Compare windup, contact, enemy response and recovery in a real fight. Test the same fight on a physical device. |
| 3 • Support | Art | Supply missing contact, movement and hit reactions from that test. Defer repeat creator work except demonstrated defects. Recount magic coverage before commissioning a school. |
| 3 • Support | Writing | Map existing reviewed dialogue to route choices and one surviving witness. Check what the witness knows before and after escape. Keep H08 retest separate. |
| 4 • Proposed daily life | Gameplay | Use Coalhand’s order tags and existing smithing. Complete a paid order elsewhere, return it once, and verify pay, stock, owner reaction and persistence. Reuse at a second shop before adding more systems. |

### Longer-term priorities and decisions

Retain staff and fists, trails, effects, sound, physical performance, regional art outside the Vale and Salt Coast, restoration, housing and rebuilding. Verify wider survivor consequences, competing regional powers, control threshold, Makers and replay against existing systems before scheduling replacements. World control weighting and exact secret-route targets remain open in the design bible.

Rod chose integration, a campaign check and combat ahead of the workshop cycle. Art prepares combat assets and Writing maps the four Vale routes in parallel. After the playtest, Director ranks blockers and recommends the first combat encounter to improve. Future reports should name the player action, where to try it, what changed, the release revision and what still needs work.

## How to direct a session

1. Compare the latest Art, Gameplay and Writing entries against the public title and the three branch tips. A preview can be complete while its release is pending.
2. Give each task one owner, an expected deliverable and a check for completion. Keep a single combined usage budget if chats run together.
3. Track proposals, accepted decisions and verified releases separately. Change the master checklist here and reconcile it with the existing Wayfarer master checklist when available.
4. Report what players can see now, what changed privately, what needs Rod’s input and the next task. Leave implementation to its owner unless Rod assigns it here.

## Usage record

The reported readings were 94% to 93% in 30 minutes and 93% to 91% in 60 minutes. Both suggest two percentage points per hour for that workload. Plan on three, or 20 minutes per point. Seven points would allow 140 minutes including checks. The meter is shared and cannot be monitored directly. For overlapping chats, add their planned minutes. The last reading of 91% is historical. No overnight session is scheduled by this guide.

## Working agreement

Read the latest [start page](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Start-Here.md) and this role’s file on the `wayfarer-handoffs` branch of `Lingsch/games`. Use `main` for current game code and `wayfarer-art` for source art. The handoff branch is for documentation only. Its inherited game files can be stale. Read the newest instruction from Rod before acting on an older plan.

When finishing, update this file’s current status and append a dated entry. Fetch the latest branch first, preserve other chats’ edits and verify the remote revision. If a write fails, supply the unsaved entry in chat. Link the exact commit or source path whenever work crosses roles. End every reply with the three project links below.

## Session log

| Central date | Evidence and status | Next owner and action |
|---|---|---|
| 2026-12-15 | 16.5 live, Halwick in review | Director checks open decisions and available budget |
| 2026-12-15 | Reconciled all four entries on `wayfarer-handoffs` at `6a9086f` against production `a1d1d7d` and preview `50005b7`. Source review only. No new playtest or hardware result. | Art, Writing and Gameplay return findings. Director consolidates them for Rod’s ship-or-revise decision. |
| 2026-12-15 | Live visibility report logged on wayfarer-handoffs. Verified main and gh-pages a1d1d7d, art 50005b7, role reports at cfe47a3. No reproduction on Rod’s device. | Director confirms location and settings with Rod. Gameplay investigates any missing Saltmarrow displays. Halwick remains unpublished. |
| 2026-12-16 | Reconciled role reports at 21858f4 with main and gh-pages 46f55cf and art a3d752e. Saltmarrow report is consistent with limited object coverage. Source review only. | Gameplay to assess market example. Window and flower actions open. No release requested. |
| 2026-12-18 | Compared available role chat history, December 14 checklist, shared design and handoffs at b7fafa6 against main and gh-pages afdf364, art b9e6d25 and script 975abf9. Source review only. | Rod chooses sequence. Gameplay owns pending integration. Director tracks player-visible outcomes. |
| 2026-12-18 | Director recorded Rod’s approved roadmap on wayfarer-handoffs at the 16.27 baseline. Planning only. | Track integration, campaign findings and combat before workshop expansion. |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
