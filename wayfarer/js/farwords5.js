// Wayfarer: zone events and zone jobs for the four newer zones (Build 9.0): the Thousand Markets, the Dreaming, the
// Bones of the Gods and the Honey Kingdoms. Six events and five small jobs each, in the same form as farwords4.js.
// farscript.js adds them to ZONE_EVENTS and ZONE_JOBS.
//   event: [what is happening in town, what a stranger can do about it]
//   job: [name, what they say, what they say after, kind, journal line]
export const ZONE_EVENTS2 = {
  market: [
    ['Prices doubled at noon. Nobody will say who decided, and everybody has put their sign up.', 'Buy before one o\'clock, or find out who rang the bell.'],
    ['The weights and measures man is in town and half the stalls have closed for a family funeral.', 'It is the same funeral. Nobody can name the deceased.'],
    ['Two guilds are holding their parades down the same street, from opposite ends.', 'They meet at the fountain in about ten minutes. Pick a side or a doorway.'],
    ['A stall appeared overnight selling things people lost years ago. It has yours.', 'The price is not in coin. Ask what it is before you agree.'],
    ['The debt collectors are auctioning a house with the family still at dinner in it.', 'Bid, or object, or sit down and have some soup.'],
    ['{Rt} {Rn} has declared a day with no haggling. The town is in mourning.', 'Somebody is haggling in a cellar. There is a queue.'],
  ],
  dream: [
    ['Everybody in town woke up this morning having had the same dream, and you were in it.', 'They would like to know what you meant by it.'],
    ['It is somebody\'s birthday. The whole town has turned out. Nobody knows whose.', 'There is a cake with your name on it, spelled nearly right.'],
    ['The clock has been striking thirteen for an hour and people are starting to plan around it.', 'Somebody should go up the tower. Everyone agrees it should be somebody.'],
    ['The street you came in by is not there. There is a different street, and it is embarrassed about it.', 'Ask it nicely. Streets here respond to manners.'],
    ['An exam is being held in the square. Everyone is sitting it. Nobody studied.', 'There is a desk free. The first question is about you.'],
    ['A door has appeared in the middle of the market, standing on its own, and somebody is knocking from the other side.', 'Nobody wants to be the one who opens it. It is a polite knock.'],
  ],
  godbones: [
    ['The ground moved last night. Not a quake. A breath, the miners say, and they are not going down today.', 'Go and listen at the shaft, or go and stand somewhere flat.'],
    ['Pilgrims are walking the length of the spine today, on their knees. One has stopped and will not say why.', 'He is looking at a crack. Something is looking back.'],
    ['A new bone surfaced in a turnip field, and three churches have claimed it before breakfast.', 'The farmer would just like his turnips.'],
    ['The relic sellers are having a quarrel about whose finger of the god is the real one. There are nine fingers on the table.', 'The god had four. Somebody should count out loud.'],
    ['The vultures have all come down off the ribs and are sitting on the roofs, facing the same way.', 'They are facing {W}. The keepers have gone quiet.'],
    ['The town sets its clocks by the pulse underfoot, and this morning the pulse was late.', 'The clockmaker is pale. The priest is pleased. Neither is a good sign.'],
  ],
  hive: [
    ['The bees swarmed at dawn and have settled on the tax office. The whole building is humming.', 'The tax collector is inside. Opinions differ on whether to hurry.'],
    ['It is the honey judging, and last year\'s winner has been found asleep in a ditch with her jars empty.', 'She says she was sung to. Her honey is on a rival\'s table.'],
    ['A queen is being crowned today. The bee one. The other queen is expected to attend and curtsey.', 'She is practising. It is not going well. Stand at the back.'],
    ['The mead came out blue this year, and whoever drinks it tells the truth for an hour.', 'The inn is very quiet. Several marriages are being discussed outside.'],
    ['The flowers in the east meadow opened at midnight, all of them, and they are the wrong flowers.', 'The bees will not go near. Somebody planted them. Somebody tall.'],
    ['A bear has walked into town, sat down at the honey stall, and put a coin on the counter.', 'It is a real coin. The stallholder is looking for change.'],
  ],
};
export const ZONE_JOBS2 = {
  market: [
    ['The Short Measure', ['My rival sells a pound that weighs fourteen ounces. I know because mine weighs thirteen and he is beating me.', 'Go and look at his scales. Do not look at mine.'], ['A thumb? On the pan? All these years? The simple ways are the best. Do not tell him I said so.'], 'spy', '{N} wants a rival\'s scales in {T} looked at.'],
    ['Queue Holder', ['I am twelfth in line for a licence and the office shuts at four. I also have a stall and one body.', 'Stand in it for me. Say nothing. They can smell a stranger.'], ['Eleventh? You gained a place? In that queue? I have lived here forty years and never gained a place.'], 'parley', '{N} needs a place held in the licence queue of {T}.'],
    ['A Crate, Unopened', ['This goes to a man at {W}. He pays on delivery. Do not open it.', 'If it knocks, knock back twice. That settles it for an hour or so.'], ['Delivered, and still shut? And it only knocked the once? You have a calm way about you.'], 'carry', 'A crate that knocks must go to {W}, unopened.'],
    ['The Missing Apprentice', ['My apprentice went to collect a debt at {W} three days ago. He is a good boy. He is not a large boy.', 'Bring him back. Bring the money if it is convenient.'], ['In a barrel? For three days? And he still got a signature? I am raising his wages. Slightly.'], 'rescue', '{N}\'s apprentice went to {W} to collect a debt and has not come back.'],
    ['Saffron by Night', ['A cart of saffron leaves for {V} tonight, and everybody in this town knows it, which is the problem.', 'Walk beside it. Look like more people than you are.'], ['All of it? Not a thread short? I had allowed for a third going missing. Now my sums are wrong, and I am glad.'], 'escort', 'A saffron cart needs walking to {V} after dark.'],
  ],
  dream: [
    ['The Recurring Guest', ['There is a man in my dream every night who sits at my table and does not eat. I think he is lost.', 'He says he lives at {W}. Go and see if he is asleep there. Wake him gently.'], ['Asleep for a year? And he thanked you? He will not come tonight, then. I had got used to laying a place.'], 'rescue', 'A man from {N}\'s dreams may be asleep at {W}.'],
    ['Something I Forgot', ['I put something down, and it was important, and I do not know what it was or where.', 'It will be at {W}. Things one forgets end up there. You will know it: it will look like it is waiting.'], ['That is it. Yes. Oh, I had forgotten I had forgotten this. Do not ask me what it is. I am enjoying knowing.'], 'fetch', '{N} forgot something. It will be waiting at {W}.'],
    ['The Long Corridor', ['The corridor behind my house got longer in the night. There is a door at the end now.', 'I do not want it opened. I want to know what colour it is. That will tell me a lot.'], ['Green? Then it is my aunt. That is all right. She only wants the good plates back.'], 'scout', 'The corridor behind {N}\'s house has grown a door.'],
    ['Lullaby', ['My daughter\'s nightmare has got out. It is under the bridge, and it is bigger out here than it was in her.', 'It is afraid of a song. I will teach you the song. You do not need to sing it well.'], ['It went back in? And she slept through it? You must have a dreadful voice. Thank you.'], 'parley', 'A child\'s nightmare is loose under a bridge in {T}.'],
    ['Late for the Palace', ['I am expected at the palace and have been for nine years. Every road I take goes somewhere else.', 'Walk in front of me. The roads here do not know you yet. They will not have had time to plan.'], ['We arrived. I am nine years late and nobody has noticed. I am not sure which of those is worse.'], 'escort', '{N} has been late for the palace for nine years and wants walking there.'],
  ],
  godbones: [
    ['Marrow Lamp', ['The lamps here burn marrow-oil and mine has run dry, and the seam I draw from has started to bleed.', 'Bring me a flask from {W}. If it is warm, bring it quickly. If it is beating, leave it.'], ['Cool, and still. Good. You would be surprised how many come back with a flask and a look on their face.'], 'fetch', '{N} needs marrow-oil from {W}.'],
    ['The Ninth Finger', ['I sell relics. Honest ones. A man at the next stall is selling a finger of the god that is plainly a goat\'s leg.', 'Find out where he gets them. I want to know if it is one goat or several.'], ['A whole herd, three-legged, on a hill? The poor things. I will buy the herd. No: I will report him. No. The herd.'], 'spy', 'A relic seller in {T} is passing goat legs off as the god\'s fingers.'],
    ['Pilgrim on the Rib', ['A pilgrim climbed the great rib at {W} to pray and has found he cannot climb down. It has been two days.', 'He is praying louder. It is keeping people up. Fetch him, with or without his dignity.'], ['On your back? The whole way? And he blessed you? He blesses everything. He blessed my dog. Still.'], 'rescue', 'A pilgrim is stuck up the great rib at {W}.'],
    ['What the Miners Heard', ['My crew came up from the deep cut and none of them will speak. They just hum. The same note.', 'Go down as far as the second ladder and listen. If you start humming, come up.'], ['A heartbeat? Slow? Then it is not dead, it is only very patient. I am moving the dig. Uphill.'], 'scout', '{N}\'s miners came up humming. Something is down the deep cut.'],
    ['Vulture Count', ['I keep the vultures. There should be forty. There are forty-one, and the new one is not a vulture.', 'It sits like one. It does not eat like one. Have a word with it, would you?'], ['It was waiting for someone to ask? And all it wanted was the view? It may stay. It is tidier than the others.'], 'parley', 'One of {N}\'s vultures is not a vulture.'],
  ],
  hive: [
    ['The Sulking Hive', ['My best hive has stopped working. They sit at the door and look at me. Forty thousand of them.', 'I said something about the queen. Take them this cake, and tell them I did not mean it.'], ['They took the cake? And went back in? I shall watch my tongue. They hear everything through the wax.'], 'parley', '{N} has offended a hive and wants an apology carried.'],
    ['Royal Jelly', ['The queen wants royal jelly for her face. The other queen. It comes only from the wild combs at {W}.', 'The wild bees there are the size of sparrows. They are reasonable until you run.'], ['A full pot, and not one sting? You walked? Slowly? You would make a beekeeper. It is mostly walking slowly.'], 'fetch', 'The queen wants royal jelly from the wild combs at {W}.'],
    ['Honey Thieves', ['Somebody is lifting combs from my hives at night, neat as you like, and leaving a daisy on each one.', 'I do not mind the honey so much. The daisies are starting to frighten me.'], ['A bear? With manners? Leaving payment? Well. I have had worse customers, and they left nothing.'], 'scout', 'Combs are being taken from {N}\'s hives and daisies left in their place.'],
    ['The Swarm Goes West', ['A swarm has left my land and settled at {W}, and by old law whoever follows it without losing sight keeps it.', 'I lost sight of it. Tuesday. Carry this skep there and we shall say you never did.'], ['The whole swarm, in the skep, queen and all? And nobody saw you? Then by old law I have been very patient.'], 'carry', 'A skep must go to {W} to bring home {N}\'s swarm.'],
    ['Mead for the Wedding', ['Twelve barrels of mead go to a wedding in {V}, and the road goes past every thirsty man in the kingdom.', 'Walk with the cart. If anybody asks, it is vinegar. Nobody will believe you, but it is polite to try.'], ['Twelve barrels arrived? Twelve? At a wedding in {V}? They will be telling that story for years.'], 'escort', 'Twelve barrels of mead need getting to a wedding in {V}.'],
  ],
};
