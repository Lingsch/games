# The south: the Thornwild

Down the river: Itzala and the temples.

To rewrite: change the text after the colon and keep the tag in backticks. See 00-read-me.md.

## What the river country went through together: The river sickness
Each person here has their own side of it, or was not there.
- `town.south.what` What happened: A sickness came up the river six summers ago. One house in three had a death.
- `town.south.side1` One side of it (1): I nursed three and buried two. Nobody knows why it left me alone. I have stopped asking.
- `town.south.side2` One side of it (2): We shut the door and let no one in. A neighbour knocked for a day. We are all still alive. She is not.
- `town.south.side3` One side of it (3): I carried the dead to the pit, since somebody had to and I was already alone. People would not meet my eye for a year after. Some still do not.
- `town.south.side4` One side of it (4): The priests said it was a judgement. My daughter was five years old. I would like them to tell me what she was being judged for.

## Their own pasts
Each of these people has one moment taken from what was already written about them. It comes first in their life, and the dice fill the rest from 01-lives.md.

### Ama Netmender (Trader, from the Vale)
*Coming down the river*
- `3_ama.h` To a stranger: I am from the Vale. A long time ago. I have walked more roads than I can name, and none of them were as long as the first one.
- `3_ama.p` To someone they know: I came down the river twenty years ago with a boat of Vale cloth, and I stayed. Aldous is my brother.
- `3_ama.d` To a friend: I meant to go back in a season. Then it was a year. Then I had a house here. I have not seen my brother in twenty years, and I could not tell you which day I decided that.

### High Priestess Ixmel (The Temple of the Sun)
*Speaking for the Sun*
- `4_ixmel.h` To a stranger: I speak for the Sun. There were years I did not believe a word of it. Those were not good years.
- `4_ixmel.p` To someone they know: I am High Priestess. I speak for the Sun, and I am told I do not always wait for the Sun to finish.
- `4_ixmel.d` To a friend: The Sun has not spoken to me in two years. The city needs it to speak, so I say what I believe it would say. I am right, I think. I would give a great deal to hear it tell me so.

### Oro (Oro's Forge)
*Both sides*
- `4_oro.h` To a stranger: I keep the forge. I was bad at it for years before I was any good. Nobody tells you that part.
- `4_oro.p` To someone they know: I make spears for the Sun and arrowheads for the Moon. I do not ask which side anyone is on.
- `4_oro.d` To a friend: I have a son with the Sun and a daughter with the Moon. I make each of them the best I can make. I think about where the points will end up. I make them anyway.

### Tahla, Mother-of-Moons (The Moon Temple)
*The old faith*
- `4_tahla.h` To a stranger: I keep the Moon Temple. The Four have never answered me in words. I have learned to listen for other things.
- `4_tahla.p` To someone they know: The old faith is mostly a habit. The habit of keeping a very large thing asleep.
- `4_tahla.d` To a friend: I have never seen it. Nor did the woman before me. We do the rites because the rites were done. I cannot tell you whether we are holding something down, or singing to an empty room.

### Teo (Prisoner, from the Vale)
*The woman you followed*
- `5_teo.h` To a stranger: I am from the Vale. I am a prisoner. If you have ever had someone like that, you know why I will not say more.
- `5_teo.p` To someone they know: I followed a woman down the river three years ago. She did not wait. The stockade did.
- `5_teo.d` To a friend: She never asked me to come. That is the part I leave out. I told myself she had. I have had three years in here to stop telling it.

### Warden Kaya (Warden of the Water)
*The river gate*
- `4_kaya.h` To a stranger: I am Warden of the Water. I keep to the right side of things now. Mostly because I know what the other side costs.
- `4_kaya.p` To someone they know: I meet every boat that comes down the river. I send back every man who is not a prisoner or a joke.
- `4_kaya.d` To a friend: I have sent back people who were running from something real. I could see it in them. The Moon does not ask me to judge, only to keep the water. I keep it.

