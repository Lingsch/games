WAYFARER ART PACKET
Build 12.1, 11 December 2026

Play: https://lingsch.github.io/games/wayfarer/

WHAT THIS IS
Everything you need to make better art for Wayfarer with another model (an image model, or a code-writing model),
and to bring it back into the game.

Every model in Wayfarer is built in code from simple shapes (boxes, cones, spheres, cylinders) with flat colours and
a cartoon light. There are no picture files in the game. The sheets in this packet are photographs of every model,
taken in the game itself, numbered.

WHAT'S IN IT
  00 START HERE.txt        this file
  01 STYLE GUIDE.md        the look: what the game can draw, the peoples, each land's style, what Rod liked and didn't
  02 PROMPTS.md            ready-to-paste prompts for each sheet, and for whole new things
  03 BRINGING IT BACK.md   how to get a redesign into the game
  04 NOT ON THE SHEETS.md  art the sheets don't show yet (Far Lands towns, props, interiors, icons)
  sheets/                  the photo sheets (PNG) and a numbered name list for each group
  code/                    the files that build the models, for a code-writing model

THE QUICK WAY
1. Pick a sheet in sheets/ (say wayfarer-creatures-02.png).
2. Open 02 PROMPTS.md, copy the prompt for that group, fill in the numbers you want changed.
3. Paste the prompt and the sheet into the image model.
4. When you like a result, bring the picture to Claude and say: "Rebuild numbers 21 to 28 from creatures sheet 2 in
   code to match this." (03 BRINGING IT BACK.md has the wording.)

THE RULE THAT DOESN'T CHANGE
All art in the game is made in code. A picture from another model is a design to copy, never a file the game loads.

MAKING THE SHEETS AGAIN
python3 -I wayfarer-dev/gallery/gallery.py peoples townsfolk foes creatures buildings
(GPORT=9005 to change the port). PNGs go to /home/claude/art-sheets.
