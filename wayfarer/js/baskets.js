// Harry's fruit. Each speaker supplies their own part of the return journey.
import { G, S, X, dayOf, on } from './core.js';
import * as THREE from './three.js';
import { ITEMS } from './data.js';
import { npcAlive } from './people.js';
import { Q } from './quests.js';
import * as R from './rules.js';

const quest = 'bellBaskets';
const stage = () => Q.st(quest);
const state = () => S.quests[quest];
const local = () => !S.world.vfall?.fall && (G.cell?.id === 'in_store' || G.cell?.id === 'in_inn' ||
  (G.cell?.id === 'vale' && Math.hypot(G.player.x, G.player.z) < 55));
const active = () => stage() === 10;
const seen = () => !!Q.flag('harryAppleSeen');
const lead = () => seen() || !!Q.flag('harryAppleLead');
const witness = key => npcAlive(key) && !(S.npc[key]?.jail > dayOf());
const atInn = key => G.cell?.id === 'in_inn' && G.ents.some(e => e.key === key && !e.dead && !e.asleep && !e.leaving);
const note = 'x_vi_laundry_note', receipt = 'x_ford_cart_receipt', bill = 'x_cat_apple_bill';
function paper(id, name, text) {
  ITEMS[id] = { id, name, text, type: 'book', quest: 1, wt: .01, val: 0 };
}
paper(note, 'Marta’s note to Vi', "Vi dear, send the rest along by him. If you can only let me have one lot make it the big ones. I’ve given him back your apples. Could you do me two shirts for the morning as a kindness? M.");
paper(receipt, 'Linnet’s cart receipt', "Took up three baskets at the bend and allowed the Cat the usual for returns. Gave the boy three empty baskets off the front. He asked to ride on the back. Refused on account of a wheel working loose. Paid out of my own pocket to have it seen to.");
paper(bill, 'The Cat’s signed apple bill', "Linnet dear, I’ve had the benefit of three baskets of apples that belonged to Harry Bell. Strike the allowance off my bill and pay him, please. I still have your baskets here. Marta");
function start() { if (!stage()) Q.set(quest, 10); }
function papers() { return Q.has(note) && Q.has(receipt); }
function witnesses() {
  const s = state();
  return s.viStatement && s.pennyStatement && s.driverStatement && s.tar;
}
function proven() { return papers() || witnesses(); }
function beginSettlement(method) { state().settlement = method; }
function finish(outcome) {
  state().outcome = outcome;
  Q.set(quest, 100);
}
function journal() {
  const s = state();
  if (S.world.vfall?.fall) return 'Halwick has fallen. The basket trail in town is broken.';
  if (s.accused && !s.corrected) return "I called Toby a thief in front of a customer. I’d better get back to the Cat and tell the man I was wrong.";
  if (s.settlement === 'bill') return 'Take Marta’s signed bill to Linnet near Odda’s shop.';
  if (s.settlement === 'cash') return 'The money is ready for Harry Bell. Vi can deliver it if he is unavailable.';
  if (s.settlement === 'meals') return 'Ask Harry and May separately about dinner at the Wrong Cat. Marta needs both answers.';
  if (s.account) return 'Marta has checked the apple allowance. Speak to her at the Wrong Cat to settle it.';
  if (s.tarShown && !s.tar) return 'Odda pointed out the tar on the front of her counter. Get close to the basket weave and inspect it.';
  if (s.returned || s.driverStatement) return 'Vi received a note. Linnet received three baskets. Bring their papers to Marta, or get Vi, Penny and Linnet’s accounts with the tar mark at Odda’s.';
  if (s.inn) return 'Marta sent the baskets back. Toby carries laundry outside the Wrong Cat and Linnet brings produce to Odda’s.';
  if (s.picked && !s.inn) return 'Vi covered the apples with a sheet. Ask her permission to look through the baskets together.';
  if (s.picking) return 'Vi Bell does the washing at the Wrong Cat. Ask her and Marta how the baskets left the house.';
  return 'May and Harry Bell work by Odda’s during the day. In the evening, try the Wrong Cat. Vi does the washing there.';
}
Q.QD[quest] = { name: 'Follow the Baskets', stages: { 10: journal, 100: () => ({
  paid: 'The Bells received the money for Harry’s apples.',
  meals: 'Harry and May both chose dinner. Marta has entered their credit under Bell.',
  loss: "Harry’s going to wait for Linnet and ask her about the baskets. I had to tell him I’d come away empty-handed."
})[state().outcome] } };

