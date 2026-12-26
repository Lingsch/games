// Wayfarer: the words of "What Is Left of the Vale" (Build 17.1). saga.js decides who says them. Told straight.
//   {land} where they are now · {n} how many · {X} somebody they ask after · {K} the one who keeps the list · {W} the one who knows · {me} the speaker
//   Everything here is said by people who have lost their homes, some of them because of what you did or did not do.

// ---------- 1. the first face ----------
export const FIRST = {
  choir: ['You are alive. Stand there a moment. I want to look at you, because I have been counting the other way for days.',
    'We came out in the dark and nobody spoke. You could hear them singing behind us until the second ridge. What I cannot get rid of is that it was beautiful. I would have gone back for it, if somebody had not had hold of my sleeve.',
    'I have started a list. Who got out, and where they are. There are only the names that I have seen with my own eyes, and it is not a long list. Take it. You go further than any of us can. Find the others, and ask them to put themselves down.'],
  folly: ['Is it you? I heard the street go behind you, and I never saw you come round the corner. I had you down with the dead.',
    'It took the houses in order. One, and then the next, like somebody closing a row of drawers. I stood in the road and I knew which one was mine, and I knew how long I had. That is what the counting is. It lets you know.',
    'So I am doing some counting of my own. I have a list, and it is of people who got out. Take it with you. Find them, all of them that you can, and have them put their names down. I want a number at the bottom that is ours.'],
  harron: ['There is still ash in your hair. There is in mine. I have washed it four times.',
    'The light went white and then there was no tower. We had fire on both sides of the road, and the hedges were going up ahead of us as we ran. The ones who stopped to look are still there. I did not stop. I heard them stop.',
    'I am making a list of who came out of it. It gives my hands something to do. You are the only one of us who seems to be able to walk about in the world as if it were still there, so take it. Find them. Get their names.'],
  river: ['You are dry. That is the first thing that I look at in people now, before their faces.',
    'There was no rain. I keep telling people that, as though it matters. I put my feet out of bed and they went into the lake. By the time I had the shutter open it was at the sill, and there was something going down the street with the water, very slowly, as if it were looking for a number on a door.',
    'I have been writing down who got out. I did it on the inside of a flour sack to begin with. Here, this is a better copy. Take it, and find the rest of them, and have them put their names to it. I would like to see it full.'] };
// when there is almost nobody left to keep a list
export const ONLY = 'I will not make a speech. There is nobody but me, that I know about. I have the names of all the others in my head, because it is not a thing that needs paper.';
export const FEW = ['I will not make a speech. There are {n} of us that I know about. I have the names in my head, because it is not a thing that needs paper.', 'If I am wrong, and I would like so much to be wrong, then you are the one who will find it out. Here. I wrote them down after all. Put the others under them.'];

// ---------- 2. the list ----------
export const CARRIED = [
  'I came away with a bread knife, one shoe, and next door\'s cat. The cat left me on the second day. I do not blame it.',
  'I had time for one thing, and I took the clock. I could not tell you why. It has not gone since my father\'s day.',
  'I took the children\'s coats. We have no children. They belonged to the people upstairs, and I thought that somebody would be cold.',
  'I took nothing. I stood in the door with my arms full, and then I put it all down again, because I could not run with it.',
  'I took my mother\'s ring out of the jar, and I left the jar. I have thought about that jar every day since. It was a good jar.',
  'I carried a man that I had not spoken to in eleven years as far as the second milestone. He died there. We talked the whole way.',
  'I locked the door behind me. I have the key here. I know very well what is on the other side of that door, and I locked it anyway.',
  'I had a lamp, and everybody behind me followed it. I did not know where I was going. I have never told them so.',
  'I was in my nightshirt. A stranger gave me this coat. I look for him everywhere I go, to give it back.',
  'I had my savings in my hand. I let go of them to take hold of a little girl. I would like to know what her name was.',
  'I had been meaning to leave the Vale for twenty years. I would like that put on the list somewhere, if there is room.',
  'I took a sack of seed. People laughed at me for it on the road. They have stopped.',
  'The dog would not come. I called it until somebody told me to stop calling.',
  'I went back once. I will not tell you what for. It was not worth it, and I would do it again.',
  'I have the school bell. It was lying in the road. I ring it on the mornings when nobody can see a reason to get up.',
  'I was the last one across the bridge. That is what I tell people. The truth is that I did not look.',
  'I brought the book with everybody\'s debts in it. I burned it on the third night, and we were warm for an hour.',
  'I walked out beside a man whom I had cheated for years. I told him so, somewhere around dawn. He said that he had always known.',
  'I took down the washing. That is what I did while it was coming. I folded it, and I put it in the basket, and I left the basket on the step.',
  'I had a full pot on the fire. I think about who might have found it. I hope that somebody ate.',
  'I helped a cart over the ditch, and when I looked up, my own people had gone on without me. It was nobody\'s fault. I say that every night.',
  'I have my grandmother\'s needle. I have mended something for everybody here. It is the only thing of mine that has been any use.',
  'Somebody put a baby into my arms and went back for the other one. I waited for as long as I could. He sleeps over there in the basket. I do not know what he is called.',
  'I sat down in the road. I had decided. Then a boy of about nine told me to get up, in exactly his mother\'s voice, and I got up.' ];
