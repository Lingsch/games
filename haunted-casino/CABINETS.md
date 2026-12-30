# Dead Man’s Luck cabinet direction

Use the moving hardware to tell players what a machine does before they read its name. A player standing in the aisle should find the same device when they take the seat. Test the silhouette in grayscale, cover the nameplate, then check that the aim and the result are legible on a phone.

## What ships in 0.16

Bone Orchard (#002), Grave Shift (#003) and Night Deposit (#004) have new castings in the hall, working mechanisms at the chair, individual control panels and sounds. The remaining rows describe the next art passes. Later installations of these families still use their existing artwork.

| Family | What you see across the room | What you work at the seat | How a win lands |
| --- | --- | --- | --- |
| Pachinko | A thin tower framed by gilded skeletons and branches | A five-position spring launch and a forest of pins | The ball drops into the skull gate and the brass pins light down the board. |
| Medal pusher | A low, broad staircase of coins under a brain in glass | Five chutes above moving shelves and an open tray | Stacks tip over the lip. Listen for the last coin. |
| Prize wheel | A disc suspended from a bat on a fluted pedestal | Select the prize sector and pull the ruby lever or press Spin | The ratchet slows, the pointer settles and the rim lights chase the winning wedge. |
| Classic reels | A rounded cast iron head with a long right arm | A lever and three physical drums | The winning symbols stay lined up under the lit payline. |
| Clock spinner | Two offset clock towers sharing a pendulum | Set the minute hand against a fixed mark | Both hands meet and the bell hammer falls. |
| Bubble craps | A glass dome with two large tumbling dice | Set the point on an apron with a sliding brass marker | The dice settle and the chosen point rises from the apron. |
| Lotería | A fan of painted cards above a shuttered dealer window | Select a picture from the exposed cards | The caller turns the matching card and stamps it. |
| Gridiron | A short, deep stadium with forked goal posts | Choose a running lane from the sideline | The runner crosses the line and the scoreboard flips. |
| Video reels | A wide bank of inset tubes with a ribbed hood | Set the row with a vertical rocker | The payline lights from left to right and holds on the paying symbols. |
| Claw | A tall glass vitrine with an overhead gantry | Position the claw over the prize | The claw carries its catch to a hinged trapdoor. |
| Pachislot | Three barrel drums above a projecting button rail | Set the stop order on the rail | Three separate brakes snap home in sequence. |
| Fruit machine | A squat enamel fruit crate with a nudge rail | Choose the fruit to hold | The last moving drum nudges into place beside the held fruit. |
| Hold and spin | Nine deep circular sockets behind a vault door | Pick a socket on the locking plate | A brass collar closes on each held coin through the final respin. |
| Roulette | A horizontal bowl on a scroll-footed table | Slide a marker around the numbered betting rail | The ball rattles into its pocket and the matching number rises. |
| Ladder | A narrow pair of rails topped by a pulley | Align the safety hook with a rung | The hook catches and a weight drops on the opposite side. |
| Pinball | A tilted playfield with an upright score box | Choose a launch ramp on the sloping apron | A ball strikes the ramp switch and the score drums advance. |

For a second installation, change the body outline, a moving part and the controls to fit the wing. For example, a reel machine in the Black Archive can pull a paper strip under a brass magnifier. A Midnight Revue reel can open a velvet curtain on its payline.

## Implementation and checks

- Keep bets, odds, goals, outcomes and receipts in the existing game code. A drawing takes the chosen stop and elapsed time. Reloading or replaying must add no money and advance no random draw.
- Use the same geometry and textures for the WebGL and software views. A taller canopy needs a matching tap target. Keep the existing approaches and walking paths clear.
- Use a visible selection marker and separate target text. Retain touch, keyboard, sound-off and reduced-motion controls. A win must show its exact dollar total until the player chooses to leave. Separate the machine payout, bonus, pot and final balance.
- Open [Cabinet check](cabinet-check.html) in one tab. Five different players each identify three unlabelled machines in random order and read three sample wins. Pass the device between players. The tab keeps scores only. The target is four players identifying all three, with all fifteen dollar amounts read correctly.
- Return to [the practice Lobby](./?v=160&trial=1&floor=1). Check the same machines from the aisle and the seat. Play them in all six orders. The king stays locked until the third ordinary jackpot.
