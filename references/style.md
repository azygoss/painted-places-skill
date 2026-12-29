# The look

Numbers marked (m) were measured on eight short films in this style by others and on the finished scenes here.

## The picture

- Square. Paper is flat cream with barely visible grain. Nothing on it but the place: no drop shadow, no vignette.
- Paint reaches from about 0.05 to 0.95 of the width and from 0.10-0.30 to 0.78-0.90 of the height (m). It fills 31 to 53 % of the square, mostly 41 to 47 % (m). It sits near the middle; a tall thing may rise well above.
- Outline: a lopsided ellipse, or an open room corner. Build it with an `edge(p)` function: ellipse radius + two or three slow sines + noise. Buildings, trees, a tail may break it.
- Camera: elevation 25 to 40 degrees (interiors 29, buildings 25-35, landscapes 33-36), turned -10 to +20 degrees so that boxes show two sides. Distance 27, so perspective is slight.

## Paint

- **One stroke, one colour, one light value.** No gradients inside a stroke. Form comes from many strokes that differ a little.
- Three or four coats: broad and long first, then middle, then short; a last coat of small marks at a tenth to a third of full cover. Underneath lies a flat underpainting so no paper shines through.
- Strokes follow what the hand would do: along boards, round towers, down cliffs, across water, up grass. Two directions at about 80/20 look painted; 50/50 at right angles looks woven.
- Colour jitter per stroke 0.03 to 0.05. Above 0.07 it becomes confetti; at 0 it becomes plastic.
- Relief (light on the bristle ridges) low: 0.10 to 0.15. More turns paint into embroidery or icing.
- Edges of things: strokes run over the edge by about 2 pixels of 1080, so outlines are soft but forms stay exact. Straight things (window bars, books) get long `solid` strokes and almost no overhang.
- Do not outline anything in black.

## Light

- One sun, 35 to 40 degrees high, from the left and a little in front. Front faces catch some of it; one side of everything is in shade.
- Every lit colour has a shade colour. Shade is not the lit colour made darker: it is cooler and shifted. Leave `shade` out and `mat()` makes one (about half the darkened colour, half violet-blue). For large areas choose it by hand: sand `#DDBB8C` -> `#978B9C`; grass `#A9A85C` -> `#65807A`; white wall `#EFE6D6` -> `#8C93B4`; brick `#B5654A` -> `#6C4A62`; wood `#A36B42` -> `#4F3346`.
- Median brightness of the paint is 0.53 to 0.86, darkest 5 % around 0.22 to 0.47, lightest 5 % 0.73 to 0.96 (m). Pure black and pure white do not occur.
- Median saturation 0.06 to 0.45 (m). Broad surfaces stay quiet; the secret and a few small things may be full of colour.
- Shadows of tall things across the ground tie the place together. Contact shadow (`ao`) does the rest.
- Night: do not multiply by grey. Multiply by a cool colour such as `(.47,.555,.76)` and add a little blue, keep moonlight on one side, and give the full day colours back where a lamp reaches.
- Interiors: the violet outdoor shade is too cold. Mix shade and lit by the direction of the surface, add lamps with falloff, let a window throw a real patch of sun.

## Things

- Everything is slightly wrong: towers lean, stones differ, boards have different lengths, shutters do not repeat exactly.
- Big, middle and small: one large mass, three to five middle things, many small ones. Put small things in groups with gaps between them, along paths and edges, not evenly.
- Tell who lives there: a ladder against the wall, a bicycle, papers on the desk, a boat tied to the jetty.
- Animals are built from two or three soft forms and a few strokes. The eye decides: large enough (radius about 5 px at 1080), dark, with one white dot.

## Movement

- Calm. About 1.2 s to look at the place, 3 to 3.5 s for the gesture, 2.5 to 3 s to enjoy the result.
- Ease in and out (`ss5`). The finger arrives, touches, pulls, rests, leaves.
- Things follow the hand late and one after another: `ss(start_i, start_i+.5, open)` with a different start for each.
- Always a little life: breeze in leaves, water drift, a swinging sign. Small: 0.01 to 0.03 units.
- The finger is a pale translucent disc with a light rim, 2.6 % of the half width in radius, without a hand or an arrow.