export const ASKS = [
  'Have you seen {X}? We had words, the last time. I would like it not to be the last time.',
  'I keep a place by the fire for {X}. Nobody here has said anything to me about it.',
  'If you meet {X}, say that I have the key.', '{X} was ahead of me on the road, and then was not. Do you know anything?',
  'Is {X} on your list? Read it to me again. Slowly.', 'I owe {X} nine coin and an apology. I have the coin.',
  '{X} taught me my letters. I would like to write and say that I still have them.', 'One person told me that {X} got out. Another person told me something else. Which is it?',
  'I dream about {X}. We are only shelling peas. That is the whole dream.', 'We were going to be married in the spring, {X} and I. Nobody knew. You are the first person that I have told.',
  '{X} used to whistle on the way home. I still listen for it at that hour, and I am three days\' walk from that street.', 'I saw {X} at a window. I waved. I thought that they were waving back.' ];
export const TOLD = {
  dead: ['Thank you. No, let me sit down. Thank you for saying it in the same breath as the name.', 'I knew. I had everything ready in my head for when you said it, and it does not help at all.', 'Put it on your list properly, then. Both names. People were always leaving the second one off.',
    'Then I can stop keeping the place. You will have to give me a minute before I do.', 'I was going to say something sensible. It has gone. Go on. See to the others.', 'It is a strange thing. I have been hoping so hard that I am tired, and now I can rest, and I hate it.', 'Did somebody close their eyes? No. Do not tell me. I will think that somebody did.', 'All right. All right. I will tell the others tonight. It ought to come from one of us.', 'I had something to give back. I suppose that it is mine now. I do not want it.', 'Was it quick? You do not know. No. Say that you do not know. That is better than the other thing that people say.'],
  dunno: ['No. Nobody does. I will go on asking. It is something to do with my mouth.', 'Then it is still open. I can sleep on that. I have slept on worse.', 'Thank you for not dressing it up.', 'If you hear, tell me. Whatever it is. I would rather have the thing than the not having it.', 'I thought not. You would have said it first.', 'Then I will keep the place a while longer.', 'That is all right. You looked at me when you said it. Most of them look at the fire.', 'I ask everybody. I would ask a dog. Do not take it to heart.', 'Then we do not know together. That is a little better than doing it alone.'],
  lie: ['Where? Which road? No, it does not matter. It does not matter in the least. Oh, thank you. Thank you.', 'I knew it. I told them all. I said, you do not know them as I do. I knew it.', 'Alive. Say it again. I want to hear how it sounds when somebody else says it.', 'You have no idea what you have just done for me. I am going to go and wash my face, and then I am going to eat something.', 'Then I must get ready. Look at the state of me. Which way will they be coming from?'],
  alive: ['Alive? Where? Is that far? I do not care how far it is. I have been further than that this week for a loaf.', 'You have seen them. With your eyes. Thank you. I am all right. I am only going to stand here for a moment with my hand on this wall.', 'Of course they are. Of course. They were always late. I will never say another word about it.', 'Tell them that I am here. Tell them that I have not moved, and that I am not going to until they come.', 'Then there are two of us. This morning there was one of us. That is twice as many.', 'You could have started with that. You could have come up the road shouting it.', 'No. No, I had settled it. I had put them away, and now I will have to get them all out again. Oh, that is good. That is very good.', 'Do they know about me? Did you tell them? You must tell them. Go back, and tell them.', 'I said so this morning. I said it out loud, to nobody, and I felt a fool. I do not feel a fool now.', 'Then I am not the last one. I had started to think of myself as the last one. You get a way of standing.'] };
