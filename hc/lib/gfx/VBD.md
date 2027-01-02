# gfx.vbd and gfx.flesh

`gfx.vbd` is a CPU Vertex Block Descent solver (Chen, Liu, Yang, Yuksel, SIGGRAPH 2024).
It lives beside the renderer and does not change `gfx.cloth` or `gfx.garment`.

## Solver

Each step predicts inertial positions, then runs graph-colored vertex Newton iterations
on the variational implicit Euler energy. Vertices that share a tet get different colors,
so one color can be updated together. The current Helium path walks each color in index
order so a run is deterministic.

Materials:

- stable Neo-Hookean tetrahedra (`MAT_NH`)
- St. Venant-Kirchhoff tetrahedra (`MAT_STVK`)
- Rayleigh-style damping on the deformation rate
- ground plane, capsules, spheres and sphere SDFs, with Coulomb friction

`make_box` builds a Kuhn 6-tet grid. `tetrahedralize` voxelizes a closed triangle mesh
and keeps cells whose centers lie inside.

## Cloth adapter

`cloth_make`, `cloth_pin` and `cloth_step` expose a VBD cloth body. `gfx.cloth` still
runs its own XPBD solver. A later change can point cloth at this adapter.

## Flesh

`gfx.flesh` tetrahedralizes the MakeHuman `helper-tights` fixture, or a GNM head pack,
skins vertices to a simple skeleton, and pulls them toward the animated pose with
per-region stiffness: bone, muscle, belly, cheek and arm. Limb capsules and the ground
collide with the flesh.

## NeDO

NeDO (Zhou, Zhou, Cao, Macklin, Chen, 2026) is Apache-2.0 with code and weights at
https://github.com/zhojyu/nedo. The released inference path needs Linux, an NVIDIA GPU,
CUDA 12, PyTorch and `checkpoints/2026-12-05.pt`. Helium's native ML path is
`infer.linear`, a signed-byte dense layer, which cannot run the NeDO graph. No NeDO
weights or CUDA kernels are vendored. A native path would need a Helium graph runtime
or a documented CUDA/Vulkan inference backend plus the checkpoint.

## Run

```
HC_LIB=hc/lib build/hcn build hc/test/gfx/vbd_check.amni -o /tmp/vbd_check
/tmp/vbd_check
HC_LIB=hc/lib build/hcn build examples/vbd/vbd_demo.amni -o /tmp/vbd_demo
/tmp/vbd_demo /opt/cursor/artifacts/vbd
```
