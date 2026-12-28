<h1 align="center">Helium</h1>

<p align="center"><strong>One language for native programs, browser graphics and local inference.</strong></p>
<p align="center">
  <a href="https://amni-scient.com/helium">Website</a> ·
  <a href="#build-and-run">Quick start</a> ·
  <a href="docs/tour.md">Language tour</a> ·
  <a href="https://amni-scient.com/helium-yacht/">Yacht</a> ·
  <a href="https://amni-scient.com/helium-earth/">Helium Earth</a> ·
  <a href="#performance">Benchmarks</a>
</p>

[![Steer the yacht in a live WebGPU scene rendered by Helium Graphics](https://amni-scient.com/assets/helium-graphics/yacht-live.webp)](https://amni-scient.com/helium-yacht/)

**[Steer the yacht in your browser](https://amni-scient.com/helium-yacht/)** · [See how the renderer works](hc/lib/gfx/README.md#in-the-browser-webgpu)

**[Fly Helium Earth](https://amni-scient.com/helium-earth/)** · [How it was made](docs/helium-earth.md) · [Source](hc/apps/sdfworld/earth.amni)

## The Helium stack

Helium's compiler, `hc`, builds itself. It emits native x86-64 executables, WebAssembly or C. You can start with a plain-English description in Gold or write Helium directly.

| Explore | What you can do | Start here |
| --- | --- | --- |
| [**Helium**](#language) | Compile a program, check its types and inspect compiler diagnostics. | [Tour](docs/tour.md) · [Reference](HELIUM.md) · [Compiler](hc/hc.he) |
| [**Gold**](#gold) | Turn English into checked Helium and keep the translation in a lockfile. | [Gold on GitHub](https://github.com/Amnibro/gold) · [Mosaic tiles](https://github.com/Amnibro/gold/tree/main/tools/mosaic) |
| [**Helium Graphics**](#graphics) | Render a glTF scene on the GPU or bake texture maps on the CPU. | [Gallery](https://amni-scient.com/helium-graphics) · [Graphics guide](hc/lib/gfx/README.md) |
| [**Inference**](#inference) | Run a classifier with signed 8-bit weights on images you generate locally. | [Example](examples/materials/) · [Linear layer](hc/lib/infer/) |

## Build and run

On x86-64 Linux with Git, Bash and Clang installed, build the compiler and run the materials example.

```sh
git clone https://github.com/Amnibro/helium.git
cd helium
hc/bootstrap.sh
export HC_LIB="$PWD/hc/lib"
build/hcn check hc/hc.he
build/hcn run examples/materials/materials.amni
```

```text
brick -> brick
rock -> rock
planks -> planks
Held-out tiles: 21/21
```

The example generates its own training and test images. It runs offline without a GPU or model download. [Export the PNGs and classify one from disk](examples/materials/README.md#run-from-the-helium-root).

<details>
<summary>How the compiler builds itself</summary>

`hc/bootstrap.sh` compiles the [C seed](hc/seed/hc.c) with Clang or `CC=gcc`. It rebuilds the compiler until successive outputs match and checks that the native compiler reproduces itself. The build leaves `build/hcn` (self-hosted native) and `build/hc` (built through C).

</details>

## Language

The same compiler reads indentation-based [`.he`](hc/hc.he) and brace-based [`.amni`](examples/materials/materials.amni). Save this example as `words.amni`.

```amni
import os;
import dictionary;
fn main() {
	var counts = dictionary<const byte[:], int> {};
	let text = "the quick brown fox jumps over the lazy dog the end";
	for w in words(text) {
		update(counts, w, 0) { it += 1; }
	}
	var top = "";
	var best = 0;
	each(counts) { k, v => if v > best { best = v; top = k; } }
	print(top, " ", best);
}
```

`build/hcn run words.amni` prints `the 3`. The dictionary grows without explicit allocation or lifetime annotations. The [tour](docs/tour.md) covers loops, slices and functions. The [draft specification](spec/README.md) records gaps between the rules and compiler behavior. The [Lean examples](tools/prove/README.md) check 14 theorems about four integer functions.

<details>
<summary>Compiler commands and diagnostics</summary>

Use `build/hcn` in place of `hc` below or put it on your path.

| Command | What it does |
|---|---|
| `hc run file [-- args]` | compile natively into `~/.cache/hc` and run (`hc file` does the same) |
| `hc build file [-o out]` | build an executable; `-o out.c` writes C, `--web` writes `out.wasm` |
| `hc build --html file [-o app.html]` | package [one offline HTML file](samples_web/packing/README.md) with WebAssembly, the browser runtime and optional `--asset name=path` files |
| `hc check file` | parse and typecheck only |
| `hc fetch [--update] file` | clone the git packages the program declares (`import name from "owner/repo@ref";`) |
| `hc lsp` | language server: diagnostics, navigation, rename, completion and inlay hints |
| `hc --wgsl shader out.wgsl` | translate a `.vert`, `.frag` or `.comp` GLSL shader to WGSL for WebGPU |

Other options include `--debug` (overflow, range and tag checks naming the source line), `-DNAME=V` (runtime defines), `--offline` (fetch nothing). The library directory is `HC_LIB`, else `lib` beside the executable.

For recursive Fibonacci, `hc` warns about repeated work and suggests a linear recurrence with `seq`. [Try the benchmark source](bench/heavyweights/helium/fib.amni).

</details>

## Gold

[Gold](https://amni-scient.com/gold) retrieves functions from your project, writes Helium and checks the result with `hc`. A lockfile keeps the translation for each unchanged block. Compare the three files for the Fibonacci benchmark.

[English source](bench/heavyweights/helium/fib.gold) · [Locked translation](bench/heavyweights/helium/fib.gold.lock) · [Compiled source](bench/heavyweights/helium/fib.amni)

```
use std
into fib.amni
lang amni

Imports os.

Recursive `fib(n int) int`: returns n when n is below 2, otherwise `fib(n - 1) + fib(n - 2)`.

`main()` reads `args()` (index 0 is the program name); `n` starts at 30, and when `args()[1]` exists and `parse_int` succeeds on it, `n` takes that value. Prints `fib(n)`.
```

The [Gold starter guide](https://github.com/Amnibro/gold/blob/main/GOLD.md) covers authoring and testing. [Gold Mosaic](https://github.com/Amnibro/gold/tree/main/tools/mosaic) pairs English descriptions with checked code for retrieval. [Helium Run](https://github.com/Amnibro/helium-run) exposes the compiler to MCP clients.

## Graphics

[Helium Graphics](https://amni-scient.com/helium-graphics) loads glTF assets, shades materials and renders scenes through SDL3 GPU or WebGPU. Its [shader compiler](hc/shaderc.he) translates GLSL into SPIR-V, MSL, HLSL and WGSL. [Helium Play](https://github.com/Amnibro/helium-play) records input and replays game ticks for testing.

### Helium Earth

Pick a view to fly there in your browser. The same renderer draws the curve of the planet and the ledges of the Grand Canyon. Each pixel traces a ray against measured terrain as sharper maps arrive.

| [Orbit](https://amni-scient.com/helium-earth/) | [Grand Canyon](https://amni-scient.com/helium-earth/?p=2) | [Yosemite](https://amni-scient.com/helium-earth/?p=4) |
| --- | --- | --- |
| [![Clouds over the Atlantic from orbit](https://amni-scient.com/assets/helium-graphics/earth.webp)](https://amni-scient.com/helium-earth/) | [![Cliff ledges in the Grand Canyon](https://amni-scient.com/assets/helium-graphics/earth-land.webp)](https://amni-scient.com/helium-earth/?p=2) | [![El Capitan above the forest in Yosemite Valley](https://amni-scient.com/assets/helium-graphics/yosemite.webp)](https://amni-scient.com/helium-earth/?p=4) |

[How Helium Earth was made](docs/helium-earth.md) · [Build the web app](docs/helium-earth.md#build-the-web-app) · [Graphics API](hc/lib/gfx/README.md#real-earth)

### Procedural textures

You can also make textures without a graphics device. [Texgen](hc/lib/texgen/) builds a field of heights. [Heightmap](hc/lib/gfx/heightmap.gold) samples across the edges to produce a normal map for lighting. These images come from the [materials example](examples/materials/materials.gold).

| | Brick | Rock | Planks |
| --- | --- | --- | --- |
| Height | ![Brick height](examples/materials/output/brick.png) | ![Rock height](examples/materials/output/rock.png) | ![Plank height](examples/materials/output/planks.png) |
| Normals | ![Brick normals](examples/materials/output/brick-normal.png) | ![Rock normals](examples/materials/output/rock-normal.png) | ![Plank normals](examples/materials/output/planks-normal.png) |

## Inference

Can a classifier tell these materials apart from height alone? The [example](examples/materials/) measures how much the height varies horizontally, vertically and across the whole tile. It learns a center for each material and packs the resulting weights into nine signed bytes with three floating-point scales.

The [linear layer](hc/lib/infer/) computes the scores. Softmax normalizes them and returns the winning index. The test correctly classified **21 of 21 synthetic tiles** from fresh seeds of the same three generators. This measures variation within those presets. [Read the method](examples/materials/README.md#how-the-model-works) or [run the numeric checks](hc/test/infer/linear_test.gold).

For language model inference, explore the separate [Adam local model server](https://github.com/Amnibro/Amni-Ai) and [Amni-LLM browser client](https://github.com/Amnibro/amni-llm). Amni-LLM uses llama.cpp through WebAssembly.

## Performance

On the AMD Ryzen 9 9950X3D, Helium used **23% fewer cycles** than `gcc -O2` on the portable core geometric mean. That comparison covers seven rows. It excludes recursive Fibonacci and the binary tree test with per-node allocations. The full suite includes both, plus a tree benchmark that gives every language an arena.

![Minimum user cycles relative to the fastest alternative for each program, portable and native builds](bench/heavyweights/chart.svg)

[Full results and toolchains](bench/heavyweights/RESULTS.md) · [Reproduce the benchmarks](bench/heavyweights/README.md) · [All compilers](bench/heavyweights/chart-all.svg) · [Code generation study](bench/llm/README.md)

<details>
<summary>Portable results for all nine rows</summary>

Minimum user cycles relative to `gcc -O2` on a pinned core over seven interleaved rounds. Lower is faster. All programs had to match output byte for byte.

| Program | gcc -O2 | clang -O2 | Rust | Zig | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 1.00 | 2.37 | 2.37 | 2.36 | 4.08 | **0.17** |
| nbody | 1.00 | 0.97 | **0.67** | **0.67** | 1.15 | **0.67** |
| spectral | 1.00 | 1.03 | 0.99 | 0.99 | 1.02 | **0.53** |
| bintrees | 1.00 | 1.11 | 1.46 | 1.20 | 1.75 | **0.13** |
| bintrees_arena | **1.00** | 1.35 | 1.58 | 1.62 | 6.20 | 1.16 |
| fannkuch | 1.00 | 1.06 | 1.02 | 1.13 | 0.96 | **0.93** |
| mandelbrot | 1.00 | 1.03 | 1.03 | 1.04 | 1.04 | **0.56** |
| strmap | 1.00 | 0.98 | 1.01 | **0.72** | 1.19 | **0.70** |
| ack | **1.00** | 2.71 | 2.63 | 2.73 | 3.84 | 1.10 |
| core geomean | 1.00 | 1.22 | 1.17 | 1.14 | 1.65 | **0.77** |

The largest leads come from recursive inlining in `fib` and region allocation in `bintrees`. GCC wins on `ack` and `bintrees_arena`. The [benchmark notes](bench/heavyweights/README.md#reading-the-results-fairly) explain why the allocation strategy changes the comparison.

</details>

## Tests

Run [`tools/hc/ci.sh`](tools/hc/ci.sh) locally. The suite covers native, C and WebAssembly output, the vectorizer, language server, package fetching and library tests. Set `HELIUM_GFX_TEST=1` for the renderer or `HELIUM_WGSL_TEST=1` for browser shader and pipeline checks.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

## Authorship

Helium, its two syntaxes, the compiler `hc` (front end, type and lifetime checker, optimizer,
x86-64 code generator and ELF writer, WebAssembly and C back ends, language server, package
fetcher), the runtime and the libraries in `hc/lib` are written by Anthony Reffelt
(Amniscient). hc is written in Helium and compiles itself.

`ui` is a port of [Nuklear](https://github.com/Immediate-Mode-UI/Nuklear) and `physics` a
port of [Box3D](https://github.com/erincatto/box3d); see [NOTICE](NOTICE).

Helium's syntax is reminiscent of [Goose](https://github.com/aardappel/goose).