export const OWN = {
  wick: 'I dug most of those graves. I knew who was in them. When they came up the street, I knew them all by name, and I said good evening. It was habit. One of them stopped.',
  mtallow: 'I have buried a husband and two daughters, and I have had to look at all three of them again. I would like you to write down that I walked past them with my back straight.',
  maren: 'I kept the temple open until the doors would not shut. There were forty of us inside. I read them the Law aloud, all of it, and it got us as far as morning. I do not know if I believe it any more. I still know it by heart.',
  ilse: 'I had eleven people on the wall that night, and I gave eleven orders. I can tell you what every one of them was, and what it cost. Put my name down last.',
  mott: 'I carried out the ledgers and left the gold. Thirty years a banker, and it turned out that was what I was. There is not a debt in here that I mean to collect. I only wanted somebody to have it written down that those people had been doing business.',
  edwin: 'I went back for the ledgers with Mister Mott. He told me not to. It was the first time that I ever disobeyed him, and he said that it was about time.',
  tally: 'I have kept a great many lists, and most of them were crooked. I should like to be on a straight one. You need not write my title.',
  pim: 'I counted people over the bridge. Two hundred and six. I did it properly, with strokes, in fives. Nobody asked me to. I thought that somebody would ask me afterwards.',
  marta: 'I stood on my own bar and told them which door to use. I have thrown people out of that room for twenty years, and it was the only time that they all went. I took the cat. It was the wrong one.',
  bryn: 'I have won a great deal of money on worse odds than those. I kept thinking that. All the way up the hill, with the whole street behind me, I kept working out the odds.',
  odda: 'I opened the shop. I said, take it, whatever you can carry. It hurt me to say so, I will be honest with you. An hour later I would have given them the roof.',
  hetta: 'I was in the forge. I hammered the back door flat and they walked out over it. I have still got the hammer. I have not wanted to pick it up.',
  hobb: 'I have built or mended something in every house in that town. I heard them go, one at a time, and I knew each of them by the sound.',
  wenlock: 'I lit the lamps. I know that I am retired. Somebody had to, and I knew the way in the dark. There were seven, and I got to six.',
  corvin: 'You will have heard that I took money once. I did. I would like it put beside that, somewhere, that I held the armoury door for a quarter of an hour, and that nobody was paying me.',
  dapple: 'I had a bag full of letters for the Vale. I still have it. I read the names out at night. It is not for anybody. I just do not like them being undelivered.',
  plumb: 'I told them. I told them about that hill until they crossed the road to get away from me. I would give my right arm to have been a fool.',
  thorne: 'You are waiting for me to say that I am sorry. I am waiting too. I got out with nothing but the hand, and I find that nobody will shake it.',
  pell: 'I was the mayor of forty people and a duck pond. I have thirty-one of them. I would know the other nine anywhere, and I go and look at every cart that comes in.',
  gubbins: 'I have been dead for some time, dear, so it was not the same for me. But I had the little ones in a line, holding hands, before anybody living had found their boots. You may put me down under teachers.',
  haskett: 'I died before you came to the Vale. It is odd to be a survivor. I got the household up the hill by moving the furniture until they followed it, and I would do it again. Put me down, if the list takes my sort.',
  granny: 'I took the seeds and the knife. I left the cures. Everything I cured, I cured with something that grew, and it will grow again if somebody plants it.',
  ysa: 'I took what I could carry of her jars. I had to choose. She says that I chose well, and she says it too quickly.',
  tam: 'I learned to light a lamp properly that week. I am glad that it was that week.',
  hartley: 'I let the animals out. All of them. I have seen the brown cow since, by herself, on a hill over there, looking very pleased.',
  barrow: 'I never locked a gate in my life, and I went round that night and shut every one of them. I wanted it to look as though somebody was coming back.',
  mabel: 'The bread was in. I took it out. I gave it to whoever went past, and it was so hot that they had to keep throwing it from hand to hand. I keep seeing that. People running, and throwing loaves.',
  pip: 'I always said that I would be a hero. I got two people out, and then I was too frightened to go back. Two is not many. Is it?',
  moth: 'I am small and I know where the gaps are. I took nine people out through a gap. I did not know that I knew nine people.',
  nell: 'I know everything that happens in that town, and I did not know about this. I have gone over it and over it. There must have been something that somebody said.',
  harrow: 'I told them that there was a chapel under that lake. I said it for years. I would like you to write down that I said it, and then I would like you to cross it out, because it does not matter now.',
  ned: 'I counted the graves every evening for forty years, and that night the number came out wrong. I counted again. That is what I was doing. I was counting again.',
  aldous: 'I had a boat. It is a simple thing, if you have a boat. You go, and you come back, and you go. It is only when you stop that it is not simple.',
  corwin: 'You will want to ask me whether I could have prevented it. I have asked myself that every hour, and I am a good examiner. Put my name down in small letters.',
  edda: 'I held it for as long as I could. People tell me how long that was. I could not have told you. It had no length.',
  ansel: 'I know that song. I sang it for nine years. There is a verse that closes it, and I sang that too, on the steps, and some of them lay down. Not enough of them. I did not have the breath.',
  sable: 'There is a book that I keep. I wrote until the light went, and then I carried it out under my coat. Every name in it is somebody whom nobody else was counting.',
  rook: 'I have marched men out of four lost towns. You keep them singing, and you keep them angry. I could not think of a song.',
  qtam: 'The marsh lamps stayed lit. I would like people to know that. If anybody went that way, they had light.',
  gant: 'I have mended pots for that town since I was a boy, and I had thirty-one of them on the cart. I gave them all back, on the road. People were very particular about getting their own.',
  mags: 'I bought that town\'s secrets for years, at a fair price. I walked out with all of them. I find that they are not worth anything now, and I cannot put them down.' };

