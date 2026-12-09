# texgen

Procedural textures from a node graph, in the spirit of Material Maker: noise, cells, bricks, checker,
math, mix, warp and tile nodes that each give a value in 0..1 over the unit square; bakes that tile
seamlessly; and helpers that turn a height grid into a normal map, a color ramp and a packed occlusion,
roughness and metal map. Presets: bricks, rock, planks. CPU only. Built from `texgen.gold`; tested by
`hc/test/texgen/texgen_test.gold` (run by `ci.sh`).

## Bars

* **G1 graph.** Constant, coordinate, add, mix and missing-node results.
* **G2 noise.** Values in 0..1, varied, and matching across both seams within 0.02.
* **G3 cells and bricks.** Seamless cells; mortar share between 15% and 35%; odd rows offset by half a brick.
* **G4 bakes.** Same graph bakes the same bytes; flat height gives a flat normal map; ramp and cavity exact.
* **G5 material set.** Albedo, normal and packed maps at full size, roughness and metal bytes exact.
