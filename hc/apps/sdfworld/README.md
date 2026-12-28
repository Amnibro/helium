# Helium Earth and the procedural planet

**[Fly Helium Earth](https://amni-scient.com/helium-earth/)** · [How it was made](../../../docs/helium-earth.md) · [Build the web app](../../../docs/helium-earth.md#build-the-web-app) · [Renderer API](../../lib/gfx/README.md#real-earth)

| Start here | What it does |
| --- | --- |
| [`earth.amni`](earth.amni) | Runs Helium Earth in the browser. Handles asynchronous downloads, the altitude display, place selection and frame timing. |
| [`sdfworld.amni`](sdfworld.amni) | Runs a native flight over generated terrain. This is the example to use without Earth imagery. |
| [`trees.amni`](trees.amni) | Renders views of plant models, prepares leaf and needle textures and packs the results for [`gfx/flora`](../../lib/gfx/flora.amni). |
| [`earth_look.amni`](../../test/gfx/earth_look.amni) | Lists remote terrain and imagery URLs or renders reference views with a native graphics device. |

## Inspect a destination

After [setting up the compiler](../../../README.md#build-and-run), run these commands from the repository root on Linux with SDL3 installed.

```sh
build/hcn build hc/test/gfx/earth_look.amni -o build/earth_look
build/earth_look . . list 1
```

The two dots fill the data directory and output prefix arguments. In `list` mode the tool prints URLs without fetching tiles or opening a graphics device. The last argument is a zero-based [place index](../../lib/gfx/globe.amni).

| Index | Open the same view | Look for in the URLs |
| --- | --- | --- |
| `1` | [Grand Canyon](https://amni-scient.com/helium-earth/?p=2) | `elevation-tiles-prod/terrarium` for heights and `USGSImageryOnly` for aerial photos |
| `2` | [Everest](https://amni-scient.com/helium-earth/?p=3) | The same elevation service and `s2cloudless_3857` for Sentinel-2 imagery |
| `3` | [Yosemite](https://amni-scient.com/helium-earth/?p=4) | `USGSImageryOnly` with different tile coordinates |

## What the browser loads

The [published file list](https://amni-scient.com/offline-packs/earth.txt) shows the assets served alongside the build. The compiler produces the first two files. The website supplies the host page, base maps, scans and fallback recording.

| Relative to the demo page | Purpose |
| --- | --- |
| `earth.wasm`, `helium.js` | Compiled app and browser runtime. Keep the pair from the same build together. |
| `index.html` | Provides the canvas, controls and status elements. Starts the app with WebGPU or compatible WebGL 2. |
| `tiles/e2_X_Y.png`, `tiles/c2_X_Y.jpg` | Global elevation and color at zoom level 2. Both X and Y range from 0 through 3. |
| `tiles/land.pak`, `tiles/trees.pak` | Ground scans and vegetation requested during descent. |
| `v/poster.jpg`, `v/flight.mp4` | Preview and recorded flight for browsers without live controls. |

For a local preview, serve the page and its assets over localhost with your rebuilt pair in the page directory. Serve `.wasm` as `application/wasm`. The live app needs WebAssembly JavaScript Promise Integration (`WebAssembly.Suspending`) and a supported graphics device. To check that the app is running, choose another destination and watch the altitude change. Finer tiles and cloud imagery still come from the network.
