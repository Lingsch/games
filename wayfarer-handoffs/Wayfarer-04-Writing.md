# Wayfarer | 04 • Writing & Worldbuilding

## Approved priorities • December 18, 2026 CT

Rod approved the [Director’s roadmap](Wayfarer-01-Director.md). This section supersedes earlier task queues and sample prompts. At review, [16.27](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1) was live. Recheck current source before starting.

**Focus on the four main Vale storylines and the consequences players encounter after escape.** Work in `wayfarer-script`. Gameplay owns live integration.

1. Compare [live quest logic](https://github.com/Lingsch/games/blob/afdf364/wayfarer/js/vfall.js), the live script and [Script Hub](https://github.com/Lingsch/games/tree/975abf9/wayfarer-script). Map the Choir, Gharro and the Folly, Harron and the tower, and Dunmere and the river. For each, give the entry point, player choices, outcome, escape implications, survivor knowledge and a later consequence. Identify missing links and cite IDs. Distinguish the route earned from the threat that takes the Vale.
2. Start with the route Gameplay tests. Trace one witness through two player choices, displacement and a later encounter. Provide conditional dialogue, speaker and quest IDs, keywords and expected results. Flag missing game state for Gameplay. Keep drafts separate from canon.
3. Extend the pattern to the other routes and seeded regional characters. Preserve player-led dialogue and the existing voice and review rules. Keep Halwick 08 retest 03 together while awaiting results. Continue independent story work meanwhile.

Retire the marked-apple clue while preserving the separate basket investigation. Defer additional standalone investigations, registrar and family-record expansions. Avoid rewriting approved dialogue already in the game.

**Cycle report.** State what changed, where and how a player can try it, what remains unpublished or untested, which roadmap goal it advances, and the next three planned builds. Include branch, revision, tests, blockers and next owner. Update your handoff and end replies with the three project links.

## Writing cycle 02 • December 18, 2026 CT

[Script b3b2909](https://github.com/Lingsch/games/blob/b3b29099c277088a99b82e0636a1b6ed2ff23254/wayfarer-script/campaign/folly-02.jsonl) · [Conditions and test route](https://github.com/Lingsch/games/blob/b3b29099c277088a99b82e0636a1b6ed2ff23254/wayfarer-script/campaign/folly-02.md) · [Batch status](https://github.com/Lingsch/games/blob/b3b29099c277088a99b82e0636a1b6ed2ff23254/wayfarer-script/review/batches.tsv)

**Standing request.** Update Wayfarer_Pangram_Log.xlsx in Rod’s saved files and the TSV at each batch and each report. Use the same workbook, preserve manual updates, append distinct report rows with their actual scope and date, and update the matching batch. Never count duplicate PDFs twice, equate a sample with a full review, or mark a final untested edit as human-rated. Report history covers 27 matched submissions. H01, H04, H05 and LH02 cleared. H03, H06, H07 and S01 closed with waivers or PDF gaps. H08 retest 03 still due, 39 passages together including 048 and 049 unchanged. H02, LH01, VC01 and VF02 lack matched results. H05 marked apple stays retired.

**VF02.** 9,034 new words, 208 keyword replies from 15 speakers and 23 records. The separate 5,000-word sample has 127 complete passages. All new material awaiting first review. No change to older scripts. Choose Gharro’s tower, compare paying Plumb with promising double, then compare handing timber to him with going through Odd. Record whether credit actually arrived. Go west via the shaft and lift, compare Pask and Ketta and follow up at Red Mesa only with a real survivor. A local second opinion works without Plumb. This connects an early wage dispute and decisions about the supports to who will vouch for the player later.

**Verification.** Eleven indexed files checked. 32 isolated existing handler combinations passed. Save migration, ordinary play time, message delivery, credit, landing inspection and all new dialogue await Gameplay implementation and testing. No live changes. Gameplay owns publication. Keep Choir comparisons in the existing test queue.

**Next three.** Harron and Edda’s ward decision. Dunmere warnings and Aldous’s actual crossings. Opening continuity across the four routes using Gameplay's timing, stuck points and witness findings before expanding to generated residents.

## Writing cycle 01 • December 18, 2026 CT

[Script Hub 3608b34](https://github.com/Lingsch/games/tree/3608b343bd16ba56758818ace20fe2b1235e6e8a/wayfarer-script/campaign) · [Four-route review](https://github.com/Lingsch/games/blob/3608b343bd16ba56758818ace20fe2b1235e6e8a/wayfarer-script/campaign/vale-routes.md) · [Two Choir comparisons and draft hooks](https://github.com/Lingsch/games/blob/3608b343bd16ba56758818ace20fe2b1235e6e8a/wayfarer-script/campaign/choir-01.md)

**Status.** Reviewed Director, Writing and the Gameplay Design Bible, then compared published 16.27 and the nine prior script files. [Gameplay 16.28](https://github.com/Lingsch/games/commit/50a55f074a19bbee6b58f6ed24e66728492db8ce) landed during review. The marked apple is gone, ordinary apples and Talk → baskets remain. Its reconciliation confirms 9 H04, 60 H07, 71 S01 and 53 unchanged basket matches plus the documented adaptations. Do not restore obsolete clue hooks from older notes. Approved wording untouched. H08 retest 03 remains a separate 39-passage document. No new standalone investigations.

**Adventure.** All four lines have end logic and exits. Last completed line before the fall decides the exit. The disaster is a separate fact. The first end starts the clock. Seven playtest intervals budget eight hours for one curious run with a substantial route. Time, ordinary traversal and paired reunions are unverified. VC01-001–233 add 9,157 draft words, 215 optional replies and 18 journal passages. Sample 5,000 words, 125 whole passages, all 14 voices and journal. No Pangram result yet. Nothing from VC01 is live.

**Gameplay 16.29 first.** Wick → Shrine Road → resolve the Widow → save before Wenlock’s “Which lamps matter”. Compare teaching the player and choosing Tam Reed. Follow the same Choir finish into the fall, then meet the actual survivors and intervene at Gullsend. VC01-211–233 require distinguishing the promise from completed teaching. Check who credits the quay suggestion. Keep the lighthouse independent. Then compare Ned paying Wick from player funds versus burning the six, a different destination and no witness. VC01-095–210 address displacement, Rose without a referral, Oona's help and the report to Stroud. See the notes for state, expected results and alternate paths. Flag a post-fall 99 falsely reopening Ned’s question and conflicting Wat flags for Gameplay.

**Checks and owners.** The isolated Node fixture passed against 16.27 and 16.28 for all four exits, three Ned decisions across five fates, the two lamp paths, deferral and blocked lessons. Fixed conditions put Tam and Ned north and Wenlock south. No campaign duration or runtime coverage implied. Gameplay owns actual save comparisons, hooks and publication. Writing should use findings to revise the affected passages only.

**Next three writing batches.** Folly and Plumb on the supports and the west passage. Harron and Edda on ward custody, early departure and eastern news. Dunmere and Aldous on warnings, actual boat trips and southern help. Bind later generated witnesses to demonstrated knowledge once these named cases work.

## Earlier delivery notes

**December 17, 2026 CT. All three builds in this cycle are live.** [16.25 at 3af2ed1](https://github.com/Lingsch/games/commit/3af2ed16c6489dbcc0a3df4f3e304d6f9f380fb5), [16.26 at 1ca2e05](https://github.com/Lingsch/games/commit/1ca2e0503e737fd184dcce9e76ba0fc638ab613a), [16.27 at afdf364](https://github.com/Lingsch/games/commit/afdf3647307e7d7566b6afc45447f48f9c5b0bf1). Gameplay published each to main and gh-pages after its playtest. All three Pages deployments and their changed public files were verified.

**Harry’s marked apple (16.25).** Odda’s display has eight apples. Only in_store/store/apple_01 carries the curved HARRY inscription and the reversed leg of the first R. The normal inspect control, rotation and zoom reveal it in place. A distinct inventory item retains identity through trade. The playtest covered all eight targets, a moved apple, purchase, theft, resale, buyback, eating, merchant restock and reload. Reading the mark gives no item, costs no time or coin and records the clue once. A 16.24 save that had already bought all eight apples kept its stock and money. Odda supplied the alternate lead without recording a firsthand sighting. The flags are harryAppleSeen and harryAppleLead.

**Follow the Baskets (16.26).** Harry Bell, May Bell, Vi Bell, Toby Dill, Penny Lake and Linnet Ford now have schedules. The investigation can start with Harry, Odda’s lead or firsthand inspection. At the Wrong Cat, talk with Vi and Marta about the laundry. Prove the return using the note and receipt, or obtain witness consent and inspect the tarred weave on Odda’s counter. An accusation made in front of customers must be corrected publicly. Harry can receive cash, Harry and May can each agree to meals, or the player can leave the loss unresolved and come back. The playtest covered missing witnesses, lost papers, refusal, correction, single settlement, displacement and reload. Counter goods used to crowd out Marta’s Talk prompt. Moving her to the customer-facing side allowed the complete on-foot conversation and paper route.

Writing source [975abf9](https://github.com/Lingsch/games/commit/975abf9abbaf05367dff595d9a5e267bdc0e6c3c). H05 IDs used in 16.25 · 001–005, 010. H05 IDs used in 16.26 · 013–017, 021, 024, 027, 031–033, 035–039, 041–043, 045–052, 054–058, 060, 066–076, 079–083, 085, 087, 092–094, 099, 102, 105, 107–109, 211. Existing runtime names are retained where the manuscripts use aliases.

**Previous proposal, superseded December 18.** The three-build cycle is complete. The recommended next Vale content is the temporary registrar, followed by Little Hollin’s family records. Map those investigations to consent, evidence, Tally’s status and existing save data. Halwick 08 remains in Writing retest. Florrie’s handcart and the other H05 branches are separate future work. Physical handheld performance remains unmeasured. A connected desktop browser could not attach during the hardware check. Repeat the close conversation, seated, mounted and crowded scenes on real devices and record frame times.


**December 17, 2026 CT · [Build 16.24](https://github.com/Lingsch/games/commit/516c4f5fe941b2b75ae74189141e55c195eedc57) is live on main and gh-pages.** [Writing source](https://github.com/Lingsch/games/commit/975abf9abbaf05367dff595d9a5e267bdc0e6c3c) contributed 140 indexed entries. The player can use the new graveyard and Choir replies, temple jam and tower conversations, the physical letter from Rose, the North Gate and Salt Cellar leads, the Gullwatch decision and local Salt Coast side quests. Existing live actor names were retained in dialogue. A player can defer the Admiral’s offer and an already-burning lamp can be reported, including in older saves. Regenerated the regional and world script exports.

Only the IDs listed below were integrated in this release. Other indexed entries remain pending. H08 still has an open retest. Harry’s marked apple, the temporary registrar, Little Hollin’s family records and the other new investigation paths still need their physical clues, consent and evidence states or proposed actors before those conversations can work.

- H04 · 002, 005, 009–014, 019
- H07 · 001–003, 030–031, 040–044, 046, 054, 058, 060, 067–070, 104–108, 114–117, 124–126, 135–140, 156–158, 160, 162–166, 171, 178–179, 181–184, 187–188, 191, 194–195, 198, 201–202
- S01 · 001–002, 004, 007–016, 020–021, 024, 037–039, 062–063, 075, 077, 080–085, 091–092, 094–095, 117, 119, 124–125, 135, 137, 143–144, 149, 151, 156–157, 159–161, 167, 169, 174–178, 183–184, 190–191, 193, 196–200, 203–208

**Gameplay release update · December 17, 2026 CT.** [Build 16.23 at 6c37f89](https://github.com/Lingsch/games/commit/6c37f894c4ec0318298df24e844b60a8f89ad26c) is live. Dunstan now walks both market shift changes. Both placed ledger inscriptions survive reload, unlocking Tally’s desk leaves The Second Ledger unstarted, and taking the quest ledger advances it to stage 20 once. Use those evidence and acquisition states when mapping dialogue. The shared regional deadline is 30 elapsed days after the actual Vale fall. Preserve these conditions in player dialogue and avoid disclosing hidden deadlines. The Script Hub at 975abf9 records Halwick 07 and Saltmarrow 01 closed within their stated review coverage. Halwick 08’s 39-passage retest set stays in order, with 37 newly revised spans. Gameplay integration of selected scripts remains pending.


## Paste into the chat

> This is Wayfarer 04 | Writing & Worldbuilding in Jon’s Games. Use the GitHub connector for Lingsch/games. Read wayfarer-handoffs/Wayfarer-Start-Here.md and wayfarer-handoffs/Wayfarer-04-Writing.md on the wayfarer-handoffs branch, then check current source and relevant handoffs. Follow the December 18 priorities above. Map the four Vale storylines and trace survivor consequences. Keep proposed additions separate from canon. Stay within this role and the current request. Before finishing, update only your handoff with verified changes, open questions and the next step. If GitHub is unavailable, use the attached copy and give me the update to save. End replies with the three project links.

## Current status

December 17, 2026 CT. [Verified Script Hub 975abf9](https://github.com/Lingsch/games/tree/975abf9abbaf05367dff595d9a5e267bdc0e6c3c/wayfarer-script). H08 Retest 02 scored 96% AI on 39 replacements. H08-048 and H08-049 preserved. Revised 37 spans and retained all 39 in Halwick_08_Retest_03_Complete.docx, 988 words. Keep this set together. Awaiting report. Gameplay integration remains separate.

### Earlier results

December 17, 2026 CT. [Verified Script Hub 4b971ea](https://github.com/Lingsch/games/tree/4b971ea214b41ae7854e545de831e2068f6129bd/wayfarer-script). S01 closed with all 86 passages in the tested document rated human. H08 received 96% AI on its 41 replacements alone. Kept H08-131 and H08-134 intact and revised 39 flagged spans. Next review file Halwick_08_Retest_02_Changes_Only.docx contains 1,371 words. Earlier PDF coverage limits still apply. Gameplay integration pending.

### December 16 results

December 16, 2026 CT. [Verified Script Hub fc89783](https://github.com/Lingsch/games/tree/fc897832c1cf991523c6d0a20aeabbee968290b0/wayfarer-script). Retests of changes only. H07 at 7% closed with eight final edits. H08 at 30% has 41 replacements for retest. S01 at 15% has 14 replacements totalling 457 words. Keep the 86-paragraph S01 set intact for the next report. Latest changes untested. First report coverage limits still apply. No runtime changes.

### First reports

December 16, 2026 CT. [Verified Script Hub f577399](https://github.com/Lingsch/games/tree/f57739906ac88d2f9546df70bef50d75edd0b3ff/wayfarer-script). Revised only the reported spans in H07 (42%, 96 entries), H08 (59%, 126) and S01 (41%, 86). Changes-only Word files await retest. No post-edit scores. Two 50-page PDFs ended partway through H07-218 and S01-205. Preserve unreported endings and all human-rated text. No changes on main.

### First delivery

December 16, 2026 CT. [Script Hub 167c531](https://github.com/Lingsch/games/tree/167c5316a2b22af28b3de2c94fdd3a1d72cd643b/wayfarer-script) has 638 new draft entries across Halwick 07 (8,110 words), Halwick 08 (8,067) and Saltmarrow 01 (8,150). Verified each script and its Gameplay notes at this commit. Review files include a separate 5,000-word sample and position key for each batch. Halwick 06 closed at 7% on the complete retest. Two Silas replies revised after that result without another test. Keep sub-1,000-word retest sets together.

Writing next reviews reported spans in place. Gameplay selects drafts and maps quest states and hearing checks before release. Confirm Dapple’s roster and kinship wording, and handle a lamp lit before the Admiral assigns Gullwatch. No changes to main.

### Earlier status

[Script Hub e0bddf6](https://github.com/Lingsch/games/tree/e0bddf6b133ba08ddbeaa7a6b7502904d8700b3a/wayfarer-script) is the current writing source. Halwick 04 completed review across passes. Three new drafts total 24,801 player-facing words in 631 entries. Halwick 05 covers the apple and the handcart, Little Hollin 02 follows Peter’s mark and Ada’s parcel, and Halwick 06 covers the registry and post. All three await review and mapping. No release. Gameplay and Art can evaluate a single marked apple at Odda’s as the first inspection clue. Can a specific fruit retain a visible mark and identity through handling and reload? See the per-batch notes in the hub before integration.

### Prior milestones

Halwick 03 is ready for review with a 5,000-word sample drawn entirely from the new batch. No release.

Halwick people 02 adds entries 25 to 39, plus Kit and Sal, for review. Revision 5 remains unchanged. First Halwick character group drafted. See Halwick people 01 for 24 profiles, 80 topic or document samples and six branching consequences. No production edits.

**Approved format, 2026-12-15 CT.** Focus on player-led keyword conversations, readable records, and independent NPC knowledge. No narrative prose, stage directions or scripted scenes in current writing. Defer scene design until Rod reopens it. Keep cloning and the quarry inquiry. The funeral can be background history. No encounter is required to introduce the two Clems.

Vale inventory complete for story review. Mage’s tower retained. Clem crossover endorsed. The good tower mage is a failed clone. The evil original directs events in secret. New ensemble, opening, optional inquiry and four linked plots drafted for review. The shared deadline and interacting disasters stand. No production change.

## Halwick 03 | Work, wages and the roads out | 2026-12-15 CT

Review draft only. 8,144 player-facing words across 215 replies, 27 records and 22 journal entries. H03 numbers identify new text for review. Speaker notes point to existing roles where known. Retain the original IDs and keywords on implementation. Proposed mechanics and characters remain subject to review. The first two batches and the tested Revision 5 copy remain separate.

**Reading the conditions.** Require personal knowledge and actual presence throughout. Public replies work at first meeting. More specific conditions override general replies on the same topic. Documents require access to the actual object. Do not reveal a private letter through the journal. All errands are optional and grant no automatic reward. Suppress an objective after success, death, loss of access or a newer lead. Check [Gameplay sections 6 and 11](Wayfarer-Gameplay-Design-Bible.md) and [object identity](Wayfarer-Interactive-Object-Standards.md) before mapping text to code.

- **Shop and bakehouse.** Apple lines depend on ownership, observed actions and the fruit's condition. Proposed original sack clue requires inspecting the folded hem. Green wool alone identifies a supplier. Washing removes the flour print. Moving preserves it. A fresh sack cannot inherit the print. Keep the carter available as an alternate lead. No price or inventory changes here.
- **Registry.** Payment to Lettie, the unsigned receipt, confirmation of Joss and repayment are independent. A split payroll needs bank approval. Only issue the final receipt after the Watch acts. Resolve both Clems' employment independently. Preserve the possibility of finding either first.
- **Wedding.** School relocation can block the meal. Confirm room, cover and consent before offering a venue. The blue trace and changed music narrow the inquiry without identifying a culprit. Keep the night investigation independent.
- **River.** Cross-check actual passenger lists, return clearance and readings. No second journey guaranteed. Authorisation for Sidra's cash requires her explicit agreement and delivery. The player may decline.
- **Roads and post.** Use a single consistent journey for each family member. Gate each eyewitness by that person's route and knowledge, independently of the player's exit or the calamity. North has both boys handed over, west has a search, east a shoe repair and south a divided crossing. Later sightings supersede earlier leads. Personal responsibility survives reconstruction. Use the job offer only if Renn survived and recommended the relief worker. No automatic shared knowledge after the sitting.

### The price of the sack

**Odda | odda**

- `H03-001` **Who are you** Odda. If you’re waiting for the other woman she’s gone home to see to her hens. I can generally find whatever it is she’s put away.
- `H03-002` **How are you** I’ve got a splinter somewhere in the heel of my hand. Can you see it? Hurts like the very devil every time I lean on the counter.
- `H03-003` **Work** I sell most things by the pound. Eggs by the dozen if you want them cheap. If you want to pick out all the big ones you can pay me for them singly.
- `H03-004` **This place** We used to live upstairs. I can remember sitting on the landing putting the tops on little pots of mustard. My sister got a penny a hundred. I got to lick the spoon.
- `H03-005` **Apples • stock present** Have one out of the bottom if you like them soft. Hold the tray up while you do it or you’ll have the lot down round your feet.
- `H03-006` **Apple • player holding unsold fruit** You going to want that one? I’ll have to weigh it before you take a bite.
- `H03-007` **Apple • bought whole** There you are. Would you like me to rub it up for you? I’ve a bit of clean apron left somewhere.
- `H03-008` **Apple • moved in shop and found by Odda** I wondered where that had got to. Leave it there a minute. I want to see if the shelf’s got a slope on it.
- `H03-009` **Apple • taking witnessed and unpaid** You owe me for that apple. You can come back round the front and give it to me through the window if you’re in such a hurry.
- `H03-010` **Apple • settled after challenge** Thank you. Now would you mind shutting the door properly? You’ve let her hens in again.
- `H03-011` **News • flour missing** Una’s sent me a little boy to ask if I’m quite sure I sent the flour. I sent him back with the man who loaded it. I expect I’ll get the pair of them back in a minute.
- `H03-012` **Sacks** A sound sack’s worth money. You get yours back when I get mine back. If you’d rather tip the whole business into your hat I shan’t charge you for the sack at all.
- `H03-013` **Mark • stitch seen** Turn the mouth over. See where the wool goes through twice? My sister does that. I can do a row of those in the time she takes to start one, only hers stay in.
- `H03-014` **Mark • after flour recovered** Yes, it’s one of ours. Have a look at the bottom before you give it back to Una. If it’s been dragged I’ll have to sit up half the night putting another piece in.
- `H03-015` **Sister • familiar** I never did get my half of that horse. Every year I go out for onions and every year she gives me a little less change. She says I owe her for his keep.
- `H03-016` **Wedding • tables free** How many do you want sitting down at once? I can let you have two good long ones if somebody fetches them back that evening. I’ve a delivery due first thing.
- `H03-017` **Wedding • tables lent** Will you ask them to leave the cloths on when they bring them back? Last time everybody took an end and nobody took the legs.
- `H03-018` **Wedding • one returned damaged** Oh, I know how it happened. I was standing on it myself when it went. Get Hobb to put it on my account.

**Una Finch | proposed bakehouse**

- `H03-019` **Flour • cart overdue** I’ve got enough for what’s in the window and that’s your lot. If you’re after bread for tomorrow I’d sooner you came back this afternoon before I took your money.
- `H03-020` **Sack** Well, there’s a little wooden scoop lives in the bottom of each one as far as Odda’s concerned. I’ve bought that same scoop off her by weight about forty times.
- `H03-021` **Mark • player shows stitching** I could show you six just like it in the yard. You want to see if there’s a floury little hand on the inside. My granddaughter went round stamping them all for me.
- `H03-022` **Hand • asked why** We were doing numbers. I’d put one finger up and she’d dip hers in the water and do the same in the flour. We got all the way up to five before her mother came in.
- `H03-023` **Pay • no flour** I can show you how to knead if your hands are clean. I can’t pay you to stand about with your fists in an empty bowl.
- `H03-024` **Pay • supply restored and shift open** I could do with you here before the first lot goes in. It’ll seem a cruel hour when you get up. You’ll be finished in time to have your breakfast in bed if you’re that way inclined.
- `H03-025` **Fishing • familiar** I’ve told her if she can get her mother to wake her we’ll go. She’s laid her clothes out on the floor in the order she means to get into them.
- `H03-026` **Clem • only bakehouse applicant known** Aye, I took him on. Took him long enough to ask. He’s been bringing me little bits of his bread to try since he was about the height of the till.
- `H03-027` **Clem • both have applied** I’ve one wage to give out on Friday. I could split it if they wanted half a week apiece. Would you work for half a week if you’d been promised a whole one?
- `H03-028` **Trial • witness Monday** I’d burnt the bottoms on a dozen. He cut the crusts off so thin I was able to sell the lot down at the kitchen. I paid him for that morning. I’ll tell whoever wants to know.

**Clem Dorr | bakehouse**

- `H03-029` **Work** I go in early and get the boards out. She doesn’t like them laid flat overnight. If you do that they keep the damp underneath and you get a sort of taste to everything.
- `H03-030` **Trial • Monday** I’d been awake since about two. Every time I started dropping off I’d get to thinking what if she’d meant the Monday before and I’d have to get up and look at the slip again.
- `H03-031` **Other Clem • met** I wish people would stop asking him about the boat. Go and ask Lettie what she called it. She was the one who painted the bloody name on the side.
- `H03-032` **Half shifts • offer known** Could I keep the mornings? I don’t mind if he gets the longer half. Only she’s going to show me the fancy work on the tops and that’s all done before anybody’s up.
- `H03-033` **Fancy work** You do the leaves with scissors. I’d always thought she pinched them up with her fingers. I’ve spent hours at home trying to get mine to come to a point.
- `H03-034` **Brass • loan acknowledged** Joss was going to leave it under the pot when he got in. I kept lifting the pot up and putting it back down. There’s a clean little circle there if you don’t believe me.
- `H03-035` **Wages • mistaken payment received** She’s paid me for a day down the workings. I was going to take it back myself. Would you come along? The man at the desk gets a bit loud when he thinks you’re slow.

**Clem Dorr | relief crew**

- `H03-036` **Work • recovered** I asked about baking. They said I’d been in already. I went round the back to see if they’d put my things out and there was my apron going round the yard with a man in it.
- `H03-037` **Monday • cash shift** A fellow came up while I was doing my boot up and asked did I fancy earning as much in a morning as I generally did in a week. I thought there’d be something filthy to shovel.
- `H03-038` **Apron • met the baker** It’s mine all right. I did that pocket. It’s too far round the side and you end up with your hand down your trousers if you’re in a hurry.
- `H03-039` **Half shifts • offer known** How much would I get if I did all the washing up as well? I can sit for that. I know where she keeps a stool.
- `H03-040` **Boat • public** I put a little fellow in it for Lettie. He was half a clothes peg with a face done in ink. When we fished him out of the mud he’d got his mouth halfway round the back of his head.
- `H03-041` **Rescue • Renn stayed** Renn kept asking what I’d have to eat when we got out. I’d got as far as the onions and he made me start over. I think he was having trouble keeping awake.
- `H03-042` **Rescue • player reached him alone** I thought you’d gone when you stopped talking. I could hear my own voice coming straight back at me. I didn’t know if you’d got any of it.
- `H03-043` **Pay • other Clem brought money** He came all that way to give me the money and then he stood about like he wanted me to count it. I wish now I’d asked him to stay for a bit.

**Records | shop and bakehouse**

- `H03-044` **Sack • examine original folded mouth** Two loops of green wool pass through the hem together. A little farther along, four finger marks show in the flour on the inside. The smallest has a streak down to the seam.
- `H03-045` **Sack • washed original** A long green stitch has come loose where the mouth folds over. The inside smells of the yellow soap Tilda uses on the inn linen.
- `H03-046` **Sack • unused replacement from same supplier** The green wool goes twice through the hem. A twist of straw is caught in the knot.
- `H03-047` **Odda’s receipt • returned sack** Received of Mrs Finch one sack in fair order. Deposit returned and the cost of the other six to stand over till she’s had a chance to look in her yard. Odda
- `H03-048` **Una’s note • before recovery** Odda, I’ve sent little Hal back with your carter. Will you ask him to point out to Hal just where he left the load? He keeps telling me the back door and we’ve been standing at it for a good ten minutes.
- `H03-049` **Trial slip • bakehouse Clem** Clem, come Monday as soon as you see a light in the bakehouse. Bring your own dinner. I know what Lettie’s told you and she’s welcome to come and spend a day here on nothing but hot rolls if she thinks she can do it. Mrs Finch
- `H03-050` **Wage envelope • crew Clem only** C. Dorr, relief. Paid one morning in advance. Balance to be collected in person. Ask him to bring back the little rule with the brass ends if he’s still got it.
- `H03-051` **Journal • mark only** Odda recognises the green stitching. Ask Una Finch how to tell which sacks reached her bakehouse.
- `H03-052` **Journal • hand seen** Show Una the finger marks inside the sack. Keep the mouth folded over till she’s seen them.
- `H03-053` **Journal • marks gone** The sack has been washed. Ask the carter where he set down Una’s flour.

### The back room

**Tilda Rusk | laundry**

- `H03-054` **Work • linen contract held** Leave it in the basket on the step if it’s ordinary washing. If you’ve spilt anything on it I want to know what it was before I get it wet.
- `H03-055` **Joss • death unconfirmed** He can’t pass a line of washing without running his hand along it to see what’s dry. I put the shirts nearest the road so I can tell if he’s been by while I’m in the back.
- `H03-056` **Joss • death confirmed to Tilda** I had them bring his clothes here. Somebody’s been good enough to go through all his pockets for me. I’d have liked to do that myself.
- `H03-057` **Pockets • familiar after clothes returned** You’d find the oddest things. He’d bring home a nice bit of string if he found one and wind it round a stone so it didn’t get all in a tangle. I’ve got a drawer you can hardly lift.
- `H03-058` **Brass • loan learned** I told him to go and see Sidra in the morning. He said he’d sooner lose a day than go round to that house asking her for work in front of her mother.
- `H03-059` **Allowance • knows payment before correction** If they’ve already paid it out to Lettie what happens when I go in? I’d like to know before I walk all that way with my hand out.
- `H03-060` **Lettie • told directly by Lettie** She came round with her purse. I got quite cross with her in the end. She kept trying to give me the bit she’d spent as well and I could see what she’d got left.
- `H03-061` **Lettie • heard first from a customer** Mrs Bram asked would I be putting up my prices now. That’s how I found out. I’ve been in and out of that kitchen every day this week.
- `H03-062` **Delay • asked before payday** I can wait till Friday if you’re sure they’ll pay the lads then. I’d like something down on paper today. I’ve had a bellyful of people telling me to come back.
- `H03-063` **Delay • payday passed unpaid** They’ve had their Friday. I’ve put my good dress on and I’m going in as soon as I’ve got this lot off the line. Would you come and hold my place while I change my shoes?
- `H03-064` **Receipt • correction complete and receipt in hand** Look at the name for me, will you? I’ve had my glasses on and off so often there’s a sore place behind my ear. I want to be sure before I put it away.
- `H03-065` **Work • linen contract lost** I can take the whole house if you want. Sheets and all. I’ve got Mondays free now and I could do with the money.

**Lettie Dorr | marta**

- `H03-066` **Rooms** How long do you mean to stay? I can put you up over the kitchen quite cheaply if you’re up with the birds. If you’re here to sleep I’d spend the extra.
- `H03-067` **Kitchen • familiar** Go on through. If you see the fellow with his hand in the pickle jar tell him I’ve found him a fork.
- `H03-068` **Floor • before closure** Could you put your mug down on that end for me? I want to see if it goes the same way as mine did. Best drink a bit off it first.
- `H03-069` **Floor • closed for rescue** I’m serving out the front window. If it’s a bed you’re after you can still get up the outside stairs. I’m afraid you’ll have to carry your own hot water.
- `H03-070` **Receipt • still unsigned** I was going to sign it when I had a minute. Then somebody came in and told me my brother was round the corner teaching a little girl to plait dough.
- `H03-071` **Money • refund pending** Four left. I can put the rest in out of tonight’s takings if we have a decent night. How soon do they want it?
- `H03-072` **Tilda • knows identity and has not told her** I keep thinking I ought to take something round for her tea. She’ll know the minute she sees me coming up the path with a plate. Would you mind the bar while I go?
- `H03-073` **Tilda • visit completed** She wants me to come back with the washing on Monday as usual. I’d got halfway home before it occurred to me I’d left the basket in her hall.
- `H03-074` **Tilda • customer told her first** She sent my sheets back wet. They’re hanging off every rail in the place. I’d sooner she’d come in here and had a good shout at me where I could answer her.
- `H03-075` **Brothers • both at inn** One of them wants to pay me rent and the other one’s been in the cupboard measuring up for another shelf. I’m going to have to start charging somebody. We’re getting through an awful lot of butter.
- `H03-076` **Room • both want childhood bed** I offered them mine and they both said the draught makes their teeth ache. Well, I’ve been in there eleven years and I’ve still got most of mine.
- `H03-077` **Coast • friend** I’d like a room where I can stay in bed and see a boat go by. Do you reckon they’d let you go up and have a look out of the window before you paid?

**Pim Dyer | pim**

- `H03-078` **Returns • second sheet absent** You can read what’s here. Mind that little bit tucked in the back. It came loose on me this morning and I’ve only just got it in the right place again.
- `H03-079` **Returns • second sheet arrived** I’ve got a man paid twice for one morning and six others who’ve had nothing. Will you sit that end and call the numbers out? I keep going back to the same one.
- `H03-080` **Ring • player asks to erase** I can draw a line through it and put my name beside it. If I rub it out, when they come in next week I’ll have to remember why there’s a hole.
- `H03-081` **Brass • physical token only** The number agrees. Are you asking me who took it out or who brought it back? I can tell you the first one now.
- `H03-082` **Times • player presses** I went out for a pie and when I got back it was sitting in my saucer. I don’t even know how long I was gone for the pie.
- `H03-083` **Copy • protection granted** I’ll do you one now. Could you stand a little to the left? He can see my hand from his desk and I’m supposed to be getting on with the marriages.
- `H03-084` **Copy • refused without protection** I’ll show it to anybody who comes in on business. If you want a piece of paper you can carry out of here with my writing on it, I’d like a word with Orla first.
- `H03-085` **Correction • submitted** Has anybody told the woman who does the washing? She sat here yesterday with her gloves on her lap all through dinner. I thought she was waiting for somebody.
- `H03-086` **Correction • paid** Here, take this one with the seal. The other’s for me. He makes me keep every scrap I spoil and that’s about the nicest mistake I’ve been able to put right all week.

**Iven Mott | mott**

- `H03-087` **Allowance • general** The Watch tells us who’s to have it. We’ll give it to you here or send it round if there’s nobody you can leave the house with.
- `H03-088` **Receipt • unsigned and authorised inquiry** I can tell you the money went out. I can’t put my finger on who took it from the girl until somebody signs for it. Was there anybody else in the room?
- `H03-089` **Tilda • player asks for balance** If she wants you to know what she’s got in here she can come in and tell you herself. You’re welcome to use my chair.
- `H03-090` **Crew • concern about stopped wages** Bring me the names that nobody’s arguing over. I’ll have those fellows paid by dinner if I can get the order in time. Leave the disputed one on a sheet by himself.
- `H03-091` **Crew • payment confirmed** They came in together. Had a job getting the last one in till the first one got out. Who told them they’d all have to come at once?
- `H03-092` **Orla • friend** When we were little she used to draw a line down the middle of the bed with a damp finger. Spent half the night waiting for me to roll over it so she could have the whole thing.

**Orla Venn | ilse**

- `H03-093` **Report • missing workers** Start with the last one you spoke to yourself. Where were you standing? I’ll get the other names off you when I’ve got somebody on the way.
- `H03-094` **Brass • two claimants** I can take a statement from each of them. You’ll have to give me something I can put at the top so the clerk knows which one to send for.
- `H03-095` **Witness • Pim asks protection** Have her bring the book here if she can. If she can’t, I’ll go over there. You can tell her I’ll stay till they shut up for the day.
- `H03-096` **Settlement • corroborated Joss and belongings at Watch** I’ll sign for the change. Will you tell Tilda she can come straight in the side way? Her husband’s things are still laid out in the front room.
- `H03-097` **Settlement • conflicting accounts** One man’s told me what he heard in the dark. The other’s told me what he read off a bit of brass. I’d like to hear from the person who brought the body up.
- `H03-098` **Rescue • contact made** How many answered you? Give me a number you’re sure of. I’ve got people out there waiting to hear if they can send a cart on to the next house.
- `H03-099` **Rescue • player delayed report after contact** When did you first hear them? I need the hour as near as you can give it. Their people are going to ask me the same thing.
- `H03-100` **Father • safe with neighbour** He’s next door playing cards for buttons. He’ll be round for his other coat when he runs out. I’ve taken the good ones off it.

**Records | Watch and guild**

- `H03-101` **Pim’s loose slip • original** The brass in my saucer came back while I was out. I’ve asked at the other desk and he thought I’d left it there myself. Put the time in if anyone comes forward who actually saw it handed over. P. Dyer
- `H03-102` **Bank instruction • authorised split** Pay the six names below on presentation of their ordinary tickets. Keep the relief entry open for me. Anyone coming from the workings in wet boots may draw at the side window. We’ve only just had the boards done. I. Mott
- `H03-103` **Laundry bill • relationship intact** Lettie, there’s one good sheet gone through at the foot. Turn it round tonight and I’ll fetch a patch when I come in. I’ve taken the cost of the soap off what I owe you for Joss’s dinners. Tilda
- `H03-104` **Laundry bill • contract ended** Mrs Dorr, the enclosed is the last of your linen except for two pillow slips which were still soaking when your girl called. Please send someone for them before noon. I shall want my basket back.
- `H03-105` **Watch receipt • signed correction** Burial allowance for Joss Rusk. Claim entered by Tilda Rusk in person. The first payment is under inquiry. Mrs Rusk is to be paid in full and need not attend again. Orla Venn, Warden
- `H03-106` **Journal • unresolved payment** Take the disputed relief entry to Iven Mott at the bank. Ask whether the other workers can draw their wages separately.
- `H03-107` **Journal • separate order accepted** Tell Tilda Rusk at the laundry that the other wages can go through. Ask when she wants to take her claim to the Watch.
- `H03-108` **Journal • receipt issued** Take the sealed receipt to Tilda if she still wants you to check the name.

### A place for the wedding

**Sal Coalhand | flowers**

- `H03-109` **Flowers • shop open** How far are you carrying them? I can leave the stems long and put a bit of wet rag round them if you’ve got a way to go.
- `H03-110` **Wedding • date unsettled** Kit would do it this afternoon if I let him. He’s afraid if we leave it any longer somebody else will die and we’ll have to wait till the mourning’s over.
- `H03-111` **Father • familiar** Dad wanted us to have the whole yard full of people. He drew me a little plan to show where he’d put everybody. He’s got himself down twice so he could eat with both his sisters.
- `H03-112` **Mother • friend** She’s been putting by a penny every time somebody pays in cash. The jar got too heavy to lift last winter. I know because we had to move the cupboard with the jar still in it.
- `H03-113` **Room • lease signed** We can just see my mother’s chimney from the bed if we put it where Kit wants it. If we put it where I want it we can open the cupboard.
- `H03-114` **Meal • inn shut** I’ll go and tell Mum. Could you find out if Brida would let us eat over there? I don’t want to get Mum all dressed up and have her walking about looking for a chair.
- `H03-115` **Meal • temple full of pupils** Oh, leave the children where they are. I’ve known what it’s like going all winter with a wet backside. Is Hobb still waiting for that wood?
- `H03-116` **Small wedding • offered privately** Would you come? I know I said just family. I’d like somebody there who’d be willing to go and fetch my mother if she takes it into her head to stay home.
- `H03-117` **Warning • player requested secrecy** I told Kit. I’m sorry if that makes things awkward for you. You know what time he gets home. How was I going to stop him going past there without telling him why?
- `H03-118` **Wedding • meal held** We forgot to put the flowers out. Can you believe it? I got home and there they all were in the wash tub with the ends cut fresh that morning.

**Kit Bram | tannery**

- `H03-119` **Room** We’ve got a bit of a disagreement over the bed. I’ve asked Hobb what he’d charge to make it a foot shorter. He wants to know which of us is going to sleep curled up.
- `H03-120` **Wedding coat** I bought it off a fellow who said he was about my size when he got married. I reckon his wife must’ve been feeding him awfully well ever since.
- `H03-121` **Meal • room lost** I can get the yard clear if Mum lets me shift the hides. Would you eat in a tannery? Be honest. I’ve lived over one so long I can’t tell when it smells.
- `H03-122` **Meal • yard offered and rain likely** I’ve enough oiled cloth to cover the tables. Everybody’ll have to get in under it to eat. Is Sal quite set on having those tall things in the middle?
- `H03-123` **Music** Merrit says I’m to watch his mouth. When he shuts it I’m to shut mine. I’ve been doing that and now he says he wants me to start a bit later as well.
- `H03-124` **Handcart • after seeing it** There was a bit of blue stuff caught up round the wheel. I got it on my cuff when I pushed the cart over. Have a look if you want. I haven’t had it washed yet.
- `H03-125` **Handcart • cuff washed** I took the coat to Tilda’s. She’s got it out. You’ll have to ask her what it was, I’m afraid. I was rather hoping it’d come out a bit bigger as well.
- `H03-126` **Yews • after Sal’s warning** She’s been coming to fetch me after work. I’ve started leaving a bit earlier so I can meet her halfway. It’s her walking up there on her own I don’t care for.

**Hetta Coalhand | hetta**

- `H03-127` **How are you** I’ve a mouthful of pins and a daughter who can’t stand still a minute. Here, take this end. Does that look level to you?
- `H03-128` **Dress** I did the hem when she was standing in her stocking feet. She’s gone out this morning and bought herself a pair of shoes with heels on. I could wring her neck.
- `H03-129` **Wedding • friend** There was a time when I’d have sold the lot for another afternoon with her dad. Now I get a bit of a fright when I think what he’d say if he came back and found out what I’d spent.
- `H03-130` **Guest list** That’s his writing. See the little crosses? Those were the ones he’d have to go and fetch himself because they were too proud to come on a general invitation.
- `H03-131` **Small wedding • Sal asked** Has she told you she wants it small? She keeps saying she doesn’t mind. I could do with hearing what the girl actually wants before I order another goose.
- `H03-132` **Small wedding • agreed** We’ll have the rest of them in for a drink afterwards. I’d best go and tell my sisters before they get the news off somebody buying nails.
- `H03-133` **Yard • proposed** Give me till tomorrow to ask round. I know what happens to a white frock the minute you sit down on something Kit says he’s wiped.
- `H03-134` **Meal • cancelled by disaster and Sal safe** I got her out of the dress before we left. I’d a queer idea I could get it all back into the box if somebody held the lid for me.

**Merrit Valehouse | wick**

- `H03-135` **Work** If you’re wanting a stone cut I can give you the name of a fellow. I’ll do the lettering on wood myself if you don’t mind waiting till I’ve got daylight.
- `H03-136` **Yews** See the one with the brown bit down the middle? Come up behind that one. The others are full of rooks and you’ll have the whole town up if you disturb them.
- `H03-137` **Practice • tune heard** Sing me the bit just before they stop. Go on, I’ve heard worse. I need to know whether they go back up at the end or stay down with me.
- `H03-138` **Ending • lower version confirmed** Well, I only wrote that out Tuesday evening. I left a copy on the seat for anybody who’d missed practice. It was gone when I came back for my hat.
- `H03-139` **Old version • higher ending** That’s the way we used to do it. Ask Sal to show you where we changed it. She can sing either one if you catch her early enough in the day.
- `H03-140` **Cart • public** I generally leave mine with the handles up on the wall. Somebody keeps setting them down flat and the first handful I get in the morning is usually slugs.
- `H03-141` **Wheel • blue trace known** Hobb put blue round the new hub so I’d know which one to oil first. Does his other cart have it too? I’ve never had the two of them together.
- `H03-142` **Audience • familiar** They bring their own cushions now. I was off with a cold one week and they came round to the house. I had to do a verse out of the bedroom window.
- `H03-143` **Grave • correction authorised** I can cut Joss on it this afternoon. Would you ask Tilda if she wants Joseph? I knew a man thirty years once and only found out what he was called when I came to bury him.
- `H03-144` **Grave • name still contested** There’s a woman been here twice to leave flowers. She stands there with them till I’ve gone past. I’d like to give her somewhere she can put them down.

**Hobb Allhands | hobb**

- `H03-145` **Cart • asked about blue** That’s the colour I had left over from a job on a front door. I did three hubs and the handle of my dinner pail before I got to the bottom of it.
- `H03-146` **Wheel • cart present** Turn it slowly for me. Hear that? I bored it a shade off and I’ve been listening to it complain ever since. I’ve offered to put it right whenever he can spare the cart.
- `H03-147` **Clock** Would you buy it? No, I thought as much. Fellow who brought it in for repair said he’d be round on payday. I’ve never found out who he works for.
- `H03-148` **Roof • timber reserved** I promised the school they’d have it by the end of the week. If you take it down the workings I want you to come with me when I tell Mrs Burdock.
- `H03-149` **Roof • timber diverted** I’ve had a look up there. I could cover the bad bit with sailcloth if I had a piece wide enough. Ask Iva if she’s still got that old one off the Patience.
- `H03-150` **Roof • sailcloth offered** Let me spread it out on the ground and have a look through it first. What’ll keep a boat going along in a decent breeze won’t always keep the rain off a child.
- `H03-151` **Roof • patched** I’d leave the pail where it is for the first good shower. If it stays empty you can tell the little fellow he’s welcome to have his drum back.

**Sister Brida | maren**

- `H03-152` **Wedding • room occupied** They’ve got their letters laid out on the floor in barley. I promised Mrs Burdock we’d leave them where they were for tomorrow. How late can you put off laying the tables?
- `H03-153` **Wedding • available with cover and tower duty accepted** I can give you the room from dinner on. Somebody will have to stay and wash up. I’ve got to start the porridge before I go up to the tower.
- `H03-154` **Kitchen • cover unfilled** I’ve had four offers to come and help serve it. Would any one of the four like to come in while it’s still dark and get the fire going?
- `H03-155` **Kitchen • paid cover confirmed** Show whoever comes where the oats are. I put them up high after we had mice and half the people who open that cupboard think we’re out.
- `H03-156` **Bowl • chipped original returned** Oh, let me see. Yes, that’s mine. I’d know that little blue bird anywhere. My mother did a whole set and that’s the only one she got facing the right way.
- `H03-157` **Bowl • replacement offered** I can certainly use it. Would you keep an eye out for the old one all the same? I’d like to keep that one at home from now on.
- `H03-158` **School • returned to schoolhouse** It’s very quiet in here. I found myself getting quite put out at a man for scraping his chair this morning and last week I doubt I’d have heard him drop it.

**Records | household and temple**

- `H03-159` **Seating plan • Hetta’s copy** Put my sisters at opposite ends and leave a place for me at each. They’ll be all right once they’ve eaten. Kit says his mother will want the door handy. Find out if she means the kitchen door before you move anybody else.
- `H03-160` **Sal’s order book • wedding page** Six little bunches tied short for the tables. Keep the tall white ones for the window at home. Mum’s to have whatever she likes out of the front before I let anybody in on the morning.
- `H03-161` **Practice sheet • lower ending** Alto parts as before. Basses please come in where I’ve made the blot. Sal, I’ve got you down with your aunt for the last two lines. See if that’s any easier and let me know before I make any more copies. Merrit
- `H03-162` **Borrowed room • kitchen notice** Children are to leave their coats on the end bench. Please feel in the pockets before you take one home. We’ve had a little boy go all the way to the far end of town with somebody else’s pet mouse.
- `H03-163` **Hobb’s estimate • temporary patch** To taking up the broken ends and making good with canvas supplied by the school, half a day. I’ll come back after the first rain at my own expense provided nobody’s been up there in the meantime to see how I did it.
- `H03-164` **Journal • blue seen** Ask Hobb which carts he marked in blue. Kit found a scrap on his cuff after moving one by the yews.
- `H03-165` **Journal • lower ending identified** Ask the wedding singers who could have taken Merrit’s copy after Tuesday’s practice.
- `H03-166` **Journal • no singer available** Listen by the yews at the graveyard between nine at night and four in the morning.
- `H03-167` **Journal • room available** Tell Sal where she sells flowers when Brida can spare the temple room.

### Who came over

**Iva Dace | Dunmere**

- `H03-168` **Who are you** Iva Dace. I own the half of the Patience you’re standing in. You can pay me here if you’ve got the right money.
- `H03-169` **How are you** Depends how far up that bank I’m going to have to climb to get my breakfast. Have they brought the basket down yet?
- `H03-170` **River • public** See the iron staple in the wall? I get a bit of chalk round the water line there every morning. You can make out yesterday’s if you get your head down level with it.
- `H03-171` **Reading • taken elsewhere** Whereabouts on the mill did you put your mark? There’s a step down between the two doors. It’s near enough a foot and it matters which side you stood on.
- `H03-172` **Reading • second needed** Would you go back and see what it’s done since you left? Take the same bit of stick. I can work with that as long as you put the same end down.
- `H03-173` **Bridge • clearance uncertain** I want to know how much daylight there was over the top when Fen brought her in empty. Did anybody have to get down to pass under?
- `H03-174` **Passenger list • low houses only** I put the ones who need carrying at the top. Can you read that last one? I wrote it on my knee and now I can’t tell if I meant the woman or the street.
- `H03-175` **Passenger lists • both seen** Here’s Mrs Malm on his and here she is on mine. Unless Sidra’s got another mother somewhere we can take one more than we thought.
- `H03-176` **Sidra • priority requested** I’ll happily take her mother. She’s been down twice to ask after the people next door. Has Sidra got anybody going in for them?
- `H03-177` **Sailcloth • spare aboard** There’s a bundle under the forward seat. You’ll have to get Fen to shift his things. He’ll tell you there’s nothing of his down there. Ask him whose trousers they are.
- `H03-178` **Sailcloth • in use for passengers** We’ve got an old man lying on that and I’m afraid he’s liable to be lying on it for some little while. Will a piece off the end do?
- `H03-179` **Knee • familiar** It goes out from under me coming downhill. Fen walks backwards in front of me like a man trying to coax a cat out of a tree. I’d be obliged if you didn’t encourage him.
- `H03-180` **Fen • friend** We had a lovely first year after we parted. He took me to the fair and won me a comb. I can’t remember the last time we’d been anywhere together before that without somebody paying us to take them.
- `H03-181` **Crossing • first trip complete and return uncertain** I’ll give you the names I saw get off. There’s one more little fellow than I put down. He was asleep inside his dad’s coat when they came on.
- `H03-182` **Crossing • return impossible** I’ve sent a man along the bank to tell them. If you get there ahead of him will you make sure the ones waiting up at the houses hear as well?

**Fen Dace | aldous**

- `H03-183` **Work** I take her across and Iva gets everybody off. If she’s busy you can help by staying where you are till the people behind you have got their feet under them.
- `H03-184` **Stone • familiar** Three years we carried it. By the finish I could tell you to within a shilling what a wall had cost just by looking at it from the water.
- `H03-185` **Sidra • promise made** She asked me straight out in front of the lot of them. I said of course I would. I thought I could get back for the others well before anybody was ready to leave.
- `H03-186` **Low houses • earlier promise** I gave them my word on Sunday. Go on up and ask if you like. They were all stood there in their good clothes and I said I’d take them as they were.
- `H03-187` **Crew • friend** I spent a winter flat on my back. Every Saturday one of those men came down with the fare for a crossing he’d made on foot. I’ve had a long time to think about what I’d do for them.
- `H03-188` **Bridge • full load passed** I could reach up and run my hand along the bottom of it coming through. I used to stand up there and try to spit into boats when I was a lad.
- `H03-189` **Return • clearance verified and second reading safe** I’ll try her back while we’ve got room. Will you get the folk up the bank moving now? I’d like to find them ready to step aboard when I come in.
- `H03-190` **Return • clearance lost** I’ve seen a boat wedged under there before. Took half the summer to get her out in pieces. If there’s a way round on foot you’d best tell them to take it.
- `H03-191` **List • passenger unaccounted for** I helped a woman down with a basket on each arm. She wouldn’t let me put either of them in the boat till she’d been up to the house again. Did you ever see her come back?
- `H03-192` **Sailcloth • Iva agreed and bundle free** Here, take the trousers out first. I’ve been looking all over for those. Has she been sitting on them the whole way down from the mill?

**Sidra Malm | thorne proposal**

- `H03-193` **Mother • waiting** She’s made me carry the good chair down to the door. Says she’ll go as far as the step now if I’ll let her sit a little before we go any farther.
- `H03-194` **List • duplicate spotted** Oh, thank goodness. I thought I’d left her off when I copied it. Give the place to the woman who comes in to do for her. She’s still in there packing up the tea things.
- `H03-195` **Office • evacuation** I want the narrow book with the black corners. You’re welcome to the cash in the drawer if you bring me that book. I’ve got a week’s work for forty people in there.
- `H03-196` **Book • player asks about payment** Yes, I mean it. I’ll write you a receipt for the money if you’re worried what the Watch will say. You’ll have to lend me something to write on.
- `H03-197` **Timber • shown unmarked substitute** That’s the same sort we buy. I’d need to see the end that came off with the yard mark on it before I could tell you who sold it to us.
- `H03-198` **Timber • original examined and matches rejected lot** I sent the whole load away. My mother stood at that window and counted every piece back onto the cart. Now I’d like to know what we paid to have it brought in again.
- `H03-199` **Mother • safely landed and news received** Was she wearing her shoes? I’ve got a pair here and for the life of me I can’t remember whether I put the others on her before we left.

**Records | river**

- `H03-200` **Iva’s passenger sheet • margin** Mrs Malm will need an arm each side. Mind the bad step outside her door. Ask the lad with the barrow to come back for Mrs Vale’s bedding if he’s any time left. She says she can walk if somebody else takes it.
- `H03-201` **Fen’s scrap • handed to a runner** Tell Iva I said yes to the men from the workings. Would she count how many she’s got for the first trip and send me the number back with you? Don’t wait for her to come down. She’s got her knee strapped up again.
- `H03-202` **Chalk under the staple • fresh** The chalk is still dry under the iron. A second line runs the width of a thumb below it. Little flakes of white drift out each time the water touches the wall.
- `H03-203` **Office receipt • only if signed before retrieval** I have asked the bearer to collect my wage book from the back room of my mother’s house. The money in the small drawer is theirs on delivery of the book to me. Leave the drawer itself. It sticks. Sidra Malm
- `H03-204` **Journal • return undecided** Check the water again at Iva’s staple by the mill. Tell Fen how much room the empty boat has under the bridge.
- `H03-205` **Journal • no return and runner sent** Warn the households above the landing that the Patience can’t get back under the bridge.
- `H03-206` **Journal • duplicate confirmed** Tell Iva that Sidra’s mother appears on both lists. Ask who still needs a place.

### The boys on the road

**Bess Bram | separated after the fall**

- `H03-207` **Boys • destination unknown** Did they have their coats on when you saw them? I sent them to school without any dinner money and I can’t remember if I put anything in their pockets.
- `H03-208` **Boys • Sal collected and Bess informed** Sal would take them home to her mother’s first if she could. The little one’s got a box of things he keeps there. He’d kick up an awful fuss about leaving it.
- `H03-209` **Boys • player escorted them before separation** You had them by the hand when I saw you last. I know I told you to let go and help me up. Which way did they go when you let go?
- `H03-210` **Boys • report secondhand** Who did you get that from? I’d like to speak to them myself. There’s another pair about the same size from the end house and they’re all in clothes I’ve passed on.
- `H03-211` **Boys • verified together** Oh, good. Will you tell me the bit again about the big one getting his brother up? I’m going to want to tell it to Kit just the way you told me.
- `H03-212` **Boys • one found** He’s asleep. He told me where they parted and then he fell asleep with a bit of bread in his mouth. I’m afraid to wake him up in case he tells me something different.
- `H03-213` **Reunited • player helped and no known harm** They’ve been asking which bit you did. I said you could tell them yourself. Would you mind leaving out how long I took to come looking?
- `H03-214` **Teacher • reunited and Ada absent** Would you let Mrs Burdock know I’ve got them? She’ll be sitting somewhere going through every name in that book till she knows where they all are.
- `H03-215` **Reunited • player caused known damage** You did bring me my boys and I’ve told them that. If you want me to say I didn’t see you bring the house down I’m afraid we’re going to be here a good while.

**Ada Burdock | schoolmistress displaced**

- `H03-216` **Register • original saved** I’ve got it here. Will you turn the pages for me? I’ve been holding that handle so long I can’t seem to get my fingers to open out.
- `H03-217` **Register • lost** I can do them in the order they sit. Give me a moment to get the front row straight. We had a change about after the trouble with the ink.
- `H03-218` **Coat • still carried** I’ve been carrying it under my arm since we left. Several very kind people have tried to help me into it. I suppose I ought to take it as a compliment.
- `H03-219` **Names • north eyewitness** I counted them at the foot of the pass and again where we stopped to get our breath. The Bram boys were with me both times. I handed them over to their brother at the top.
- `H03-220` **Names • west eyewitness** I heard the little one counting his steps in the dark under the Folly. He got up to a hundred and asked me very politely if he could start again. I never saw who was ahead of him.
- `H03-221` **Names • east eyewitness** Sal took them off the road to do something about a blister. I left them there with my sewing things. I thought they’d catch us up when we stopped for dinner.
- `H03-222` **Names • south eyewitness** I put the elder one on the boat myself. His brother was sitting with me on the bank waiting for the next trip when they came up to tell us we’d have to walk.
- `H03-223` **Lessons • settled** I can start them off again anywhere I can get them to sit down. I’ve been promised the use of this room till the owner finds somebody who’ll pay for it.

**Kit Bram | separated after the fall**

- `H03-224` **North • both received** They came up over the top with Mrs Burdock. First thing they did was tell me I was to go all the way back down for a coat. I don’t suppose you’ve seen her since?
- `H03-225` **West • seeking younger boy** He counts when he’s afraid. If you heard him get as far as twenty you were fairly close to him. He has to whisper the next bit to get it right.
- `H03-226` **East • Sal found with both** I caught up with them when Sal was trying to get a needle through his shoe. Would you believe he’d walked all that way with a penny in it?
- `H03-227` **South • older boy safe** I’ve got the big one here. He keeps saying he ought to have got off. I’ve told him he did just what Mrs Burdock asked him to do. It might help if he heard it from her.
- `H03-228` **Mother • not found** She’ll have stopped to help somebody get a cart out of a rut or some such thing. I used to get sent out to fetch her in for supper and end up pushing.
- `H03-229` **Mother • reunited** I thought she’d be cross about the coat. She came right past me and got down on the ground and felt all over their legs. I don’t think I’ve ever seen her do that before.

**Dapple | dapple displaced**

- `H03-230` **Post • unsettled roads** I can take it as far as the next place I change horses. Put a few words on the outside about where you’ll be if it comes back to me.
- `H03-231` **North • register sighted** Ask for the schoolmistress at the top of the pass. She was taking names when I went by and she had a little crowd round her waiting to borrow the pencil.
- `H03-232` **West • message left** There’s a bit of brown paper pinned up where the road comes out from under the Folly. I saw Bram written on it. I was going to read the rest and my mare stood on my foot.
- `H03-233` **East • sewing kit returned** A girl with a pin stuck through her collar gave me this to take to a Mrs Burdock. If you’re going that way I’d be glad to get it out of my bag. I’ve stuck myself twice.
- `H03-234` **South • runner met** A lad came up from the landing asking after a woman with a school register. He’s gone along the bank calling out the name of every teacher he ever had.
- `H03-235` **Letter • both Clems claim unopened post** I can take it back to the writer. If you know which of them it’s for I’ll listen, but I’d rather have something better to go on than which one you like best.
- `H03-236` **Letter • opened by wrong recipient** Well, I can put it in another cover. What do you want me to say when he asks who’s had the first look at it?
- `H03-237` **Letter • held at sender’s request** I’ve still got it. I see him often enough to give it to him. I’m waiting to hear from the person who paid me to carry it.

**Records | road**

- `H03-238` **North • pencil inside register** Kit Bram took both boys from me above the pass. The smaller one’s coat is still with me. If their mother comes asking please send her on up even if she says she’s too tired. He’s waiting where she can see him from the road.
- `H03-239` **West • brown paper at exit after younger boy emerged** Mrs Bram, I had one of yours beside me coming out. He’s gone along with the man who lent him a light to look for his brother. I’ve told them to come back here before dark. I’m staying by the road till they do. Ada Burdock
- `H03-240` **East • note in sewing case** Mrs Burdock, I’ve used the last of the stout thread. We’re all together again and Kit’s going to carry him for a bit. I’ve left your good needle stuck through the card the way you had it. Thank you ever so much. Sal
- `H03-241` **South • older boy’s message dictated to Kit after collecting food** Mum, I did get across. They gave me two dinners when I got off. Will you please tell him I haven’t eaten his? Kit says he’ll write that bit down now so you can show him.
- `H03-242` **Journal • north register** Find Kit Bram above the north pass. Ask whether his mother has reached him.
- `H03-243` **Journal • west latest note** Go to the road beyond the Folly before dark and ask Mrs Burdock whether the searchers have come back.
- `H03-244` **Journal • west after dark** Check the meeting place beyond the Folly for news of the Bram boys.
- `H03-245` **Journal • east first sighting** Follow the east road from the place Sal stopped to mend a shoe. Look for Kit or the boys.
- `H03-246` **Journal • south crossing split** Ask the walkers from the south landing where Mrs Burdock took the younger boy.
- `H03-247` **Journal • all located and Bess absent** Take word to Bess Bram that both boys are safe with Kit.
- `H03-248` **Journal • family reunited and message requested** Bess has both boys with her. She’s asked me to let their teacher know.

### Where to send the letter

**Lettie Dorr | marta displaced**

- `H03-249` **Address • lodging found** You can give them this address till the end of the week. After that I might have to shift along a bit. The woman who lives here has a son coming home and I’m in his bed.
- `H03-250` **Address • no lodging** Could you leave it with somebody who’s got a shop? I can generally find a shop again. You’d be surprised how many people have told me to look for a house with a green door.
- `H03-251` **Letter • shared childhood answer** They had the same dog. Well, I suppose we only had the one dog in the house and now I’ve got two grown men who’ll go to their graves believing it slept on their feet.
- `H03-252` **Letter • knows about apron** Ask about the apron if you mean the fellow who worked down below. He came home in a terrible state about seeing it on somebody else. I had to get mine out and show him which bits I’d copied off his.
- `H03-253` **Post • both brothers missing** Would it be all right if I stood here while you went through those? I can pick out his writing upside down. I’ve spent years reading orders he’s pushed across the counter at me.
- `H03-254` **Post • first reply received** He’s asked if I’ve got room to put somebody up. I haven’t even got a room of my own. Did you see if he had anybody with him when he gave you this?

**Clem Dorr | bakehouse displaced**

- `H03-255` **Address • paid work found** Put it care of the bakehouse for now. There’s a little slot in the door down near the ground. You have to fold anything bigger than a bill or the dog gets the end of it.
- `H03-256` **Letter • directed to relief worker and unopened** I reckon this one belongs to him. I can feel a little round thing inside and I haven’t ordered so much as a shirt button. Will you take it back for me?
- `H03-257` **Room • asked Lettie** It’s for the woman who gave me my first night’s lodging here. Her landlord’s put the rent up since everybody started coming in. I said I’d see what my sister could do.

**Clem Dorr | relief crew displaced**

- `H03-258` **Letter • first private answer after rescue** I asked Renn whether he thought my sister would recognise me. He said to try going in through the kitchen with muddy feet and I’d soon find out. Was that what you wanted?
- `H03-259` **Letter • opened by the other Clem and informed** Did he read all the way down to the bit about what they’re paying me? I was going to tell him myself when I’d got a little put away.
- `H03-260` **Letter • received intact** I thought the weight of it meant there’d be money in there. They’ve sent me a little brass button to show what colour coat I’m to get. I haven’t even said I’ll take the job.

**Records | private correspondence**

- `H03-261` **Lodging request to Lettie • from bakehouse Clem** Lettie, could you put a woman up for a week if I paid you on Friday? She let me have her bed the night I came in and sat in the kitchen with a shawl on. I thought she was waiting up for somebody. I didn’t find out till breakfast. I’ve got work now and I’m eating quite well. Clem
- `H03-262` **Job offer • Renn recommended relief Clem after rescue** Dear Mr Dorr, Renn Cobb tells me you’d be willing to sit at the weigh table in the afternoons. I can offer the same money he had last winter with your dinner thrown in if you come a little early. I’ve enclosed a button off the old coat. Anything near that shade of brown will suit. Please let me know by the next post.
- `H03-263` **Journal • unopened offer and both claimants** Ask the sender which job the letter concerns, or return it unopened to Dapple.
- `H03-264` **Journal • request for lodging and consent** Find out whether Lettie has a bed to spare for the woman who took Clem in.

## Halwick people 02 | Who gets the boys? | 2026-12-15 CT

**New draft for review.** Revision 5 stays intact. Each bold topic below is a proposed keyword. The number and topic together identify a draft reply. Speaker IDs point to [Vale script](https://github.com/Lingsch/games/blob/main/wayfarer-dev/script/02-the-vale.md) and [Choir conditions](https://github.com/Lingsch/games/blob/main/wayfarer/js/choir.js). New household names, errands and records are proposals. No new mandatory quest. All local replies require a present speaker and an accessible location.

### School and tannery

**25 · Nell Cobb | Renn’s daughter, new**

- **Who are you?** “Nell Cobb. You’ll have to come round this side if you want me to hear you over the scraping.”
- **Renn, whereabouts unknown** “I went down there once already. They asked me what he had on his feet. I’d have sworn he wore his good boots till I came home and found them under the bed.”
- **Going back, relief still needed and Kit available** “I could go down when I finish here. Kit said he’d do the rest for me if I’d fetch his brothers. Well, if I’m fetching his brothers I might as well stay here and finish it myself.”
- **Cover, pickup arranged and Kit working, edges finished** “Will you tell Kit I’ve done the edges on that one? He’ll go all round it again if he thinks I’ve just left it there.”
- **Renn, safe and Nell informed** “He says they fit him fine. I’ve just had to cut the backs out of both his slippers.”
- **Renn, death confirmed and Nell informed** “Would you mind telling them at the temple I got the broth? I’ve washed the bowl. I’ll bring it round.”

**16 · Kit Bram | Additions only**

- **Brothers, before arrangements** “Will you call in at the school for me? Ask Mrs Burdock if she’ll let the boys walk home with Sal. I’ve got to stay and give Nell a hand.”
- **Brothers, Sal unavailable** “Mum can have them here if somebody walks them over. She’ll be up to her elbows till supper. Do you know anybody they’d go with?”
- **Shift, arrangements confirmed** “Nell can go. Oh, hang on. Did she say if she’d done the edges?”

**26 · Mrs Ada Burdock | Schoolmistress, new.**

- **Who are you?** “Mrs Burdock. If you’re here about a place, how old will the child be come winter?”
- **School, lessons at home site** “Mind where you put your coat. We’ve a leak right over those pegs.”
- **School, lessons moved** “We’re in the temple till Hobb can get us dry again. Bring something to sit on. The little ones slide straight through the backs of those benches.”
- **Bram boys, no consent yet** “I know Sal. I had her all the way through. Has anybody asked her?”
- **Bram boys, Sal agreed and Kit requested her** “Yes, of course. Will you tell her to come right in? Last time she waited outside, the boys went out the other door looking for her.”
- **Bram boys, trusted player with family permission** “You can take them over to the tannery. Let the big one tell you the way. He’s been learning his left from his right.”
- **Bram boys, collected** “They’ve gone. Whichever of you sees Kit first, tell him I’ve got the small one’s coat.”

**14 · Sal Coalhand | Additions only**

- **Bram boys, free** “I can take them. Will you let Mrs Burdock know? I promised the little one he could sit up with me and work the bellows. I’d best go and ask Mum about that.”
- **Bram boys, committed elsewhere** “I won’t be back by then. I can fetch them most days, only you’ve picked the one I can’t.”

**27 · Bess Bram | Tannery owner, new**

- **Work** “I can give you a morning to see how you get on. Wear something you can bear to lose.”
- **Boys, trusted player** “Yes, I’d be obliged. Tell Mrs Burdock I said you could walk them here. If the little one says I let him ride home on the hides, I did. Once.”
- **Boys, after arrival** “Did Mrs Burdock keep his coat again or do I need to go looking for it?”

**School slate | private, after Sal confirmed** “Bram boys with Sal Coalhand today. Let the big one copy his sums before you rub them out. He’s to show his mother how we do it now.”

**Effect.** Ask Sal or the family first. Mrs Burdock accepts Sal once both sides agree. A trusted player can volunteer with Bess’s permission. Confirm the pickup once, release Kit to cover and let Nell leave if the rescue is still open. No child escort assumed in the Sal route. Retire both offers when collected. If the rescue ends first, honour existing childcare and retire rescue prompts. Keep the quarry accessible independently. Optional journal while pending, “Find someone to collect Kit’s brothers from school so he can take Nell’s shift.” Use “the temple” after relocation. No reward or trust increase assumed.

### Six Watch voices

Provisional assignments to g1 through g6. Preserve generated names, actual duty and private histories. These are observations and requests. None identifies the rolled culprit.

**28 · g1**

- **Tickets, passes closed** “Where did you buy it? No, keep hold of it. I’m trying to find out how far back I’ve got to walk to catch the fellow.”
- **Ticket seller, after a location is reported** “Was he still there when you left?”

**29 · g2**

- **Dogs, after the night sign** “I heard them from my bed. I’d only just got the baby off and there she was barking along with them.”
- **Gate, same incident** “Couldn’t see it from ours. We’ve got the whole of the smithy in the way.”

**30 · g3**

- **Boots, after the pay sign, observed mending boots** “That’s wax on the thread. Here, run it through your fingers. See how it grips?”
- **Pay, personally unpaid and willing to talk** “I’ve been home twice to ask my wife for my own pay in case she’d drawn it. You can imagine how well that went the second time.”

**31 · g4**

- **Watch House, while staffed** “Give the bell a good pull. We had a woman out there the better part of an hour once. She’d been knocking.”
- **Warden, absent and whereabouts unknown** “I wish I could tell you. I’ve still got her dinner here.”

**32 · g5**

- **Graveyard, public** “If it’s a burial you want, Merrit takes the names. I can never tell you which bit of ground is whose.”
- **Singing, heard by this guard** “I thought they were practising for the wedding. Then I met Sal on her way home and she asked me who was singing.”

**33 · g6**

- **Company, Rook present at the Cat** “The one by the fire. You’ll have to speak up. He can hear you perfectly well, only he likes to finish his dinner.”
- **Company, after departure confirmed** “I went round to see if they’d take my lad. Lettie gave me his letter back. It was still folded up the way I’d done it.”

### Guild rolls and the market below

**34 · Oswin Tally | 4_tally, senior registrar**

- **Who are you?** “Oswin Tally. If you’ve come to put your name on the rolls, spell it for me as you go.”
- **Seal** “Yes, I take it to dinner. I came back one afternoon to find half the children in Halwick apprenticed to a dog.”
- **Dorr, brass known** “The ring means the brass came back. When a man leaves of his own accord we put down the day he left. What’s Pim got in the margin?”
- **Pim, friend** “Would you read me the top line? I can manage the rest once I know where to start. Pim does it every morning. She makes out she’s asking me if she’s got the right book.”

**35 · Mags | 4_mags**

- **Trade, market reached** “Put it down here where I can see the bottom of it. People always show me the good side.”
- **Watch, trusted** “Nine years they’ve been looking for me. I’d be hurt if they stopped.”
- **Warden, friend and discretion intact** “She knows. I’ve been down here nineteen years and she’s been in this inn often enough. You needn’t go telling her I said so.”
- **Lost goods, trusted and item described** “Leave me a drawing of the mark. If you can’t draw it, tell me what you’d feel for with your thumb.”

**36 · Big Odd | 4_odd**

- **Work** “I used to do this at the gaol. People generally wanted to go the other way.”
- **Mags, admitted** “She’s down there. Duck a bit sooner than you think.”

**37 · Moth | 6_moth**

- **Door** “Would you mind swapping seats? I like to see who’s coming in.”
- **Lost goods, after Mags asks for a mark** “You can take a rubbing if you’ve got another one like it. Here, use the back of this.”

**Market chit | after Mags accepts a description** “If it comes in, keep it till I’ve had a look. Don’t go offering extra for the mark. We’ll have a dozen by dinner.”

**Effect.** The registry clarifies the limits of the brass evidence. The chit is an optional lead, pending a matching item and ownership check. No automatic recovery, guild admission or report to the Watch. Mags’s confidence requires personal trust. Keep criminal affiliation separate.

### Inside the Pale Choir

**38 · Brother Ansel | 5_ansel**

- **Brother, known** “I’d got so used to singing the low part with him that when he died I kept coming in where he ought to have come in.”
- **Brother, friend after the return is disclosed** “He used to put a finger in his ear when I went flat. I sang flat on purpose the other night. Went lower and lower till the man beside me had to stop.”
- **Leaving, while his brother remains bound** “Who’ll know which one he is if I go?”

**39 · Effie Lark | Choir linen keeper, new**

- **Work** “I wash the singers’ collars. You’d think they could take them off before they ate.”
- **Ansel, acquainted** “He brings me two every week. I used to put them in together till he asked me to give him his brother’s back just as it was.”
- **Collar, trusted** “There’s a bit of a darn inside where it rubbed his neck. Ansel did it himself. He likes to be able to find it in the dark.”

**Laundry wrapper | available independently in Effie’s keeping** “Effie, I’ve put his in again by mistake. Would you leave it out of the wash please? I’ll come for both on Thursday. Ansel”

**Effect.** The wrapper opens Collar and Ansel with Effie. It establishes a request only. Keep the brother’s fate behind Ansel’s own disclosure. Neither the temple nor the wedding singers acquire Choir membership through these topics.

### Gameplay limits and next pass

The [Gameplay Design Bible](Wayfarer-Gameplay-Design-Bible.md#6-the-vale) sets the Vale fall seven days after the first major storyline completion. With no quest trigger the wizard takes the Vale on day 37. Regional events follow 30 days after the actual fall. Preserve the loss of Vale population centres and four story sites, and allow trusted people to initiate requests. Use those as design direction. The current [fall code](https://github.com/Lingsch/games/blob/main/wayfarer/js/vfall.js) and [Choir checks](https://github.com/Lingsch/games/blob/main/wayfarer/js/choir.js) remain the implementation references. The graveyard informer comes from outside the Watch. Keep that separate from gate and payroll misconduct.

On loss of Halwick, close unattended local errands. Retain witnessed outcomes. Never assume the player took the route associated with the winning disaster. Only offer these lines to survivors who know the relevant outcome, wherever encountered.

- **Kit, boys reached Bess and Kit knows** “Mum says they walked all the way holding hands. I’d have paid good money to see who reached out first.”
- **Mrs Burdock, collected before the fall and later whereabouts unknown** “I can tell you who came for them. After that you’ll have to ask somebody who went with them.”
- **Nell, Renn missing and Nell escaped separately** “Have you seen my dad on the road? Renn Cobb. He’ll answer to Renn. He won’t hear you if you’re on his left.”

Open for Gameplay review before implementation. Which household outcomes survive the reset? Can an NPC take over a pickup without an escort system? Does the released build store individual unpaid status? Suppress unsupported conditional replies. Next writing pass follows one displaced household across the four possible routes.

## Halwick people 01 | 2026-12-15 CT

**Writing draft for review.** These private notes are for writers. Only the quoted replies are proposed player text. Each is an independent keyword response. No scripted scenes. Names in parentheses identify existing roles or related content, never automatic replacements for save IDs. Keep regional visitors on their own routes. No changes to player-facing files.

**Approved foundation.** The tower keeper is a good clone. The evil original secretly directs the experiments. The Clem crossover connects the families to the tower. Why the original judged his own copy a failure remains open. Use Harron Ashlar provisionally for the keeper, as in the [live script](https://github.com/Lingsch/games/blob/5ba233bfbb5316df7327627312a0fb6ee5376898/wayfarer-dev/script/02-the-vale.md#L104-L108). Retire Oren as a separate person in this draft. Keep the keeper’s hearing problem as a proposal. The older outline below is revision history wherever it differs.

**Reading the entries.** Public answers require only the topic. Familiar and friend mean the existing life-story tiers. Evidence conditions apply even at high trust. No quotation grants an item or starts a quest by itself. The names of the two jobs distinguish the Clems for writers. Each introduces himself as Clem Dorr. Let the player supply a nickname if desired.

### The inn, the ovens and the workings

**01 · Lettie Dorr | Wrong Cat, innkeeper (`marta`)**

Lettie quit a travelling cook’s job when her father took ill. Clem was fourteen. She kept telling him they’d go to the coast once he was earning. She has a room picked out in Saltmarrow from a description on the back of a bill. She’s never been. She can price a wedding for sixty while taking orders at the bar. When she owes somebody an apology she tries paying for something instead.

- **Room, public** “Upstairs, last door on the left. Give it a good shove. It’s the carpet.”
- **Allowance, after seeing the receipt** “Twelve silver came in. Four’s still under the till. I can get you the names of the people I paid if that’ll help Tilda.”
- **Cellar, after learning the rescue route** “How much of the floor do they need up? I’ve got a wedding booked for Saturday.”
- **Coast, friend** “I used to tell him you could see the ships from bed. I made that bit up.”

If the floor comes up, move the wedding meal to the temple if Brida has cover. Lettie loses the booking otherwise. Access to the crew must never depend on paying her. Her friendship with Tilda can survive disclosure if Tilda hears it from her first.

**02 · Clem Dorr | Bakehouse, new**

Clem’s been leaving a little dough in a covered pot by the inn stove since he was twelve. He likes working alone before anybody else is up. He loaned Joss his brass before the memory sitting. Afterward he kept his Monday trial with Mrs. Finch. He tells people far too much when a short answer might cost him a job.

- **Monday, public** “Half past three I got there. She said four, but I wasn’t sure if she meant have the oven going by four.”
- **Hiring brass, when shown the entry** “Joss had mine. Has he got in trouble for it?”
- **Joss, only after learning of his death** “I’ll tell Tilda myself. Does she know about the brass yet?”
- **Lettie’s payment, friend, once he learns of Lettie’s payment** “Those were my bills. Has she been telling people I paid them?”

If told about the other Clem, he first wants to know whether Finch has heard. If neither has been told, neither mentions a double.

**03 · Clem Dorr | Relief crew, new**

Same childhood, vocabulary, wish to bake and knowledge of the loan. His first separate memory is accepting a cash shift. He believes he has missed his trial. He saw who turned back for him underground. The baker has no access to that memory.

- **Monday, if unaware of the bakehouse result** “I was meant to be there at four. I should’ve gone round Sunday and told her. I thought I’d be out by then.”
- **Rescue, after both workers are safe** “Renn went back for my boots. You might think that’s daft. I paid nearly a month’s wages for those.”
- **The job, if told Finch hired the other Clem** “Did she say anything about a second pair of hands? Even just on market days?”
- **Memory test, familiar** “He asked me how you’d go about setting a prop. I drew it for him. He made me do it again with my left hand.”

The injured Clem can seek other work, lodge with Renn or ask Finch himself. Keep promises, wages, trust and any later relationships separate from the moment of copying.

**04 · Una Finch | Baker, proposed Mrs. Finch, distinct from Mabel’s honey and bun trade**

Una baked for the relief kitchen after the granary fire. She took the shop on a Tuesday because the previous tenant left dough rising and somebody had to bake it. She has a standing argument with Odda over how much flour fits in a standard sack. She wants one morning off each week to fish with her granddaughter.

- **Work, public** “Can you do Thursdays? That’s the day I need.”
- **Monday, after asking about Clem** “He burnt the first lot. He was here scraping tins when the quarry horn went, and I was here helping him.”
- **Two Clems, after credible disclosure** “Which one did I promise Thursdays to?”

The Monday horn marks the meal break before the collapse. Her account establishes a time. She cannot identify a clone. If the flour cart is still missing, she can offer training but no extra paid shift. Tie that decision to Flour Thieves.

**05 · Tilda Rusk | Laundress, new**

She and Joss put two households through the bad winter by taking in washing. Lettie gave her the inn linen contract. Tilda can afford one week without it. She knows when crew wages clear because half the street settles with her the same evening. Leave her free to pursue the claim herself if the player walks away.

- **Shirt, before confirmation** “I put that cuff on. Joss used to lend the shirt out, though. I’ll need to see him.”
- **Identification, once confirmed** “It’s Joss. Will you ask Brida if I can have the little room to wash him in?”
- **Payday, in private** “Friday morning. Give them till Friday morning to draw their pay. Then I’ll go with you to Orla.”
- **Lettie, friend** “I’d like her to come round. I wish she’d stop sending the girl with food.”

If the player delays the correction, warn the crew separately. Tilda wants their wages protected and would object to leaving them trapped. If she dies or leaves, use the burial description and an independent witness.

**06 · Joss Rusk | Deceased, evidence only**

He repaired other people’s furniture for the pleasure of getting a bad joint to fit. He stopped a shift over split timber and lost his place. His temper made him a poor witness in his own defence. Sidra took his warning as an attempt to force back pay. His brass belonged to Clem. He had no part in the copying.

- **Unsent note to the works clerk, found with his tools** “I’ve drawn a cross on the bad one. If somebody’s already cut it up, ask Renn where the other half went. J. Rusk”
- **Household account, available with Tilda’s permission** “Owe Lettie two pillow slips. Owe Joss a morning to turn that bloody mattress.”

The second entry is Tilda’s. Keep personal papers out of general gossip. Neither document proves the identity of the body.

**07 · Renn Cobb | Relief worker, new**

The other missing worker. Renn took a night job so he could look after his grandson while his daughter worked at the tannery. He saved half the split timber for a stool. He was ashamed to admit he had taken company wood. Renn ate with Clem for a week before the sitting and recognised his face on Monday. He cannot distinguish the two by sight.

- **Missing workers, after contact** “Me and Clem down here. They took Joss up first. Did he make it?”
- **Split prop, shown Joss’s note** “It’s in my yard under the rabbit hutch. Tell Sidra I pinched it if you like. Just get her to look at it.”
- **Monday, after rescue** “We were eating when the horn went. Clem had the heel of my loaf. I remember because he asked who’d baked it.”

If both men are lost, the timber can still establish danger. No one inherits Renn’s eyewitness account. The shift chit alone leaves room for mistaken identity.

**08 · Sidra Malm | Works owner, proposed Folly patron (`thorne`)**

She learned to measure stone on piecework with her mother. Her first purchase as owner was the house her mother had rented for thirty years. It sits over the failing gallery. She still pays rent to her mother for the use of its back room as an office. Sidra cut off Joss’s shifts. She doesn’t know who supplied the extra hand.

- **Seal, public** “My mother’s front step dropped six inches since breakfast. How long are you asking me to wait?”
- **Timber, with the marked piece** “That’s from the lot I sent back. Who signed for it the second time?”
- **Joss, friend after confirmation** “I told him if he walked the men out again he could stay out. He asked if I wanted that in writing.”

She can release timber and still oppose the rescue plan. Keep the Gilded Hand’s separate money trail intact until the Gharro role is settled. Sidra does not automatically own his faction, debts or tower secrets.

### People who can make a mistake official

**09 · Orla Venn | Warden (`ilse`)**

Her father sent her for wages when his hands got too stiff to sign. A stamped brass used to be the only proof his family needed. She extended the same courtesy to bereaved families. That is how she paid Lettie before anyone unwrapped the body. She wants the next claimant paid promptly even if it costs her the office.

- **Death roll, public** “I signed it. What have you heard?”
- **Disputed identity, brass alone** “I know whose number it is. Were you there when they brought him up?”
- **Correction, identification corroborated** “Will Tilda come in, or shall I take the book round to hers?”
- **Earlier claims, friend** “There’s six more just like it since winter. I’ve been through them twice.”

Correcting one entry can open a voluntary review. It does not establish six more copies. Her former lodging with the Mott family makes a bank inquiry awkward.

**10 · Pim Dyer | Junior registrar (`pim`)**

Pim learned double entry keeping score for her mother’s dye customers. She wants her own seal. For months she’s quietly mended the senior clerk’s errors because he’s teaching her for free. The second wage sheet is the first correction she has refused to make without a witness.

- **Shift sheet, public** “Do you want who was due in, or who got fed?”
- **Missing names, with a meal chit** “Seven dinners. Five men on the roll. I put the other two in the margin in pencil.”
- **Copy, if Orla has agreed to protect her** “Will you sign across the bottom? Leave me enough room to put the date in.”

Her count sends help without identifying the two workers. A public accusation before protection can cost the player her certified copy. The kitchen count remains available.

**11 · Iven Mott | Bank counter, Mott & Nephew (`mott`)**

The nephew on the sign is now a grandfather. He has spent years trying to buy his late uncle’s name out of the partnership. He and Orla shared a room as children when the fire displaced her family. His bank advanced the first burial payments. He is weary of being asked to produce other people’s balances.

- **Allowance, public** “Twelve silver per household. I can give you a blank form.”
- **Lettie, with her consent** “Eight went out that afternoon. You’ll have to ask her who got it. She drew it in cash.”
- **Guild dues, with both ledgers** “Turn yours sideways. Those little marks along the edge are the dates the money actually moved.”

He can expose a transfer without knowing where the coin die is. A debt to the bank gives the original mage no automatic access to its records.

**12 · Odda | General goods (`odda`)**

Odda and her sister inherited a cart with one serviceable wheel. Her sister took the horse. Odda traded the ironwork for seed and worked up to a shop. She still visits her sister every year to buy the first onions. She rents sacks to Una and supplies the temple on credit. She wants the wedding trade to stay in town.

- **Flour, public** “Bring the empty back when you’re done. You’ve paid for the flour. The sack’s mine.”
- **Meals, if Pim mentioned the shortage** “Seven bowls went down. I sent six spoons because Renn carries his own.”
- **Wedding, if the inn closes** “Brida can have my long tables. Who’s going to carry them up those steps?”

Odda can corroborate meal count, never the names underground. Lending tables creates a practical opening for a player who cannot afford to fund the feast.

### A wedding and a grave

**13 · Merrit Valehouse | Gravedigger and bass singer (`wick`)**

At seventeen he took over digging for a sexton with a bad hip. The sexton kept the better-paid singing engagements until Merrit learned to read music. Merrit has a small, devoted audience of old women who turn up early for weddings to hear him warm up. Recently he heard his own bass part coming from under the graves. He suspects a prank by his former teacher.

- **Singing, public** “About nine, usually. If you’re coming up, come round by the yews. The gate squeals.”
- **Wedding music, after hearing the tune** “Where’d you hear that ending? I changed it on Tuesday. Sal couldn’t get up to the high bit.”
- **Grave, after the name is disputed** “I’ve left the stone blank. Is there anybody you’d like me to keep away till you’re sure?”
- **Old sexton, friend** “I wish it was him. I’d be quite happy to look a fool over this.”

An altered ending dates the song. It cannot identify the diggers. Preserve the live nine-to-four night investigation and keep Ansel available as an independent source.

**14 · Sal Coalhand | Smith’s daughter, bride and singer, new**

Sal works the bellows when the shop is busy and sells cut flowers the rest of the week. She and her intended, Kit, have already taken a lease on a room above his mother’s tannery. The wedding was her father’s last request. Sal would happily marry on a weekday with six people present, but she wants her mother to have the day she saved for.

- **Rehearsal, public** “We’ve gone back to the old tune for the walk in. My auntie knows the words to that one.”
- **Choirmaster, after Merrit dates the ending** “He asked us to sing the last bit over and over. I thought it was me. Nobody said what I was doing wrong.”
- **Warning, private** “Can I tell Kit? We walk home past there.”

If the player asks for discretion, Sal still tells Kit unless he already knows or is absent. She asks before passing on the player’s name. A private warning changes their route. A public accusation can scatter the singers before the diggers are identified.

**15 · Hetta Coalhand | Smith (`hetta`)**

Hetta finished her father’s orders after he died. She raised Sal behind the shop and has been putting a little aside from every wheel she rims. She commissioned the wedding feast from Lettie. She also forged the fittings below Dunmere mill. Sal knows nothing about the envelope of money Hetta keeps for the musicians.

- **Wedding, public** “How many’s Lettie got us down for? My husband’s people keep writing to say they’re coming.”
- **Sluice, shown the bent pin** “I can make another. Bring the other half with you. There’s a shoulder on it I need to measure.”
- **Deposit, if the cellar is opened** “Let her keep it till the floor’s back down. Tell her yourself. She won’t open a letter from me just now.”

The extension buys Lettie time. It does not erase the allowance debt. If there is no feast the musicians can still be paid, giving Merrit a reason to stay for a vigil.

**16 · Kit Bram | Tannery worker, groom, new**

Kit’s mother bought Bram’s Tannery from her father. She taught Kit to cut a whole side without wasting the belly leather. He and Renn’s daughter share the early shift. He can cover for her during the rescue if someone collects his little brothers from school. He cannot carry a tune and has been asked to sit in the back at rehearsals.

- **Singing, public** “You’d have to ask Sal. I’m outside most of the time.”
- **Road, if asked about the rehearsal night** “There was a handcart by the yews. I moved it so the girls could get by. It knocked twice when I turned it left.”
- **Warning, after Sal tells him** “She said we ought to take the long way home. Has somebody been following her?”

He knows where the cart was. He never saw the cargo. Give the player a chance to trace it via Hobb without involving Sal.

### The temple and the two mages

**17 · Sister Brida | Temple steward and former student (`maren`)**

Brida went up to the College at nineteen. During the granary fire she went home to feed the displaced families and lost her place by the time she returned. Una taught her how to stretch the flour. She still sends the solstice jam. Neighbours carry ordinary food up in between. She wants wages for a kitchen replacement before she’ll take a night watch at the tower.

- **Jam, public** “It’s plum. Keep it upright, would you? I couldn’t get the lid to catch.”
- **Tower, asked to return** “Who opens up here at five? Tell me who’s doing breakfast and I’ll give you an answer.”
- **Stipend, after learning Edda was promised it** “Oh, he’s done it again. Has she given up her room yet?”
- **Fire, friend** “I went back for my books in the spring. There was a girl at my desk with my name still scratched in it.”

She can train others without agreeing to every shift. If the wedding meal moves here, Odda’s tables solve space. Somebody still has to cook. Cancelling the feast alone cannot secure the ward.

**18 · Harron Ashlar | Keeper met in the tower (`corwin`), good clone**

He knows the original’s lessons by heart up to the point they separated. His own years of teaching have taught him to let a student make a harmless mistake. Edda knows he has trouble hearing high tones. His memory of the war feels personal. Leave his awareness of his origin unresolved. He has promised the same College stipend to Edda for her post and to Brida for a kitchen replacement because he expected a second grant and was too embarrassed to tell Brida when it fell through.

- **Jam, public** “Would you mind opening it? If I go downstairs for a cloth I’ll forget what we were doing.”
- **Hum, with permission to examine the floor** “Put your cup down here a moment. Can you see the rings? Tell me when they stop.”
- **Memory test, shown the left-handed drawing** “I used to give that exercise to first years. May I see the other drawing?”
- **Edda, with both promises known** “I’ll go down and tell Brida. Would you stay here till I get back? Edda’s got an examination in the morning.”
- **War, friend** “I remember signing the order. For years I could have drawn you the room. I still can.”

Neither the handwriting nor a memory proves who ran the experiment. Preserve the possibility of a fight under compulsion, a test or a secret. None automatically reveals the original. The keeper’s culpability for his promises belongs to him.

**19 · Edda Fenwick | Apprentice and prospective keeper, retained College role**

Edda grew up doing sums for her aunt’s ferry trade. She learned pitch by tuning the cracked bells on the harness horses. She has already given notice on her room to move into the College. Brida once helped her apply. She wants her first paid appointment, especially if it means giving up private lessons to half the well-off children in town.

- **Lessons, public** “I can do Wednesday after dinner. How old’s the child?”
- **Stipend, after seeing the offer** “It says from the first of the month. I asked twice because my rent’s due on the third.”
- **Ward-book, after studying it** “Will you read that line aloud? I want to try it exactly as he wrote it before I tell you what I think’s wrong.”
- **Drawing, after examining both sheets** “Hold them up to the window. If one’s a tracing, those two lines ought to meet.”

Edda supplies an ordinary explanation for a suspicious clue. Offer a way to verify the claim. Two independent drawings of the same memory can share a mistake without being identical documents. Her aunt is Iva Dace. A river warning can pull Edda away if nobody else reaches Iva.

**20 · The original mage | Hidden, no public duplicate in town**

He trained assistants to reproduce skilled tasks during the war. The clone in the tower is a person he has written off as a failed experiment. His current question is whether years of training can be copied cheaply enough to replace a whole shift. He knowingly sent a man into an unsafe gallery. He paid for the sitting under the description of a memory study. No shopkeeper knows the author of the following papers on sight.

- **Unsigned instruction, only if recovered at the works** “Pay the second man in cash. Have him set the first prop without help. I want the foreman’s account before he sees the drawing.”
- **Private research correction, only if recovered separately** “I asked which hand he used. You have written ‘left’ in both columns. Was that his answer or what you saw him do?”

These records establish a test. Require independent provenance before naming its author. His motive, funding and the keeper’s failure criterion remain proposals or open questions. Neither man is responsible for every calamity in the Vale.

### The low houses and the market

**21 · Fen Dace | Skipper of the Patience (`aldous`), Dunmere contact**

Fen and Iva bought their boat with the proceeds of three years carrying stone. He used to bring the crew home from the late shift. They kept paying him through a winter when his back gave out, so when Sidra asks for a crossing he agrees before checking with Iva. He has already promised passage to the low houses.

- **Fare, public** “Going over or coming back as well? Cheaper if you know now.”
- **Quarry families, after seeing their list** “I can get the first lot across in twenty minutes. Ask Iva how long she wants to load.”
- **Mill mark, shown the measurement** “When did you take that? How high was it when you left?”

He can change his plan once given the clearance and a second reading. He cannot promise a successful second crossing simply because the player likes him.

**22 · Iva Dace | Co-owner of the Patience, Fen’s former wife, Dunmere contact**

Iva measures the river from the same iron staple every morning. She still collects her half of the fares on Sundays, usually through Edda. Her weak knee is the reason Fen takes the wet end of the boat even when they are furious with each other. She knows exactly which people need help climbing the bank.

- **Bridge, public** “We’ll get through loaded. Coming back empty’s the trouble. She rides higher.”
- **Passengers, with both lists** “Cross my name off. I’ll walk. Leave the space for Mrs. Harrow’s chair.”
- **Fen, friend** “He came round and put a rail up my steps last week. Then he sent me a bill for half the nails.”

If Iva walks, find another person to load the boat. Edda can carry warnings or work the ward. Her presence at one job cannot also cover the other.

**23 · Old Hobb Allhands | Workshop (`hobb`)**

Hobb takes apprentices for six weeks at a time. His best pupil left to mend umbrellas and makes more than he does. The workshop clock belongs to a customer who stopped paying for repairs. He knows the sound of the graveyard handcart because he turned one hub too narrow himself. He has dry oak for shoring, some of it already reserved for the school roof.

- **Clock, public** “If you’re here to collect it I’ll need the ticket. What was the name again?”
- **Handcart, after Kit’s account** “Does it knock twice when you turn left? Fetch it round. I said I’d put that right for nothing.”
- **Oak, when the crew asks** “Take the short lengths. If you want those two long ones, Mrs. Gubbins’ll have to hear it from you.”

Hobb stays a general tradesman. Delivering school timber to the works can move lessons into the temple, competing with Brida’s kitchen. A substitute roof repair can free that space.

**24 · Dapple | Post-rider (`dapple`)**

Dapple boards at Lettie’s on the nights she makes it back before the gate closes. She learned letters by reading undelivered envelopes to Old Wenlock. Once she took a decade to find the right recipient. She now asks for a detail that only the sender and recipient share. The two Clems can both answer a childhood question.

- **Post, public** “What name would they have used for you back home?”
- **Clem, only after both claim the letter** “They both knew the dog’s name. Is there anything you wrote about after Monday?”
- **Lettie, with consent to pass news** “I’m going north as far as the pass. Who’s to take it on from there?”

If there’s no newer fact, hold the letter, return it or let the sender choose. A misdelivery gives its recipient knowledge of the contents only if opened. No second copy appears in the other man’s memory.

### Where the stories meet • proposed outcomes

| Opening decision | Immediate consequence | What can survive the fall |
|---|---|---|
| Give Pim’s count to Sidra before naming Joss | Search for two people now. Tilda can wait for payday. The crew may still need oak. | A rescued Renn can challenge a false claim in the Red Reach. Without him, the timber proves a defect but cannot name who worked. |
| Open the inn floor for access | Lettie needs a new venue for Sal’s wedding. Odda can supply tables. Una can cover breakfast if she has flour and a trained worker. | If the feast moves to the temple, a displaced singer can later identify a guest by the song they requested. If it was cancelled, remove that memory. |
| Warn Sal about the rehearsals | Kit learns the route may be unsafe. Follow up on the cart before the singers disperse or use Merrit’s changed ending instead. | Only a singer who learned the changed ending can recognise it in a Salt Coast ship’s call. |
| Offer Brida the stipend without telling Edda | Edda may lose her room. Iva can put her up at the river, farther from the ward. A second grant or volunteer cover can keep both working. | A trained keeper may teach the ward in the Cinderlands. Verify who completed the lessons and who survived. |
| Send Edda to Iva on a night she is due at the tower | Find relief for one post. A rider can carry a warning but cannot move passengers or hold a ward. | A passenger who got away may vouch for Fen in the Thornwild. The people waiting ashore have a different account. |
| Hand a letter to one Clem | Dapple records which man accepted it. The other has to learn the news from somebody. | A misdirected request for help can turn into a search for the other Clem. If one died, check whether the sender knows. |

**Continuity checks.** Keep exactly two unrecorded workers below, Renn and quarry Clem. The five booked meals include Joss under Clem’s number. Seven dinners support the count, not seven surviving workers. The two men missing after the collapse are distinct from Joss, whose body has come out. Marked wood, the wrong burial claim and the two living Clems are three separate findings. New arrivals should hear only the parts that a surviving witness or a document could carry. No new countdown or mandatory scene.

**Source check.** Compared the [generated Vale script](https://github.com/Lingsch/games/blob/5ba233bfbb5316df7327627312a0fb6ee5376898/wayfarer-dev/script/02-the-vale.md) with [live roles](https://github.com/Lingsch/games/blob/5ba233bfbb5316df7327627312a0fb6ee5376898/wayfarer/js/people.js), [named locations](https://github.com/Lingsch/games/blob/5ba233bfbb5316df7327627312a0fb6ee5376898/wayfarer/js/places.js) and [quest dependencies](https://github.com/Lingsch/games/blob/5ba233bfbb5316df7327627312a0fb6ee5376898/wayfarer/js/lines.js). Anchors include `town.halwick.what`, `quests·c3809a`, `quests·fcc616`, `lines·9ecd1f`, `lines·b04748`, `lines·860e6b`, `4_dapple.p`, `4_hobb.h` and `3_corwin.d`. These support the framework only. New topics have no production IDs. Gameplay should preserve old save identities and check name lookup for two Clems before any import.

**Open for review.** Which duties remain with Gharro if Sidra controls the works? Does the keeper know he is a copy? Can the Circle cover the ward while Edda is away? Next Writing group covers the six Watch posts, the senior registrar, the cellar market, the Choir’s insiders and the other households around the school. Continue the cast before implementing.

## Vale inventory and Clem crossover | 2026-12-15 CT

**Approved direction.** Keep the mage’s tower. Rod introduced an evil mage experimenting with cloning magic and a crossover with Clem. The player meets the good clone in the tower. His evil original is still alive and manipulating events. “Failed” is the original’s assessment. The specific failure remains open. Live text uses Harron Ashlar, Rod wrote Barron. Preserve the existing spelling pending clarification. No cuts or character replacements approved by this inventory.

### Live baseline • main a1d1d7d

Read the [script index](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/00-read-me.md) and checked all 32 indexed files for explicit clone, cloning, doppelgänger, evil mage and Clem references. No matches for those terms. This does not exclude magic described in other words. Clem is in the Writing draft. Harron Ashlar is the live tower keeper. Oren Pellin is a proposed replacement only.

**Two towers.** Gharro’s unfinished Folly is the building with the ladder dispute, above the western workings. Harron’s inhabited tower on the eastern crag houses the College and the humming floor. Keep both distinguishable in dialogue, map labels and art.

### Story inventory for review

Every row describes live material. The final column is editorial advice. The core quest groups and smaller stories below account for the 34 directly named QD entries in [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js). The wider survey also includes other modules. It is not a count of every repeatable activity or dialogue permutation.

| Existing strand | What the player can discover or change | Recommendation |
|---|---|---|
| A Bad Night on the Kingsroad and The Camp behind the Cells • [Vale 416–437](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L416-L437), [Vale 566–570](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L566-L570) | Optional toll-house escape, report or newcomer branch, market board, inn and three possible starter jobs. The Gilt camp remains available as a follow-up. | Keep both entry paths. Never require the wake. |
| The Singing in the Graveyard, When the Lanterns Go Out, Restless Neighbours, Dead Letters, The Third Article • [Vale 618–693](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L618-L693), [choir.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/choir.js#L40-L117) | Night digging, Ansel, the crypt, a woman looking for Tobias, the missing post, disturbed graves, bone currency and the Bonewright’s die. Bringing the die north, changing leadership, sealing the threat and laying the dead to rest are distinct possibilities. | Preserve the supernatural investigation and the townspeople’s private losses. Keep the Quiet Circle distinct from the Pale Choir. |
| A Tower Wants a Top, The Second Ledger, Further Downstairs, The Hill’s Weight • [Vale 922–934](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L922-L934), [Vale 1007–1046](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L1007-L1046), [Vale 5638–5646](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L5638-L5646) | Plumb’s standoff, stolen dues, a market below the inn, Mags’s tally sticks, a sinking town and competing ways to shore it. | Retain the criminal economy and the western exit. Fit Clem’s crew into a specific shift here. |
| Jam for a Hermit, Socks and Spellbooks, Star Iron, Who Holds the Door, The Floor That Hums • [Vale 746–767](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L746-L767), [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L367), [east.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/east.js#L75-L85) | A solstice errand becomes an apprenticeship opportunity. Sorrel Gilt has the stolen notes. Fallen stars, a ward-book, a fight and a floor glyph lead into the wider magic story. | Protect the ordinary first visit. Make investigation possible before or after the fight. |
| The Drowned Bell, Down the Race, Proof, The Flood Mark • [Vale 1317–1352](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L1317-L1352), [Vale 5698–5704](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L5698-L5704) | Recover or sell the chapel bell, clear the mill race, photograph the lake creature, warn the low houses and arrange protection through the temple, the Patience or a dyke. | Preserve the physical evidence and the cost of sending the bell to Saltmarrow. |
| Turnips, Again and local survival • [Vale 693–699](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L693-L699), [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L117-L153) | Nessa leaves coins when she can. The player may kill her, inform the Watch or help her out. Wolves at the Sty, A Charm for the Doors, A Loaf of Cold Air and Bristle’s Boy connect farmers, gravebloom, the old schoolhouse and a missing piglet. | Keep everyday stories that can end without a mage or a prophecy. |
| Families and roads • [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L283-L326), [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L360-L393) | Flour Thieves, Honey for the Buns, Justice, Pip’s Dare, Pip’s Portrait, Pip’s Marbles, Old Redeye and Rumours on the Road. Baking, the children, the bear and the raiders give the town recurring neighbours. | Let a baker remember Clem’s shifts. Keep Pip’s concerns his own. |
| Tuskwood and the Varr • [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L327-L340), [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L464-L480), [beasts.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/beasts.js) | The Poachers’ Snares, Bitter Sap, The Thorn-Queen, Boar Season, Stories in the Bones, The Heartwood Whisper, Stinger Venom and Brin’s Beast-Book. | Retain a separate woodland culture, its spiritual questions and its own reasons to distrust outsiders. |
| Work and loyalties • [quests.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/quests.js#L99-L104), [tales.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/tales.js#L41-L67), [circle.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/circle.js) | Bounties on Old Greymane, Old Mother Bristle, Mister Tatters and Sorrel Gilt. Guild stories include The Hand Wants a Cut, A Name in Her Own Hand, The First Spark and The Company Banner. Secret necromancy has its own society. | Keep overlapping loyalties. Check how killing a target closes another person’s story. |
| Companion stories • [tales.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/tales.js#L92-L118) | Silverback, Back Pay, The Poacher Chief, The Card Sharp, The Old Sexton, The Lamp-Eater, One Last House, The Last Collector and Tuppence’s Flock. | Reassign deliberately if replacing companions. Back Pay is a natural independent witness to the crew’s wage dispute. |
| Shared memory and leisure • [Vale 7–13](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L7-L13), [life.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/life.js), [post.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/post.js), [ballad.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/ballad.js) | Four people died in the granary fire. Witnesses disagree about profiteering. Letters, gossip, the fair, songs about the player, races, pictures, home life and courtship carry history between jobs. | Revisit earlier claims through witnesses. Keep unconnected pleasures and friendships. |
| Beyond the fall • [vfall.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/vfall.js#L37-L44), [Vale 6348–6387](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L6348-L6387), [thread.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/thread.js#L1-L20) | Choir leads north, Folly west, tower east and river south. The route can differ from the disaster. What Was Left Behind returns to the Precentor, Counting Engine, Cinder Colossus or Thing in Dunmere. The Long Thread joins the die, the Gravelord’s letter and Deepcut’s Engine. | Keep the return journey and the possibility that crucial witnesses escaped elsewhere. |

### Tower details worth protecting

- Harron fought necromancers. Only a friend hears that his own side used the same methods and falsified the record. See `3_corwin.d`, [Vale 104–108](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L104-L108). That confession permits suspicion and does not establish that he cloned anyone.
- The Vale house of Ashlar College teaches spellmaking. Edda Fenwick is an apprentice. The ward-book can go to Edda, the player, Gharro or back to Harron. The Circle can share the vigil. See [college.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/college.js), [Vale 5553–5558](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L5553-L5558) and [Vale 5674–5697](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L5674-L5697).
- The hum promises a bereaved person someone back. This is the strongest existing link to the proposed experiment. See `lines·330d61`, [Vale 5550–5552](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/02-the-vale.md#L5550-L5552). Keep the speaker’s loss private until learned.
- At level 6 or higher the floor conversation can lead to control by the hum, a test or protection of a secret. Two Long Thread clues or the die flag take precedence over Circle rank. The Ash Circle can bring the player back. See [east.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/east.js#L75-L98) and [the eastern script](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer-dev/script/06-east-cinderlands.md#L95-L107).
- **Continuity conflict.** `lines·bc112b` says the door predates the tower and Harron has guarded it for forty years. `east·2cfafc` says he made the door sixty years ago. Proposed fix only: an ancient opening, a passage he made usable sixty years ago, then a tower built twenty years later to seal it. A second speaker or an unreliable account is also possible. Do not silently resolve this by declaring a clone.
- The eastern machine already restores the Titan and Hydra. This offers a possible precedent for the villain’s research, not proof of a human copying spell. See [east.js](https://github.com/Lingsch/games/blob/a1d1d7d5187851f67230ac14ebff874afa4b3923/wayfarer/js/east.js#L2-L10).

### Proposed crossover • The Other Shift

**Writer’s truth for this version only.** Joss Rusk died in the collapse wearing Clem’s hiring brass. Tilda identifies him correctly. The Clem who walks into the wake has been working at the bakehouse. A second living Clem is trapped with the unrecorded crew. Both remember lending Joss the brass. The copy was made afterward. Nobody in the inn is lying about which man went to work.

The evil mage is trying to find out whether copying a living person also copies a skill. He paid Clem to sit for what he called a test of memory. The mage sent the second Clem down as an unregistered relief worker to see if he could shore a gallery on his own. That Clem thinks he agreed to a single cash shift after lending out his brass. The baker and the crew each have hours of firsthand experience of the same man. The caster knew the lower gallery was unsafe. The original ran this experiment. The tower keeper may recognise the method without knowing the victims. Do not assign the original’s actions to the clone in the journal.

**Clue order.** The current work sheet lists two unrecorded workers. One is the second Clem. Use the other as a witness. No third missing worker. The disagreement over the brass still affects Tilda’s claim. The two men have separate injuries, promises and memories from the sitting onward. Neither inherits a relationship developed afterward. No instantaneous recognition by strangers.

| Entry | Evidence and knowledge limit |
|---|---|
| Inn first | Tilda confirms Joss. The baker says Clem burned the first batch and spent the morning scraping tins. Nothing here proves a copy. |
| Workings first | The trapped man gives the player a message for his sister. If the player already met him below, the inn offers a question about the rescue. Let the player report the discrepancy immediately. |
| Tower first | A page among the recovered notes records two sets of answers in the same handwriting. Both stop at the same childhood mistake. Without a link to Clem it remains an unidentified exercise. The mage’s addition is on a loose page, distinct from Harron’s original notes. |
| Rescue missed | A signed shift chit and the baker’s testimony establish a conflict. No automatic confirmation that either man survived or was copied. A later search of the ruined Vale may recover evidence. |

**Optional follow-up, new writing only.** No live IDs. Requires two credible conflicting accounts. The first rescue stays open without tower progress. Journal steps: “Check when Clem left the bakehouse.” “Find out who hired the relief crew at the Folly.” “Ask each surviving witness what happened after the sitting.” If neither man survives, investigate the written evidence instead. Let the player warn the men privately, name the experimenter with corroboration or trade the notes to protect a threatened household. A public accusation without corroboration can cost a witness’s trust. Rewards are testimony, shelter or access to a witness, never privileged knowledge for an absent NPC. Preserve the independent option to correct Joss’s death record.

**After the fall.** If the men travel separately, either might hear that his sister reached the coast. A letter addressed to Clem can be delivered to the wrong one. If only one survives, the player can still honour a promise made to the other. The spell never restores a dead companion by default. No existing quest requires accepting a copy as the original.

**Open decisions.** What made the original judge the tower keeper a failure? Does the keeper know his origin? Is the copying voluntary, and what can it reproduce? Next Writing pass should compare inn, rescue and tower-first topics against the two mages’ separate knowledge, then check the ward-book, College and Long Thread paths before replacing any names.

## Halwick rebuild 01 | Who Paid for Clem Dorr’s Funeral? | 2026-12-15 CT

**Direction approved, story draft for review.** Rebuild the people, their histories and plots from scratch. Keep the framework. This replaces the earlier plan to polish the old voices. The Wrong Cat remains the inn’s public name for now. The old cat story and prior voice tests are archived reference. No new biography, alias, quest or outcome below is in the game.

### What stays playable

I checked the [live script index](https://github.com/Lingsch/games/blob/a1d1d7d/wayfarer-dev/script/00-read-me.md), [Vale opening](https://github.com/Lingsch/games/blob/a1d1d7d/wayfarer-dev/script/02-the-vale.md#L416-L437) and [guide.js](https://github.com/Lingsch/games/blob/a1d1d7d/wayfarer/js/guide.js#L18-L25) on main. Preserve optional escape, Watch, board, inn, then any of the three starters. Keep 40 coin and 4 Speech gain on the raider report only. A lead already underway still counts. The wake is independent. Keep [the four lines](https://github.com/Lingsch/games/blob/a1d1d7d/wayfarer/js/vfall.js#L37-L44), cumulative hidden consequences, separate fall and escape selection, the seven-day window and day 37 backstop when enabled. After the fall use the approved shared 30-day deadline and rival or combined disasters. The last two remain design instructions for Gameplay.

### Halwick cast

These are proposed replacements for narrative roles. Old keys identify dependencies only. Use distinct identities in any migration so old spouses, crimes and memories cannot silently transfer.

| New person | Role reference | What they want, and what gets in the way |
|---|---|---|
| Lettie Dorr | Innkeeper, `marta` | Wants her brother out of the pits. She used his death allowance to clear his tab with three households and paid for the wake herself. She remembers every debt except the ones she forgives. She’ll talk money in front of anyone, but needs privacy to apologise. |
| Clem Dorr | New, quarry hand | Has been learning to bake on his nights off. Lent his hiring brass to a barred workmate so he could try a week at the ovens. He talks faster when he thinks someone might be about to do him a favour. He’s just found out what his sister paid. |
| Warden Orla Venn | Watch, `ilse` | Used to collect quarry pay for her father. Signed the death certificate on the strength of the brass. She can reopen it, at the cost of admitting how many others she signed that way. When uncertain she asks people to show her exactly where they stood. |
| Merrit Valehouse | Gravedigger, `wick` | Sings the low part at weddings for extra cash. He heard his own part being sung under the ground while he dug Clem’s grave. Afraid to go back alone. He’ll hum the tune for you if you get it wrong. |
| Tilda Rusk | New, laundress | Recognises the repairs she made to her missing husband’s work shirt. Wants to wash and dress him herself. She is prepared to let the wrong name stand until the rest of his crew gets paid. |
| Joss Rusk | New, deceased | Barred after he stopped a shift over a split roof support. He took Clem’s shift for full wages and promised Tilda he’d be home to turn the mattress. She’d already stripped the bed. |
| Sister Brida | Temple, `maren` | Organises meals for households sitting up with the dead. She finds somebody to carry a jar up the hill every week because the tower keeper keeps forgetting to eat. She was once his pupil and still hates being corrected in front of others. |
| Oren Pellin | Tower keeper, `corwin` | Struggling to hear the pitch that keeps the door shut. Can still pick out a mistake by watching the surface of his tea. Wants Brida to take over. Has never offered to pay her. |
| Sidra Malm | Works owner, `thorne` | Grew up in the houses over the workings. Has bought one for her mother. Wants the flooded lower gallery sealed before the street gives way, even if the men still missing below cannot get out. |
| Fen Dace | Boat owner, `aldous` | Runs the Patience with his former wife. They split the fares on Sundays and barely speak otherwise. He has promised the same boat to quarry families and to the low houses, counting on two trips. |

### Proposed keyword routes • independent conversations

| Ask about | Source | What becomes known |
|---|---|---|
| Funeral | Lettie or the Watch record | The payment was issued in Clem’s name. This establishes the claim only. |
| Work shirt | Tilda after identification | She identified Joss. Ask about the hiring brass. |
| Monday shift | Bakehouse Clem or his employer | Clem worked the ovens. The employer can corroborate the hours. |
| Relief crew | Quarry Clem or the other worker | A man answering to Clem worked underground during those hours. |
| Two shifts | Either Clem after conflicting accounts | Each can describe his own day and the earlier memory test. Neither knows what the other did unless told. |
| Memory test | Tower keeper or recovered research | Separate what the keeper recognises from what the original did. Evidence can arrive before either account. |

No fixed sequence. A missed rescue leaves documents and surviving witnesses. Keep the three starter jobs accessible independently. These are draft topics, not implemented flags.

### Existing guide slots • proposed replacement text

All IDs below come from `02-the-vale.md`, source `guide.js`. Dialogue labels and journal targets are paired with their conditions. Keep the old tutorial name, stage 10, raider label, newcomer label and board objective. This is a design draft, unsuitable for importing before the cast and quest references change.

| Tag | Speaker or gate | Text |
|---|---|---|
| `guide·b26e83` | Journal 20, skipped | Find Warden Orla Venn at the Watch-House in Halwick. |
| `guide·002d55` | Journal 20, escaped | Tell Warden Orla Venn about the Gilt raiders under the old toll-house. |
| `guide·df680d` | Orla, report only | Under it? Here, show me on the map. Where did you come out? |
| `guide·4b1df2` | Orla, report only | Give me a moment. I’ve got two men out on that road. |
| `guide·d3292e` | Orla, report reward | Forty coin for finding the camp. Count it before you go. |
| `guide·e7d624` | Orla, report to board | If you want more work, have a look at the notice board in the market. |
| `guide·3d3a5b` | Orla, skipped only | Staying in Halwick? You’ll have to for a bit. We’ve shut the passes. |
| `guide·8bbde8` | Orla, skipped to board | There’s paid work on the notice board in the market. Keep out of the Ossuary, please. |
| `guide·1643b5` | Journal 40 | Ask Lettie Dorr about work at the Wrong Cat. |
| `guide·9d023d` | Player, inn | Do you know anyone who’s hiring? |
| `guide·882182` | Lettie, work topic | Depends. Can you stay awake all night? |
| `guide·726778` | Lettie, turnips | The Hartleys want someone to sit out in the turnip field. Their farm’s just northeast of town. |
| `guide·c369ca` | Lettie, jam | Or you could take a jar of jam up to the tower for Sister Brida. Ask at the temple. |
| `guide·12b148` | Lettie, graves | Merrit wants someone to go up to the Old Graveyard with him. He says he can hear singing up there. |
| `guide·1c1357` | Lettie, graves | He asked if I’d go with him. I can’t leave the bar. |
| `guide·60cb24` | Journal 50 | Pick a job. Find the Hartleys at the farm, Sister Brida at the temple, or Merrit Valehouse about the Old Graveyard. |
| `guide·ee1550` | Journal 100 | I’ve followed up on a lead in Halwick. |

Use those introductions only while leads are fresh. On prior progress, skip stale offers and acknowledge the actual active job. On repeat visits use short service prompts. A closed inn or missing keeper needs a board fallback. New conditional variants require Gameplay. Preserve `turnips`, `jam`, `graves` and place keywords. Recheck names in person links, portraits, gossip, lives, schedules, shops, marriage, guide markers, the Choir and fall risk lists. The old guide calls Wick a lamplighter while his life describes a gravedigger. Merrit digs graves. Assign lamp duties explicitly before rewriting the Shrine Road.

### New optional quest • Two Days’ Pay

**Private truth.** Joss died when the roof he warned about came down. His brass went to the Watch before his body came up wrapped for burial. Lettie got the allowance the previous evening. The coffin arrived just before Clem. Nobody has risen. The singing is real and independent. Tilda had come to ask Clem’s family who else was on the shift.

**Proposed stages and journal.** No live tags. Available after Watch contact by inn or graveyard. The player can walk away at every step.

1. “Find out who was brought up from the Folly.” Examine the brass entry at the Watch or speak to Clem. Tilda can identify Joss. If she’s absent, compare the temple’s record of his damaged hand with the burial description and obtain a crew member’s confirmation. The brass alone proves only which shift was booked.
2. “Find the missing shift sheet at the works office.” The sheet shows two unrecorded substitutes still below. Obtain a copy from the clerk or persuade a survivor to name both. Tell Sidra or the crew directly. This rescue stays available even if the player withholds evidence from Orla.
3. “Decide what to tell Warden Venn before the crew draws pay.” Public correction gives Tilda the family claim, leaves Lettie owing eight silver and exposes the crew to withheld wages. Quietly submit the names after payday to protect earned wages, risking the gallery being sealed before anyone checks it unless a warning already went out. Conceal the switch and the town keeps Clem on its death roll. The living Clem must find someone else to sign for his work. Only a witness can later expose him.
4. If the Vale falls first, close the local inquiry. Carry the last proven identity, who heard it, the fate of the crew and the unpaid claim forward. The journal records the known outcome and never declares an unknown worker dead. Reward intent is access to a household, a crew introduction or testimony at a later hearing. No route guarantees all three. No second tutorial payout.

### Four connected plots • first eight hours, open order

| Existing anchor | Replacement storyline | Decisions that accumulate | Where it can come back |
|---|---|---|---|
| Choir, north to Salt Coast • `quests·3152d0` | **The Wedding Part.** Merrit recognises a harmony he taught to people still alive. A wedding party has been rehearsing with a supposed choirmaster who uses their voices to cover the digging. | Attend rehearsal, warn the singers privately, or let the performance continue to follow the diggers. Who keeps vigil, who believes the warning and which graves are disturbed all matter. | A surviving singer in Saltmarrow recognises a call from a ship before the harbour watch does. With no witness, the player hears an unfamiliar welcome. |
| Folly, west to Red Reach • `lines·9ecd1f` | **The Second Shift.** Sealing the gallery protects the market and strands workers. A second entrance runs under the inn. Opening it will put Lettie out of business. | Learn who is missing, secure timber, negotiate access and find a crew willing to go below. Rescue and shoring can succeed independently. | A rescued miner can recognise fraudulent hiring brass in the Reach. An unpaid crew may refuse to vouch for the player. |
| Tower, east to Cinderlands • `quests·ea13f4`, `lines·b04748` | **Brida’s Fee.** Brida wants the college to fund a replacement at the temple before she agrees to live up the tower. Oren has promised the same stipend to another pupil. | Deliver the jam, discover the hearing loss with permission, choose who trains, secure kitchen cover and test a handover. Oren’s confidence can survive even if he loses his post. | The trained keeper can teach a displaced settlement how to hear a door opening in the ash. A pupil passed over may sell a partial lesson. |
| Dunmere, south to Thornwild • `lines·38f98b` | **The Return Fare.** Fen promises two evacuations. His former wife knows the boat cannot get back under the bridge once the water reaches the mill mark. | Check the clearance, warn both groups, arrange an uphill walk for those able and negotiate who gets a seat. A spare crew matters if Fen disappears. | Survivors on the Thornwild bank remember who gave up a place. Passengers cannot testify about events after the boat left. |

A completed line opens its usual way out. Another threat can destroy the Vale. Keep the fall and destination independent. A buried worker does not cause four apocalypses. Other people were already in trouble before the player arrived.

### First test of long-term consequences

Keep the same world seed and change the player’s disclosure. Track who heard it, who travelled and which documents survived. These are optional topic conditions.

- **Corrected, Tilda escaped with the certificate.** Ask Tilda about the register. “He’s down as Rusk now. Look under Joss. They’ve put the family name first on yours.” If Lettie is there she can still be angry about the eight silver.
- **Concealed, Clem alive, death roll reached the coast.** Pay clerk, wages topic. “I can pay your next of kin. Who did you leave it to?” Clem, family topic. “Could you fetch my sister? Don’t tell her what it’s for. She won’t come.” Only offer this if Lettie is alive and reachable.
- **Neither witness nor record arrived.** The clerk pays Clem normally. A stranger cannot recite the plot. If the paper later turns up on a captured ship, the record can disturb an established life long after the player has forgotten the wake.
- **Thirty days after the Vale falls.** If northern and southern disasters fight, a contested crossing can separate the clerk from the register. If they combine, a drowned grove might call the names on recovered death rolls. Clem hears his own name only if his false entry survives. Keep this supernatural use of the record optional until the collision rules are established.

**Open questions.** Keep the Wrong Cat sign permanently? How will old saves retain their existing relationships? Which evidence can travel through a combined disaster? Next Writing pass covers the inn, the graveyard and wedding rehearsal leads in any visit order, with stranger, familiar and friend lines. Gameplay owns changes to triggers and saves. No production import yet.

## Archive • previous dialogue direction and continuity checks

The following records how Build 16.5 works and preserves earlier review history. The new commission supersedes the old requirement to retain individual plots and voices.

## Decisions | 2026-12-15 CT

**Approved direction.** One shared 30-day deadline starts at the Vale’s fall. Visiting a region never pauses or restarts it. Unprevented regional catastrophes break loose at the deadline. Advancing disasters can fight each other or combine, with replayability a primary goal. Gameplay owns implementation. The current clocks below still differ. No collision rules were implemented or tested here.

**Writing mandate.** Rewrite the prose and character voices throughout the game, starting with handwritten Halwick. Earlier scope, superseded by the Halwick rebuild. Rework dialogue, narration, journal entries, books, gossip and recurring text. In generated scenes, vary what people know, want and are willing to admit. Read lines together across routes so speakers can disagree without sounding like the same writer delivering successive punchlines.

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

**Standing request, corrected December 15, 2026.** Each regular writing update should be substantially longer than 5,000 new player-facing words. Aim for about 8,000–10,000 as a working target. Deliver the complete new batch, a separate varied 5,000-word plain text sample from that batch alone and a paragraph key. Keep complete passages and represent different speakers, relationships, outcomes and written forms. Never fill a sample with older text. Keep test files free of labels and production notes. Preserve previously tested wording.

1. Rebuild each voice around the speaker’s circumstances. Preserve the agreed framework and keyword system. Mark replacement lore separately from live facts. Check the journal, gossip, earlier choices and alternate outcomes for contradictions.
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
| 2026-12-15 | Halwick rebuild 01 drafted from main `a1d1d7d` and the generated Vale script. New cast and quests proposed only. | Writing checks both entry orders. Gameplay to assess save identities before integration. |
| 2026-12-15 | Checked 32 script files and relevant main modules at `a1d1d7d`. Inventoried Vale stories, identified door history conflict and drafted Clem crossover. No live edits. | Writing reconciles mage identity and investigation order after review. |
| 2026-12-15 | Rod chose the good failed clone and evil original. Revised supper scene proposed. Live script still names Harron Ashlar. | Writing separates the two mages’ histories. Failure criterion and spelling open. |
| 2026-12-15 | Rod deferred scripted scenes. Removed wake and supper sequences from the active draft. Kept six proposed inquiry topics. | Writing checks topic availability against evidence and surviving witnesses. |
| 2026-12-15 | Writing checked main `5ba233b` and drafted Halwick people 01 in this handoff. New material for review. | Writing continues with the Watch, registry, cellar market, Choir and school households. |

| 2026-12-15 | Drafted Halwick people 02 with 54 replies and three records. Checked main Choir and fall logic. No release. | Writing follows separated households. Gameplay to confirm pickup and reset state. |
| 2026-12-15 | Added recurring 5,000-word sampling request. Batch 02 has 1,238 new words plus 3,762 from Revision 5. | Writing includes a sample and key each update. |
| 2026-12-15 | Halwick 03 drafted. Corrected sample scope and Vale clock. 8,144 fresh words, 5,000 sampled. | Writing reviews flagged IDs. Gameplay to check evidence ownership, split wages and travel conditions. |
| 2026-12-15 | Verified [Script Hub e0bddf6](https://github.com/Lingsch/games/tree/e0bddf6b133ba08ddbeaa7a6b7502904d8700b3a/wayfarer-script). Halwick 05, Little Hollin 02 and Halwick 06 indexed. Three separate 5,000-word review samples prepared. | Writing reviews reported spans. Gameplay evaluates stable apple identity and selects scripts for integration. |
| 2026-12-16 | Closed H06. Verified 24,327 new words in H07, H08 and S01 on Script Hub 167c531. | Writing awaits review. Gameplay owns integration. |
| 2026-12-16 | Verified f577399. Matched reported text and revised 308 passages. | Writing to review changes-only retests. Gameplay integration pending. |
| 2026-12-16 | Verified fc89783. Updated 63 passages after retesting. | H07 closed. Writing reviews H08 and S01 next. |
| 2026-12-17 | S01 closed and H08 revised at 4b971ea. | Await H08 retest. |
| 2026-12-17 | H08 third retest file verified against 975abf9. | Keep 39 passages together. |
| 2026-12-18 | Director recorded Rod’s approved roadmap on wayfarer-handoffs at the 16.27 baseline. Planning only. | Map the four Vale storylines and trace survivor consequences. |
| 2026-12-18 | Writing 01 at 3608b34. Four routes mapped and VC01 drafted. | Gameplay 16.29 lamps comparison, then Folly writing. |
| 2026-12-18 | VF02 drafted at b3b2909. Excel and TSV logs reconciled. | Retain H08 intact and continue with Harron. |

[Wayfarer](https://lingsch.github.io/games/wayfarer/) · [Game Hub](https://lingsch.github.io/games/) · [MMO](https://lingsch.github.io/games/mmo/)
