# Heavyweights

Eight small programs, each written with the same algorithm in C, Rust, Zig, Go and Helium. `run.he` is a Helium program that builds every program with every toolchain, checks that all outputs are byte for byte identical, times the builds in interleaved rounds on one pinned core with the CPU's hardware cycle counter, and writes the results:

- [RESULTS.md](RESULTS.md): the tables, the machine and the exact toolchain versions
- [chart.svg](chart.svg): Helium's cycles divided by the fastest other language's, per program and tier
- [chart-all.svg](chart-all.svg): every toolchain's cycles relative to gcc -O2
- `results.json`: every cell (median and minimum wall time, minimum user cycles, peak memory, executable size, compile time)

## Run it

```bash
hc/bootstrap.sh
build/hcn build bench/heavyweights/run.he -o /tmp/hw-run
HC_LIB=hc/lib /tmp/hw-run --hc build/hcn --cpu 4 --runs 7
```

It needs `gcc`, `clang`, `rustc`, `zig` and `go` on the path (`--zig PATH` and `--go PATH` point elsewhere); a toolchain that is missing is skipped. Options:

| Option | Meaning |
|---|---|
| `--runs N` | timed rounds per program (default 7); every round runs each build once, rotating the order |
| `--cpu K` | pin the harness and its children to core K |
| `--nice N` | scheduling priority |
| `--bench NAME` | only this program (repeatable) |
| `--only ID` | only this toolchain (repeatable; ids are in the first column of `VARS` in `run.he`) |
| `--hc`, `--zig`, `--go` | compiler paths |
| `--root`, `--out`, `--work` | sources, results and scratch directories |
| `--chart FILE` | redraw both charts from a saved `results.json` and run nothing |

## Two tiers

- **Portable**: the baseline x86-64 instruction set (gcc and clang `-O2`, `rustc -C opt-level=3`, Zig `ReleaseFast -mcpu=baseline`, Go `GOAMD64=v1`, `hc build`). These binaries run on any 64-bit PC.
- **Native**: everything the machine has (`-O3 -march=native`, `target-cpu=native`, Zig `-mcpu=native`, `GOAMD64=v3`, `hc build --vhost`).

## The programs

| Program | Size | What it does |
|---|---:|---|
| fib | 40 | recursive Fibonacci |
| nbody | 10,000,000 | Benchmarks Game n-body, five bodies, double precision |
| spectral | 3,000 | Benchmarks Game spectral-norm |
| bintrees | 18 | Benchmarks Game binary-trees |
| bintrees_arena | 18 | the same program with one block of memory per tree, nodes handed out from it, in every language (Helium runs the same `bintrees.amni`) |
| fannkuch | 11 | Benchmarks Game fannkuch-redux |
| mandelbrot | 4,000 | count of grid points that stay bounded for 50 iterations |
| strmap | 5,000,000 | insert or count 200,000 distinct text keys in a string-keyed hash map |
| ack | 11 | Ackermann function `ack(3, n)`, almost all function calls |

## Reading the results fairly

- **fib** is mostly a test of the optimizer. `hc` inlines the recursion into itself, so the compiled program makes far fewer calls than the source writes (`HC_NOSI=1` turns that off and `fib 38` runs about 12 times slower). The linter reports the same pattern as W1 and shows the linear `seq` form. `ack` is the call-bound program.
- **bintrees** compares Helium's per-tree region pool with per-node allocation in the other languages (malloc and free, Rust's allocator, Zig's allocator, Go's collector). Helium frees a whole tree in one step; the others free it node by node, the way their standard libraries do. The Helium node is a struct of two optional plain references (`l Node?`, `r Node?`).
- **bintrees_arena** gives every language the same scheme: one block per tree, nodes handed out from it. This is the row where Helium trails the C compilers: gcc finishes first, Helium second at 1.16 times gcc's cycles (1.62 times against gcc's native build), clang third. Helium is ahead of Rust, Zig and Go in both tiers.
- **spectral** under `-O3 -march=native` lets gcc vectorize the whole inner loop. Helium under `--vhost` lands within a few percent of that build and is nearly twice as fast as every other portable build.
- **strmap** times string hashing and probing. Helium's dictionary and Zig's hash map finish level, ahead of the C, Rust and Go builds.
- **ack** is where gcc wins: it compiles the three recursive calls in the source into one 123-instruction function with a single call instruction. Helium also turns tail calls into loops and is slower here. Integer width does not explain the gap: the C, Rust, Zig and Go sources use 32-bit ints and Helium's uses its 64-bit `int`, and measured separately gcc with 64-bit ints needs 0.063 s against 0.058 s with 32-bit ones, while Helium with 32-bit ints needs 0.121 s against 0.108 s. clang, rustc and Zig land well behind both.
- Every program is plain single-threaded source: no intrinsics, no inline assembly, no SIMD types and nothing beyond each language's standard library, so the comparison is between compilers.
- Output is verified against the first available build before any timing starts; a build whose output differs is reported and excluded.
- Numbers that move with the machine (cycles under load, frequency changes) are why the tables use the minimum of the rounds for cycles and the median for wall time.

## Where the Helium programs come from

Each `helium/NAME.amni` is the output of `gold build helium/NAME.gold`: the `.gold` file is a plain-English description of the program, and `NAME.gold.lock` pins the generated Helium so the same English always builds the same program. The C, Rust, Zig and Go sources are written by hand with the same algorithm.
