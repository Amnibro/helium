# Mesh to hair

A chroma-key bust becomes a closed scalp and an `HMG2`/`HMG3` groom, then the seven
brushes (comb, cut, delete, smooth, pinch, grow/shrink, puff) run on it with ray
picking, a brush sphere and undo. The groom is also written as Ogawa Alembic for
UE5 and Blender, plus an OBJ polyline and a JSON curve list.

```
HC_LIB=hc/lib build/hcn build examples/mesh2hair/mesh2hair.amni -o /tmp/mesh2hair
/tmp/mesh2hair
```

Pass a directory to also write `groom.hmg` there. The checks behind this are
`hc/test/gfx/mesh2hair_test.amni` (CPU) and `hc/test/gfx/mesh2hair_load.amni`
(`hair::load` when a graphics device opens).
