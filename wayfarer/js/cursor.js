// Wayfarer: the game's own cursor (Build 12.8). Rod: "need an in game cursor". On a computer, menus, talk and the map
// show a pointer drawn for the game (a small cream arrowhead with a dark edge, and a gold one over anything you can
// press) instead of the computer's own. Made here, in code, like all the game's art. Phones and tablets have no cursor.
const svg = (fill, edge) => `<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'><path d='M3 2 L3 22 L8.5 17 L12.5 25.5 L16 24 L12 15.5 L19.5 15.5 Z' fill='${fill}' stroke='${edge}' stroke-width='2' stroke-linejoin='round'/><path d='M5.5 6.5 L5.5 15.5' stroke='rgba(255,255,255,.55)' stroke-width='1.4' stroke-linecap='round'/></svg>`;
const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}") 3 2`;
const ARROW = url(svg('#f6ecd2', '#22343c')), HAND = url(svg('#f0c040', '#22343c'));
const st = document.createElement('style'); st.id = 'wfCursor';
st.textContent = `@media (pointer: fine) { body, #modal, #modal *, #hud, #hud *, #title, #title * { cursor: ${ARROW}, default !important; }
  button, a, [data-a], .row, .pick, summary, select, input[type=range], [role=button], .chips button { cursor: ${HAND}, pointer !important; }
  input[type=text], textarea { cursor: text !important; } }`;
document.head.appendChild(st);
export const CURSOR = { ARROW, HAND };