// what they say when it was not the thing that their own line is about
export const OWN_IN = { wick: 'choir', mtallow: 'choir', ned: 'choir', ansel: 'choir', harrow: 'river', edda: 'harron', corwin: 'harron', plumb: 'folly' };
export const OWN2 = {
  wick: 'I have dug graves in that town since I was fourteen, and I always knew who they were for. I did not dig one that night. There was nobody left to ask me.',
  mtallow: 'I have a husband and two daughters in that ground, and I had to walk away from all three of them. I would like you to write down that I said goodbye to each of them by name, and that I did not let anybody hurry me.',
  ned: 'I counted the graves every evening for forty years. I did not get to finish, that night. I had got as far as the east wall. I still catch myself going on from there.',
  ansel: 'I sang, on the road. It was all that I could think of to do. It was not anything grand. It was the song about the goose. By the end of it there were sixty people walking in step.',
  harrow: 'I told stories about that valley for thirty years, and people thought that I made them up to frighten children. I would give every one of those stories to have been making them up.',
  edda: 'I would not leave until the last of the books was out. People tell me that it was brave. It was only that I did not know how to stop in the middle of a shelf.',
  corwin: 'I examine people. It is my profession. I examined everybody who came past me on that road, and I told them that they had passed. I do not know why it made so many of them cry.',
  plumb: 'I dig for a living. I had always thought that I would be the one to bring that town bad news up out of the ground. It came by another road, and I was as surprised as anybody.' };

// ---------- 3. the reading ----------
export const READING = {
  open: ['{K} has cleared a space, and people have come to stand in it without being asked. Somebody has put a lamp on a box.', 'Your list is taken from you, and unfolded, and held close to the light.'],
  names: 'It takes a long time to read. {names}. After each of them, somebody says "here". It is not always the same person, and nobody looks round to see who it was.',
  none: 'There is nobody to read out. {K} turns the paper over, and turns it back. "They all got out," {K} says, and then has to say it again, because nobody has understood.',
  liesOut: 'When {X}\'s name is read, {L} stands up. "No," {L} says. "You have that wrong. {X} is alive. I was told." Nobody speaks. Then {L} looks round the circle, and finds you, and goes on looking.',
  after: ['When it is over, nobody goes. Then somebody puts wood on the fire, and somebody else asks whether there is any bread, and it is possible to move again.', '{K} folds the list, and puts it away inside a coat. "That is everybody, then," {K} says to you. "Them, and us. I thought that it would help. It does help. I did not think that it would help like this."', '"There is something that you ought to know. {A} has been talking. About how it happened, and about who might have stopped it. Your name is in it. You had better go and hear it from {A} than from everybody else."'] };

// ---------- 4. the hearing ----------
export const HEAR = {
  open: ['Yes. I did want to speak to you. I would sooner have done it with fewer people about, but they are here, and it concerns them.', 'I have been asking people what they saw in the weeks before. I have been asking what was known, and who knew it. I am going to say to you what I was told, and then you can answer it.'],
  good: 'I will be fair. I was told this as well, and I am going to say it just as loudly. "{m}"', bad: 'And I was told this. "{m}"',
  nobad: 'I have asked everybody, and I have nothing to put to you. I wanted there to be something. You will have to forgive me. It is easier to carry if it is somebody\'s fault.', end: 'So. That is what I have. What do you say?',
  opts: { own: 'Some of that was mine to do, and I did not do it.', other: 'You should be asking {C}.', none: 'Nobody could have stopped it.', deeds: 'Ask who was alive in the first hour, and why.', quiet: 'Say nothing.' },
  own: ['I did not expect you to say that.', 'I had a good deal more ready, and I have no use for it now. I am still angry. I do not think that I will stop. But I will be angry on the same side of the fire as you, and I will tell the others so.'],
  other: ['{C}. Yes. I had thought of that. I had rather hoped that somebody else would say it.', 'We cannot have {C} sleeping here. Not with these people. I will see to it. I hope that you are right. You had better be right.'], otherDead: ['{C} is dead. That is a very easy person to blame. They will not be coming to the fire to answer.', 'I believe that you may even be right. I think a little less of you for it, all the same.'],
  none: ['Perhaps not. I have thought that too, at night, and it did not let me sleep. If nobody could have stopped it, then it can happen again, in any town, on any night.', 'I would rather that it had been your fault. I could have done something with that.'],
  deeds: ['...No. You are right. I have put the one down and left the other out, and that is not a hearing. That is only somebody shouting.', 'There are people sitting at that fire because of what you did beforehand. I will say so. I will say it tonight, where I said the rest.'], deedsThin: ['I asked. Nobody could tell me of anything.', 'I am not saying that you did not try. I am saying that I asked, and that nobody could tell me.'],
  deedsOne: ['One thing. I read you one thing, and I read it as loudly as the rest.', 'I am not saying that it was nothing. There may be somebody sitting at that fire because of it. I am saying that I asked everybody, and that there was one.'],
  quiet: ['No. I thought not.', 'You may stay. I will not send anybody out into this. But I would like you to know that I noticed.'] };

