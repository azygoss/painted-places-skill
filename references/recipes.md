# Recipes

Short forms of what the finished scenes do. Open the named scene for the full version.

## Ground with a torn edge (all outdoor scenes)
```js
const edge=p=>{const a=Math.atan2(p[2]/3.8,p[0]/5),r=Math.hypot(p[0]/5,p[2]/3.8);
  return(.985+.04*Math.sin(3*a+1)+.03*Math.sin(5*a+2)+.05*(fbm(Math.cos(a)*3+5,Math.sin(a)*3+2,3,3)-.5)*2-r)*4};
w.patch((u,v)=>{const x=mix(-5.5,5.5,u),z=mix(-4.5,4.3,v);return[x,H(x,z),z]},{nu:100,nv:80,flip:true,mask:edge,coats:COATS.broad,mat:ground});
```
Different angle phases for each scene. Use the same `edge` to keep props inside: `if(edge([x,0,z])<.2)continue`.
Paths, grass, bare rock are colours mixed in `ground` with `ss()` borders, not separate meshes.

## Cloth that fills with air (`valley`)
Model it full. In `deform` flatten by `f` = 0..1: `y *= mix(.085,1.,f)`, wrinkles times `(1-f)^2` from sines of angle and radius, normals disturbed by the same sines, a side sway times `f*(1-f)`. Hide the under half while flat (`live` with `s.n.y<0`). Then lift.

## Light as the thing you move (`lighthouse`)
Function `beam(p)`: angle between `p` and the beam around the lamp, soft border, fading with distance. In `tone` compute a night colour and a day colour of the same stroke and mix by `beam`. Add 100 long dry strokes with alpha 0.04 to 0.08 as the visible shaft, on a `part` that turns with the lamp. The border runs through whole strokes, so it looks painted by itself.

## Wiping (`glasshouse`)
The mist is a layer of strokes on the panes, `mesh:false`, drawn after the inside, cover 1.6 so nothing shines through. The finger's trail (picture coordinates and time) goes to `uTr`. `live` returns 1 minus the distance test to the trail. Add drips: thin vertical lines under every second trail point that lengthen with `uT - time`. Tint the mist with what lies behind through `uCol`: that is what makes it look like glass. The live page fills the same trail from the pointer via `trailAt`.

## Water that mirrors the place (`lighthouse`, `canal`, the puddle in `glasshouse`)
Set `level` to its height, give the surface its own `kind`, horizontal strokes with small angle jitter, `cast:false`. In `tone`: `vec4 r=texture(uRef,s.uv+small noise)`, mix 0.35 to 0.65 of it into the water colour where `r.a>.5`, add sparse bright strokes where a fast noise is above 0.8. Colour lies in patches (slow noise), not in stripes.

## Hinge (`library`)
Build the thing closed, `both:true` on every face, one `part`. `M.about(hinge, M.ry(angle))`. Decide the turning side from the camera: the opened leaf must not stand between eye and doorway. Check with the sight line from the hole to the eye.

## Light through a doorway (`library`)
In `tone`: line from lamp to `p`, where does it cross the wall plane, is that point inside the hole? Soft borders, times how far the door is open. A second test against the door leaf gives its shadow. Costs four lines and sells the whole scene.

## Two parts linked by a chain (`canal`)
Both parts turn by the same angle about their own pivots and stay parallel. The chain is strokes of one `kind`, `e.x` 0..1 along it, whose ends `deform` computes from the angle: the line can never come off.

## A wave of growth that follows something (`canal`)
`bloom(x, random) = smoothstep(0.,1.2, front - x + .5*random)` with `front` moving over the scene. Use it for height in `deform` and colour in `tone` (bud colour to flower colour). Stems exist from the start, so the change is colour running through a field.

## Animals
- Whale: `patch` over (angle, length) along a bent centre line, belly by angle, grooves by `sin(angle*15)`; `cut` below water; put the eye on the skin with the same formula as the body, a little outside (`*1.02`).
- Cat, ducks, parrot: two or three blobs with `size:.6-.8`, tail as `tube`, face as strokes with raised `tol` so the body does not swallow them.
- Butterflies, rain, dust, spray: strokes around the origin and a `kind` that places them by `fract(uT*speed+e.x)`; fade both ends in `live`.

## Buildings
- Wall colour from `mat` with three close tones, `solid` strokes in the first coat for brick, single brick strokes only on the nearest low wall.
- Windows: a small dark quad with a diagonal lighter tone, then white strokes for frame and sill, shutters as single wide strokes.
- Gables: `patch` with a width function of `v`, white strokes along the edge, roof slopes lower than the gable. Vary height, width and gable from house to house.
- Interior: two walls, floor of separate boards, `mask` on the free ends. A window in the sun-side wall throws a real patch of sun because walls cast shadows.
- Books: 300 small quads with random height, width and depth, gold strokes across the backs of half of them, a few vases, one book in a colour used nowhere else.

## Plants
- Trees: `tube` + three or four `leaves` lumps, group with `sort:true, cast:true`.
- Large leaves: bent `patch`, `both:true`, light rib colour near `v=.5`, strokes slanting away from the rib.
- Palm: strokes left and right along a curved rib. Rows of crops: `tuft` with thick short blades.
- A dense background is many large-leaved lumps with cooler, darker colours behind the detailed plants.
