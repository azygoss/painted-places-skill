# Painted Places

<p align="center"><img src="docs/places.webp" width="640" alt="Five small painted worlds on cream paper follow each other. A pale fingertip touches each one and something hidden appears."></p>

A skill for Claude Code that builds small painted worlds on cream paper. Each one is real 3D, made of tens of thousands of brushstrokes. One touch of a fingertip works a real material, and that uncovers what the place was hiding.

Ask for a place, and you get a scene you can work by hand in the browser and a film that loops without a cut.

## Try it

Open [`demo/painted-places.html`](demo/painted-places.html) here on GitHub, press the download button, then double-click the file. It is one 120 KB page that works offline. Drag to work a place, tap for the next one.

The [41 second film with sound](https://github.com/azygoss/painted-places-skill/releases/latest/download/painted-places.mp4) is 1440 × 1440 at 60 frames per second.

## The five places

| Touch | Before and after |
|---|---|
| **Valley.** Lift the cloth in the grass. It fills with air and carries the morning up. | ![A valley of stone chimneys at dawn with cloth lying in the grass, then five balloons in warm light.](docs/valley.webp) |
| **Lighthouse.** Turn the lamp. A whale and her calf are there. | ![A lighthouse on a dark sea, then its beam rests on a whale and a calf.](docs/lighthouse.webp) |
| **Glasshouse.** Wipe the mist off the panes. A jungle grows inside. | ![A glasshouse with misted panes, then clear panes with palms, flowers and a red parrot.](docs/glasshouse.webp) |
| **Library.** Pull the red book. The shelf is a door. | ![A library with a wall of books, then one shelf stands open and golden light falls from an observatory.](docs/library.webp) |
| **Canal.** Pull the rope. The bridge lifts, a barge passes, and tulips open behind it. | ![A canal with a white drawbridge and green rows, then the bridge is up and the tulips bloom.](docs/canal.webp) |

## Install

```
git clone https://github.com/azygoss/painted-places-skill ~/.claude/skills/painted-places
```

Start Claude Code again and ask, for example:

- "Make a painted place where the ice of a small harbour breaks open."
- "Make a loop video of three painted places. Choose them yourself."
- "Bu tarzda yeni bir mekân yap."

The tools need Node 20.11 or newer, [ffmpeg](https://ffmpeg.org) and Playwright with its Chromium. The checks and the sound mix also need Python with numpy.

## Use it without an agent

```
bash ~/.claude/skills/painted-places/scripts/new-project.sh my-places
cd my-places
npm i playwright
npx playwright install chromium
node tools/build.mjs                                  # writes painted-places.html
node tools/stills.mjs out/s _template 1,3.5,7 1080    # pictures of one scene
```

Copy `scenes/_template.js`, a stone that rolls off a lit hollow, and change it piece by piece. [`references/engine.md`](references/engine.md) explains every call.

## What is inside

| | |
|---|---|
| [`SKILL.md`](SKILL.md) | The way of working and a checklist for every picture |
| [`references/ideas.md`](references/ideas.md) | How to find a place: material, gesture, secret |
| [`references/style.md`](references/style.md) | The look, with measured numbers |
| [`references/engine.md`](references/engine.md) | The engine: builders, movement, shader hooks |
| [`references/recipes.md`](references/recipes.md) | Cloth, light, mist, water, hinges, animals, buildings, plants |
| [`references/film-and-sound.md`](references/film-and-sound.md) | Timing, rendering, sound |
| [`references/pitfalls.md`](references/pitfalls.md) | What goes wrong and how to cure it |
| [`assets/project`](assets/project) | The WebGL2 engine, the five scenes, the template and the tools |

## How it works

Every surface has a hidden mesh and a layer of strokes. The mesh only decides depth and shadow. Each stroke has one colour and gets one value of light, so form comes from many flat strokes, as in gouache. When cloth swells or a door swings, the strokes move with it. All shapes and colours come from code: there are no image files, 3D models or libraries.

## Limits

- The places are invented.
- Tested on Linux with Chromium and software rendering. The tools have settings for macOS and Windows that have not been tried there, and speed on a real graphics card has not been measured.
- Without a graphics card, the 41 second film took about 26 minutes to render on 8 cores.
- Every new place needs its own movement, so expect a few rounds of looking and correcting.

## Credits

The look is inspired by short films of painted dioramas made by others. Their places are not copied here, and the skill tells the agent not to copy them.

The sounds in the film were made with a sound tool from CC0 recordings (public domain). The sound files are not in this repository.

## License

[MIT](LICENSE). Use it, change it and share it, also commercially. Keep the license text with copies of the code.

Made by [Berk](https://github.com/azygoss) with Claude.
