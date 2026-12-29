# Engine

Files, joined by `tools/build.mjs` into one HTML page: `math.js` (noise, vectors, matrices, `Camera`), `gl.js` (brush sheet), `world.js` (builders), `render.js` (passes), `play.js` (timing, film, sweep), `page.html`. Scenes in `scenes/*.js`, their order in `scenes/order.json`.

## How a picture is made

1. At load a scene's `build(w)` runs once. Patches produce a hidden mesh and strokes. Nothing is built later.
2. Each picture: shadow map from the sun -> (mirror picture, if `level` is set) -> depth and flat underpainting of the mesh -> **one light value per stroke**, computed in a texture with one texel per stroke -> all strokes drawn in group order, cut by the mesh depth -> paper, finger.
3. Hidden strokes get alpha 0 in step 2 and cost almost nothing.

So the mesh decides depth and shadow, strokes decide what you see. A stroke without a mesh under it (grass, rope, sparks) is fine; a mesh without strokes looks like flat computer graphics.

## A scene

```js
place({
  id:'mill', seed:4, dur:8.2,              // seconds on stage in the film
  cam:Camera({el:33,az:-8,dist:27,target:[0,1.4,0],half:5.4}),  // half = half the picture width in units
  sun:[-.8,.5,.3],                          // direction towards the sun
  reach:7.4, focus:[0,1,0],                 // what the shadow map covers
  soft:.005, relief:.15,                    // shadow softness, brush relief
  level:0,                                  // optional: height of a mirroring surface
  path:[[x,y],...],                         // finger path in picture coordinates -1..1, y up; null for free wiping
  open:t=>ss5(1.9,5,t),                     // film: how far the gesture is at second t
  finger(t){return{x,y,a,press}},           // film: a = visibility
  state(t,open,live){return{p:[[..4],..],parts:{1:M...},sun,trail}},
  glsl, cut, live, tone,                    // shader hooks, all optional
  build(w){...}
})
```
`p` gives up to 8 vec4 as `uP[]` in the shaders. `parts` gives matrices for part 1..23. `trail` up to 48 points `[x,y,time,1]`. In the page `open` follows the drag along `path` and falls back when the finger lifts.

Get the path from the moving thing itself, so the finger stays on it: compute the 3D point for several values of `open` and use `cam.project(p)` (see `library`, `canal`).

## Builders (`w.`)

All positions are in units; y is up, z towards the viewer. Everything returns `w`.

| call | makes |
|---|---|
| `group(name, order, {sort, cast})` | starts a group. Groups are drawn far to near by their mean distance; a number forces the place (low = first). `sort` orders strokes inside by distance (foliage). `cast` lets strokes throw shadows (leaves, grass) |
| `patch(f, o)` | the base of all: `f(u,v)->[x,y,z]` |
| `quad(a,b,c,d,o)` | flat piece, corners counter-clockwise from lower left as seen from its front |
| `box(baseCentre,[w,h,d],o)` | `faces:'xXYzZ'` picks sides, `taper`, `bottom`; per side options like `Z:{dir:'v'}` |
| `beam(a,b,w,o)` | square bar, clean edges; `h` for a flat one |
| `lathe(c,[[r,y],...],o)` | turned form; `wob(angle,y)`, `lean:[dx,dz]`, `sx`, `sz` |
| `blob(c,r|[x,y,z],o)` | soft lump, `rough` |
| `rock(c,r,o)` | angular stone, `seed`; open underneath, `closed:true` if it rolls or is lifted |
| `tube(points,r|fn,o)` | round bar along points |
| `leaves([[x,y,z,r],...],o)` | foliage: `size`, `density`, `cols` dark to light, `dark`, `flat`, `dir`, `fat` |
| `tuft(x,y,z,o)` | blades: `h n r w cols lean` |
| `stroke(a,b,halfWidth,colour,o)` | one free stroke: `br`, `n`, `mid`, `shade`, `a`, `glow`, `tol` |
| `at(matrix,w=>{...})`, `push`, `pop` | a local frame, e.g. `M.all(M.t(x,0,z),M.ry(a))` |