// ---------- 5. the one on the wrong road ----------
export const LOST = {
  ask: ['There is one name here that worries me. {X}. {X} was seen on the wrong cart, going {way}, with people that nobody knew. We have had one message since. It said that all was well, and it was not {X}\'s hand.', 'Go and look, would you? You need not bring anybody back who does not want to come. I would only like to know that it is a matter of wanting.'],
  north: { at: 'bramble', who: 'Press-Sergeant', foe: ['pirate', 'pirate', 'piratebow'], look: 'a camp with a rope around it, on the moor', say: ['This is a working party for the ships. Everybody in it signed. That one signed. There is the mark. If it is an odd sort of a mark, well, it was cold, and hands shake.', 'I am a crew short, and I get paid by the head. If you would like the head, you will have to make up the money.'] },
  west: { at: 'dustwell', who: 'Debt Officer', foe: ['goldthug', 'goldthug', 'combineguard'], look: 'a wagon with a barred side, by the dry road', say: ['That person owes for water. Four days of it, at the listed price, and then the interest, and then the cost of being told about the interest. It will be worked off at the Deep Cut. I would say nine years.', 'You may pay it, if you like. The Combine has no objection to being paid.'] },
  south: { at: 'sunshrine', who: 'Thorn Sister', foe: ['jaguar', 'thornguard', 'thornguard'], look: 'a stake with a wreath on it, in front of the shrine', say: ['This one was found on the river in the dry month. What the river brings in the dry month belongs to the Sun. It is a great honour. We have explained that several times.', 'There is a price at which the Sun will take something else. It is the same as the price of a very good bull.'] },
  east: { at: 'lastember', who: 'Slag-Boss', foe: ['ashhound', 'magmaling', 'ashhound'], look: 'a slag pit with a ladder drawn up out of it', say: ['It fell in. I did not put it in. It fell in, and now it is in, and what is in the pit shovels. That is how I came to be here as well.', 'I could put the ladder down. I am not supposed to. I would have to give something to whoever counts the ladders.'] },
  pay: 'Pay ({n} coin)', talk: 'That person is coming with me.', fight: 'Draw.', leave: 'Walk away for now.', yes: ['I do not get paid enough to find out what you would do next. Take them. If anybody asks, you were bigger than that.'], no: ['No. I have heard that voice before, from people who had less behind it than they thought.'],
  free: ['You came. You came all this way with a piece of paper.', 'I kept thinking that somebody would notice. Then I thought, who is there left to notice? I had stopped expecting it. You do stop, you know. It does not even take very long.'],
  opts: { come: '{K} is keeping a list. Come and be on it.', stay: 'Where do you want to go?' }, come: ['Is there a fire? Then I will come. I would like to be shouted at by somebody who knows me.', 'I will find my own way. I have got quite good at it. Go on ahead and tell them that I am late.'], stay: ['Nobody has asked me that since it happened.', 'Here. I think that I would like to stay here. Not in there. Near. There is a woman who sells soup by the road, and she does not know what I have lost, and she calls me "you". I want to be "you" for a while. Tell {K} that I am well. Say that it is my hand this time.'] };
// if nobody took the wrong road
export const NOLOST = ['I thought that there would be somebody missing, and there is not. Everybody who is on the list is where the list says. I have checked it three times.', 'Then I will say the other thing now. {W} has not slept since we came here. {W} knows something about what it was. It is not a thing that I can help with. Go and sit with {W} for a while.'];

