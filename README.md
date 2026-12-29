# painted-places-skill

A skill for coding agents that makes **painted places**: small worlds on cream paper, built in the browser from tens of thousands of real 3D brushstrokes, where one touch of a fingertip works a material and uncovers something hidden.

![Five painted places](docs/places.webp)

| place | gesture | what appears |
|---|---|---|
| valley of stone chimneys | lift the cloth lying in the grass | it fills with air: balloons, and the morning |
| lighthouse at night | turn the lamp | a whale and her calf |
| glasshouse in the rain | wipe the mist off the panes | a jungle with a parrot |
| old library | pull the red book | the shelf is a door to an observatory |
| canal | pull the rope | the bridge rises, a barge passes, tulips open behind it |

All places are invented. Everything is generated in code: no images, models, fonts or libraries.

## What is inside

- `SKILL.md`: when to use it, the way of working, the checklist
- `references/`: finding ideas, the look with measured numbers, the engine, recipes, film and sound, pitfalls
- `assets/project/`: the engine (WebGL2), the five places, a template, tools for stills, film, sound and checks
- `scripts/new-project.sh`: starts a working project from them

## Install

```
git clone https://github.com/azygoss/painted-places-skill ~/.claude/skills/painted-places
```

Then ask for a painted place, for example: "make a painted place where ice breaks open", or "bu tarzda yeni bir mekan yap".

## Without an agent

```
bash scripts/new-project.sh my-places && cd my-places
npm i playwright && npx playwright install chromium
node tools/build.mjs                                   # painted-places.html: open it, drag, tap for the next place
node tools/stills.mjs out/s _template 1,3.5,7 1080     # pictures of one scene
```

Needs Node 20 or newer, ffmpeg, and Python with numpy for the checks and the sound mix. A graphics card is not needed for the tools: without one, a 1440 picture took about 0.6 s on 8 cores.
