# Gearbox

The planetary gearbox on the Helium Graphics page: modeled in Amni-CAD and path traced in Helium.

1. Make the ten parts with the Amni-CAD command line, one job file each: `node amnicad.mjs run gb/sun.job.json --out gb/sun.stl`. Open `Gearbox.amnicad` in Amni-CAD to change the design.
2. Build the renderer: `hc build gearbox.he -o gearbox`.
3. Make the picture: `SPP=64 OUT=gearbox.png ./gearbox`. Add `CAD=1` for the plain CAD view of the same scene.