// ---------- 6. what the witness knows ----------
export const KNOW = {
  choir: { need: 'the Precentor\'s tuning fork', lines: ['A song does not stop because the singer is dead. That is what they found out, the Choir. If it is begun and not closed, it goes on looking for somebody to finish it. That is why they came into the houses. They were not angry. They were short of voices.', 'There is a verse that closes it. I know the words. Words are not enough. It has to be begun on the right note, or it is only one more person singing, and then it has you as well.', 'The Precentor had a fork that gives the note. He never let it out of his hand. It will be at the graveyard still, with somebody holding on to it. Fetch it to me, and we will go back there together, and finish it.'],
    item: 'A tuning fork of grey metal. It is very cold, and it is never quite silent.' },
  folly: { need: 'the last tally-stone', lines: ['It is not a creature. People want it to be a creature. It was made to count something, a very long time ago, and nobody told it when to stop. It had stopped all the same, because there was nothing over it. Then there was a town over it.', 'It takes a thing, and it adds one. That is all that it is. If it could be given the last number, it would be finished. It would like to be finished, I think. I listened to it for a long time.', 'They cut the numbers on stones. The last one is blank. It is up at the Folly, where the hill opened. Bring it here and I will show you what to cut on it. And then somebody has to go and put it into its hand.'],
    item: 'A square of black stone, polished on one side. It is heavier in the evening than in the morning.' },
  harron: { need: 'the third ward-nail', lines: ['There was a door under that floor. It was there before the tower. It was there before the crag. It was held by three nails, and a nail is only a promise that somebody has hammered in. One had rusted. One was drawn. The last of them was holding by itself, and it was a very old promise.', 'What came through is not the fire. The fire is only what it is like on the other side. If all three nails are in, the door is a floor again.', 'I can make one. I have made one. I can mend the one that rusted. The third is still there, in the crag, where the tower was. It will be hot. Whatever is standing next to it will be hotter.'],
    item: 'An iron nail as long as a forearm. There is a word on it, and the word changes when it is not looked at.' },
  river: { need: 'the chapel key', lines: ['They drowned that chapel on purpose. I have known that all my life. People do not flood a church because they are tired of it. There was something in the crypt that listened, and they put a lake on top of it so that it would not hear anything.', 'It was asleep. It was only ever asleep. Then something rang, or something stopped ringing, and it turned over. That was the flood. That is what it is like when it turns over.', 'The crypt has a door, and the door has a key, and the key was on the sexton\'s belt. The sexton went under on the first night. But there is somebody down at the old dock with that key on, sweeping. Some of them go back to work, you see. It does not have to have been their work. Bring me the key. I would like to be the one who locks it.'],
    item: 'A long green key. Water runs out of it slowly, and never stops.' },
  go: 'I am sorry. I would have told you sooner, but I was hoping to find that I was wrong.',
  quiet: 'What is left in the Vale hunts by whatever is loud in a person. Keep your mind on one small thing, and walk slowly, and most of it will let you by.' };

// ---------- 7. back in the Vale, and the one who was taken ----------
export const TAKEN = {
  choir: { look: '{X} is standing among the stones, singing with the others, a little behind the beat. {X} was always a little behind the beat.', holds: 'In {X}\'s hand is the fork.' },
  folly: { look: '{X} is kneeling where the hill opened, setting stones in rows of five. The hands are cut to pieces, and the rows are perfectly straight.', holds: 'The last stone is lying in {X}\'s lap. There is nothing on it.' },
  harron: { look: '{X} is sitting on the ground by what is left of the wall, close enough to burn, and does not seem to be hurt by it. There is a light under the skin, going in and out like breath on a coal.', holds: 'The nail is through {X}\'s sleeve, into the rock, as if it had been put there to keep something in its place.' },
  river: { look: '{X} is down at the old dock, at the very edge of the water, sweeping the bank. The broom goes to and fro. The water comes up over the place, and goes back, and the broom goes after it.', holds: 'The key is on {X}\'s belt, beside a smaller one, for a house that is not there now.' },
  knows: '{X} looks up. It takes some time for the eyes to arrive.',
  opts: { kin: '{A} asked about you.', rest: 'It is over. You can stop now.', back: 'Come home with me.', take: 'Take it, and leave {X} there.', fight: 'Draw.' },
  kin: ['{A}. {A} asked.', 'The hands stop. It is as though somebody had put a hand on the shoulder of a person walking in their sleep. "Tell {A} that I was not frightened," {X} says. "It was not true, but I would like it to be what I said."', 'Then there is only an empty coat, and the thing that you came for, lying on top of it. Somebody has folded the coat.'],
  rest: ['{X} thinks about it. "I had not finished," {X} says, and then, "No. All right. I am very tired."', 'It does not take long. You stay until it is over, because somebody should.'], restNo: ['{X} thinks about it. You can see the thought come up, and go under again. "I had not finished," {X} says, and turns back to it.'],
  back: ['"Is it far?" {X} asks. You say that it is. "Will you hold on to me? If I let go I will start again."', 'You hold on. It is a long way to the edge of the Vale, and {X} is as cold as a stone for all of it, and then, on the last hill, there is a hand in yours, and it is warm.'], backNo: ['{X} gets as far as standing up. "I cannot find the way it goes," {X} says, very politely, as if you had asked for directions. "I am so sorry. I used to know it."'],
  take: ['You take it. {X} lets you, and goes on with the hands empty, doing exactly the same thing with nothing in them.', 'You look back once, from the road. You wish that you had not.'],
  fight: ['You were expecting it to be harder.'] };

