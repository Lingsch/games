# Wayfarer: the soundtrack engine

Every piece of Wayfarer's music is written here as a score in Python and played by instruments synthesized in this
folder. Nothing is recorded or downloaded: strings are bowed and plucked models, winds are breath-and-tone models, the
choir is formant voices, drums are struck membranes, and the rooms are made reverbs.

## The music

* **The Call**: the motif in every piece. Up a fourth, up a sixth, a step down (A, D, B, A in D major). Each land
  plays it in its own mode: D major (the main theme), D Dorian (the Salt Coast), G pentatonic (the Thornwild), G major
  (the Vale), A minor with a flat sixth (the Red Reach), D Phrygian dominant (the Cinderlands).
* **Pieces** (`pieces/`): `main_theme`, `vale`, `salt_coast`, `thornwild`, `red_reach`, `cinderlands`, `vale_fallen`,
  `stings` (victory, quest, level), `battles` (one loop per land), `dungeons` (one per land), `sea` (the open sea and
  three shanties).
* **The Far Lands** (`pieces/far_*.py`, built on `pieces/farlib.py`): one piece for each of the 24 kinds of far land and
  the Makers' ground, grouped by the home land each is most like (`far_vale`, `far_north`, `far_west`, `far_south`,
  `far_east`). They share one shape so the set hangs together: an opening Call, the tune, the tune with company, a
  contrasting middle, everyone, and a close where the Call returns. Each has its own key, metre, instruments and beat:
  F major for the Golden Shires, C Lydian for the Elder Woods, E major for the Sky Reaches, B flat for the Dreaming,
  C minor for the Fallen Empire, B minor for the Frozen Marches, D minor for the Storm Coasts, A Dorian for the Drowned
  Isles, C major for the Bright Sea, A major for the Horse Plains, E Phrygian dominant for the Sand Kingdoms, G
  Mixolydian for the Canyon Frontier, F sharp minor for the Machine Wastes, A Mixolydian for the Thousand Markets, E
  major for the Makers, D Dorian for the Deep Jungle, F major for the River Empires, G minor for the Fen Country, G major
  for the Honey Kingdoms, E Phrygian in 7/8 for the Fire Lands, E flat for the High Peaks, F minor for Giant Country,
  C sharp minor for the Bones of the Gods, B flat minor for the Under-Realms and D minor for the Dead Marches.
* **The bands** (`pieces/taverns.py`): eleven dances and airs, played by three instruments each and dry enough to be heard
  as people in a room. Two or three for each home land's kit: fiddle, lute and drum in the Vale (The Wrong Cat, Halwick
  Fair, Lantern Road), squeezebox, fiddle and drum in the north, mandolin, mouth-organ and drum in the west,
  pan-pipes, thumb-piano and hand drum in the south, whistle, small harp and drum in the Cinderlands. The argument
  `solo` gives the Vale's three for one fiddle (Jory at the fair, minstrels in a square). `js/minstrel.js` needs the
  beats to a minute of each (its table `T`), so that hands and feet keep time.
* **Held towns** (`pieces/held.py`): what a town sounds like while one of the four ruins holds it, day and night: The
  Fleet That Did Not Go Home (the Dead Fleet), Wound by the Clock (the Combine), What Has Grown Here (the Overgrowth),
  Sung to the Shell (the Brood).
* **Later** (`pieces/later.py`): `stand` (The Stand) for a fight over a whole town, `table` (The Table) for the makers' table,
  `stead` (Four Stakes) for a homestead of your own, day and night.
* **Night versions** come from the same score: fewer parts, a little slower and softer (`P.night(keep=[...])`).

## Rebuilding

    gcc -O3 -march=native -ffast-math -shared -fPIC -o libcdsp.so cdsp.c -lm
    pip install numpy scipy soundfile pyloudnorm      # and ffmpeg on the path
    python3 pieces/vale.py                              # writes out/vale.wav and out/vale_night.wav
    python3 pieces/far_north.py frost storm             # Far Lands pieces, by zone id
    python3 export.py                                   # encodes to wayfarer/music/*.m4a and writes js/musiclist.js

The scripts expect to live in `/home/claude/music` (the paths at the top of each file); change them to run elsewhere.

## Files

* `cdsp.c`: the hot loops in C (plucked strings, filters, compressor and limiter followers).
* `core.py`: oscillators, envelopes, filters, body and room impulse responses, mixing, loudness.
* `inst.py`: the instruments (whistles, fiddle and string sections, harp, mandolin, guitar, accordion, choir, horns,
  marimba, bells, drums, textures).
* `score.py`: the score language (`P.mel('lead', B(3), "D5/1 E5/.5 ...")`, chords, arpeggios, bass lines, drum
  grids), the mix (per-part loudness, reverb, house EQ, dynamics, master compressor and limiter) and rendering.
* `export.py`: which rendered piece becomes which game track.
* `t_*.py`: the checks used instead of ears: held semitone clashes between parts (`t_clash.py`, and `t_clash2.py`
  with the parts named), octave balance
  (`t_ltas.py`), loudness over time (`t_dyn.py`), the loudest melody line (`t_melo.py`), instrument brightness
  (`t_cent.py`), spectrograms (`t_spec.py`).

## In the game

`wayfarer/js/music.js` plays the pieces: each land's piece once, then one to three minutes of quiet; night versions
at night and (softly) indoors; the dungeon piece below ground; battle loops in fights, then the victory sting; the
sea music and shanties in turn on a boat. Each far land plays `far_<zone>.m4a` (the Makers' ground `far_makers.m4a`),
with battle and dungeon music from the home land it is most like. `js/minstrel.js` says when somebody is playing in
earshot; `music.js` then plays that piece from the place it has got to, softly and without its top when it comes through a
wall. Held towns, the table and the homestead have their own pieces wherever they lie.
