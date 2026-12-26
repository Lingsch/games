# Wayfarer 18.9 and 18.10

December 25, 2026 CT. Additional campaign tests following [the six-build cycle](cycle-18.4-18.8.md). Start with the [18.3 north route](campaign-18.3.md) for the original creation, Salt Coast, return, List and New Journey checks.

## Regional campaigns

| Region | Where to try the change | Result |
| --- | --- | --- |
| Red Reach | Follow Gharro through Plumb and Ilse’s Watch route. Enter the War Shaft with delves on. Try leaving and returning to the Counting Engine. | Both Undercity floors load. The Deepcut Foreman no longer resolves the later meeting with Crane. The engine can be fought again after leaving. The signet is awarded once. All 13 quests passed on the Hollowfolk route. The Combine and Red Mesa choices were also exercised. |
| Cinderlands | Confront Harron, then look for the stairs at Rock-Mouth. Take the Titan option before lighting the circle and return to the black stones. | A lethal first hit still triggers the story. Previously stranded tower and chain saves both continued. Two Emberdeep floors, three Heart floors and both boss rooms registered as east. All 11 quests completed for Titan-Friend, Hydra-Speaker and Breaker of Chains. The trip home and back worked. |
| Thornwild | Recover the bell, take the picture and free Wat. Choose the temple watch. After the Moon Temple, leave the altar fight and come back through the Mouth of the Sleeper. | The altar cannot duplicate Ixmel. The Green Father appears inside the chamber and an interrupted fight resumes. All 12 quests completed. The song, rule and break choices each reached the southern handoff. |

Regional checks used game actions with accelerated travel, time and damage. The regression files are t419_west, t420_east and t421_south. The east test also checks the region identity of the underground maps. An optional return from the south separately reached the rebuilt town and memorial. The original northern continuity and coast checks are t407_continuity and t408_salt.

## The last story

Rowan’s southern route started from the earlier Choir save. From the Moon-Sworn checkpoint, Rowan reached the threshold on day 77, recruited three living realms, broke the three machines, fought three waves and beat the Sum of Things. The ending, the Breaker unlock and the southern quests persisted on day 79. The optional return and this ending were separate branches.

The council checkpoint from the northern game also reached the List, the machine seat and both signatures. The other ruler paid 8,000 coin. Signing personally used to leave counter stock marked as stolen even though ordinary pickups belonged to the signer. The same apple now shows Take while standing or sneaking. With the personal deed, the purchase leaves money and bounty unchanged and adds ordinary fruit. The ordinary shopping and theft checks still pass on a fresh game.

The clerk, the realm report and the signing option now describe the existing threshold of at least 70 percent. The signing offer uses a name without the ruler’s random disposition. When the machine seat has no land to repair, its message no longer reports damage at the same time.

The signing regression is t422_signing. The five outcomes in t409_endings cover four paths and both signatures. Of 155 realm simulations, 153 triggered by day 600. All 153 could reach enough council guests. Two had no trigger by the cutoff. These simulations do not establish a guaranteed finish date.

## Limits and next checks

The tests used isolated Chromium saves and a partial asset set. Missing optional art generated local 404s. Travel shortcuts, stepped clocks, prepared equipment and accelerated damage mean the completion days are unsuitable as estimates of play time. The council tests started from checkpoints. The same character did not follow mutually exclusive storylines in a single world.

Suggested next work for Gameplay and Art is a full-art PC control and frame-time pass, a normal-damage group combat pass and older regional saves with different dungeon settings. For rollback, revert affected builds newest first and preserve unrelated hub changes. The new destination field is optional. Reverting code does not undo choices already written to a save.

## Script changes for Writing

The local extraction produced 33 files with 25,617 lines in its index. The shared script predates the 18.3 baseline. Below are the changed tagged entries between the two local runs. Existing review statuses and pending writing batches were left intact. A plus marks current text. A minus marks a retired tag.

### 02 The Vale

