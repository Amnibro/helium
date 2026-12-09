# splat

3D Gaussian splat scenes on the CPU, in the spirit of Gaussian Splat Lite: `.splat` and 3DGS `.ply`
loading, world covariance and screen projection, far-to-near ordering, a reference software rasterizer,
16-float instance packing for a GPU pass, non-destructive SDF edits that hide or tint a region,
per-splat collision through a grid index, thinning for level of detail and bubble portals that carry a
viewer from one scene into another. The GPU draw pass is `gfx.splats` (hc/lib/gfx/splats.amni, shaders splat.vert and splat.frag): `splats::init`, `splats::show(cloud, cam)` and `splats::draw(view_proj, depth)`; the scene renderer calls the draw inside its color pass. `save_stream`, `stream_levels` and `load_stream` give a level-of-detail file that shows a coarse scene from the first bytes of a download. Built from
`splat.gold`; tested by `hc/test/splat/splat_test.gold` (run by `ci.sh`).

## Bars

* **S1, S2 files.** `.splat` round trip; `.ply` decode of color, opacity, scale and rotation; bad files refused.
* **S3, S4 camera.** Covariance of axis-aligned and turned splats, pixel centers, 2D covariance, far-to-near order.
* **S5 raster.** A near splat covers a far one; empty corner stays empty.
* **S6 edits.** Hide fades with the soft edge, tint recolors, the source cloud is untouched.
* **S7 collision.** A ball is pushed to rest on a splat; faint splats are ignored; neighbor queries stay local.
* **S8 thinning.** Keeps the most important splats in order and grows them to fill.
* **S9 portals.** Inside test, blend curve, crossing test and the carry into the destination scene.
* **S10 packing.** Instance layout exact.
