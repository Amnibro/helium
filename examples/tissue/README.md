# Volumetric tissue

Native Helium soft body made of heterogeneous tissue splats: skin, fat, dense
core, and an anchored base. Neighbor links are XPBD distance constraints at
240 Hz. The surface mesh follows the splat displacements.

The demo mesh is the Smithsonian National Portrait Gallery bust of George
Washington (NPG.70.4), a CC0 scan mirrored by the pyvista data set. The files
are not stored in git.

```
python3 tools/tissue_fetch.py build/tissue_model
HC_LIB=hc/lib build/hcn build examples/tissue/tissue.amni -o /tmp/tissue
/tmp/tissue bench
/tmp/tissue frame /tmp/tissue_frame.png
/tmp/tissue demo /tmp/tissue_frames
ffmpeg -y -framerate 60 -i /tmp/tissue_frames/frame_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 tissue.mp4
```

`bench` prints solver milliseconds per 240 Hz step at about 800, 5,000, 15,000
and 38,000 splats. CPU checks live in `hc/test/gfx/tissue_test.amni`.
