# When something looks wrong

All of these happened while making the five places.

| what you see | cause | cure |
|---|---|---|
| surface looks woven or knitted | strokes in two crossing directions in equal parts, relief too high | 85/15 split, `relief` 0.10-0.15, longer first coat |
| thin bars look like icing | strokes wider than the bar | use `beam`: it fits stroke width to the bar |
| things look like plastic, no strokes | patch faces away: normal points inside, all strokes skipped | `flip`, or `out:[point inside]`, `both:true` for thin things |
| parts vanish when something turns | strokes were only laid on the sides seen at rest | `both:true` on every face of a moving part |
| big leaves are black | light falls on the back of a thin surface | already handled (normals are turned to the eye); if it returns, check your own `tone` |
| foliage is dark lumps | too few leaves, the inner lump shows | `density`, larger `size` |
| shadows and dusk are glaring violet | shade colour too saturated, then tinted again | shade by hand, tint near `(.90,.89,.99)` |
| night looks like blue plastic | tint too saturated | `(.47,.555,.76)`; let a lamp bring back warm colours |
| a pale wall disappears into the paper | lit colour equals paper | darker, cooler, or with foliage in front |
| eye or mouth missing on an animal | strokes lie just under the skin | compute the point with the body's formula, `*1.02`, `tol:.2` |
| gold lines shine through a wooden side | `tol` too generous | negative `tol` (-0.05) for marks inside furniture |
| a creature waiting under water sticks out of the picture's edge | nothing covers it there | `cut` hook for everything below the level |
| specks of the inside show through mist | too little cover, or leaves poke through the pane | `cover:1.6`, `tol:.35`, `cut` near the pane |
| puddle or rug broken into spots | it lies at the height of a coarse ground mesh | raise it by 0.02-0.05 |
| something is wiped before the finger comes | first trail point has time 0 | start the search at the time of the touch |
| roofs hide the gables | camera looks down, far ridge appears higher | ridge at 0.6 of gable height |
| a boat travels backwards | built with the bow to the left | turn the whole group with `push(M.about(..., M.ry(Math.PI)))` |
| brown pieces at the edge of the quay | a wall that faces away from the viewer was built facing him | leave out what cannot be seen |
| `mat` gives odd colours | an RGB array was passed as list of colours | pass hex strings, or write the colour function yourself |
| shader error after a small change | `deform` missing in `glsl`, integer/float mixed, `//` in the middle of a line | read the numbered source printed with the error |
| film is slow | other work on the machine, or vertices | `TH`, fewer strokes on hidden things, never larger than 1440 without need |

## Working method

- Change one scene at a time and look at three times: start, middle, end. Most faults show only in the middle.
- Look at pictures at full size at least once per scene. A contact sheet hides holes, a full picture hides weak composition.
- If a scene does not convince after two rounds of detail work, the light or the big shapes are wrong. Go back to them.