```diff
-- `tut·eb3e8f`: He has the way out behind him. A white flash over a head means a blow is coming; a red one means a heavy blow that breaks a held block. Roll at the last moment and the world slows for you. Raise the shield at the last moment and you turn the blow.
-- `tut·2b8ceb`: He has the way out behind him. A white flash over a head means a blow is coming; a red one means a heavy blow that breaks a held block. Roll (R) at the last moment and the world slows for you. Block at the last moment and you turn the blow.
-- `game·d1ecb9` sub: Pick the plants below the sill
-- `last·29a7ee`: It is what the book says. Two parts in three.
-- `lastwords·b44fee`: It says that when more than two parts of the world in three are in one hand, then there is somebody who can sign. They have been waiting for that. It is your hand. I have looked, and it is written down. So I came to you.
-- `lastwords·20782c` meOther: There is a rule. It is on the other side of the note. I have looked there every morning, and there was never anything on it. This morning there was. It says that when more than two parts of the world in three are in one hand, then there is somebody who can sign.
-- `lastwords·4cb477` meNew: There is a rule. It is on the other side of their note, where there was never anything before this morning. When more than two parts of the world in three are in one hand, then there is somebody who can sign.
-- `lastwords·3e6f91` other: You do not sign. You step to one side, and you let {A} go past you to the desk. It is what the book says, after all. Two parts in three.
-- `news·574e0f` foot: <button data-a="close">Close</button>
-- `objects·84b0d5`: Apple returned. Buy it or take it while sneaking before leaving.
-- `realmwords·34a854` most: {R} has more than two parts of the world in three. I had to have it explained to me with beans.
+- `tut·08107e`: Watch the ring at his feet. Red means a heavy blow. When the ring draws tight and turns white, raise your shield or roll. Hit back while it’s green. If he yields, you can leave.
+- `tut·911eff`: Watch the ring at his feet. Red means a heavy blow. When it draws tight and turns white, block with K or the right mouse button, or roll with R. Hit back while it’s green. If he yields, the stairs are clear.
+- `game·59a0f4`: Window box picked clean
+- `last·2e28dd`: It is what the book says. Seven parts in ten.
+- `lastwords·7a6036`: It says that when at least seven parts of the world in ten are in one hand, then there is somebody who can sign. They have been waiting for that. It is your hand. I have looked, and it is written down. So I came to you.
+- `lastwords·5936eb` meOther: There is a rule. It is on the other side of the note. I have looked there every morning, and there was never anything on it. This morning there was. It says that when at least seven parts of the world in ten are in one hand, then there is somebody who can sign.
+- `lastwords·9d6843` meNew: There is a rule. It is on the other side of their note, where there was never anything before this morning. When at least seven parts of the world in ten are in one hand, then there is somebody who can sign.
+- `lastwords·e6ed91` other: You do not sign. You step to one side, and you let {A} go past you to the desk. It is what the book says, after all. Seven parts in ten.
+- `lines·235c99`: Why did you break the coin die yourself?
+- `lines·6a1b94`: I nearly gave the hammer to one of the lads. Then I thought, come the inquiry, whose name goes in the book? Mine, for once. I was very glad you stood there and watched me do it.
+- `lines·a5d7ad`: Where did you bury the coin die?
+- `lines·b25dcb`: Under the lamp, where I told you. I went down on my knees to put the last stone back. Do you know what I found in the crack by my thumb? A farthing. I left it there.
+- `lines·1d1e13`: Would you have paid more for the coin die?
+- `lines·d82850`: Oh, considerably. You took the nine hundred and I still had a second bag under the chair. The Hand can strike more whenever we please.
+- `lines·0c7a4c`: Did anyone believe we went down there for rats?
+- `lines·a87b57`: One woman did. Brought me a sack with a terrier in it. Try explaining to a woman who’s lent you her best dog why it takes forty people to catch a rat.
+- `lines·261581`: How did you manage in the dark under Halwick?
+- `lines·d6ec89`: I put my hand on the back of Osric’s coat. Every time he bent down I let go, and every time he stood up he waited till I got hold again. I never asked him to.
+- `lines·6f2d21`: How did Odd do with the props?
+- `lines·b97fb0`: I had a wedge halfway in when he said, ‘You’ve got it upside down.’ I told him I’d been doing this thirty years. Then I turned it round.
+- `lines·2ffb47`: Did you charge rent on my timber?
+- `lines·6361c0`: Your timber? You took a hundred for it. I can see why you’d rather have had a share of the rent, but we did settle on a hundred.
+- `lines·209158`: What did you ask Harron about the ward?
+- `lines·da7c67`: I asked him who kept the door shut while he slept. He had to sit down. Forty years he’d had that book, and it never occurred to him I might want a night off.
+- `lines·b39caf`: Did you miss keeping the ward?
+- `lines·9b9553`: The first evening after you took over I got all the way downstairs with my candle before I remembered. I sat on the bottom step and read a bit. I’d brought a book, you see. I always did.
+- `lines·8f2af7`: Why did you take the ward-book back?
+- `lines·6fe63d`: Because you put it on my table and I was ashamed of how badly I wanted you to pick it up again. I might have said so. Would it have made a difference?
+- `lines·05a436`: Did you read the ward-book I sold you?
+- `lines·32bdb9`: Only the first page. I paid you two hundred for it. If I’d wanted to spend my own evenings trying to make out Harron’s handwriting I’d have offered you ten.
+- `lines·c266b4`: Why ring the flood bell three times, then three more?
+- `lines·e09b50`: The first three get you out of bed. The next three are for the people who sit there in the dark wondering if they dreamt the first three. I’m one of those.
+- `lines·cd3b1f`: Why put the lantern in the bow of the Patience?
+- `lines·61fe0a`: If I hang it by me you’ll see my face plain enough, and step into the lake trying to get aboard. You want the light where you put your foot. My father taught me that.
+- `lines·098269`: You put a toll on the dyke?
+- `lines·70cc1c`: I told you there’d be a gate. What did you suppose the fellow at the gate was going to do all day?
+- `news·ddd29b`: Who signs the paper?
+- `news·1f1057`: The clerk and the First Hand now give the same figure as the world map. When one power controls seven parts in ten, the last story begins.
+- `news·da792e`: If you sign for the world yourself, goods on display are yours too. You can take them even when the shopkeeper has gone home. Let another ruler sign and the shop still charges its usual price.
+- `news·dcc85d`: The seat in the machine tells you when there’s nothing left to mend.
+- `news·ce8566`: The roads out of the Vale
+- `news·b0f737`: In the Red Reach, the War Shaft now leads through both Undercity floors. Defeating the Foreman leaves Crane’s choice open. Walk back to the Counting Engine to resume an interrupted battle.
+- `news·a8483e`: In the east, an opening blow can no longer end Harron’s duel before he sends you through. If you already gave up your ember, return to the circle. Look for the stairs at Rock-Mouth and the way back through the tower.
+- `news·f91b57`: At the Sunken Throne, use the altar to resume an unfinished battle. Ixmel appears once and the Green Father can be reached inside the chamber.
+- `news·ec6f69`: Back to the Vale
+- `news·d94cef`: Open What’s New to read the latest changes. Choose Show earlier builds for the full list. If you open it from System, time stays paused until you return to play.
+- `news·98e794`: Looking inland leaves the distant sea out of the draw. Grass behind you stays planted and comes back into view as you turn. The title screen waits for the last view to finish drawing before asking for another.
+- `news·f2ea0a`: After the Vale
+- `news·cdd3d6`: Find the person you trusted with the coin die and ask about it. There are fourteen new conversations across the four Vale stories. Odd and Osric each remember the same job a little differently.
+- `news·483c0d`: Type “What happened since we last met?” to hear a survivor’s news. People who return to Halwick remember which road they took when they fled.
+- `news·4d8ef4`: Who still needs word?
+- `news·88f26e`: Ask the keeper of the list who is waiting to hear from you. You’ll get names and a place to start looking.
+- `news·d0bd63`: If you tell someone you saw a friend escape, they’ll remember it when you ask for volunteers. You can go back and put a false report right. Check your journal when you do.
+- `news·1017c6`: The memorial in Halwick now includes people lost on the way home.
+- `news·1a4602`: A crowded counter
+- `news·48a550`: Press N or tap Nearby to choose what to use in front of you. If Odda’s apples are in the way, you can pick her name and talk to her.
+- `news·a5c6a4`: Use a piece of fruit, a fish or a packet of spices at a staffed counter to see the price. Buying and stealing are separate choices. Look for Dunstan at the apples in the morning, the fish at noon and the spices from three to six.
+- `news·c8ebcd`: Try the windows at Salter House. You can reach the shutters and each plant on the sill.
+- `news·9c4cb5`: A moment to strike
+- `news·c8751a`: Watch the ring at your opponent’s feet. It narrows as a blow comes in. Red warns of a heavy attack. When the ring turns white, raise your guard or dodge. Green means you have an opening.
+- `news·610424`: A parry keeps poison off you. Rolling clear of a charging boar no longer leaves you stunned. A heavy blow costs less stamina if you started it by holding down an ordinary swing.
+- `news·6e1592`: Archers back away at a walk. Enemies have to commit to a heavy swing, and you can step aside and catch them recovering. Solid walls stop melee attacks from either side.
+- `news·ce54bc`: The Gaoler takes fewer hits to beat. If he gives himself up, you can walk past him and take the stairs.
+- `news·9eb99c`: <button data-a="earlier">Show earlier builds</button>
+- `news·574e0f`: <button data-a="close">Close</button>
+- `objects·8a38d9` f_fish: noon to 3 pm
+- `objects·0855f7`: Item returned. Take it before leaving.
+- `objects·2726cd`: Item returned. Buy it or take it while sneaking before leaving.
+- `objects·ddc5ae`:  · Seller unavailable.
+- `realmwords·ac8c2a` most: {R} has at least seven parts of the world in ten. I had to have it explained to me with beans.
+- `saga·e8c2e3`: I lied when I said I saw ${nm} get out.
+- `saga·8efb8c`: I lied about ${nm}. I’m sorry.
+- `saga·620707`: I went back to ${short(k)} and told the truth about ${nm}.
+- `saga·a9a46c` q: ${nm} came back. I saw it.
+- `saga·fa1445`: I found out what happened to ${nm}. I’m sorry.
+- `saga·bb4397`: I found ${nm} on the list.
+- `saga·4d8ef4` q: Who still needs word?
+- `sagawords·417cab` late: I was there when they read the list. I heard that name. What do you want me to tell the others when they ask who said it was a mistake?
+- `sagawords·034d18` early: Give me a minute. I just told the people at the next fire. You can go back there with me and tell them yourself.
+- `sagawords·289936` public: You looked right at me when you said you’d seen {X}. Did you practice that, or does it come easy?
+- `sagawords·454564` returned: I’ve been to see {X}. I know what happened now. You could have come and told me yourself.
+- `sagawords·0c8dd8` found: Here, show me. That’s the hand all right. Look at the tail on that last letter. Goes halfway across the page.
+- `sagawords·aa9940` missing: {X} asked about {A}.
+- `sagawords·1703d2` refused: {X} has handed the list back. “You saw {A} get out, did you? Find somebody else.”
+- `sagawords·648299` noHelp: {names} won’t go back with you. They remember what you told them about the people on the list.
+- `sagawords·e764c5` mended: You went back and told the truth about what you saw.
+- `sagawords·2b1a58` unanswered: You told {X} you saw {A} get out. You never took it back.
+- `sagawords·e53b09` many: You still owe {names} the truth about the people they asked after.
+- `sagawords·29c639` returnedNews: I went up to the fire three times before I could say a word. {X} asked me to move over and make room. So I did.
+- `sagawords·a7e6ea`: I took your word about {a}. I’m glad there was somebody keeping the list.
+- `sagawords·723a82` listMended: The second time
+- `sagawords·9c4b10`: You told me two different things about {a}. I remember which one I wanted to believe.
+- `sagawords·ffa62f` listFound: A name in a familiar hand
+- `sagawords·a5e187`: I’ve got a piece of the list with {a} on it. I had to copy the next two names onto the back.
+- `sagawords·ba7c05` listSafe: A familiar name
+- `sagawords·9aed31`: I ran all the way up the road to tell the others when I heard from you that {a} had got out.
+- `sagawords·1e9ac1` listDead: The bad news
+- `sagawords·5f14f8`: When you told me about {a}, you waited until I could speak again. I remember that.
+- `sagawords·31f4e9` listReturned: The name crossed out
+- `sagawords·64d835`: I watched them cross {a} off the list of the dead. They wore a hole in the paper.
+- `since·67297e`: I followed the wrong cart and ended up in ${land}. I meant to turn back the next morning.
+- `since·6d923d`: I went to ${land}.
+- `since·2e3b7a` t: Where did you go when the Vale fell?
+- `ui·849853`: Move closer to the goods.
+- `ui·75e961`: Nothing in reach.
+- `ui·e82323`: Choose an action
+- `ui·1eadeb`: That choice has changed. Look again.
```

