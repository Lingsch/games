import { G, S } from './core.js';
import { appleMark } from './inscriptions.js';
import { journal } from './rules.js';

export function registerAppleLead({topic, flag, setFlag}) {
  const inShop=()=>G.cell?.id==='in_store' && !S.world.vfall?.fall;
  const seen=()=>!!flag(appleMark.flag);
  const available=()=>!S.world.taken[appleMark.id];
  const record=()=>{
    if (flag('harryAppleLead')) return;
    setFlag('harryAppleLead');
    journal('Odda says a boy called Harry marked his growing apples. His mother comes to Halwick to sharpen scissors.');
  };
  topic('odda', "Whose name is on this apple?", () => inShop() && seen() && !flag('harryAppleLead'),
    ["Well, I never. Give it a turn so I can see the other side of the stalk. Is there a little bit of an R there or has he got all the way round to the Y?", "Go on, have a look how far in it goes. You’d have to eat halfway down that apple to get rid of Harry. He did it in the summer when the thing was about as big as the end of my thumb.", "There’s a woman comes in here for lamp oil whose little boy has a tree of his own. She says every year he counts the apples about a fortnight too soon and buys the most astonishing things on the strength of them."], record);
  topic('odda', "Has anyone asked about the apples?", () => inShop() && !available() && !seen() && !flag('harryAppleLead'),
    ["He’s been in here twice. First time he stood at the door and asked could he look at my apples. Second time he brought a stool. I gave him a leg up myself and we looked through the top layer together.", "There’s a woman comes in here for lamp oil whose little boy has a tree of his own. She says every year he counts the apples about a fortnight too soon and buys the most astonishing things on the strength of them."], record);
  topic('odda', "Who sold you the apples?", () => inShop() && flag('harryAppleLead'),
    ["I bought everything on that cart from the woman who drove it up here. If you’ve a mind to tell me I’ve been buying stolen goods I’d be ever so much obliged if you’d wait till the shop empties."]);
  topic('odda', "What do you want for the red apple?", () => inShop() && flag('harryAppleLead') && available(),
    ["Same as any of the others. I did think about asking a bit extra for the writing. Only there’s so few people called Harry that I can see myself eating it come closing time."]);
}
