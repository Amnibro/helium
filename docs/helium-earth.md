# How Helium Earth was made

**[Fly to the Grand Canyon](https://amni-scient.com/helium-earth/?p=2)** · [Build the web app](#build-the-web-app) · [Open the source](../hc/apps/sdfworld/earth.amni)

Start at 9,320 mi (15,000 km) above Earth. Pick **Grand Canyon** and watch the rim come into focus as you descend. Once you arrive, use **Q** or **E** to move the sun. The shadows move across the ledges because Helium has a height for each patch of ground and can trace a second ray toward the sun.

The [first version](https://github.com/Amnibro/helium/commit/48ea359d4ca158494ffc2535b4a7d1cbea97b0dc) flew over a planet generated from noise. [Caching terrain around the camera](https://github.com/Amnibro/helium/commit/7f14a3136944725c359b90a5d5a76f41d3e8b6b4) made it possible to reuse heights across frames. [Helium Earth](https://github.com/Amnibro/helium/commit/3cec1ebcd74317c071f47ec6518b27d93fed5a3c) kept that renderer and gave it a new source of heights, colors and clouds. You can still run the [procedural planet](../hc/apps/sdfworld/sdfworld.amni).

## From orbit to the canyon

### Plan a flight

The [web app](../hc/apps/sdfworld/earth.amni) reads `?p=2` and selects `globe::place(1)`. The page numbers its nine destinations from one. The [camera code](../hc/lib/gfx/globe.amni) counts from zero. The canyon preset puts the camera about 230 ft (70 m) above the ground at 36.0745° N, 112.155° W.

`go` plans an arc around the globe. `drift` covers more of that arc at high altitude and slows the descent if tiles are still arriving. As the ground gets sharper, the camera adjusts to the new surface height.

### Turn map tiles into heights and colors

[`earth::center`](../hc/lib/gfx/earth.amni) tracks 32 windows of 4 × 4 tiles. Thirteen hold elevation, fifteen hold land imagery and four cover the clouds. Moving a window preserves overlapping tiles. The app keeps up to 17 requests in flight and processes one completed response per frame so a burst of downloads spreads across frames.

For example, a Terrain Tiles PNG stores elevation in its red, green and blue channels. `earth::give` decodes a pixel as `(256 × R + G + B / 256 − 32768) / 1000` kilometers. A pixel with RGB `(128, 100, 0)` means about 328 ft (100 m) above sea level. Helium filters isolated spikes before uploading the heights.

| What you see | Where it comes from |
| --- | --- |
| Ridges and valleys | Terrain Tiles on AWS, including NASA SRTM and USGS 3DEP surveys. The renderer adds fine relief below the survey resolution. |
| Land color | NASA Blue Marble at a distance and Landsat WELD closer in. [The imagery shader](../hc/lib/gfx/shaders/sdf_world_earth.glsl) matches the tint of bright Landsat strips to Blue Marble. |
| Close-up detail | USGS aerial imagery supplies detail and color in selected US regions. Elsewhere, EOxCloudless supplies local contrast over the Landsat color. |
| Cloud cover | The app requests NOAA-20 VIIRS imagery from NASA GIBS for two days before the flight. The demo displays the requested date. |

### Find the first ledge

| A comparison mesh with 820 ft (250 m) triangles | Helium Earth's ray-marched terrain |
| --- | --- |
| ![The comparison mesh turns cliff edges into ramps](https://amni-scient.com/assets/helium-graphics/earth-triangles.webp) | ![The same canyon view with distinct ledges along the rim](https://amni-scient.com/assets/helium-graphics/earth-land.webp) |

Helium draws the ground directly from its height grids without building a triangle mesh. [Drag the divider and watch the rays advance](https://amni-scient.com/helium-graphics#earth-method) to see how each pixel finds the first visible ledge.

1. **Cache the ground.** [`sdfworld::bake`](../hc/lib/gfx/sdfworld.amni) maintains up to 14 nested grids of 1,024 × 1,024 samples around the camera. Each successive grid doubles the spacing. The [bake shader](../hc/lib/gfx/shaders/sdf_world_bake.frag) combines survey heights with generated detail. A level can stay in memory until movement or new data calls for an update.
2. **Skip empty air.** The [height bound pass](../hc/lib/gfx/shaders/sdf_world_top.frag) records a ceiling for each 16 × 16 block. It pads the highest sample using the steepest local height change. A ray that clears the ceiling can jump to the next block. The padding protects sharp rims.
3. **Resolve the hit.** [`march`](../hc/lib/gfx/shaders/sdf_world_map.glsl) takes smaller steps near the surface. It accepts a hit within half a pixel's footprint. If the ray crosses below the terrain, it bisects the last interval seven times to locate the crossing. [The world shader](../hc/lib/gfx/shaders/sdf_world.frag) shades the hit and records its distance.

### Shade the ground and water

An aerial photo gives a cliff its color. Up close, [the land shader](../hc/lib/gfx/shaders/sdf_world_land.glsl) layers in scanned rock, soil or snow from `land.pak`. It compares each sample with the scan's average color so local variations show through while the cliff keeps its regional tint. [The water shader](../hc/lib/gfx/shaders/sdf_world_sea.glsl) combines waves at different scales and uses their slopes to calculate reflections.

### Add the forest

Fly to [Yosemite](https://amni-scient.com/helium-earth/?p=4). The valley follows the survey. Helium chooses where the individual trees, ferns and boulders stand.

The [tree baker](../hc/apps/sdfworld/trees.amni) renders each scanned plant from 24 directions ahead of time. The [vegetation pass](../hc/lib/gfx/shaders/sdf_world_tree.frag) draws camera-facing cards with depth and surface normals. It checks the terrain distance so a tree behind a ridge stays hidden. The [placement routine](../hc/lib/gfx/shaders/sdf_world_wood.glsl) also places its shadow.

### Keep the flight smooth

[`globe::tune`](../hc/lib/gfx/globe.amni) measures frame times and adjusts the resolution of the world pass. The [temporal pass](../hc/lib/gfx/shaders/sdf_world_taa.frag) uses distance to find the same point in the previous frame. It combines those samples at display resolution. A sudden camera jump invalidates the old view so the previous landscape doesn't linger on screen.

## Build the web app

Follow the [compiler setup](../README.md#build-and-run) on x86-64 Linux. From the repository root with `HC_LIB` set to `$PWD/hc/lib`, run these commands.

```sh
build/hcn check hc/apps/sdfworld/earth.amni
build/hcn build --web hc/apps/sdfworld/earth.amni -o build/earth.wasm
```

[`earth.gold`](../hc/apps/sdfworld/earth.gold) contains the Helium source in an `amni` block. The compiler takes the checked-in [`earth.amni`](../hc/apps/sdfworld/earth.amni) directly. It writes `build/earth.wasm` and assembles `build/helium.js` from the [browser runtime](../hc/web/). The page, base tiles and scans ship separately. See the [app directory](../hc/apps/sdfworld/) for the file layout and a way to inspect the canyon's tile requests without a browser.

## Imagery and scans

The [live demo](https://amni-scient.com/helium-earth/) lists survey credits under **Where the data comes from**. Imagery includes NASA Global Imagery Browse Services (GIBS) and [EOxCloudless](https://cloudless.eox.at/) by EOX IT Services GmbH, containing modified Copernicus Sentinel data 2016 under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The renderer blends that imagery with Landsat. Ground materials and plant scans come from [Poly Haven](https://polyhaven.com/).
