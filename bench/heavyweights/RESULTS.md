# Heavyweights

![Helium against the fastest other language](chart.svg)

![Every toolchain on every program](chart-all.svg)

Date 2026-12-09. CPU AMD Ryzen 9 9950X3D 16-Core Processor. Kernel 7.3.6-arch1-2. 7 interleaved rounds per program, user cycles from the hardware counter, output verified byte for byte against the first build.

Toolchains: gcc (GCC) 16.2.1 20260810; clang version 23.1.5; rustc 1.98.1 (48a229cea 2026-09-01); Zig 0.17.0; go version go1.27.3 linux/amd64; Helium commit 6ef1614a.

## Portable builds

Every compiler targets the baseline x86-64 instruction set, so the binaries run on any 64-bit PC.

Median wall time in milliseconds (lower is better):

| benchmark | C gcc -O2 | C clang -O2 | Rust opt-level=3 | Zig ReleaseFast | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 87.4 | 186.5 | 182.5 | 189.2 | 328.4 | 14.9 |
| nbody | 376.3 | 364.0 | 250.4 | 249.4 | 433.4 | 254.2 |
| spectral | 277.5 | 286.0 | 284.0 | 276.6 | 285.7 | 150.2 |
| bintrees | 773.6 | 833.4 | 1176.8 | 808.1 | 1260.3 | 133.7 |
| bintrees_arena | 84.7 | 114.4 | 135.3 | 177.5 | 531.8 | 132.3 |
| fannkuch | 1957.9 | 2031.7 | 1959.7 | 2169.8 | 1863.1 | 1804.6 |
| mandelbrot | 642.6 | 652.4 | 652.1 | 653.2 | 654.8 | 360.8 |
| strmap | 306.3 | 292.5 | 290.4 | 204.5 | 344.3 | 199.9 |
| ack | 64.4 | 177.6 | 178.8 | 178.7 | 273.1 | 118.7 |

Minimum user cycles relative to C gcc -O2 (lower is better):

| benchmark | C gcc -O2 | C clang -O2 | Rust opt-level=3 | Zig ReleaseFast | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 1.000 | 2.355 | 2.276 | 2.384 | 4.127 | 0.171 |
| nbody | 1.000 | 0.966 | 0.668 | 0.667 | 1.151 | 0.669 |
| spectral | 1.000 | 1.031 | 0.992 | 0.992 | 1.020 | 0.525 |
| bintrees | 1.000 | 1.197 | 1.514 | 1.191 | 1.771 | 0.174 |
| bintrees_arena | 1.000 | 1.359 | 1.602 | 1.608 | 6.327 | 1.562 |
| fannkuch | 1.000 | 1.072 | 1.027 | 1.146 | 0.969 | 0.932 |
| mandelbrot | 1.000 | 1.025 | 1.024 | 1.024 | 1.020 | 0.556 |
| strmap | 1.000 | 0.941 | 0.991 | 0.697 | 1.072 | 0.685 |
| ack | 1.000 | 2.863 | 2.846 | 2.879 | 4.202 | 1.932 |
| **geomean all** | 1.000 | 1.309 | 1.303 | 1.244 | 1.840 | 0.607 |
| **geomean core** | 1.000 | 1.219 | 1.178 | 1.140 | 1.649 | 0.870 |

Helium against the best other language per program:

| benchmark | best other | Helium vs best other | result |
|---|---|---:|---|
| fib | C gcc -O2 | 0.171 | faster |
| nbody | Zig ReleaseFast | 1.003 | level |
| spectral | Zig ReleaseFast | 0.529 | faster |
| bintrees | C gcc -O2 | 0.174 | faster |
| bintrees_arena | C gcc -O2 | 1.562 | slower |
| fannkuch | Go | 0.961 | faster |
| mandelbrot | C gcc -O2 | 0.556 | faster |
| strmap | Zig ReleaseFast | 0.983 | level |
| ack | C gcc -O2 | 1.932 | slower |

Helium is faster on 5, level (within 3%) on 2 and slower on 2 of 9 programs against the best other language in this tier.

## Native builds

Every compiler may use this machine's whole instruction set (gcc and clang -march=native, rustc target-cpu=native, Zig mcpu=native, Go GOAMD64=v3, Helium --vhost).

Median wall time in milliseconds (lower is better):

