# voxel

Destructible volume terrain in the spirit of Voxel Tools: a grid of signed densities (below zero is
solid) that holds caves and overhangs, round and box brushes that add or dig, a watertight surface mesh
by naive surface nets, chunk bookkeeping so only changed chunks are remeshed, ray hits and sphere
push-out for collision. CPU only. Built from `voxel.gold`; tested by `hc/test/voxel/voxel_test.gold`
(run by `ci.sh`).

## Bars

* **V1 grid.** Put, get, clamp and trilinear sampling.
* **V2 ball.** Solid inside, air outside, volume within 6% of the sphere, gradient points out.
* **V3 mesh.** Every vertex within half a cell of the sphere, every edge shared by exactly two triangles, all triangles and normals face out.
* **V4 edits.** Digging opens the surface and the mesh stays closed; only chunks near the edit are marked dirty.
* **V5 collision.** Ray hit within 0.05, ball pushed out to rest on the surface.
* **V6 noise world.** A noise-filled grid meshes with most faces up.
