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
* **Night versions** come from the same score: fewer parts, a little slower and softer (`P.night(keep=[...])`).

## Rebuilding

    gcc -O3 -march=native -ffast-math -shared -fPIC -o libcdsp.so cdsp.c -lm
    pip install numpy scipy soundfile pyloudnorm      # and ffmpeg on the path
    python3 pieces/vale.py                              # writes out/vale.wav and out/vale_night.wav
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
* `t_*.py`: the checks used instead of ears: held semitone clashes between parts (`t_clash.py`), octave balance
  (`t_ltas.py`), loudness over time (`t_dyn.py`), the loudest melody line (`t_melo.py`), instrument brightness
  (`t_cent.py`), spectrograms (`t_spec.py`).

## In the game

`wayfarer/js/music.js` plays the pieces: each land's piece once, then one to three minutes of quiet; night versions
at night and (softly) indoors; the dungeon piece below ground; battle loops in fights, then the victory sting; the
sea music and shanties in turn on a boat. Far Lands use the piece of the land they are most like until they have
their own (`far_<zone>.m4a`).