// Recheck the guard when a topic is used. In particular a stale bill or purse
// button must never settle the account a second time.
function say(who, label, when, lines, change) {
  const allowed = () => local() && witness(who) && when();
  Q.topic(who, label, allowed, lines, () => { if (allowed()) change?.(); });
}
const first = (field, before = () => true) => () => active() && !state()[field] && before();
const heard = field => () => !!state()?.[field];
const remember = field => () => { state()[field] = true; };
say('harrybell', 'What happened to your apples?', () => !stage() && !lead(), ["Have you been in where they sell fruit? Did they have any big red apples with a bit of yellow down one side? Oh. Did you look at the ends where the stalks go in?", "I put my name on one and if I could find out where that one went I expect I could find the rest. I was going to put it on all of them till Mum saw me at it."], start);
say('harrybell', 'I heard about the apple at Odda’s.', () => lead() && stage() < 99 && !state()?.harry,
  () => [seen() ? "I had to go the other way with that leg or it’d have run into the other R. Can I see it? I’ve never seen one of mine that big except when it was up the tree." : "How much of it did you see? Because there’s another boy called Harold who lives up past us and he does his with a bit of string and a paper tied on. His come off in the rain.", "Could you just ask who picked the apples? She thinks I’m buying a rabbit. I had to tell her something because I went to see a man about a wheel and he keeps rabbits as well."], () => { start(); state().harry = true; });
say('maybell', 'Who picked Harry’s apples?', () => stage() < 99 && (active() || lead()) && !state()?.picking,
  ["Vi picked them for us while we were out on the road. I left her a key and a row of baskets under the stairs. She was going to put them up in the little room over the coal.", "She does the overflow for Tilda when the Cat fills up. Ask for your smalls back and see who comes out looking put upon. If she says she’s never seen you before, then you’ve found her."], () => { start(); state().picking = true; });
say('vibell', 'Where did you put Harry’s baskets?', () => stage() < 99 && (active() || lead()) && !state()?.picked,
  ["The bottom ones I got standing on the stool. For the rest I had to enlist the services of a young man with very long arms who was here on his honeymoon. His wife came out and caught for us.", "Under the stairs. I had a look at the little room and the mice had been carrying coal up through the boards. I thought we’d do better to have the fruit down here with us."], () => { start(); state().picked = true; });
say('vibell', 'May we look at the covered baskets together?', first('invited', heard('picked')), ["You can come round with me next time I go. I’d have you wipe your feet if I thought it’d do a particle of good. The honeymoon couple were in that yard up to their ankles."], remember('invited'));
say('vibell', 'Lift the covering with Vi.', first('empty', heard('invited')), ["Oh, that is a nasty feeling. I went and put a sheet over the whole lot myself. There’s the sheet. Now why in the world would anybody go to the trouble of putting it back and leaving me these empty ones?", "That corner’s been through the wash since I mended it. The two ends of the thread have gone all fluffy. Will you lift up the rest and see if it’s got a big blue six in the middle?"], remember('empty'));
say('vibell', 'There’s a blue six on the sheet. Whose is it?', first('laundry', heard('empty')), ["That’s the mark we use on the sheets off the big bed at the Cat. I collect six bundles a week when they’re full and hardly ever have more than three to send back. Half their guests sleep in the straw with the horses."], remember('laundry'));
say('marta', 'What came in with the laundry?', first('inn', () => state().laundry || state().picking || !witness('vibell')),
  ["Vi had a load of ours fetched while she was up a tree. I remember because her young man came in with a great green smear right down the front of his clean shirt.", "Toby. He came in with enough clean linen to make up the whole house. Then we got a little further into the baskets and found we were going to be sleeping on a very fine lot of apples.", "I sent them back! I gave him a note for Vi and a bit of dinner to eat on the way. I do hope you’re going to let me get to the end of this before you go fetching Ilse."], remember('inn'));
