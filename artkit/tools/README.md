# Test tools for the art layer
Small scripts the art session used to check its work. They are kept here so a new chat does not have to write them again.
They expect the repo cloned at `/home/claude/games`, pictures written to `/home/claude/shots`, Chrome at `/usr/bin/google-chrome`,
and a local server: `cd /home/claude/games && python3 -m http.server 8770`. Copy this folder somewhere outside the repo, run
`npm install` there (puppeteer-core), and run the scripts from that copy. Most were written for the Single-Player MMO (`/mmo/`);
change the address to `/stars/` for Stars Beneath and expect to adjust them where the two games differ.

- `sheetre.sh "<regex on sample names>" <per row> <outname> [size] [yaw]`: a picture sheet of the sample models whose names match
  (the samples page is `artkit/samples/beasts/`). Uses `takeshot2.mjs`.
- `bakeall.mjs`: builds every sample model and reports any that fail.
- `scenegame.mjs <zones>`: walks the game's lands with the art on, counts the scenery hooks called, switches the art off and on.
- `groundtest.mjs <zones>`: close pictures of the ground in lands and dungeons.
- `gamegear.mjs`, `gearall.mjs`: gear on the hero and companions in the game; every gear set builds.
- `iconcheck.mjs`, `iconshare.mjs`, `abilnow.mjs`: ability counts, pictographs that are shared, types.
- `nightshot.mjs <zones>`: pictures at night, for glow that blooms.
- `audit.mjs`, `stars_build.py`: the asset count of 27 November (old; run a fresh one).
