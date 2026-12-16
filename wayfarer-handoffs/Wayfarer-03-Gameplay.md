# Wayfarer | 03 • Gameplay & Engineering

## Paste into the chat

> This is Wayfarer 03 | Gameplay & Engineering in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-03-Gameplay.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Check the live release against the Halwick preview and the existing engineering backlog. Report what is ready, what needs testing and what remains unpublished. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Current status

**Gameplay development** • [3b92e84](https://github.com/Lingsch/games/commit/3b92e841ff80d867d9c62679f47d3d9a7e486230) on wayfarer-gameplay incorporates live Build 16.15 (b73483a). Verified GitHub tree f1f5c11d1c0e63ec4fbbb495142e13f21d9a3b40 against the local test build. Main and gh-pages remain on 16.15. No new hub imports or release.

Rod authorizes routine gameplay development and GitHub uploads of code, generated models and related files. Gameplay owns integration. Pull dedicated Art and Script deliveries only when Rod requests each update. Follow release checks before publishing.

At Odda’s eight red apples, hold Z and drag with the left mouse button onto clear wood in the center. Wheel rotates. Release Z first to cancel. Odda retains ownership. E buys or sneak-steals. Trade and direct actions share stock. world.displayPositions holds completed placements by ID until pickup. world.taken and the separate legacy in_store_i10 still work. The renderer freezes interior transforms, so update the individual mesh matrix when moving a prop.

Chromium with stepped frames passed targeting, reach, placement, rejection, rotation, save load into a rebuilt room, retargeting and theft, payment, Trade, travel, art toggles, simulated legacy keys and draft fallback. Weaver and Wallside headless tests, manifest schema, changed JS syntax and imports passed. All 64 static findings matched 16.15 exactly. Recheck continuous play, pointer lock and cold restart before release.

**Next** • Generalize support surfaces and lifting beyond the counter. Resolve when moving owned goods becomes theft, how evidence retains identity after stacking and what resupply resets. Free carry and physical resupply remain open.

## Earlier planning notes

Use the [Gameplay Design Bible](Wayfarer-Gameplay-Design-Bible.md) for gameplay decisions 1–180. The [Vale timing rules](Wayfarer-Gameplay-Design-Bible.md#6-the-vale) supersede the earlier fixed regional deadline. The latest source review covered [Build 16.14](https://github.com/Lingsch/games/commit/d22778c1c32406df7ced4189014af100775ffae9). This was documentation work only. The current game still caps active Vale countdowns at 37 days.

The [Interactive Object Standards](Wayfarer-Interactive-Object-Standards.md) v1 now defines placement identity and removable parts. Review Art’s first manifest against existing game IDs. Confirm how original, moved and replaced quest evidence will behave for Writing. The initial apple test is recorded above.

## Historical verification at Build 16.5

[Build 16.5](https://github.com/Lingsch/games/commit/a1d1d7d5187851f67230ac14ebff874afa4b3923) is live on `main` and `gh-pages`. On December 15 the public HTML, hub script, title, art loader, Quay Courier, Saltmarrow contact sheet and both srose models matched the release byte for byte. Browser tests used isolated local copies. No game files were published.

**Halwick is ready for review.** The [50005b7 preview](https://github.com/Lingsch/games/tree/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/studies/halwick/Preview) on `wayfarer-art` applied cleanly to a1d1d7d. Syntax and imports passed on both copies. The full `check.mjs` output matched, including all 64 existing findings. Desktop and touch-emulated Chromium passed all nine door targets, entry and return, close and far models, drawn fallback and asset checks. Test saves unlocked locked doors after checking focus. These runs do not validate normal lock progression.

**Hobb’s** had identical straight-line obstruction from 4.25 to 5 m with all 22 display colliders enabled or disabled. Five left routes passed at offsets of −3 to −2 m. Eight other approaches were clear straight ahead. The close follow-camera image crops the clock on both layouts. Art should review the left approach in motion before recommending any change.

**Release checks.** Build 16.5 passed all 14 Saltmarrow entries and returns, distance and drawn swaps, travel unloading, Courier on/off, equipment and both appearance reloads. Startup passed. t199 hit a 30 s reload timeout under load, then passed with manual game stepping and longer reload waits, including the 333 to 444 gold update and missing fields. t221, t224 and t230 completed without console errors. A fresh 16.5 save at The Wrong Cat at 19:00 retained position, time, inventory and gear in the preview. With the game loop paused, the display needed explicit art synchronization. Blocking the Courier file on reload restored the original kit. The continuous gallery sweep was slow under software rendering. With background game frames paused, all 32 gallery selections loaded and Alert and Walk played.

**Test maintenance.** The [t111 test](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/t111_salt3.json) counted [Highlight words](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/highlight.js#L21) as a fourth reply. Excluding the control in a temporary test passed all state checks through the Salt-Warden rewards. The original battle capture timed out and the stepped rerun produced identical screenshots. Visual verification remains open.

**Decision.** Keep Halwick unpublished pending a physical phone run with moving market crowds, evening lighting and active effects, Art and Writing review, and Rod’s release decision. Record frame times and check ordinary play with a long-running save. Use only the reviewed overlay if approved.

## Historical Halwick preview procedure

1. Fetch current branches. Read `wayfarer-dev/README.md` and `wayfarer-dev/artbake/saltmarrow/README.md` on main. Use separate checkouts for production and experiments. Adapt any older machine-specific paths to the actual workspace.
2. Open the [Halwick preview instructions](https://github.com/Lingsch/games/blob/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/studies/halwick/README.md). In a clean test checkout, check `Preview/halwick.patch` before applying it with the matching overlay. Do not merge the entire art branch into main.
3. Run `Preview/inspect_streets.py` for desktop and touch emulation. Check nine door targets, actual entry and exit, distance swaps and fallback geometry. At Hobb’s, compare the original narrow approach and the route from the left. The saved dusk character at The Wrong Cat reloaded in the last test. Repeat after changes.
4. Check the public release separately. Use `wayfarer-dev/artbake/saltmarrow/verify.py`, startup, save/reload and gallery checks. Exercise an existing save, Courier on and off, original gear, unavailable models, and travel between towns. Record actual failures and distinguish emulation from hardware measurements.

## Release checklist

- Confirm which changes Rod has requested for release. Art and Writing provide exact source revisions. Keep unpublished drafts out of the game.
- Check syntax, imports and `check.mjs` against the same baseline. Build 16.5 had 64 existing findings. Compare their identities. Investigate new findings even if the total stays unchanged.
- Rebuild `wayfarer-dev/script/` with `tools/dumpscript.py` and `tools/script.py` under `wayfarer-dev/`. Check the generated diff, version, news and game hub. Run the relevant tests. The old t111 dialogue check counted a highlight control as a reply. Reproduce before diagnosing a quest regression.
- Fetch again before publishing. Preserve concurrent changes and avoid force pushes. Verify the intended game revision on both main and gh-pages, then check the public title and changed assets. Record release SHA, test coverage, known issues and any rollback plan.

## Other engineering work

Batch 03 HD is still the next animation integration. The [14 takes](https://github.com/Lingsch/games/tree/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/animations/weapons/03-hd) are absent from the [live clip mappings](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/combat.js#L140-L150). Correction to December 14: [Tidebreaker](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/data.js#L182) and [The Humming Hammer](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/data.js#L460) already have unique item records. Preserve them. Should the new art supply motion alone or also replace visuals? No Lanternhead item was found by name.

Live FXMAP covers 76 of 258 spells. The 182 remaining include 24 Alteration spells. Daylight glow review, NPC clip playback, trails, staff and fist clips, facial motion beyond blinking, keyword dialogue tests and phone performance remain open. Keep balance changes separate.

## Working agreement

Read the latest [start page](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Start-Here.md) and this role’s file on the `wayfarer-handoffs` branch of `Lingsch/games`. Use `main` for current game code and `wayfarer-art` for source art. The handoff branch is for documentation only. Its inherited game files can be stale. Read the newest instruction from Rod before acting on an older plan.

When finishing, update this file’s current status and append a dated entry. Fetch the latest branch first, preserve other chats’ edits and verify the remote revision. If a write fails, supply the unsaved entry in chat. Link the exact commit or source path whenever work crosses roles. End every reply with the three project links below.

## Session log

| Central date | Evidence and status | Next owner and action |
|---|---|---|
| 2026-12-15 | 16.5 at a1d1d7d, Halwick preview tested separately | Gameplay checks current release readiness |
| 2026-12-15 | Gameplay review, about 12 min CT. Live a1d1d7d verified. Preview 50005b7 passed 9/9 on desktop and emulated touch. Hobb’s clock cropped. No publication. | Gameplay checks physical phone and older saves. Art reviews framing. Director gathers Writing and Art findings for Rod. |
| 2026-12-15 | [Gameplay Design Bible, edition 1](https://github.com/Lingsch/games/commit/49de0293ca246c4a1b5507033fe1e4a61aa109cf) on wayfarer-handoffs. Confirmed actual Vale fall plus 30 days for regional events. Day 37 is the no-trigger wizard fallback. | Gameplay and Director resolve started but unfinished quests and control scoring. Art and Writing consult section 11. |
| 2026-12-15 | Published [Interactive Object Standards](Wayfarer-Interactive-Object-Standards.md) v1 on wayfarer-handoffs. Verified sample JSON and schema against three negative controls. Source baseline main d22778c and wayfarer-art 2a3265b. No runtime changes. | Art prepares Weaver and Wallside manifests. Gameplay reviews fallback IDs, save migration and record ownership before integration. |
| 2026-12-15 | Uploaded [Odda Phase 1](https://github.com/Lingsch/games/commit/da861a8c32e3fba48cde696b6c84206e40cbb91e) to wayfarer-gameplay. Verified remote branch and identical tested tree. No live update. | Gameplay integrates and retests against current production before release. |
| 2026-12-15 | [3b92e84](https://github.com/Lingsch/games/commit/3b92e841ff80d867d9c62679f47d3d9a7e486230) on wayfarer-gameplay integrates 16.15 and adds persistent counter movement. Verified branch and regression checks. Unpublished. | Gameplay tests free carry and ownership boundaries. Await Rod’s requests for hub imports. |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
