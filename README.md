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

Seven programs (Benchmarks Game n-body, spectral-norm, binary-trees, fannkuch-redux, plus
recursive fib, a Mandelbrot count and a string-keyed hash map), each written with the same
algorithm in Helium, C, Rust, Zig, Go, Java, JavaScript and Python and checked for identical
output. Median wall time of 5 runs on an AMD Ryzen 9 9950X3D, single-threaded:

| Program | Helium (hcn) | C (gcc -O2) | C (clang -O2) | Rust (rustc -O3) | Zig (ReleaseFast) | Go | Java (OpenJDK) | Node.js | Python (CPython) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| fib | 13 ms | 75 ms | 169 ms | 170 ms | 170 ms | 305 ms | 200 ms | 634 ms | 6017 ms |
| nbody | 273 ms | 371 ms | 386 ms | 250 ms | 243 ms | 516 ms | 409 ms | 440 ms | 30.5 s |
| spectral | 147 ms | 273 ms | 286 ms | 274 ms | 268 ms | 290 ms | 353 ms | 404 ms | 34.4 s |
| bintrees | 105 ms | 683 ms | 759 ms | 1148 ms | 759 ms | 912 ms | 326 ms | 661 ms | 3740 ms |
| fannkuch | 1724 ms | 1800 ms | 1956 ms | 1822 ms | 2058 ms | 1790 ms | 2044 ms | 1857 ms | 64.0 s |
| mandelbrot | 329 ms | 602 ms | 656 ms | 614 ms | 625 ms | 630 ms | 691 ms | 676 ms | 31.6 s |
| strmap | 200 ms | 731 ms | 1114 ms | 779 ms | 215 ms | 801 ms | 535 ms | 2869 ms | 2406 ms |
| geomean vs C (gcc) | 0.40× | 1.00× | 1.26× | 1.16× | 0.92× | 1.37× | 1.08× | 1.82× | 31.09× |
| geomean without bintrees | 0.47× | 1.00× | 1.28× | 1.09× | 0.89× | 1.38× | 1.24× | 2.02× | 41.53× |

Helium leads six of the seven programs and finishes at 0.40× C's geometric mean wall time across all seven (2.5× faster than `gcc -O2`), or 0.47× without binary-trees (2.1× faster than `gcc -O2` and 1.9× faster than Zig). On binary-trees its region model pools each tree naturally; against a hand-written C bump arena it runs at 105 ms vs. 81 ms (1.3×). On nbody it beats `gcc -O2` and `clang -O2` by 1.4× while trailing Zig (`243 ms`) and Rust (`250 ms`) by ~10%. Helium also records the lowest peak resident memory on every benchmark (1.3 MB baseline, 16.0 MB on binary-trees, 7.5 MB on strmap), emits 8–31 KB stripped binaries, and compiles each program natively in 30–69 ms.

The Helium sources of all seven programs, and the nbody programs in C, Rust, Go and Zig, are being rewritten and are not in this repository yet.

![wall time relative to C](bench/heavyweights/chart.png)

Peak memory, executable size, compile time, machine details, the exact commands and the
differences between the implementations (notably binary-trees, where Helium's per-tree pool
is compared both with per-node allocation and with a C arena) are in
[bench/heavyweights/RESULTS.md](bench/heavyweights/RESULTS.md).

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
