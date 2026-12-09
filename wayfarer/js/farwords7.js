// Wayfarer: two more town events for each of the 24 zones (Build 9.4), all about the weather, which the zones now
// have. Same form as farwords6.js; farscript.js adds them to the end of each zone's list in ZONE_EVENTS.
//   event: [what is happening in town, what a stranger can do about it]
export const ZONE_EVENTS4 = {
  frost: [
    ['It stopped snowing an hour ago and the town has come outdoors to look at the sky, in case it is a trick.', 'Stand with them. Somebody will hand you a shovel on principle.'],
    ['The snow came down grey this morning on one street only.', 'The street is the one the chimney-sweep lives on. He says it is a coincidence and would like a witness.'],
  ],
  storm: [
    ['The barometer in the harbour office has gone below the bottom of its dial, and the clerk has drawn more dial on the wall.', 'Help carry the boats up the street. There is a drink in it, served indoors.'],
    ['A squall came through and left every weathercock in town pointing at the same house.', 'The owner is charging a penny to look. Pay it, or ask the weathercocks.'],
  ],
  isles: [
    ['It has rained on one island for nine days and not on the others, and the others are getting ideas.', 'Row over with the delegation. Bring a hat for the meeting.'],
    ['The morning mist came in with a boat in it that nobody owns.', 'It is tied up now. Nobody will go aboard first. You are standing nearest.'],
  ],
  plains: [
    ['A rain cloud has been following one herd for three days and the other herds have complained.', 'Ride out and see who the herd belongs to. Rain that loyal has been paid for.'],
    ['The grass fire season was declared this morning by a man with a wet finger.', 'He wants the firebreak cut before the wind turns. He has spare scythes and no spare patience.'],
  ],
  sands: [
    ['The sandstorm last night moved the east dune to the west side of town. The mapmaker is taking it personally.', 'Hold the other end of his measuring chain. He pays by the dune.'],
    ['After the storm, a door was found standing in the sand outside the walls. Only the door.', 'It is locked. The locksmith is willing if somebody else stands in front.'],
  ],
  canyon: [
    ['It rained upriver, and the town is on the roofs with a picnic, waiting for the flood to come and go.', 'Climb up. Bring something; it is that sort of picnic.'],
    ['A dust devil has taken up in the main street and will not move on. It has been there since Tuesday.', 'The saloon is running a book on when it leaves. The saloon also sells brooms.'],
  ],
  jungle: [
    ['The rains are two days late and the frogs have gone quiet, which the old women say is rude of both.', 'Carry the offering up to the rain-stone. It is heavy and it is fruit.'],
    ['The spores came down thick last night and everything left outdoors has grown a beard.', 'Scrubbing brushes are being handed out. So is the blame.'],
  ],
  river: [
    ['The river mist was so thick this morning that two ferries passed through each other, according to both crews.', 'The harbourmaster wants statements. Neither crew will give one sober.'],
    ['The Bureau of Rainfall has announced that yesterday\'s rain was not authorised.', 'A clerk is going door to door collecting it back. Lend him a bucket and watch.'],
  ],
  fen: [
    ['The mist lifted at noon for the first time this year, and people are finding out what their neighbours\' houses look like.', 'There are opinions. A stranger\'s vote counts double for being impartial.'],
    ['Something has been leaving dry footprints across the wet square every night it rains.', 'Wait up with the watch. They have a lantern, a net, and very little confidence.'],
  ],
  peaks: [
    ['The pass closed overnight, and the town has forty travellers it did not order.', 'The innkeeper needs hands, the travellers need news, and everyone needs the pass. Pick one.'],
    ['The cloud has come down into the streets, and the bell is being rung every minute so people can find the square.', 'Take a turn on the rope. An hour of it is worth a supper.'],
  ],
  fire: [
    ['Ash fell all night, and the children have been sent out to sweep the roofs before they get heavy.', 'Hold a ladder. Roofs here come down slowly and then all at once.'],
    ['The embers went up from the east vent in a straight line at dawn, which they are not supposed to do.', 'The vent-watcher wants somebody to walk out and look in. She has done it twice and is owed a turn off.'],
  ],
  sky: [
    ['The cloud deck dropped in the night and the lower town is under it. Upper town is lowering baskets of bread.', 'Go down on the rope with the lamp-men. It is only fog, they say, most of it.'],
    ['It snowed upward this morning for about a minute. Nobody is discussing it.', 'The weather-priest is discussing it, loudly, in the square. He wants a second witness.'],
  ],
  elder: [
    ['The trees let go their spores all on the same morning, and the town is keeping its windows shut and its voices down.', 'A forester will tell you what it means for the price of a drink. It means the trees have decided something.'],
    ['The mist in the wood has been the same shape three days running.', 'The shape is a path. Two woodcutters went up it and came back agreeing with each other, which is new.'],
  ],
  dead: [
    ['The mist came up out of the graveyard instead of off the river, and it was warm.', 'The sexton wants the gate held shut till it thins. He will not say against what.'],
    ['It rained on the battlefield last night and the old helmets have filled, and the birds are drinking from them.', 'The priest wants the helmets emptied and turned over. Respectfully. There are four hundred.'],
  ],
  machine: [
    ['Yellow rain since breakfast. The laundry lines are a write-off, and the laundress wants someone to blame.', 'The chimney on the hill is the usual suspect. Walk up and see if anyone is home.'],
    ['The vents blew steam at the wrong hour, and every clock in town is now wrong by the same amount.', 'Either the vents are early or the clocks were. The clockmaker pays for the walk to find out.'],
  ],
  under: [
    ['Water has started dripping from the cavern roof over the market, and the stallholders are calling it rain to see how it feels.', 'Somebody should go up and look at the roof. Somebody tall, or with rope.'],
    ['A draught has come up the old shaft smelling of cut grass. Half the town is standing at the top, breathing.', 'Go down with a lamp and find where it is coming from. They will want it described slowly.'],
  ],
  shire: [
    ['It rained on the fair, and the pie judging has been moved into the church. The vicar is a competitor.', 'They need an outside judge. You will make one friend and eleven enemies.'],
    ['The pollen is so thick the band cannot get through a tune without the trombone sneezing.', 'Fetch the muslin from the dairy. The conductor will pay, between sneezes.'],
  ],
  empire: [
    ['The rain came through the palace roof onto the empty throne, and the last usher has put a bucket on it.', 'He would like the bucket carried out with ceremony. There is a form. He has the form.'],
    ['Mist in the old forum, and the statues appear to have changed places again.', 'The antiquarian has chalked their feet. Help him check the chalk before it rains.'],
  ],
  giant: [
    ['One raindrop came through the baker\'s roof, and the baker is suing the sky.', 'The notary needs the hole measured. Bring the long ladder and a sense of occasion.'],
    ['After the rain, the footprint outside town is a lake, and somebody has put ducks on it.', 'The duck man and the footprint\'s owner have not met. One of them should be warned.'],
  ],
  bright: [
    ['A squall came out of a clear sky, sank nothing, soaked everyone, and left a fish in the fountain.', 'The fish is being claimed by three restaurants. Settle it, or eat elsewhere.'],
    ['It has not rained for forty days, and the fountain committee has voted to ration the view.', 'Carry water up from the harbour with the rest. The committee carries the clipboard.'],
  ],
  market: [
    ['Rain on market day, and umbrellas have gone to nine times their price. The umbrella seller looks ill with joy.', 'A rival has a cart of them stuck at the gate. Help push, and watch a price die.'],
    ['Sand got into the spice hall in the storm, and forty merchants are sieving their stock and each other\'s tempers.', 'Sieves are for hire. So are you.'],
  ],
  dream: [
    ['The petals that fell last night spelled a word across the square. It was swept up before anyone could agree on it.', 'The sweeper remembers. He is asking a silly price, and it is going up.'],
    ['The mist this morning had last week\'s weather inside it. People walked in for the sunshine.', 'Two have not come out. Go in with a rope round your waist and somebody sensible holding it.'],
  ],
  godbones: [
    ['Bone dust blew all night, and the town woke up white. The priests say it is a blessing. The sweepers say other things.', 'Take a broom. The dust is sold back to the temple by weight.'],
    ['The wind got into the great ribcage and it has been humming one note since dawn.', 'The choir wants it tuned. That means climbing a rib with a wedge and a good ear.'],
  ],
  hive: [
    ['The pollen came early and the counting-house has declared a holiday, since nobody can see the ledgers for sneezing.', 'The bees have not declared one. Help carry frames, in a veil.'],
    ['It rained on the swarm, and forty thousand wet bees are sheltering in the mayor\'s porch in a poor mood.', 'Somebody has to hold the umbrella over them. The mayor has delegated.'],
  ],
};