say('tobydill', 'Which baskets did you take to the Cat?', first('outward', () => state().inn || state().picked), ["Vi called down from the tree to take everything under the white sheet. I’d got as far as the gate with them before I thought to put the sheet back. You have to watch me for things like that."], remember('outward'));
say('tobydill', 'Who got the apples on the way back?', first('returned', heard('outward')),
  ["Marta said take them back to the woman who sent them. I met the woman coming up the lane with a load of empty baskets on her cart so I put them straight on. Saved her a journey.", "The one who sends the apples to the Cat. I see her most weeks when I go up there. She’s got a seat fixed on her cart so you can sit facing out the back and see where you’ve been.", "I kept it dry under my cap till I got to Vi’s, then I gave it to her. She said a very rude word and went to open the cupboard where she keeps the shirts. I went off round the back.", "Oh, I see what you mean. I put the empties back where I got the full ones, then went round by the kitchen for the rest of the washing. That’s where I was when she went off to look for the key. You can ask the bride. She was cutting her husband’s hair."], remember('returned'));
say('vibell', 'Which white sheet did you mean?', first('viStatement', () => state().returned || state().pennyStatement || state().driverStatement),
  ["I’d thrown a white cloth over the clean things on the bench in the yard. I could see it plain as day from the tree. It never entered my head he’d go inside and look for another one.", 'You can tell Harry what I called down. Heaven knows what he thinks of me by now.'], remember('viStatement'));
say('vibell', 'May I look through the cupboard?', first('refused', heard('inn')), ["Give me till I get the last of the shirts out. I agreed to do that lot on the understanding nobody was to see whose they were."], remember('refused'));
say('vibell', 'May I take Marta’s note to show her?', first('lentNote', heard('inn')),
  ["I sent Marta some cookers for a sauce and had the whole lot back because she found half a worm. I thought that was what she meant. You’d best take her note along with you."], () => { state().lentNote = true; Q.give(note); });
say('vibell', 'Who else saw the porter?', first('bride', () => state().returned || state().lentNote || state().refused),
  ["Ask the woman who stood at the foot of the tree. I heard her offer to take the baskets in herself and I heard the lad say he’d get them on his way out. I daresay she remembers which baskets."], remember('bride'));
say('pennylake', 'What did you see under the apple tree?', first('penny', () => state().picked || state().outward || state().inn),
  ["We picked a whole basket more than Vi thought we would. I had him stand on the wall right at the end. He’s beautifully made for it. I could reach almost any of those branches if I had his arms.", "I thought I’d told him which ones to take. Oh, I do hope you’re going to tell me I got it right. I saw a white cloth over a lot of baskets when I went in to wash my hands."], remember('penny'));
say('pennylake', 'May I use your account of the baskets?', first('pennyStatement', heard('penny')),
  ["I should have gone with him. He was trying to take them all in one go and I was in a hurry to get back to my husband. We’d had about ten minutes to ourselves since we got here.", "Of course I’ll put my name to it. Will you give me a moment? I’ve been having a practice signing the new one and it’s a bit of a business with the two loops so close together."], remember('pennyStatement'));
say('linnetford', 'Were you given three baskets for the Cat?', first('driver', () => state().inn || state().returned || state().pennyStatement),
  ["Every so often I leave more at the Cat than they can get through and somebody brings the rest out to me when I pass. Was there something wrong with them? They looked very good to me."], remember('driver'));
say('linnetford', 'May I have a copy of the cart receipt?', first('lentReceipt', heard('driver')),
  ["Oh, I take a bit off. They’ve had the use of them, haven’t they? I put down what I can get for them in town and allow myself for the trouble. It’s in the little book there if you can read it.", 'Take that copy. I’ve got the entry in my book.'], () => { state().lentReceipt = true; Q.give(receipt); });
say('linnetford', 'Will you tell Harry where the fruit went?', first('driverStatement', heard('driver')),
  () => [...(seen() ? ["The ones from the boy went on the back seat. I know those ones went to Odda because when I set the first basket down in the shop there was a great black patch of tar on the bottom."] : []), "My back seat’s the inside of the lid off a sea chest. It got a bit warm out there in the sun. I expect you’ll find I’ve taken the pattern of that basket away with me for good.", 'You may give him my name. He can ask Odda to show him where the tar went.'], remember('driverStatement'));
