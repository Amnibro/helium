# terrain

Heightfield landscapes in the spirit of Terrain3D: a grid of heights with bilinear lookup and normals,
sculpt brushes (raise, flatten, smooth), mass-keeping thermal erosion, seed-deterministic hydraulic
droplet erosion and optional virtual-pipe shallow water, level-of-detail patches with
skirts, a quadtree tile picker, texture layer weights (grass, rock, snow, sand), seed-stable foliage
scatter and ray hits. Fields load from `noise` or from 8-bit and 16-bit grayscale heightmaps. CPU
only. Built from `terrain.gold`; tested by `hc/test/terrain/terrain_test.gold` (run by `ci.sh`).

## Bars

* **T1 lookup.** Exact sample, bilinear midpoint, edge clamp, plane normal and slope.
* **T2 brushes.** Raise peaks at the amount and fades to the radius; flatten pulls to the center height; smooth lowers roughness.
* **T3 erosion.** 40 thermal passes keep the height sum within 1e-3 and lower the steepest step.
* **T4 patches.** Vertex and index counts with and without skirts, every triangle faces up, skirt drop exact.
* **T5 tiles.** Quadtree tiles cover the field exactly once, all the same quad count, finer near the eye.
* **T6 layers and scatter.** Weights sum to 1; a sub-region query returns the same plants as the full query.
* **T7 rays.** Straight-down hit within 1e-3, slanted hit within 1e-2, upward miss.
* **T8 hydraulic.** Droplet erosion: eroded volume equals deposited plus carried sediment within 5%; the same seed repeats; virtual pipes keep the same mass within 15%.
