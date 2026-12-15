# Wayfarer | 03 • Gameplay & Engineering

## Paste into the chat

> This is Wayfarer 03 | Gameplay & Engineering in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-03-Gameplay.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Check the live release against the Halwick preview and the existing engineering backlog. Report what is ready, what needs testing and what remains unpublished. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Current status

[Build 16.5](https://github.com/Lingsch/games/commit/a1d1d7d5187851f67230ac14ebff874afa4b3923) matched both `main` and `gh-pages` on December 15. The published changes cover Saltmarrow and the optional Quay Courier. A human with modelled people can toggle it under System. Preserve the original outfit, equipment, save slots, and drawn fallback.

## First integration check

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

The December 14 engineering handoff lists Batch 03 HD animation integration first. Verify status against current source before scheduling. Also track daylight glow, NPC movement, face animation, effects coverage, keyword dialogue and device performance. Keep gameplay balance changes separate from art imports.

## Working agreement

Read the latest [start page](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Start-Here.md) and this role’s file on the `wayfarer-handoffs` branch of `Lingsch/games`. Use `main` for current game code and `wayfarer-art` for source art. The handoff branch is for documentation only. Its inherited game files can be stale. Read the newest instruction from Rod before acting on an older plan.

When finishing, update this file’s current status and append a dated entry. Fetch the latest branch first, preserve other chats’ edits and verify the remote revision. If a write fails, supply the unsaved entry in chat. Link the exact commit or source path whenever work crosses roles. End every reply with the three project links below.

## Session log

| Central date | Evidence and status | Next owner and action |
|---|---|---|
| 2026-12-15 | 16.5 at a1d1d7d, Halwick preview tested separately | Gameplay checks current release readiness |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
