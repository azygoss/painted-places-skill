# Film and sound

## Timing

Every place has `dur` seconds (8 to 8.6 works for a set of five; a film about a single place may take 12 to 20). At the start of each, during `SWEEP` = 1.25 s, the finger crosses the picture and lays the new place over the old one: strokes of the old one shorten to nothing, strokes of the new one grow, with a strip of paper between them. The last place is swept away by the first, so the film is a closed loop. `FILM_AT0` = 1.6 makes it begin on a finished picture, which also is the preview image.

Inside a place: until 1.25 sweep, 1.3 to 1.9 finger arrives, 1.9 to 5.0 gesture, finger leaves by 6, rest until `dur`. Keep the last 2 s calm; the result must be enjoyed before it goes.

## Drawing it

```
node tools/build.mjs
node tools/film.mjs out/prev 540 4 2 6           # every 6th picture, about 2 min
ffmpeg -pattern_type glob -i 'out/prev/f*.png' -vf "select='not(mod(n,10))',scale=300:-1,tile=7x6" -fps_mode vfr -frames:v 1 out/sheet.png
node tools/film.mjs out/film 1440 4 2            # all pictures, about 26 min on 8 cores without a graphics card for 41 s at 60 fps
python3 tools/check.py out/film                  # jumps and the loop join
tools/encode.sh out/film out/sound.wav film.mp4
```
Pictures are numbered files and existing ones are skipped. After a repair delete only the numbers it touches and run again. Do not edit `painted-places.html` while a film is being drawn: browsers load it at the start, but a second run would mix versions.

`check.py` compares each picture with the middle of its neighbours. The travelling finger gives high block values, spread over many pictures at its own position; a real fault is a single number far above its neighbours, elsewhere in the picture. Then look at pictures from every place at full size: scripts do not see ugliness.

## Sound

The films that inspired this look carry quiet sounds of the place and no music: -20 to -27 LUFS over the whole film. Do the same unless the user asks for music.

- One bed per place (birds, sea, rain, a clock, water), 1 s fades that overlap the sweep.
- Two to four small sounds for what is seen: the burner, a splash when the whale comes up, latch and hinge, rope. 10 dB or more under what feels normal for effects.
- A soft cloth swish for the sweep.
- A thing you have no true sound for stays silent. A wrong sound is worse than none.

`scenes/sound.json` holds beds `[file,start,end,dB]` and hits `[file,time,dB,pan]` in film seconds. `python3 tools/mix.py <sounds> scenes/sound.json out/sound.wav` lays them on the closed loop, so tails run over the join. `scenes/sounds.txt` lists the file names with a description of each sound. Any WAV files with those names work; take recordings you may publish (CC0 is simplest). If the `earshot` command is there, `tools/sounds.sh <folder>` makes them all. Measure loudness with `ffmpeg -i out/sound.wav -af ebur128 -f null -` per place; keep places within about 7 LU of each other.