say('odda', 'Show me the basket mark on the counter.', first('tarShown', heard('driverStatement')), ["Take a look at the dust on the counter where the basket stood. There’s a bit of the weave still stuck to it. You’ll have to be quick. Soon as my sister sees that she’ll have a go with the hot water."], remember('tarShown'));
on('enter', id => {
  const cell = G.cell;
  if (id !== 'in_store' || cell.objs.some(o => o.id === 'bellBasketPrint')) return;
  const vertices = [];
  function strip(left, back, right, front) {
    vertices.push(left, 0, back, left, 0, front, right, 0, front,
      left, 0, back, right, 0, front, right, 0, back);
  }
  for (let i = -3; i <= 3; i++) {
    const half = .045 + .05 * (1 - Math.abs(i) / 4), offset = i * .026;
    strip(-half + .01, offset - .004, half + .01, offset + .004);
    strip(offset - .004, -half, offset + .004, half);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: 0x32271f }));
  mesh.position.set(1.40, 1.102, -.77);
  mesh.rotation.y = .18;
  cell.group.add(mesh);
  cell.objs.push({ id: 'bellBasketPrint', kind: 'touch', name: 'Tar in a basket weave', verb: 'Inspect',
    x: mesh.position.x, y: mesh.position.y, z: mesh.position.z, r: 1.55, mesh,
    get gone() { return !local() || !active() || !state().tarShown || state().tar; },
    act() {
      if (this.gone) return;
      state().tar = true;
      R.journal('Pitch on Odda’s counter holds the crossed strips of a basket, just as Linnet described.');
      X.toast?.('The black pitch still holds the weave from the basket on Linnet’s tarred seat.', 'quest');
    }
  });
});
say('marta', 'Toby stole the apples. Bryn should hear this.', first('accused', () => state().inn && !proven() && atInn('bryn')),
  ["Oh, for pity’s sake. See that man getting his coat? He’s just told Toby he needn’t come for his washing any more. You’d better catch him."], () => { state().accused = true; Q.disp('tobydill', -6); R.journal("I called Toby a thief in front of a customer. I’d better get back to the Cat and tell the man I was wrong."); });
say('marta', 'Bryn, I was wrong about Toby. He returned the baskets.', first('corrected', () => state().accused && proven() && atInn('bryn')),
  ["He heard you all right. Whether he’ll have Toby back is another matter. I’d give him till he’s had to take a week’s worth of wet sheets up those stairs himself."], () => { state().corrected = true; Q.disp('tobydill', 6); });
say('marta', 'I’ll correct the accusation here in front of your customers.', first('corrected', () => state().accused && proven() && !witness('bryn') && G.cell?.id === 'in_inn' &&
  G.ents.some(e => e.t === 'npc' && e.key !== 'marta' && !e.dead && !e.asleep && !e.leaving)),
  ['They heard you. Write it down as well. I’ll pin it up here for the ones who’ve gone home.'], () => {
    state().corrected = true;
    Q.disp('tobydill', 6);
  });
say('tobydill', 'I put it right in front of Bryn.', first('apology', () => state().corrected && witness('bryn')), ["He came round and said I could start again on Monday if I was still looking. I said I’d have to have a word with my other customers. It took me quite a while to get up the nerve to go round again and tell him they’d said yes."], remember('apology'));
const clear = () => !state().accused || state().corrected;
say('marta', 'Show Marta the note and the cart receipt.', first('account', () => papers() && clear()), ["I suppose if I tell you that boy’s done exactly what I asked him you’ll want to know who I meant him to give the apples to. I meant Vi of course. I hadn’t the faintest idea he knew Linnet."],
  () => { state().account = true; R.journal("Marta sent the apples back with Toby. Vi got the note. The driver who took the baskets put the money to the Cat’s account."); });
say('marta', 'Tell Marta what the witnesses agreed to share.', first('account', () => witnesses() && clear()),
  ['Vi wanted the washing back, Toby gave Linnet the fruit, and Linnet took it off my bill? Fetch me the book. I owe that boy for three baskets.'],
  remember('account'));
