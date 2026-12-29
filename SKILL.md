---
name: painted-places
description: Builds small painted worlds for the browser and for film - one place per scene, made of tens of thousands of real 3D brushstrokes on cream paper with torn edges, seen from a high still camera, where one touch of a fingertip works a real material (cloth fills with air, a lamp turns, mist is wiped off glass, a shelf swings open, a bridge goes up) and uncovers something hidden. Comes with a complete engine (WebGL2, no libraries), five finished places to start from, a template, and tools for stills, a seamless 60 fps loop with sound, and checks. Use it whenever the user wants a painted diorama, a "painted world", a gouache or storybook place in 3D, a small scene on paper that opens by touch, "bu tarzda mekan yap", "boyama gibi 3D sahne", "fırça darbeli mekan", a loop video that shows several such places, another place in this series, or changes to one of these scenes, even when the skill is not named.
---

# Painted places

A painted place is a small piece of world lying on cream paper. It is real 3D: every mark is one flat-coloured brushstroke that sits on a surface, takes one value of light and moves with what it lies on. The camera never moves. A pale fingertip does one thing to one material, and that uncovers what the place was hiding.

Two halves decide whether it works, and both are needed:
1. **The idea**: material + gesture + secret. Without it you have a nice still.
2. **The paint**: strokes, not a filter over a render. Without it you have a cute low-poly scene.

## Read first

| when | file |
|---|---|
| always, before choosing places | `references/ideas.md`: how to find a place, what has been done already, a test for each idea |
| always, before building | `references/style.md`: composition, light, colour, edges, density, with measured numbers |
| while writing a scene | `references/engine.md`: every builder, option and hook |
| for a material or mechanism | `references/recipes.md`: code for cloth, light beams, mist, water, hinges, growth, creatures, foliage, houses, rooms |
| for the film and the sound | `references/film-and-sound.md` |
| when something looks wrong | `references/pitfalls.md`: symptom, cause, cure |

Finished scenes in `assets/project/scenes/` are the best teacher: `valley` (terrain, inflating cloth, changing sun), `lighthouse` (night, beam, reflecting sea, animals that surface), `glasshouse` (wiping, dense plants, glass, rain), `library` (interior, hinge, light through a doorway), `canal` (architecture, linked mechanism, moving boat, flowers opening in its wake). Read the one closest to yours in full.

## Workflow

1. **Start a project**: `bash <skill>/scripts/new-project.sh <folder>`. It copies engine, tools and scenes. In an existing project, add to it.
2. **Decide the places** with `ideas.md`. For a set, make them differ in material, direction of the gesture, light, palette and outline; write one line each: *place - material - gesture - secret - light*. Do not copy the references the user sends, nor the places listed as done.
3. **One scene, one file** in `scenes/`, starting from `scenes/_template.js`. Build in this order and look after each step: ground and outline -> big masses -> light -> hidden thing -> gesture -> small life. Do not write all details blind.
4. **Look at stills**: `node tools/stills.mjs out/s <scene> 1,3.5,7 1080`. Open the pictures and look: at the start, in the middle of the gesture, at the end. Expect three or four rounds per scene. Judge with the list below.
5. **Preview the motion**: `node tools/film.mjs out/prev 540 4 2 6`, then a contact sheet. Check that every place reads at thumbnail size.
6. **Film**: `node tools/film.mjs out/film 1440 4 2`, `python3 tools/check.py out/film`, sound, `tools/encode.sh`. See `film-and-sound.md`.
7. **Hand over** the film and the page (`painted-places.html`, one self-contained file: drag to work the place, tap for the next).

## Look at every still for this

- [ ] At 200 px wide you can still say what place it is and what changed between start and end.
- [ ] Paint covers about 90 % of the width and 35 to 53 % of the square; the paper around it is empty.
- [ ] The outer edge is torn by strokes, never a clean mesh line, never a circle.
- [ ] Sun from one side. Shadows are violet, blue or blue-green, never grey or black.
- [ ] Three stroke sizes are visible; strokes follow the form (round the tower, along the board, down the cliff).
- [ ] One accent colour is saved for the secret.
- [ ] Something small lives in the place (a cat, ducks, a watering can) and it is not the subject.
- [ ] The secret cannot be guessed from the first picture, but looks inevitable in the last.
- [ ] The fingertip touches the thing that moves, at the point where a hand would.
- [ ] Nothing is written in the picture: no title, no interface.

## Rules that hold the series together

- Paper `#F1EADB`, square picture, still camera with a slight perspective, no sky, no horizon, no ground outside the painted patch.
- One gesture per place. If you need a second one, it is another place.
- What moves obeys its material. Cloth wrinkles before it fills, a bridge deck and its beam stay parallel, a barge starts slowly. No magic dissolves inside a place (the sweep between places is the only one).
- Everything is a pure function of time `t` and `open` (0..1). No counters, no random numbers at draw time. That gives exact film frames, a clean loop and a live page from the same code.
- Everything is generated in code: no images, models, fonts or libraries.