// ---------- 8. who will stand with you ----------
export const STAND = { ask: ['You have it. Then I know what has to be done, and I know that I cannot do it alone, and nor can you. It will take some time to finish, and everything that is left in that place will come to stop it.', 'Ask them. I would not order anybody to go back there, and I would not believe them if they said that they were not afraid. But ask. I think that you will be surprised.'],
  few: ['I will come. I have asked the others, and they looked at the ground. You must not hold it against them. They have not decided about you yet.'], offer: ['I left somebody there.', 'I would like to see it once more, even like that.', 'I am tired of being somewhere else.', 'You came and asked me for my name. I will come.', 'I do not fight well. I hold on well.', 'If it is going to be finished, then I want to be able to say that I was there.', 'Somebody will have to carry the lamp.', 'I ran, the last time. I would like to know what the other thing is like.', 'I have nothing to do here except wait, and I am not good at it.', 'Yes. Before I think about it.'],
  pick: 'These would come. They have said so in front of people, and nobody has taken it back.', go: 'Then it is settled. We will meet you there. Do not begin without us.' };

// ---------- 9. the closing ----------
export const CLOSE = {
  choir: { verb: 'Begin the last verse', start: 'The fork gives one note, and everything in the graveyard turns its head. {W} begins to sing.', mid: ['The second line. Some of the voices are singing with you now.', 'The third. There are fewer of them, and those that are left are louder.', 'The last line. {W} has no breath left, and goes on.'], end: 'The last note goes out over the graves, and for the first time since that night there is nothing after it. Not one of them falls. They lie down, the way that people do at the end of a long day, and pull the ground over them.' },
  folly: { verb: 'Set the last stone', start: 'You put the stone where the row ends. Below you, very far down, something says a number, and waits.', mid: ['It is counting back. Every stone that it reads, it puts out.', 'The ground moves. Somewhere under the hill, one after another, the drawers are opening again.', 'It has come to the small numbers. It is saying them slowly, like somebody who does not want a thing to end.'], end: 'It says "one". It is quiet for as long as it takes to breathe in. Then it says "none", in quite a different voice, and stops, and the hill lets out all the air that it had been holding.' },
  harron: { verb: 'Drive the first nail', start: 'The first nail goes in, and the rock screams. {W} is already holding the second.', mid: ['The second is in. The heat goes back a step.', 'There is a shape in the light now, and it knows what you are doing.', 'The third nail. {W} has it in both hands, and will not let go of it, although you can smell the gloves.'], end: 'The last blow does not ring. It goes in with a small flat sound, like a full stop, and there is a floor where there was a door. The ash that was in the air comes down, all of it at once, and it is only ash.' },
  river: { verb: 'Go down to the door', start: '{W} walks into the lake with the key held up, and the water draws back from it on both sides, all the way down to a door.', mid: ['The key will not turn. Something has got hold of it from the other side.', 'It turns a quarter. The lake is standing up all round you like a crowd.', 'Half. {W} is whispering to it, the sort of thing that you say to a child who will not go to sleep.'], end: 'The key goes round. You hear it, through the water and the stone, and then you feel it: something very large, settling. The lake goes back to its bed. It takes its time. It leaves the streets clean.' },
  hold: 'Hold until it is done.', lost: '{X} is down.', broke: 'It is broken off. The thing has to be begun again, from the first.', bossDone: 'What ruled here is dead already. What is left of it comes all the same.' };

// ---------- 10. where they live now ----------
export const HOME = { ask: ['It is quiet there now. I went and stood at the top of the road, and I listened for a whole evening. Birds.', 'So there is a question, and I do not think that it can be put off, because people have begun to answer it without telling each other. Where do we live?', 'I have asked them all. I have written it down. They will listen to you, some more than others. If you have something to say, then say it to me, and I will say it to them, and then we will do it, and nobody will ever be completely happy again. I expect that is what a town is.'],
  tally: { back: '{n} would go back to the Vale, and build.', stay: '{n} would stay where they are.', new: '{n} would start again somewhere new.', part: '{n} would like to be left alone.' },
  opts: { back: 'Go home. Build it again.', stay: 'Stay. You have made something here.', new: '{T} would have you. I know them.', part: 'You do not owe each other this. Go where you like.' },
  back: ['Then we go back. I will tell you what I did not tell them. I was afraid that you would say something else.', 'We will put up tents to begin with, in the square. I know exactly where the square is. I could find it with my eyes shut, and I may have to.'], stay: ['Yes. I have been putting off saying so. I went to that hill meaning to feel something, and I found that I was wondering whether the soup was on.', 'We will have a street. I have already spoken to somebody about it. They are going to let us put the name up.'], new: ['Somewhere that has never heard of us. Yes. There is a good deal to be said for that.', 'We will go in the morning, before anybody can start packing properly. When we are there, I will send you word, and you must come, because you will be the only person in the place who knows what we are talking about.'], part: ['I thought that you would say so. I thought it, and I made the list all the same.', 'I will keep it. If they ever want each other, then somebody should know where they all are. You could do worse with a life than that.'],
  grumble: { back: ['{X} would have had it otherwise, and says so, and helps to load the cart.', '{X} says nothing at all, and is packed before anybody.', '{X} asks to be given one night to think about it, and is there in the morning.'],
    stay: ['{X} would have gone back, and says so, and then asks which side of the street gets the sun.', '{X} says nothing at all, and goes in, and puts up a shelf.', '{X} asks to be given one night to think about it, and in the morning is out sweeping the step.'],
    new: ['{X} would have had it otherwise, and says so, and helps to load the cart.', '{X} says nothing at all, and is packed before anybody.', '{X} asks to be given one night to think about it, and is there in the morning.'],
    part: ['{X} would have kept everybody together, and says so, and then goes round the whole fire shaking hands.', '{X} says nothing at all, and is gone before it is light.', '{X} asks each of them for one small thing to keep, and gets it.'] } };