| benchmark | C gcc -O3 -march=native | C clang -O3 -march=native | Rust target-cpu=native | Zig mcpu=native | Go GOAMD64=v3 | Helium --vhost |
|---|---:|---:|---:|---:|---:|---:|
| fib | 75.6 | 186.8 | 180.6 | 182.9 | 323.4 | 14.2 |
| nbody | 329.6 | 262.3 | 247.9 | 241.1 | 427.4 | 214.6 |
| spectral | 38.0 | 282.9 | 275.6 | 277.4 | 288.0 | 39.4 |
| bintrees | 768.8 | 822.6 | 1152.4 | 807.1 | 1252.8 | 133.7 |
| bintrees_arena | 60.4 | 112.2 | 135.6 | 177.1 | 518.2 | 133.0 |
| fannkuch | 2030.4 | 1992.7 | 1950.9 | 2157.1 | 1872.6 | 1820.8 |
| mandelbrot | 589.6 | 600.4 | 644.7 | 641.4 | 611.6 | 191.1 |
| strmap | 295.6 | 294.9 | 290.9 | 206.9 | 339.7 | 198.5 |
| ack | 54.5 | 181.2 | 179.5 | 179.1 | 263.3 | 123.1 |

Minimum user cycles relative to C gcc -O2 (lower is better):

| benchmark | C gcc -O3 -march=native | C clang -O3 -march=native | Rust target-cpu=native | Zig mcpu=native | Go GOAMD64=v3 | Helium --vhost |
|---|---:|---:|---:|---:|---:|---:|
| fib | 0.865 | 2.274 | 2.244 | 2.304 | 4.082 | 0.169 |
| nbody | 0.883 | 0.701 | 0.665 | 0.647 | 1.134 | 0.567 |
| spectral | 0.132 | 0.989 | 1.003 | 1.008 | 1.029 | 0.137 |
| bintrees | 1.040 | 1.169 | 1.522 | 1.184 | 1.780 | 0.175 |
| bintrees_arena | 0.709 | 1.369 | 1.629 | 1.616 | 6.495 | 1.542 |
| fannkuch | 1.058 | 1.041 | 1.039 | 1.132 | 0.972 | 0.934 |
| mandelbrot | 0.911 | 0.940 | 1.015 | 1.012 | 0.943 | 0.294 |
| strmap | 0.991 | 0.930 | 0.995 | 0.712 | 1.111 | 0.677 |
| ack | 0.828 | 2.873 | 2.856 | 2.876 | 4.129 | 1.893 |
| **geomean all** | 0.730 | 1.233 | 1.307 | 1.236 | 1.831 | 0.476 |
| **geomean core** | 0.678 | 1.139 | 1.184 | 1.138 | 1.639 | 0.636 |

Helium against the best other language per program:

| benchmark | best other | Helium vs best other | result |
|---|---|---:|---|
| fib | C gcc -O3 -march=native | 0.196 | faster |
| nbody | Zig mcpu=native | 0.876 | faster |
| spectral | C gcc -O3 -march=native | 1.036 | slower |
| bintrees | C gcc -O3 -march=native | 0.168 | faster |
| bintrees_arena | C gcc -O3 -march=native | 2.174 | slower |
| fannkuch | Go GOAMD64=v3 | 0.961 | faster |
| mandelbrot | C gcc -O3 -march=native | 0.323 | faster |
| strmap | Zig mcpu=native | 0.951 | faster |
| ack | C gcc -O3 -march=native | 2.285 | slower |

Helium is faster on 6, level (within 3%) on 0 and slower on 3 of 9 programs against the best other language in this tier.

## Notes

- fib: Helium's optimizer inlines the recursion into itself, so the compiled program makes far fewer calls than the source writes (HC_NOSI=1 turns that off). ack is the call-bound program.
- bintrees: Helium builds each tree in a pool and frees it in one step. The other programs allocate and free node by node.
- bintrees_arena: every program allocates one block per tree and hands out nodes from it, which is the design of Helium's pool.
- ack: gcc compiles the three recursive calls in the source into one 123-instruction function with a single call instruction. Helium also turns tail calls into loops and is slower here.
- geomean core leaves out fib and bintrees.

## Size, memory and compile time (nbody)

| toolchain | binary bytes | peak memory KB | compile ms |
|---|---:|---:|---:|
| C gcc -O2 | 16416 | 2492 | 51 |
| C gcc -O3 -march=native | 16416 | 2484 | 54 |
| C clang -O2 | 16344 | 2420 | 47 |
| C clang -O3 -march=native | 20568 | 2472 | 77 |
| Rust opt-level=3 | 4539768 | 2412 | 77 |
| Rust target-cpu=native | 4539160 | 2416 | 80 |
| Zig ReleaseFast | 1055952 | 320 | 309 |
| Zig mcpu=native | 1087824 | 324 | 329 |
| Go | 2375877 | 2072 | 23 |
| Go GOAMD64=v3 | 2364581 | 2056 | 25 |
| Helium | 20448 | 72 | 69 |
| Helium --vhost | 21456 | 72 | 70 |
