# Wayfarer 18.3 campaign playtest

December 25, 2026 CT. Tested from the 18.2 tree at 83f5084 with isolated local browser saves. This log contains spoilers.

## Route for Gameplay and Writing

Rowan, human Sellsword, small world, seed 100042. Began in the character creator and chose Wake up. The first defeat under the toll-house led to a temple rescue with a stale objective. Replayed the prison through the Gaoler, then met Ilse, investigated the night digging, followed the Choir leads through the catacombs and Ossuary and gave the die to Ilse. A separate reload gave it to Maren. Both paths led north after the river calamity. Only the Ilse path continued to the end.

Rowan lit the lighthouse, paid for a warship and the Iron Company, defended Saltmarrow, sank seven ships, defeated the Gravelord and reported to Prentice. The Salt-Warden went back for the survivors, saved Toby and helped rebuild Halwick. The memorial was readable. Crossed north into the Far Lands and let realm turns run until one power controlled 44 of 62 territories.

The first run used 1,065 test coins at the lighthouse. All three remaining rulers had lost their original capitals. The new journal led to Sepawick Rest, Durin Gate and Thalophine Reef. All three came to the table. Rowan chose the List, went through the Heart, the Under-Bed and the Sunken Marae, operated all three machines and defeated the Sum of Things on day 458. The List contained Rowan after the ending. The completed quest survived reloading. In a second slot Ash began as a Namekeeper with the Bone Crown and Athletics 25. Rowan remained in slot one.

Repeated from the same lighthouse checkpoint with earned funds. Tolly, Lost Cargo, sales of spare loot and Agna brought 1,035 coins up to 2,127. Both purchases left 27. Reached Salt-Warden and rebuilt Halwick on day 19. The world reached its threshold on day 612. Two rulers remained. Both came. Waiting at the final council dropped the First Hand's Talk action on four of six attempts. After the repair, twelve waits retained the speakers and both guests. Rowan finished the List ending again on day 615. Days here describe accelerated simulations, not expected play times.

## Reproduction and limits

- At the toll-house, reload immediately after waking. Lose a fight there and check that the temple rescue points to Ilse. Wait beside the graves until Ansel arrives.
- In Saltmarrow, complete both preparations before asking for orders. Follow the journal to the quay, then report to the Admiralty. At the survivors' camp, wait and use a door. Check that there is one fire and the guards return.
- At the Tally Ground, ask the First Hand about the world. Find each invited ruler in the journal's town even if the capital fell. If a ruler refuses, wait until the next day. After the machines, wait again at the table before talking to the First Hand. Check the completed save and the next journey immediately after the ending.
- Run t407_continuity.json and t408_salt.json with the existing Wayfarer browser runner. Both passed their assertions. Run `node wayfarer-dev/t409_endings.mjs` from the repository root with Node 24. The test exercises realm turns, invitations, defeat and retry, five signing outcomes, spell transfer and council refresh order. Of 155 simulated worlds, 153 reached the threshold by day 600 and all 153 had enough reachable guests. The other two did not trigger by the cutoff.
- Used game controls, dialogue buttons and developer helpers for travel, interaction targeting, combat damage and time. Used checkpoints across fixes. No direct quest stage edits on the campaign route. The small regression tests use fixtures. Rendering was reduced and optional art was missing from the local copy. Full-speed combat balance, other regional campaigns, other complete endings and physical devices remain untested.
- Syntax checks passed. The existing item and import scanners produced the same findings as 18.2. These scanners also flag dynamically registered items and re-exports.

## Script changes for Writing

The live script was regenerated locally from both revisions. The checked-in script predates 18.2 and has unrelated differences, so this report includes only this build's generated changes. The source of the invitation journal is the stage 30 function in last.js. The wording now names reachable towns and explains when a ruler can be asked again.

### 02-the-vale.md

```diff
+- `guide·1e8725`: Maren said they brought you in half dead. Sit down. I’ll have somebody up there before you’ve finished telling me.
+- `tut·2d6097`: I woke in the temple. I need to tell Warden Ilse about the prisoners under the toll-house.
+- `again·679c10`: The next journey could not be saved. Check available browser storage.
+- `last·aef2d1` care: coin for your care
+- `news·1b48c4`: From the toll-house to the last evening
+- `news·2c353e`: If you wake up in the temple after a bad fight under the toll-house, the journal sends you to Warden Ilse. She knows how you got there.
+- `news·29b461`: You can wait among the graves and catch Ansel digging. On the Salt Coast, the orders tell you where to report and how long you have to wait.
+- `news·0f6add`: The camp keeps its guards when you go indoors or wait. If a witness has died or gone to jail, the survivors can find someone else to speak.
+- `news·e64e5c`: When a ruler loses a capital, the journal and compass point to a town where you can still meet. Your ending is saved as soon as you finish, and you can take a spell you made yourself into your next journey.
```

### 03-north-salt-coast.md

```diff
+- `saltend·826a34`: One of the crew of the flagship brought me Stroud’s cutlass. He said she gave it to him to cut a boat loose.
+- `saltstory·cad58d`: I came in on a fishing boat. Did you get my name?
+- `saltstory·6a9af7`: I got a wet thumbprint. Give me your name again, will you? Oh, and if a man from the Vale offers you a bone coin for your trouble, send him back to Brina at the Salt Cellar. She’s had a week’s worth of them off him already.
-- `saltwar·f782cd` 10: The dead are coming to Saltmarrow. The Admiral thinks that it will be at night, and that they will come up out of the harbour. I ought to be on the quay when it gets dark.
-- `saltwar·c64e23`: Saltmarrow has held. Terrothy gave himself up, on the quay, and the marines have got him. He told me how to get through the sea gate at Mourne.
-- `saltwar·f761fd`: Saltmarrow has held. Terrothy is dead. He had the key to the sea gate at Mourne on him.
+- `saltwar·670dfa` 10: The dead are coming up through the harbour. I need to be on the quay ${dayOf() < S.world.siegeDay ? 'tomorrow night' : 'after dark'}.
+- `saltwar·bbebd5`: Saltmarrow has held. Terrothy gave himself up, on the quay, and the marines have got him. He told me how to get through the sea gate at Mourne. I should report to Admiral Stroud at the Admiralty.
+- `saltwar·9aa50e`: Saltmarrow has held. Terrothy is dead. He had the key to the sea gate at Mourne on him. I should report to Admiral Stroud at the Admiralty.
```