// ---------- 11. how it ended ----------
export const END = {
  close: { clean: 'What took the Vale is finished, and everybody who went to finish it came back.', scarred: 'What took the Vale is finished. {names} went to finish it, and did not come back.', bitter: 'What took the Vale is finished. It cost nearly everybody who went.' },
  taken: { kin: '{X} was given a message at the end of it, and answered, and is at rest.', rest: '{X} was allowed to stop.', back: '{X} came home. {X} does not talk much, and will not be left alone in the evenings, and is alive.', take: '{X} is still there, as far as anybody knows.', fight: 'Nobody has asked you how {X} died. You have noticed that they do not ask.', none: '' },
  hear: { own: 'You were asked what you had done, and you said it.', other: '{C} was sent away on your word, and has not been seen among them since.', otherDead: 'The blame was put on {C}, who was not there to take it.', none: 'Some of them say that nobody could have stopped it. They say it a little too often.', thin: 'You told them to count up what you had done for the Vale. It did not take them long, and they have been kind about it.', deeds: 'They say that there would be fewer of them, if it had not been for you.', quiet: 'There is a question that they have stopped asking you.' },
  lost: { come: '{X} came back late, and was shouted at, and cried.', stay: '{X} stayed where nobody knew the name, and sends word.', none: '' },
  home: { back: 'There is smoke over Halwick again. It is only cooking.', stay: 'There is a street called the Vale, on {land}, a long way from any valley.', new: 'In {T} there is a quarter where they still say "up the hill" for everywhere, and there is no hill.', part: 'They live in four lands, and they do not write as often as they mean to. {K} has the list.' },
  lies: 'Somebody is still waiting for a person that you said was alive.' };
export const DAY = { title: 'The day of the names', lines: ['It is thirty days since the last time, and {K} has cleared a space, and put the lamp on the box.', 'They read it from the top. You know most of it by heart now. When it comes to a name with nobody to answer for it, there is a short wait, and then you hear yourself say "here".'] };

// The list is still being passed around after the first reading.
export const NEWS_OF = {
  late: 'I was there when they read the list. I heard that name. What do you want me to tell the others when they ask who said it was a mistake?',
  early: 'Give me a minute. I just told the people at the next fire. You can go back there with me and tell them yourself.',
  public: 'You looked right at me when you said you’d seen {X}. Did you practice that, or does it come easy?',
  returned: 'I’ve been to see {X}. I know what happened now. You could have come and told me yourself.',
  found: 'Here, show me. That’s the hand all right. Look at the tail on that last letter. Goes halfway across the page.',
  missing: '{X} asked about {A}.',
  refused: '{X} has handed the list back. “You saw {A} get out, did you? Find somebody else.”',
  noHelp: '{names} won’t go back with you. They remember what you told them about the people on the list.',
  mended: 'You went back and told the truth about what you saw.',
  unanswered: 'You told {X} you saw {A} get out. You never took it back.',
  many: 'You still owe {names} the truth about the people they asked after.',
  returnedNews: 'I went up to the fire three times before I could say a word. {X} asked me to move over and make room. So I did.'
};
export const LIST_MEMORY = {
  listFalse: ['The reading', ['I took your word about {a}. I’m glad there was somebody keeping the list.']],
  listMended: ['The second time', ['You told me two different things about {a}. I remember which one I wanted to believe.']],
  listFound: ['A name in a familiar hand', ['I’ve got a piece of the list with {a} on it. I had to copy the next two names onto the back.']],
  listSafe: ['A familiar name', ['I ran all the way up the road to tell the others when I heard from you that {a} had got out.']],
  listDead: ['The bad news', ['When you told me about {a}, you waited until I could speak again. I remember that.']],
  listReturned: ['The name crossed out', ['I watched them cross {a} off the list of the dead. They wore a hole in the paper.']]
};