### Zeli (The Green Cup)
*The sick*
- `4_zeli.h` To a stranger: I keep the Green Cup. I was bad at it for years before I was any good. Nobody tells you that part.
- `4_zeli.p` To someone they know: I nurse whoever is sick. This year that is half the city.
- `4_zeli.d` To a friend: I have no training. I began by bringing broth to one neighbour. Now they carry people to my door, and I look as though I know what I am doing, because someone must.

## Everything written here
In the order it sits in the code, file by file.

### people.js (34 lines)
- `people·4d9be3` title: Warden of the Water
- `people·4f81fd` bio: Meets every boat that comes down the river, and sends back every man who is not a prisoner or a joke.
- `people·ac4190` greet: State your business, and your sex.
- `people·467544`: The water is the border. Mind which side of it you stand on.
- `people·d65f30` name: High Priestess Ixmel
- `people·a738af` title: The Temple of the Sun
- `people·11829f` bio: Speaks for the Sun, and does not always wait for the Sun to finish speaking.
- `people·99cdbe` greet: The Sun sees you. So do I.
- `people·a0dfef`: Kneel or do not. The light falls on both.
- `people·3b4cc9` title: The Moon Temple
- `people·20c768` bio: Keeps the old faith, which is mostly the habit of keeping a very large thing asleep.
- `people·d82614` greet: Quiet. We sing softly here. Something is listening.
- `people·9c5171`: The moon remembers everyone who comes. I try to.
- `people·2b7bcb` name: Ama Netmender
- `people·220487` title: Trader, from the Vale
- `people·59ee05` bio: Aldous's sister. Came down the river twenty years ago with a boat of Vale cloth, and stayed.
- `people·2f5430` greet: A Vale face! Tell me nobody has cut down the willow by the dock.
- `people·009d38`: Cloth, salt, steel. Everything the jungle does not grow.
- `people·e98def` title: The Green Cup
- `people·2a164f` bio: Keeps the Green Cup and nurses whoever is sick, which this year is half the city.
- `people·fd1d32` greet: Sit. Drink something green. It is good for you; I will not say how.
- `people·df00be`: You look feverish. Everybody looks feverish.
- `people·c30362` bio: Makes spears for the Sun and arrowheads for the Moon and does not ask which side anyone is on.
- `people·edeeb9` greet: Spears, mostly. Arrowheads. Anything sharp.
- `people·04787d`: If it breaks, bring it back. It will not break.
- `people·87474a` title: Prisoner, from the Vale
- `people·549d5e` bio: Followed a woman down the river three years ago. The woman did not wait. The stockade did.
- `people·697551` greet: Another man past the water? Welcome to the stockade. The food is bad.
- `people·22e279`: I would shake your hand but they have taken the knives.
- `people·c0c261` name: Thorn Sister Ilo
- `people·20f1bd` greet: The Sun watches. So do I.
- `people·5f66b5`: Walk softly in the Sun's city.
- `people·25e699` name: Thorn Sister Pel
- `people·672515`: No men. Unless you are a sworn one. Are you?

