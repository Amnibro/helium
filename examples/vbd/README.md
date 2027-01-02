# VBD soft bodies and flesh

CPU demos for `gfx.vbd` and `gfx.flesh`.

```
HC_LIB=hc/lib build/hcn build examples/vbd/vbd_demo.amni -o /tmp/vbd_demo
/tmp/vbd_demo /opt/cursor/artifacts/vbd
ffmpeg -y -framerate 30 -i /opt/cursor/artifacts/vbd/cubes_%d.png /opt/cursor/artifacts/vbd/cubes.mp4
```

The demo writes PNG frames for falling cubes, a jelly stack, and a jumping body with
flesh secondary motion.