// While the cause is still unknown Marta can use the credit for her dinner.
// No time skip and no money leaves the player's purse.
say('marta', 'Has your bill got a return on it?', first('used', () => state().driver && !state().account), ["You know, I’ve been up and down those figures twice looking for a dinner I’d forgotten to pay for. How much did Linnet allow me? Oh, well, there’s my dinner."], remember('used'));
const settling = () => active() && state().account && !state().settlement;
say('marta', 'Sign the unused allowance back to Harry.', () => settling() && !state().used, ["Yes, that’s my hand at the bottom. Give it to Linnet with my compliments. Do you suppose Harry’d come in and tell me how he managed to get his name on that apple? I’d like to do it to a pear."],
  () => { beginSettlement('bill'); Q.give(bill); });
say('marta', 'I lost the signed bill. Will you confirm it yourself?', first('confirmedBill', () => state().settlement === 'bill' && !Q.has(bill)),
  ['I’ll put it against her name in my own book and see her about it. Tell her to bring this week’s bill to me.'], remember('confirmedBill'));
say('linnetford', 'Marta signed the bill. Set the money aside for Harry.', () => active() && state().settlement === 'bill' && (Q.has(bill) || state().confirmedBill),
  ['That’s her hand. Here’s his money. Keep it separate from yours when you take it round.'],
  () => { R.removeItem(bill); beginSettlement('cash'); R.journal("Linnet has Marta’s share to pay out to Harry. Vi can collect if he’s gone home."); });
say('marta', 'How can you repay Harry’s allowance?', first('repay', () => settling() && state().used), ["Has he had his dinner? I could feed the pair of them out of what I owe him. Only ask May first. There’s money upstairs I can get at if she’d sooner have it in her hand."], remember('repay'));
say('marta', 'Pay the Bells in coin.', () => settling() && state().repay, ["Here you are. Count it out of sight of those two by the window or I shall have to go over there and explain why I’m paying you to come in here and drink my ale."], () => beginSettlement('cash'));
say('marta', 'I’ll ask them both about dinner.', () => settling() && state().repay, ['Find out what they want before I put it in my book.'], () => beginSettlement('meals'));
const meals = () => active() && state().settlement === 'meals';
say('harrybell', 'Would you like dinner for you and May?', first('harryMeals', meals), ["How much is a dinner if it’s for a grown person and they want more afterwards? I’d like Mum to have one. I’d better find out about the wheel first.", "I bet she’d come if I told her we’d paid for it already. Do you get to pick your own table?"], remember('harryMeals'));
say('maybell', 'Would you like the meal credit?', first('mayMeals', meals), ["Dinner at the Cat? Oh, I’d like that. Would you tell him I’m ever so hungry? He’s been going round offering me bites of things all morning."], remember('mayMeals'));
say('marta', 'May and Harry both agreed to dinner.', () => meals() && state().harryMeals && state().mayMeals, ["Tell Harry he can bring his mother in whenever he likes till he’s spent the lot. I’ve put him down in the book under B. I expect he’ll want to see."], () => finish('meals'));
say('marta', 'Pay them in coin instead.', meals, ["Here you are. Count it out of sight of those two by the window or I shall have to go over there and explain why I’m paying you to come in here and drink my ale."], () => beginSettlement('cash'));
say('harrybell', 'Here is the money from the three baskets.', () => active() && state().settlement === 'cash', ["I want to count it myself. Will you hold your hands like this underneath mine in case I drop any?"], () => finish('paid'));
say('vibell', 'Can you take Harry’s money for him?', () => active() && state().settlement === 'cash' && !witness('harrybell'),
  ['I’ll put it in his hand myself. He’ll want to count it.'], () => finish('paid'));
say('harrybell', 'I can’t prove where the money went. I’ll leave it with you.', () => active() && clear() && !state().account && !proven(),
  ["Do you know which day she comes with the horse? I’ll get here early and ask her about my baskets while she’s still got them on the cart."], () => finish('loss'));
say('harrybell', 'I’d like to keep looking after all.', () => stage() === 100 && state().outcome === 'loss',
  ['All right. I’ll tell Mum you’re still asking round.'], () => { delete state().outcome; Q.set(quest, 10); });
