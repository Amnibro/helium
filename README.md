# Helium

**A memory-safe systems language with no heap, no garbage collector and no lifetime annotations, designed for code that language models read and write.**

Helium is designed and implemented by Anthony Reffelt ([Amniscient](https://github.com/Amnibro)). Its compiler, `hc`, is written in Helium and builds itself. It writes x86-64 executables directly (its own code generator, optimizer and ELF writer, no C compiler, assembler or linker), WebAssembly for the browser and node, or C.

A draft formal specification, derived from `hc` and backed by test programs, is in [spec/](spec/README.md). Nothing in it is proven yet; it lists the known gaps where `hc` accepts programs the rules forbid. Separately, [tools/prove](tools/prove/README.md) turns pure integer functions of Helium source into Lean 4 definitions and checks theorems about the shipped code (14 today, over four functions: value ranges, low bits and 64-bit overflow safety).

## Build

```bash
hc/bootstrap.sh
build/hcn check hc/hc.he
```

`hc/bootstrap.sh` compiles the checked-in seed (`hc/seed/hc.c`) once with `cc` (clang by default, `CC=gcc` works too), rebuilds hc with itself until the output stops changing, and checks that the native build reproduces itself. `build/hcn` is the native self-built compiler; `build/hc` is the same compiler built through C.

## Use

| Command | What it does |
|---|---|
| `hc run file [-- args]` | compile natively into `~/.cache/hc` and run (`hc file` does the same) |
| `hc build file [-o out]` | build an executable; `-o out.c` writes C, `--web` writes `out.wasm` |
| `hc check file` | parse and typecheck only |
| `hc fetch [--update] file` | clone the git packages the program declares (`import name from "owner/repo@ref";`) |
| `hc lsp` | language server: diagnostics, hover, definition, references, rename, symbols, completion, signature help, inlay hints |
| `hc --wgsl shader out.wgsl` | translate a `.vert`, `.frag` or `.comp` GLSL shader to WGSL for WebGPU (`--blob` writes the shader blob `embed_shader` embeds: SPIR-V, MSL, HLSL and WGSL) |

Options: `--debug` (overflow, range and tag checks naming the source line), `-DNAME=V` (runtime defines), `--offline` (fetch nothing). The library directory is `HC_LIB`, else `lib` beside the executable.

## A taste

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

`hc run words.amni` prints `the 3`. There are no allocation calls, no `free` and no lifetime annotations. [docs/tour.md](docs/tour.md) walks through six more programs.

`hc` also reads your code for wasted work. A plain recursive `fib` builds with this warning, and the rewrite it names runs in linear time:

```
fib.amni:2: warning: W1 fib recomputes itself exponentially on n - k; it is a linear recurrence, n - 1 steps (rewrite: seq(n, x0, x1) { a, b => ... })
```

## Gold: plain English in, checked native code out

[Gold](https://github.com/Amnibro/gold) is the companion tool that writes Helium from plain English, checks it with `hc` and locks the result so the same English always builds the same program. All eight programs in `bench/heavyweights/helium` below were built that way, for $0.06 to $0.28 each. This is `fib.gold`, complete:

```
use std
into fib.amni
lang amni

Imports os.

Recursive `fib(n int) int`: returns n when n is below 2, otherwise `fib(n - 1) + fib(n - 2)`.

`main()` reads `args()` (index 0 is the program name); `n` starts at 30, and when `args()[1]` exists and `parse_int` succeeds on it, `n` takes that value. Prints `fib(n)`.
```

## The language

Two syntaxes with the same semantics: `.amni` (braces and `;`) and `.he` (indentation, no `;`, `x := e`, `fn` optional), which hc and its library are written in. [HELIUM.md](HELIUM.md) teaches the whole language in about 3.9k tokens; `hc/TODO.md` §0 lists what `.he` changes.

The library in `hc/lib` is Helium throughout: `std`, `os`, `math`, `json`, `regex`, `dictionary`, `base64`, `binary`, `ffi`, `gf` (GF(2^8) and AES-round math over byte buffers, on the CPU's GFNI and VAES instructions when present); `crypto` (hashes, authenticated encryption, X25519, Ed25519, ECDSA, RSA verification, X.509); `net` (sockets, TCP, TLS, HTTP, WebSocket, Socket.IO); `gfx` straight on SDL3's GPU API with a GLSL to SPIR-V/MSL/HLSL shader compiler inside hc; `ui` (a port of Nuklear); `physics` (a port of Box3D); `audio`; `web` and `webgl` for the browser.

## Performance

Nine benchmark rows, each the same algorithm in Helium, C, Rust, Zig and Go, with every output checked byte for byte ([bench/heavyweights](bench/heavyweights/README.md)). Cycles come from the CPU's hardware counter: seven interleaved rounds per program on one pinned core, minimum kept. Machine: AMD Ryzen 9 9950X3D. Toolchains: gcc 16.2.1, clang 23.1.5, rustc 1.98.1, Zig 0.17.0, Go 1.27.3.

- **Portable builds** (baseline x86-64 for every compiler: gcc and clang `-O2`, rustc `opt-level=3`, Zig `ReleaseFast`, Go default): Helium is faster than the best other language on 5 of 9 rows, level (within 3%) on 2 and slower on 2.
- **Native builds** (every compiler may use the whole instruction set, Helium with `--vhost`): faster on 6 of 9 and slower on 3.
- **Core geomean** (the seven rows other than fib and plain binary-trees): Helium needs 0.77 times `gcc -O2`'s cycles, against 1.22 for clang, 1.17 for Rust, 1.14 for Zig and 1.65 for Go. In the native tier Helium is at 0.56 and `gcc -O3 -march=native` at 0.68.

Minimum user cycles relative to `gcc -O2`, portable tier (lower is faster, the best of each row in bold):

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

Where Helium trails: `ack` (call-bound recursion) needs 1.10 times gcc's cycles (1.24 times against gcc's native build), `bintrees_arena` (every language allocating from one block per tree) 1.16 times (1.62 native), and in the native tier `spectral` needs 3.6% more cycles than gcc's vectorized build. `nbody` and `strmap` are level with the best other language in the portable tier. The largest leads are fib and bintrees: the first measures the optimizer's self-inlining, the second Helium's per-tree pool against per-node allocation, which is why the core geomean leaves both out.

On nbody the Helium executable is 20,448 bytes with a 72 KB peak working set and builds in 69 ms; `gcc -O2` gives 16,416 bytes, 2,492 KB and 51 ms, Rust 4.5 MB, Zig 1.1 MB and Go 2.4 MB. Claude Sonnet 5.5 wrote typed-Python-style Helium from a 621-token primer and passed 32 of 32 held-out tasks on the first try, at 227 output tokens per task against 305 for Rust and 212 for Python ([bench/llm](bench/llm/README.md)).

![Helium's minimum user cycles divided by the fastest other language's, per program, portable and native builds](bench/heavyweights/chart.svg)

[chart-all.svg](bench/heavyweights/chart-all.svg) plots every toolchain on every program. Both tiers in full, wall times, memory, executable sizes, compile times and notes on each row are in [bench/heavyweights/RESULTS.md](bench/heavyweights/RESULTS.md); [bench/heavyweights/README.md](bench/heavyweights/README.md) has the commands to rerun everything. Java, Node.js and CPython were last measured in [bench/beyond](bench/beyond/RESULTS.md), round 4 on 2026-11-01 with an older compiler.

## Tests

```bash
tools/hc/ci.sh
```

Bootstraps if needed, then runs the corpus in `test/` and `samples/` natively, through C and as WebAssembly (each against the pass lists in `tools/hc/baseline/`), hc's own tests in `hc/test`, the vectorizer fuzzer, the language server fixtures, the web host and git package fetching. The test corpus is being rewritten and is only partly in this repository; the pass lists in `tools/hc/baseline/` still name programs that are not here yet. `HELIUM_GFX_TEST=1` adds the GPU renderer checks, and `HELIUM_WGSL_TEST=1` translates every shader in `hc/lib` and `hc/test/wgsl` to WGSL and has headless Chrome's WebGPU compile each one and build the pipelines `hc/lib/gfx` makes from them (`node tools/hc/wgsltest.mjs build/hcn`). CI runs on your machine; nothing uses hosted runners.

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