Stroke widths in `stroke` are half widths in units; in `coats` they are in 1/1080 of the picture. `w.W` is one such pixel in units.

### Patch options

`nu nv` cells; `mat`; `dir` `'u' | 'v' | (p,n,u,v,R)=>vector`; `coats` (`COATS.broad normal fine small bar`, or `[[length, halfWidth, cover, brush, angleJitter, alpha], ...]`); `size`, `cover` multipliers; `mask(p)` cut where negative, dry strokes near 0; `keep(p,n,u,v)` probability; `over` overhang in pixels; `wrap` for closed u; `out` a point inside, so normals point away from it; `flip`; `both` paint both sides (**needed for anything that turns or is thin**); `part`, `kind`, `e`; `mesh:false`, `cast:false`, `paint:false`; `tol` extra depth tolerance.

### Colours

`mat(lit, shade?, {scale, j, seed})` mixes a list of colours by slow noise. For patterns write the function yourself: `(p,n,u,v,R)=>[litRGB, shadeRGB, glow?]`, always through `jit(colour,R,amount)`. `glow` 1 ignores light (lamps, windows).

Brushes: `bristle` normal, `solid` straight and full, `taper` leaf or blade, `dry` broken, `round` dab.

## Movement

- **Rigid**: give a patch `part:3` and return `parts:{3: matrix}`. Turning about a point: `M.about(p, M.ry(a))`. Matrices go parent first: `M.all(a,b)` applies b first.
- **Breeze**: `kind:1`, `e:[phase, amount, footY, height]`. `leaves` and `tuft` do it by themselves.
- **Your own**: `kind` 2 and up run through `void deform(inout vec3 p, inout vec3 n, int k, vec4 e)` in the `glsl` hook. It moves mesh, shadow and stroke ends alike, so strokes stretch and turn with the surface.

## Hooks (GLSL ES 3.0 strings)

Everywhere: `uT` time, `uOpen`, `uP[8]`, `uM[24]`, `uSun`, `uTr[48]`, `uTn`, `noi(vec2)`, `h1(float)`, `TAU`.

- `glsl`: `deform()` plus your own functions. If you write `glsl` at all, `deform` must exist.
- `tone`: `vec3 tone(Surf s)` returns the stroke's colour. `Surf{p,n,lit,shade,sh,ao,glow,e,kind,uv,seed}`. `basic(s, sunColour, highlight)` is the default daylight. `uRef` is the mirror picture at `s.uv`. Inside `#ifdef BEHIND` (strokes only) `uCol` holds the flat colours of what lies behind.
- `live`: `float live(Surf s)` alpha 0..1 per stroke: things that appear, thin out, are wiped away.
- `cut`: `bool cut(vec3 p, int kind)` removes mesh and strokes, e.g. the part of a whale below the water.

`tone` runs for the mesh too, so it must not depend on strokes only. A `//` comment inside a one-line statement swallows the rest: keep comments on their own lines.

## Tools

- `node tools/stills.mjs <folder> <scene|film> <times> [size] [open]`: a scene builds alone in 3 to 5 s, further pictures take under 1.2 s without a graphics card.
- `node tools/build.mjs [out] [scenes]`; `node tools/film.mjs`; `python3 tools/check.py`; `python3 tools/mix.py`; `tools/encode.sh`.
- Needs Node, Playwright's Chromium and ffmpeg; Python with numpy for check and mix. `PWPATH`, `CHROME` point to other places, `GPU=1` uses a real card on Linux (macOS and Windows always do), `TH=3` limits threads, `SS=1.5` finer supersampling.

## Size

25,000 to 92,000 strokes and 20,000 to 66,000 triangles per scene here. More strokes do not make it better; better placed ones do.
