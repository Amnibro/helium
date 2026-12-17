# Offline Helium apps

Run `hc/bootstrap.sh` from the Helium root on the development machine to build the updated compiler. Then package the carton planner.

```sh
build/hcn build --html samples_web/packing/planner.amni --asset orders.csv=samples_web/packing/orders.csv -o Carton-Planner.html
```

Omitting `-o` uses the source stem and `.html` in the current directory.

Copy just the HTML file. Double-click it in a browser that allows local JavaScript and WebAssembly. It needs no setup, local server or network connection. The example starts with five orders, 304 units and 14 cartons. Set the carton size to 10 and enter `3,7` to see two cartons. Each order ships separately. Reloading resets the example.

## Building another app

Use `web` for the interface. Keep the document open to reuse the same WebAssembly instance across events. Plain `print` output appears on the page. The runtime also accepts a WebAssembly byte array in `start({wasm: bytes})`.

Repeat `--asset name=path` to include local inputs. Use the exact name in `read_file`. These files live in the page's memory. Anyone with the HTML can read them. Keep private keys and passwords outside the package. Bundle everything the app needs offline. Remote requests and native operating system services still require an appropriate host.

## Compute

`cartons.amni` embeds the compute shader. On a browser with WebGPU and asynchronous WebAssembly readback, the first batch creates a pipeline. Later batches reuse it and both buffers, downloading only three result words. On other browsers the same application uses its WebAssembly calculation.

Keep one `kernels::Bank` per open device. `kernels::get` identifies the pipeline by the entire shader blob. The bank owns the pipelines. Call `kernels::clear` before closing the device. `carton_check.amni` exercises repeated batches, the cache and CPU fallback on a local compute device.

## Choosing a GPU on Windows

The planner footer shows the active backend and any adapter name available through `web::gpu_name`. Browsers can withhold hardware details. WebAssembly means the calculation ran on the CPU.

[Chromium on Windows](https://chromium.googlesource.com/chromium/src/+/09661af75f50735d7a050e65671b7e3dd45ada10) ignores the WebGPU power preference. Helium omits the hint there. WebGPU can use an NVIDIA GPU [through Direct3D 12](https://developer.chrome.com/docs/web-platform/webgpu/overview) without installing CUDA.

On a dual-GPU PC, open [Windows Settings → System → Display → Graphics](https://support.microsoft.com/en-us/windows/hardware/display-graphics/optimizations-for-windowed-games-in-windows-11). Choose your browser, open Options, select High performance and check which GPU Windows lists. Save and fully restart the browser. This preference affects every tab in that browser. Reopen the HTML file and check the footer.