### 04 West Red Reach

```diff
-- `westwar·be708b` 20: I have chosen whom I am going to be with, on the night that they open Deepcut.
-- `westwar·d0fcaa` 20: Ironwater has held. Baron Crane went down into Deepcut with the last of the Listeners. Nobody was making him go.
-- `westwar·9912e9` 10: Everybody in the Reach is waiting to hear what happened under Deepcut. I am the only one who can tell them.
+- `west·cb2ab4`: The gears are turning, but the rope is slack. You can hear the Engine-Warden walking about below.
+- `westwar·3e5f54`: Sheriff Vantry
+- `westwar·fe6e62` 20: I have chosen my side. I should be in Ironwater ${dayOf() < flag('blastNight') ? 'tomorrow night' : 'tonight'}, when they open Deepcut.
+- `westwar·50d26c` 20: Ironwater has held. Baron Crane went down into Deepcut with the last of the Listeners. Nobody was making him go. I had better tell ${ally()[1]}.
+- `westwar·35539f` 10: Everybody in the Reach is waiting to hear what happened under Deepcut. I will tell ${ally()[1]} first.
```

### 05 South Thornwild

```diff
+- `south·b367fe`: Ixmel is still singing.
```

### 06 East Cinderlands

```diff
-- `east·b0e43e` 10: There is something under the floor of Harron's tower, and it hums. I asked him about it, and he began to talk about the weather. I should ask him again.
-- `east·7a3c6d` 10: The Ember Lord is the oldest of the fire spirits. It burns in a deep place, underneath the Rock-Mouth. It has the only living ember in the Cinderlands.
-- `east·65f59c` 100: I have the living ember. It is only as big as a walnut. It was here before the mountains.
-- `east·d6d93e` 10: The Titan wants the Hydra dead. The Hydra wants the Titan broken. There is something under the mountain that hums, and whenever one of them dies it puts it back again. I think that I am the only one who can go to all three.
-- `east·685de5`: There is a stair at the back of the Rock-Mouth. It goes down, and there is a red light at the bottom. (Speak to Chief Gorrum and he will show you the way, or else use the stair.)
+- `east·428152` 10: There is something under the floor of Harron's tower, and it hums. I asked him about it, and he began to talk about the weather. He has raised his hands. I had better stand clear and fight.
+- `east·28f459` 10: The Ember Lord is the oldest of the fire spirits. It burns in a deep place, underneath the Rock-Mouth. It has the only living ember in the Cinderlands. Gorrum can show me the way down.
+- `east·4d805e` 100: I have the living ember. It is only as big as a walnut. It was here before the mountains. I should show it to Gorrum.
+- `east·59c1e4` 10: The Titan wants the Hydra dead. The Hydra wants the Titan broken. There is something under the mountain that hums, and whenever one of them dies it puts it back again. I think that I am the only one who can go to all three. When I have made up my mind, I can tell Gorrum at Cragholm.
+- `east·50799c` lines: Thrain still needs the living ember for the last link. Ask him about the chain at Deepforge.
+- `east·777184`: There is a stair at the back of the Rock-Mouth. It goes down, and there is a red light at the bottom.
```
