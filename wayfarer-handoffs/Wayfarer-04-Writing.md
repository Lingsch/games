# Wayfarer | 04 • Writing & Worldbuilding

## Paste into the chat

> This is Wayfarer 04 | Writing & Worldbuilding in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-04-Writing.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Trace the existing Wrong Cat references and prepare a sourced continuity note for Marta, Wick and the Warden. Keep proposed additions separate from canon. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Current status

Full prose and voice rewrite authorized as direction. First seven lines drafted for review. No production text changed.

Wrong Cat continuity review complete on Build 16.5. The treatment and seeded example remain proposals.

The [live script index](https://github.com/Lingsch/games/blob/main/wayfarer-dev/script/00-read-me.md) is the starting point for existing text. Use `02-the-vale.md` for Halwick and `03-north-salt-coast.md` for Saltmarrow. Verify conditions and outcomes in the source on main. Art previews can suggest ideas. Only established game text and accepted decisions establish canon.

## Decisions | 2026-12-15 CT

**Approved direction.** One shared 30-day deadline starts at the Vale’s fall. Visiting a region never pauses or restarts it. Unprevented regional catastrophes break loose at the deadline. Advancing disasters can fight each other or combine, with replayability a primary goal. Gameplay owns implementation. The current clocks below still differ. No collision rules were implemented or tested here.

**Writing mandate.** Rewrite the prose and character voices throughout the game, starting with handwritten Halwick. Keep events, quest logic and player choices intact. Rework dialogue, narration, journal entries, books, gossip and recurring text. In generated scenes, vary what people know, want and are willing to admit. Read lines together across routes so speakers can disagree without sounding like the same writer delivering successive punchlines.

### Marta | Second reading, 2026-12-15 CT

Rod found the first pass too formal. The two Marta drafts below supersede her earlier samples for review only. Her expectation of being told off is proposed. No new story facts approved.

- `topics.js` • `topics·62121b` • Marta, Wrong Cat history. “Oh, you want the cat story? Ask Wick. He tells it better than I do. Just don’t go repeating it to the Warden.” Keep the Wick and Warden leads. This version leaves the dispute implicit.
- `lives2.js` • `4_marta.p` • Marta, familiar, The inn. “When I put up the sign for the Wrong Cat, I thought Ilse would come straight in here and give me hell for it. I wish she had. She hasn’t been through that door since.” Keep Wrong Cat and Ilse. Check the Warden keyword before implementation.

Open story question for Writing: what did Marta think she and Ilse could laugh about together? Decide privately before rewriting the rest of the exchange. No plot change requested yet.

### Voice test | Draft only, no new canon

Original tags in [02-the-vale.md](https://github.com/Lingsch/games/blob/a1d1d7d/wayfarer-dev/script/02-the-vale.md). Conditions and source references are in the continuity review below. Keep the existing buttons, keyword case and line order. No new mechanics or drink requirement.

| Source and tag | Speaker and condition | Proposed text | Keyword or purpose |
|---|---|---|---|
| topics.js `topics·62121b` | Marta, inn history | I named it. The Warden could tell you why, but she won’t, and neither will I. Go on, ask Wick. I like his version better. I wish it were true. | Wrong Cat, Warden, Wick. Deflect without disclosing regret. |
| lives2.js `4_marta.p` | Marta, familiar | The Wrong Cat’s mine. I named it after something the Warden would sooner forget. She hasn’t been in since. I’d change the name tomorrow if I thought she’d come back. | The inn, Wrong Cat, Warden. Let regret surface here. |
| people.js `people·418832` | Wick, direct answer 1 | Well, the Warden’s cat was grey. So was the one I buried. I gave it a lovely service. | The wrong cat, Warden. Let Wick defend the care he took. |
| people.js `people·3fbe4d` | Wick, direct answer 2 | Hers came home that evening. Nobody ever came looking for the one I buried. | Keep the owner unknown. |
| lives2.js `4_wick.d` | Wick, friend | I buried the wrong cat once. They still bring it up. I don’t mind. Say you met me coming out of the graveyard with a shovel. Would you sooner ask me about the cat or who I’d buried that morning? | The graves, cat. Reveal why he allows the joke. |
| people.js `people·94f968` | Ilse, direct answer 1 | Yes, Wick buried the wrong cat. Mine slept through the whole service on top of the wall. | Wick and the cat. Correct the record. |
| people.js `people·8b5a94` | Ilse, direct answer 2 | Then Marta changed the name of the inn. I haven’t set foot in there since. | Inn. End the subject without explaining her motive. |

**Next.** Writing reviews the opening conversations together, including repeat visits and who can know what. Keep the current escape routing pending a separate decision. Gameplay and Director should account for the shared deadline and both collision outcomes. Which circumstances produce each outcome remains open.

## Story direction | 2026-12-15 CT

**Rod’s direction.** Handwrite at least Halwick and the Vale’s main quest. Treat roughly eight hours as a pacing target. Every opening decision should influence later writing. One of four disasters takes the Vale. The player escapes into one of four regions, each with a preventable catastrophe. After thirty days the other disasters break loose, progressively remaking the lands beyond them. Thousands of seeded characters should carry that same opening story forward through their changing relationships.

**Verified on main at a1d1d7d, source review only.** With the fall enabled, the first completed line normally starts a seven-day window. The last completed line determines the escape route if the player is in the Vale. A separate seeded choice normally selects an unfinished threat. [Vale rules](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/vfall.js#L150-L166) and [escape](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/vfall.js#L209-L227). [Early actions](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/vfall.js#L50-L57) can change severity. [Survivors](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/vfall.js#L181-L196) can move and learn of deaths. [Regional clocks](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lands.js#L40-L50) and [northern clock](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/saltend.js#L105-L113) reset on visits and trigger after more than 30 days away. [Advancing disasters](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/farrav.js#L1-L30) already spread into the Far Lands. Coverage of every opening choice through later writing remains unverified.

**Proposed writing method.** For each opening choice record who knows, what changes in their life, how the news travels, and one later choice that becomes possible or harder. Follow the consequences even when the original witness dies. For example, if the Choir rises and the Shrine Road lamps helped someone escape, that survivor might later insist on lighting a refugee route despite the risk of revealing it. Require a plausible witness. This later scene is a proposal.

The shared deadline is settled above. The Shrine Road consequence study remains proposed.

## Halwick, the Vale | The Wrong Cat | 2026-12-15 CT

**Ready for Director review.** Checked all 32 indexed script files and production source on `main` at [a1d1d7d](https://github.com/Lingsch/games/tree/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script). Source review only. No dialogue, gameplay, art or release changes.

### Established in the game

The story ties Wick’s burial to the inn’s name. Ilse recounts both in a single answer. Marta explicitly directs questions about the name to Wick and disputes his telling. Nobody gives a complete, agreed account of the night.

| Speaker | What the player can learn | Evidence |
|---|---|---|
| Marta Vane | She owns Halwick’s only inn and named it for a story Ilse would rather forget. She regrets losing Ilse as a visitor. Asked about the name, she says only the two of them know why and calls Wick’s version wrong and funnier. Her friend line concerns keeping confidences. | `4_marta.h`, `4_marta.p`, `4_marta.d`, `topics·62121b` in [lives2.js 15](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lives2.js#L15), [people.js 32-33](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/people.js#L32-L33) and [topics.js 32](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/topics.js#L32) |
| Wick Tallow | The gravedigger gave a grey cat a service. He says Ilse’s grey cat returned that evening and nobody claimed the buried one. To a friend he explains why he accepts the laughter. It spares people from thinking about his usual work. | `people·418832`, `people·3fbe4d`, `4_wick.d` in [people.js 54-55](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/people.js#L54-L55) and [lives2.js 23](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lives2.js#L23) |
| Warden Ilse | Under “Wick and the cat” she says her own cat slept on the wall throughout the burial. She follows with “The inn renamed itself. I have not been in since.” This confirms the absence. She gives no fuller motive. She has been Warden eleven years. | `people·94f968`, `people·8b5a94`, `4_ilse.p` in [people.js 11-13](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/people.js#L11-L13) and [lives2.js 9](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lives2.js#L9) |

**Access matters.** Wick’s “The wrong cat” and Ilse’s “Wick and the cat” have no friendship requirement ([screens.js 145-153](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/screens.js#L145-L153), [quests.js 25](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L25)). The separate life stories normally progress from stranger to familiar at 55 disposition and friend at 72, subject to conversation state ([lives.js 275-283](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lives.js#L275-L283)). Keep Marta’s regret and Wick’s private explanation at their respective depths. The capitalized `Wrong Cat` keyword and the inn’s history both use `wrongcat`. Marta and Wick have personal answers. Ilse uses the Watch pool on this route, distinct from her direct answer ([topics.js 248-253](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/topics.js#L248-L253), [talk4.js 91](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/talk4.js#L91), [talkview.js 62](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/talkview.js#L62)). Do not merge these routes during rewriting.

### Accounts, gossip and open questions

- Wick places a cat in the Copper Kettle cellar twenty years ago and calls Ilse a sergeant. An older voice remembers a captain and ale. Marta says she has run the inn nineteen years. Did she name it before taking over, or are the dates approximate? Neither rank nor the sequence is settled. The owner of the buried cat is unknown. See `topics·88560e`, `topics·5c6c5f`, `topics·de453f` in [topics.js 32](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/topics.js#L32) and [topics.js 148](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/topics.js#L148).
- The Watch reports disagreement. A child guesses at a bite. A trader attributes spite to Marta. Street banter spreads the joke. The ballad says the Watch brought a cat of the right colour and the inn kept the name. The Deputy’s Handbook warns against mentioning the cat. These are in-world sources. None establishes a bite, a deliberate insult or who handed Wick the animal. See [life.js 15](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/life.js#L15), [data.js 248](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/data.js#L248), [data.js 256](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/data.js#L256) and [the Vale accounts](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L7628-L7639).
- The inn and cellar have separate place entries. The cellar journal, Watch outcome, well, repairs and fall of the Vale concern the site. No naming resolution found in those branches. The Salt Coast also offers the name for a ship. See [talk3.js 23-30](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/talk3.js#L23-L30), [quests.js 254-259](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L254-L259), [lines.js 69-114](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lines.js#L69-L114), [vfall.js 64](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/vfall.js#L64) and [saltwar.js 70-75](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/saltwar.js#L70-L75).

### Proposed treatment only

Keep the disagreement. Give the player the joke early and let friendship change how they hear it. Leave the precise night unresolved unless Rod chooses a definitive account. For Art, the [two-cat study on wayfarer-art](https://github.com/Lingsch/games/blob/50005b78fafb3118de69fc542af15d5f411a3d14/wayfarer/art/studies/halwick/README.md) fits. Keep “The Wrong Cat” and “Hobb’s Workshop” on signs. Clockwork can be a display. Hobb describes himself as a generalist, with no established clockmaker title (`4_hobb.h`, [lives2.js 20](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lives2.js#L20), [places.js 210-224](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/places.js#L210-L224)). No naming blocker found in the study descriptions.

Rod’s long-term direction is a broad rewrite and thousands of characters whose seeded backgrounds affect one another. **Proposed pilot** for the existing [seeded lives and pinned stories](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/lives.js#L243-L256) follows one shared event through two neighbours. A regular repeats Wick’s joke to a new acquaintance. If the regular later learns why Wick laughs along, they stop passing it on. The acquaintance remembers the earlier telling and can ask why it stopped. Keep each person’s knowledge tied to what they heard. Never generate a witness who resolves the burial by accident. No such behaviour is claimed as live.

**Next step.** Director carries the naming clearance to review. Writing’s next decision with Rod is whether the date and rank differences should remain deliberate hearsay before drafting a tagged rewrite. No Gameplay change requested.

## Living world bible

Maintain dated, sourced entries below or in `wayfarer-handoffs/writing/` on the handoff branch. Record region, person or faction, fact, source tag, trust or quest condition and status. Keep proposed lore separate. Add approved decisions as they arrive.

## Text delivery

1. Rebuild each voice around the speaker’s circumstances. Preserve established facts, regional terms and the keyword system. Check the journal, gossip, earlier choices and alternate outcomes for contradictions.
2. Copy exact backtick IDs and preserve every placeholder, including `${...}` and `{...}`. Keep edits in a tagged draft. Use the script index’s CUT convention only for intentional removals. Avoid silently replacing generated files.
3. For each proposed change supply the source file, tag, speaker, condition, proposed text, affected keywords and expected result. For new quests add prerequisites, stages, branches, failure paths, journal entries, reward intent and unresolved decisions.
4. Give accepted text to Gameplay for implementation and script regeneration. Verify the resulting line against the new live script before marking it released. Useful checks include `saycheck.mjs`, `t181_highlight.json`, `t186_topics.json` and `t193_talk_salt_iron.json` in `wayfarer-dev/`.

## Working agreement

Read the latest [start page](https://github.com/Lingsch/games/blob/wayfarer-handoffs/wayfarer-handoffs/Wayfarer-Start-Here.md) and this role’s file on the `wayfarer-handoffs` branch of `Lingsch/games`. Use `main` for current game code and `wayfarer-art` for source art. The handoff branch is for documentation only. Its inherited game files can be stale. Read the newest instruction from Rod before acting on an older plan.

When finishing, update this file’s current status and append a dated entry. Fetch the latest branch first, preserve other chats’ edits and verify the remote revision. If a write fails, supply the unsaved entry in chat. Link the exact commit or source path whenever work crosses roles. End every reply with the three project links below.

## Session log

| Central date | Evidence and status | Next owner and action |
|---|---|---|
| 2026-12-15 | Three verified Vale references recorded | Writing checks the Warden’s account |
| 2026-12-15 | Writing reviewed main `a1d1d7d` and art `50005b7` on `wayfarer-handoffs`. Ilse links the burial and renaming. Date and rank remain disputed. | Director reviews findings. Writing awaits direction on hearsay. |
| 2026-12-15 | Recorded Rod’s handwritten opening and continuing story plan against main `a1d1d7d`. No game edits. | Writing traces one choice. Rod to clarify clocks and routes. |
| 2026-12-15 | Rod confirmed one shared deadline, competing and combined disasters, and a complete prose overhaul. Seven draft lines checked against main `a1d1d7d` by source only. | Writing reviews the opening cast. Gameplay owns timing and collision behavior. |
| 2026-12-15 | Rechecked Marta’s inn and name prompts. Second draft for review only. | Writing checks the reason for the rift before expanding the scene. |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
