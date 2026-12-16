# Little Hollin 01 | Gameplay handoff

[Script](little-hollin.jsonl) · [Gameplay baseline](https://github.com/Lingsch/games/tree/91edf98ca7d5157669fda29e47899c058a6b4d4c/wayfarer/js) · [Script index](../manifest.json)

263 draft entries. Each ID identifies a passage in the writing hub. Only the text field is for display. Topic conditions describe proposed selection rules. Use the current quest callbacks for payment, gifts, spell learning, unlocking, journal progress and travel. A line alone must never grant a reward. Keep dynamic counts and player choices from the game. Pair the two Mrs Gubbins delivery lines in one handoff with one Hush grant.

## First integration pass

Start with Pell’s empty cottage, the two Hobb benches and Haskett’s loaf. Verify the purchase with 499 and 600 coins and on reload. Compare the active [quest code](https://github.com/Lingsch/games/blob/91edf98ca7d5157669fda29e47899c058a6b4d4c/wayfarer/js/quests.js) before mapping. The existing Little Hollin art and item integration stays with Gameplay.

| Situation | Keep in the game |
| --- | --- |
| Cottage | Lamps 100, unowned, payment of 500 unlocks d_cotD. No ownership on refusal or insufficient funds. Hobb’s cotAlch and cotRune are distinct, 180 and 220 respectively. |
| Lamps | Use the runtime list for relighting progress. Preserve Wenlock’s payouts and the existing shared gameplay tips. The seven-lamp succession lesson is separate. Tobias’s x_tag resolves the widow by proximity. Rest and slain remain mutually exclusive. Keep Widow Harrow separate. |
| School | Preserve existing schoolbook and flood quest IDs. The exercise, parents’ letters, witness reports and cup markings are proposed content. Gate physical observations on actual props and state. Do not create new copies of evidence after a move. Keep schoolbook, exercise and flood log distinct. |
| Bread | At loaf 10 require f_ghostloaf, then remove one and teach hush. At 20 return the complaint for two loaves and 15 coin. Neither ghost speaks directly to the other. |
| Turnips | Respect the chosen Nessa outcome. Only her actual host offers thanks. Tam Reed uses tam, Quiet Tam uses qtam. Ada of Hollin is distinct from Halwick’s proposed Mrs Burdock. |
| Farms | Five gravebloom for Granny. Keep charm completion at Pell. Distinguish the existing 20-coin piglet purchase from unauthorised removal. Do not add a second reward or bypass the existing Bristle encounter. |
| Water | Haskett counts as warned at the rubbing handoff. Allow remaining warnings during stages 10 and 20. Preserve separate bell, boat and dyke endings and current gates. Retire stale prompts after commitment. Keep the current keys aldous, maren and thorne until cross-batch identity mapping is settled. |
| Flood memories | Assign only the selected town history. Keep all four accounts separate. The school arithmetic exchange is optional background. Do not date the flood year as ’61 without separate calendar confirmation. |

Use the [flood logic](https://github.com/Lingsch/games/blob/91edf98ca7d5157669fda29e47899c058a6b4d4c/wayfarer/js/lines.js) when mapping outcomes. Additional dialogue requiring consent, heard news, remembered object positions, loans, drills or return visits stays pending until Gameplay has a reliable state for it. Keep the original fallback if a character is absent. No production deployment is included.