### south.js (247 lines)
- `south·af054d`: <button data-a="close">Go on</button>
- `south·87fc8c`: The Warden's Hut
- `south·7d4463`: The River Boat
- `south·9090d2`: Go back up the river
- `south·438766`: Landing Waystone
- `south·a738af` name: The Temple of the Sun
- `south·e98def`: The Green Cup
- `south·e72402`: A Warrior House
- `south·d57412`: A Weaver House
- `south·337180`: Itzala Waystone
- `south·2ad9ec` name: Temple Notices
- `south·e475dd`: The Moon House
- `south·bd21c6`: An Altar with a Green Light
- `south·83a4ba`: The Sun Shrine
- `south·b301c9`: The Mouth of the Sleeper
- `south·644349`: Take me down the river, south
- `south·d69357`: South? Past the lake and down the old river, three days, to where the jungle starts. My sister Ama went that way twenty years ago and stayed.
- `south·a72a00`: Forty coin. And a word of warning: no men past the water, down there. Men get put in a stockade. My sister sent me something for that, once, as a joke. You can have it.
- `south·2e3bbb`: Forty coin. Go.
- `south·50d31d` lines: Forty. The river does not take credit.
- `south·674e72`: Three days down the river, and the jungle closes over you like a hand.
- `south·9896d7`: Back up the river to Dunmere. Three days, and none of them dry.
- `south·57f35b` name: Down the River
- `south·9af2ea` 10: Aldous took me down the river into the Thornwild, a jungle ruled by temples of warrior women. The Warden of the Water meets every boat at the Landing.
- `south·8a1e54` 100: I came down the river into the Thornwild.
- `south·c12356` name: No Men Past the Water
- `south·622487` 10: No men past the water: that is the law of the Thornwild. Warden Kaya stops every man at the Landing.
- `south·865342` 20: I am a prisoner in the Thorn Stockade. Men here fight in the pit until somebody buys them.
- `south·126d59`: The Mother-of-Moons paid my debt. I am her sworn man, and may walk in the Thornwild under her oath.
- `south·83c0be`: I passed the Landing.
- `south·855ef7` 10: Itzala is the Sun's city. High Priestess Ixmel rules it from the stepped temple.
- `south·2ebd25` 20: Ixmel says the jungle is sick. The Mother-of-Moons, at the old Moon Temple, says Ixmel is the sickness.
- `south·2486c6` 100: I have met both temples. They have been at war, quietly, for a hundred years.
- `south·6fc096` name: The Heart-Seed
- `south·daadaf` 10: Ixmel wants the Heart-Seed from the altar at the Ape Ruins, north-west of Itzala. She says it will heal the jungle. Great apes guard it.
- `south·21b919` 20: I have the Heart-Seed. It is warm, and it beats.
- `south·b0db02` 100: I gave the Heart-Seed to ${SW().seed === 'sun' ? 'Ixmel' : 'the Mother-of-Moons'}.
- `south·73677e` name: The Moon's Warning
- `south·57319f` 10: The Mother-of-Moons says the Heart-Seed is not medicine. It is a key: the first of three that wake the god under the ruins.
- `south·681b57` 100: I chose who keeps the Heart-Seed.
- `south·aacdc3` name: The Drowned Steps
- `south·01373b` 10: Under the Sun Shrine, south of the Moon Temple, the Drowned Steps go down to a tablet that names the god. Both temples want it read; neither will go.
- `south·1f2355` 100: I read the god's name on the tablet under the Sun Shrine.
- `south·afa534` name: The Thorn Sisters
- `south·4d122c` 10: Ixmel's Thorn Sisters are coming for the Moon Temple at night. Whoever holds the temple holds the god's last key.
- `south·f46201` 20: The night raid on the Moon Temple is over.
- `south·aced42` 100: The Moon Temple stands, or does not, and everyone in the Thornwild knows whose side I took.
- `south·cb9723` name: What the God Is
- `south·0ba528` 10: The tablet's name means "the Green That Counts". The Mother-of-Moons should hear it.
- `south·faacd4` 100: The god of the Thornwild is a machine under the jungle that makes things grow when it hums. Ixmel means to wake it and rule what grows.
- `south·a3c382` name: The Sunken Throne
- `south·ed9b27` 10: Ixmel has gone to the Sunken Throne, the great stone head in the south, to wake the Green That Counts.
- `south·1dd361` 100: I went into the Mouth of the Sleeper.
- `south·a43faf` name: The High Priestess
- `south·c3ead6` 10: Ixmel is at the heart of the Sunken Throne with her Thorn Sisters, singing the god awake.
- `south·40c8ea` 100: Ixmel is settled.
- `south·973908` name: The Green That Counts
- `south·0faed2` 10: Half awake, the god has put on a body of root and stone: the Green Father.
- `south·4b5927` 20: The Green Father is down. Its heart is still beating under the roots.
- `south·8cb921` 100: The Green That Counts is settled.
- `south·b56316` name: The Thornwild's Queen
- `south·4b0681` 10: The temples are waiting to hear what happened under the Sunken Throne.
- `south·1cc3dc` 100: The Thornwild has a queen again, and the jungle grows at its own pace.
- `south·07562c`: I came down the river
- `south·3ace26`: Stop. You are a man. No men past the water. That is not my law; it is older than me and it does not care that you are polite.
- `south·4ebbbf`: I can put you in the stockade, where men are kept and sometimes bought. Or you can turn round. Or you can be something other than what you are; I am not paid to look closely.
- `south·11345c`: Welcome past the water, sister. Itzala is downriver, three hours' walk. Mind the Sun Temple. Mind the jungle more.
- `south·b6af9e` t: Put on the veil Aldous gave you
- `south·48486d` lines: A veil? You have not got one. Try again with one.
- `south·950e9c` lines: ...Sister. Welcome past the water. Walk softly, and do not speak in a deep voice near the Sun Temple.
- `south·910504` t: Take me to the stockade.
- `south·68ff97` t: I will turn round.
- `south·b77c8f` t: Thank you, Warden.
- `south·a75c2a`: Rope, a long walk, and a gate of sharpened stakes. The Thorn Stockade.
- `south·1026df`: The pit. Round ${w.pit + 1} of ${PITW.length}.
- `south·4b865b`: The crowd on the stakes goes quiet. Then a pale woman in grey walks down into the pit and pays your debt in silver.
- `south·71edae`: I won three rounds in the Thorn Stockade pit. The Mother-of-Moons bought my debt. I am her sworn man now; I may walk the Thornwild under her oath.
- `south·214d95`: Two Thorn Sisters cross their spears in front of you. "No men in the Sun's house."
- `south·438d94`: Gold leaf, green stone, the smell of resin and something sweet underneath. At the top of the stair, High Priestess Ixmel sits in the light and does not get up.
- `south·0a9d7b`: You rule here?
- `south·d10fb4`: I serve the Sun, who rules here. I speak for her, which is the same thing on most days.
- `south·2d96e5`: The jungle is sick. The trees grow wrong, the river is sour, the old women at the Moon Temple say it is the will of the moon and do nothing. I will do something. Will you?
- `south·9f1546`: You are the Mother-of-Moons
- `south·905385`: I am. And you are new, and Ixmel has already asked you for something, I expect. She asks everyone for something.
- `south·600630`: Under the Sunken Throne there is a god asleep. The Moon has kept it asleep for a thousand years. Ixmel wants it awake. Ask yourself why a priestess of the Sun wants a god woken in the dark.
- `south·db5cd8`: An altar of green stone. Something under it beats, slowly.
- `south·3025d3`: The trees shake. Great apes drop out of them, and one of them is grey with age and very big.
- `south·f185d7`: The Heart-Seed: warm, the size of a fist, beating like something alive.
- `south·f331cd`: The apes are dead. The altar is yours.
- `south·a5e659`: Do not give that to her. It is not medicine; it is a key. The first of three that wake the god.
- `south·957a8f`: Give it to me and I will sink it in the moon-pool where it can do no harm. Or give it to her, if you believe her. I will not stop you. I have never been able to stop anyone.
- `south·979072` t: Keep it, Mother. Sink it.
- `south·f2f8f1` lines: Thank you. She will be very angry. That is her nature; it is not your fault.
- `south·baedb1` t: I will take it to Ixmel.
- `south·2bdad4` lines: Then take it. And when the jungle starts to move, remember I asked.
- `south·3be02e`: You brought it. Good. You will be remembered in the Sun's house, and you will be paid in gold, which is how the Sun remembers people.
- `south·0f1f07`: A shrine to the Sun, half drowned in vines. Steps go down into water.
- `south·2a2465`: Green stone, cut deep, in a writing older than the temples. One word over and over in a ring, like tally marks round a circle. The Moon Temple's glyph for it means "the Green That Counts".
- `south·108287`:  raid on the Moon Temple (or, for the Sun
- `south·111d5a`: Moon-Captain Ilua
- `south·712ea6`: Thorn-Mother Cazi
- `south·5cdf0f`: The Thorn Sisters go in over the walls. The Moon Temple's guard comes out to meet you.
- `south·49a491`: Torches in the trees. The Thorn Sisters are coming for the Moon Temple.
- `south·b5f426`: The Moon Temple holds.
- `south·911ec7`: The Moon Temple falls to the Sun.
- `south·2cd8b9`: The Thorn Sisters are gone
- `south·257237`: They will tell Ixmel you were here. Good. Let her know.
- `south·eb0e6d`: The Moon Temple is yours
- `south·7b8830`: Then the last key is ours. The old women can keep their moon. We will have a god.
- `south·9e4aaf`: I have changed my mind
- `south·d8a876`: Changed your mind? About the Sun? People do not change their minds about the Sun. They burn.
- `south·58a7f8`: The god's name
- `south·b2fd4c`: "The Green That Counts." So. The old songs had it right. It is not a god. It is a thing that hums, and when it hums, things grow. A thousand years ago it grew so much the jungle ate a kingdom.
- `south·1bc519`: Ixmel does not want to heal the jungle. She wants to rule what grows. She has gone to the Sunken Throne. Go after her.
- `south·d9866e`: Under the Thornwild is another counting-machine. When it hums, the jungle grows. Ixmel wants to wake it.
- `south·e68bbf`: A stone head as big as a hill, half swallowed by the jungle. Its mouth is a door. Something inside hums.
- `south·d65f30`: High Priestess Ixmel
- `south·1f5c58`: Ixmel stands at the heart of the Throne, arms raised, her Sisters singing round her. The roots in the walls move in time.
- `south·98537f`: "You came. Of course you came. Stand with me. When it wakes, the Thornwild will need a hand to hold it. Mine. And yours, if you want it."
- `south·cca6a3`: <button data-a="fight">Stop her</button><button data-a="join">Stand with her</button>
- `south·9bcd8e`: You take her hand. The singing rises. Somewhere under you, something enormous opens its eyes.
- `south·a10209`: The Heart of the Green
- `south·a600d0`: Under the roots, a sphere of green light in rings of dark metal, ticking. The jungle grows to its rhythm. You can feel it counting.
- `south·60e26e`: <button data-a="sleep">Sing it back to sleep (the Moon's song)</button><button data-a="break">Break its heart</button>${dark ? '<button data-a="rule">Take the god for yourself</button>' : ''}
- `south·1c309d`: Ixmel falls, still singing. The song does not stop when she does.
- `south·a533d2`: The Green Father comes apart into roots and stone. Underneath, something still beats.
- `south·26481c`: I sang the Green That Counts back to sleep with the Moon's song. The jungle went still.
- `south·9ac98d`: I broke the heart of the Green That Counts. The jungle will grow like any jungle now: slowly, and without a voice.
- `south·16896a`: I took the Green That Counts for my own. The jungle leans toward me when I walk.
- `south·020946`: The ticking slows, and slows, and stops. The jungle exhales.
- `south·1e42eb`: The light goes out. All over the Thornwild, for one moment, every leaf is still.
- `south·fd3bdb`: The god turns its attention on you, vast and patient. It will grow what you tell it to.
- `south·0d87dd`: It is finished
- `south·976c1c`: Asleep again. Another thousand years, if we keep singing. We will keep singing.
- `south·4926d1`: Broken. No more god. The old women will weep and the young ones will dance. I will do both.
- `south·574323`: The Sun Temple has no priestess. The Thornwild needs one voice. They have asked me. I said yes, if you would stand at my side when they crown me.
- `south·a6bd93`: Moon-Sworn. That is your name here now. Men and women both may say it.
- `south·4e23bf`: You woke it. You hold it. I can feel it from here, leaning toward you like a plant to the light.
- `south·493a1f`: I cannot stop you. I never could stop anyone. Go and be its voice, then. The jungle will make you a queen, or a king, whatever you are. I will pray for the jungle.
- `south·f4979d`: Voice of the Green
- `south·5accd0`: Title: Voice of the Green
- `south·aa0cc6` name: A Tablet of Green Stone
- `south·2025ab`: Inside the Sunken Throne
- `south·930452` name: The Heart of the Throne
- `south·782c89` joinSay: Leave the Landing? Somebody else can stop the men for a while. I am going to see what the rest of the world looks like.
- `south·fd26e0` say: The river talks louder at night. It is only the river.
- `south·97396f`: In the Vale, do the men really just walk about? Everywhere? Strange.
- `south·de3902`: That bird is laughing at us. They do that.
- `south·c3af7f`: I have stopped eleven men at the Landing this year. You are the first I liked.
- `south·809e24` joinSay: Out of the stockade and into the jungle with you. Is that better? I will let you know.
- `south·b5083e` say: Three years in that stockade. The food was terrible. The company was worse.
- `south·ba4b61`: I came south for a woman. She married a priestess. Long story.
- `south·b9001d`: If anybody asks, I am your servant. It saves explaining.
- `south·739b49`: The jungle has ten thousand ways to kill you. I have seen nine.
- `south·c71f44`: Who are you?
- `south·276e3b`: Teo. From the Vale, once. Three years in the Thorn Stockade. They will sell me eventually. Nobody has bid yet.
- `south·b37a7e`: Buy my debt from Kaya, if you have a hundred and fifty. I fight. I cook. I do not complain. Much.
- `south·aaf9bf`: A hundred and fifty, and he is your problem.
- `south·725f0f` lines: A hundred and fifty. The stockade is not a charity.
- `south·9df974` lines: He is yours. Feed him; he sulks when he is hungry.
- `south·8c587f` where: the jetty at the Landing, at dusk
- `south·c3099c` talk: Why guard the water?
- `south·2b36ac`: Because my mother did, and hers. The law is old: no men past the water, because the last time men came in numbers, they came for the god.
- `south·32361c`: I do not hate men. I have just never met one worth letting through.
- `south·1a21af`: Then I will try to be worth it.
- `south·837ecd`: Try. I will be watching. I watch everyone; it is my job.
- `south·498a14`: The law protects the god. Not you.
- `south·281d29`: Maybe. You think about these things. Most visitors just argue.
- `south·269873`: It is a stupid law.
- `south·c860e8`: Then go back up the river.
- `south·0b374c` ask: A ribbon. Red, from the Vale. We dye with leaves here; nothing is that red.
- `south·8ee0dd` got: It is like holding a fire. Thank you.
- `south·5b9513` dateAsk: Come to the jetty tomorrow at dusk. The river turns gold. I want somebody to see it with me.
- `south·5f6940` dateLines: There. Watch the water.
- `south·9e52ae`: Every evening it does that, and every evening I am the only one who sees it.
- `south·172c13`: Watch it with her.
- `south·b01e63`: The river goes gold, then red, then dark. She does not let go of your hand.
- `south·158ac7`: The Warden of the Water, it turns out, can be surprised.
- `south·295387` trouble: Ixmel wants the Landing closed. No boats at all. She says the Vale is poison. If I close it, nobody comes. Not even you.
- `south·36348a`: Keep it open. I will deal with Ixmel.
- `south·27d52d`: You would. I believe you would. All right.
- `south·d062e6`: Close it, but leave me a way in.
- `south·5662e6`: A secret door, for one. That is not the law. I like it.
- `south·f76b05`: Do what the priestess says.
- `south·e51a21` confess: I have stopped men at the water for twelve years. I would not stop you.
- `south·53e1d6`: I love you. There. The river heard it.
- `south·8b2b18` yes: Then the water has one law fewer.
- `south·7f2118` no: All right. I will keep the Landing.
- `south·7b79d8` propose: An amulet. In the Thornwild we give a spear. Ask anyway.
- `south·e8368b` accept: Yes. In your Vale, in your Temple, at noon. I will see your men walk about everywhere.
- `south·a52793` vow: I promise to keep the water for you, and to let you past it, always.
- `south·fe0b6d` home: A house with a door. I will guard it.
- `south·4d3b0d` where: the Green Cup in Itzala, outside, late
- `south·4205a9` talk: Why did you come south?
- `south·ad27d2`: For a woman. Nisa. A trader. I followed her down the river, past the water, and they put me in the stockade, and she married a priestess.
- `south·6320f7`: I am not bitter. I am very, very bitter.
- `south·6e206f`: That is what I keep telling myself. It is nice to hear it in somebody else's voice.
- `south·952ae9`: You were brave to follow her.
- `south·d7070e`: Brave, or stupid. The same thing, usually.
- `south·f81199`: Serves you right.
- `south·271bc9`: Probably. Go away.
- `south·d32dd1` ask: A pie. A Vale pie. Turnip, mutton, anything. Three years of jungle fruit.
- `south·b8a889` got: Pie. Real pie. I am not crying. It is the pastry.
- `south·73d00e` dateAsk: Meet me outside the Green Cup tomorrow night. They let me sit on the step.
- `south·d94954` dateLines: This is the best step in Itzala. I have sat on all of them.
- `south·2de228`: Look at the temple lights. Like a town in the Vale, almost.
- `south·f33217`: Sit on the step with him.
- `south·083a08`: He tells you about the Vale as he remembers it. Half of it is wrong. You do not correct him.
- `south·2facbe`: "Nobody has done that in three years," he says. "Do it again so I am sure."
- `south·0eaac9` trouble: Nisa wants me to come back to her. The priestess left her. I said I loved her once. I came three hundred miles for her.
- `south·849f50`: Stay with me.
- `south·de1337`: Stay. Yes. Three hundred miles was for the wrong person.
- `south·879922`: Go, if your heart says go.
- `south·0eda45`: My heart is an idiot. ...I am staying.
- `south·f28131`: Go back to her.
- `south·2ee7f5` confess: I came south for love and got a stockade. I would do it again to get to you.
- `south·33d86f`: I love you. Do not laugh. Laugh a little.
- `south·d28db5` yes: Then the stockade was worth it.
- `south·f41ed0` no: All right. I am used to that.
- `south·f80343` propose: An amulet. For me? I will ask Kaya if men are allowed to say yes.
- `south·3fdc11` accept: Yes. Yes. In the Vale, where they let men walk about.
- `south·5cae53` vow: I promise to follow you anywhere, even past the water, even into a stockade, even to the Vale.
- `south·2f08a2` home: A house! With a kitchen! I am making pie.
- `south·dceecc` name: Ama's Letter Home
- `south·ab41bb` 10: Ama, Aldous's sister, has not written home in twenty years. She has written a letter now. Aldous is at Dunmere dock.
- `south·0eed1b` 100: I took Ama's letter to Aldous. He read it twice and went out on the lake.
- `south·3d56cf`: Aldous sends his love
- `south·6d7d60`: My brother! Still mending nets? Of course he is. Twenty years and I never wrote. I have written now. Take it to him?
- `south·bea31d`: A letter from Ama
- `south·4d2640`: From Ama? ...Twenty years. She says she is happy. She says the jungle smells of honey. She says sorry.
- `south·d14065`: Here. Free river rides, from now on. Tell her I said she is an idiot and I love her.
- `south·223359` name: Jaguar Steel
- `south·840d64` 10: Oro the smith wants three jaguar pelts for a special armour.
- `south·b65a44` 100: Oro made me a jaguar-hide coat.
- `south·00ce80`: Need anything?
- `south·e5933b`: Jaguar pelts. Three. I make a coat no claw goes through.
- `south·8afe9c`: Three jaguar pelts
- `south·fca7f5`: Good pelts. Clean kills. Give me the night.
- `south·4dd9f0`: ...There. No claw goes through. I checked. Do not ask how.
- `south·3802a0` name: Moonmoss for the Sick
- `south·0d53db` 10: Zeli at the Green Cup nurses the sick. Fever from the sour river. She needs five moonmoss from the jungle.
- `south·0cc884` 100: Zeli's fever-patients are recovering.
- `south·f578ee`: You look tired
- `south·956828`: Fever. The river is sour; the children drink it anyway. Moonmoss helps. Five of it. It grows on the shady side of the ruins.
- `south·763218`: Five moonmoss
- `south·ea1761`: Five. Bless you. The Sun will not, so I will.
- `south·b1e8a7`: "A man! In the Sun's city!" Spears, rope, and a long walk.
