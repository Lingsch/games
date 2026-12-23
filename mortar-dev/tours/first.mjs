export default async ({ p, wait, js, shot, tap, text }) => {
  await text('New city'); await wait(600); await shot('n1'); await js(() => { document.querySelector('.full').scrollTop = 700; }); await wait(300); await shot('n2'); await js(() => { document.querySelector('.full').scrollTop = 9999; }); await wait(200); await shot('n3'); await text('Start'); await wait(2500); await shot('g1');
  await text('Show me'); await wait(900); await shot('g2'); await text('Build'); await wait(900); await shot('g3'); await text('Cancel'); await wait(300); await shot('g4');
};
