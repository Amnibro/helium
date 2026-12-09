# Heavyweights

![Helium against the fastest other language](chart.svg)

![Every toolchain on every program](chart-all.svg)

Date 2026-12-09. CPU AMD Ryzen 9 9950X3D 16-Core Processor. Kernel 7.3.6-arch1-2. 7 interleaved rounds per program, user cycles from the hardware counter, output verified byte for byte against the first build.

Toolchains: gcc (GCC) 16.2.1 20260810; clang version 23.1.5; rustc 1.98.1 (48a229cea 2026-09-01); Zig 0.17.0; go version go1.27.3 linux/amd64; Helium commit 39211495.

## Portable builds

Every compiler targets the baseline x86-64 instruction set, so the binaries run on any 64-bit PC.

Median wall time in milliseconds (lower is better):

| benchmark | C gcc -O2 | C clang -O2 | Rust opt-level=3 | Zig ReleaseFast | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 74.0 | 169.8 | 170.2 | 171.4 | 292.9 | 12.2 |
| nbody | 375.8 | 361.9 | 250.0 | 249.7 | 433.0 | 253.2 |
| spectral | 274.4 | 283.4 | 274.3 | 273.9 | 282.3 | 147.2 |
| bintrees | 663.9 | 717.8 | 1010.7 | 737.5 | 1126.0 | 89.9 |
| bintrees_arena | 76.2 | 103.3 | 119.0 | 159.2 | 472.9 | 88.6 |
| fannkuch | 1893.9 | 1981.8 | 1886.8 | 2086.3 | 1812.0 | 1775.7 |
| mandelbrot | 642.7 | 662.2 | 658.1 | 658.3 | 656.8 | 365.1 |
| strmap | 301.4 | 292.9 | 286.5 | 202.3 | 338.9 | 200.3 |
| ack | 66.4 | 185.4 | 192.3 | 187.9 | 261.0 | 74.8 |

Minimum user cycles relative to C gcc -O2 (lower is better):

| benchmark | C gcc -O2 | C clang -O2 | Rust opt-level=3 | Zig ReleaseFast | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 1.000 | 2.370 | 2.368 | 2.356 | 4.077 | 0.167 |
| nbody | 1.000 | 0.966 | 0.668 | 0.667 | 1.151 | 0.670 |
| spectral | 1.000 | 1.033 | 0.993 | 0.993 | 1.019 | 0.526 |
| bintrees | 1.000 | 1.107 | 1.462 | 1.201 | 1.753 | 0.134 |
| bintrees_arena | 1.000 | 1.351 | 1.582 | 1.616 | 6.200 | 1.159 |
| fannkuch | 1.000 | 1.060 | 1.024 | 1.132 | 0.961 | 0.931 |
| mandelbrot | 1.000 | 1.030 | 1.034 | 1.039 | 1.039 | 0.560 |
| strmap | 1.000 | 0.980 | 1.010 | 0.717 | 1.190 | 0.700 |
| ack | 1.000 | 2.713 | 2.626 | 2.733 | 3.838 | 1.098 |
| **geomean all** | 1.000 | 1.295 | 1.294 | 1.241 | 1.836 | 0.536 |
| **geomean core** | 1.000 | 1.215 | 1.167 | 1.138 | 1.649 | 0.772 |

Helium against the best other language per program:

| benchmark | best other | Helium vs best other | result |
|---|---|---:|---|
| fib | C gcc -O2 | 0.167 | faster |
| nbody | Zig ReleaseFast | 1.004 | level |
| spectral | Zig ReleaseFast | 0.530 | faster |
| bintrees | C gcc -O2 | 0.134 | faster |
| bintrees_arena | C gcc -O2 | 1.159 | slower |
| fannkuch | Go | 0.969 | faster |
| mandelbrot | C gcc -O2 | 0.560 | faster |
| strmap | Zig ReleaseFast | 0.976 | level |
| ack | C gcc -O2 | 1.098 | slower |

Helium is faster on 5, level (within 3%) on 2 and slower on 2 of 9 programs against the best other language in this tier.

## Native builds

Every compiler may use this machine's whole instruction set (gcc and clang -march=native, rustc target-cpu=native, Zig mcpu=native, Go GOAMD64=v3, Helium --vhost).

Median wall time in milliseconds (lower is better):

| benchmark | C gcc -O3 -march=native | C clang -O3 -march=native | Rust target-cpu=native | Zig mcpu=native | Go GOAMD64=v3 | Helium --vhost |
|---|---:|---:|---:|---:|---:|---:|
| fib | 64.6 | 168.2 | 169.5 | 163.6 | 290.1 | 12.6 |
| nbody | 329.8 | 262.4 | 248.3 | 240.7 | 428.8 | 214.7 |
| spectral | 37.6 | 274.3 | 274.7 | 275.9 | 288.0 | 39.2 |
| bintrees | 677.7 | 729.5 | 1006.2 | 739.9 | 1107.7 | 88.6 |
| bintrees_arena | 55.7 | 103.4 | 120.8 | 161.8 | 460.2 | 91.2 |
| fannkuch | 1967.0 | 1907.5 | 1889.6 | 2069.3 | 1842.5 | 1794.2 |
| mandelbrot | 602.0 | 608.8 | 649.6 | 649.0 | 617.0 | 192.5 |
| strmap | 289.1 | 294.1 | 291.7 | 209.3 | 335.8 | 202.2 |
| ack | 55.5 | 185.6 | 181.2 | 193.7 | 266.6 | 74.5 |

Minimum user cycles relative to C gcc -O2 (lower is better):

| benchmark | C gcc -O3 -march=native | C clang -O3 -march=native | Rust target-cpu=native | Zig mcpu=native | Go GOAMD64=v3 | Helium --vhost |
|---|---:|---:|---:|---:|---:|---:|
| fib | 0.880 | 2.365 | 2.340 | 2.262 | 4.050 | 0.173 |
| nbody | 0.883 | 0.701 | 0.666 | 0.647 | 1.133 | 0.568 |
| spectral | 0.132 | 0.989 | 1.002 | 1.008 | 1.031 | 0.137 |
| bintrees | 1.031 | 1.122 | 1.462 | 1.200 | 1.731 | 0.134 |
| bintrees_arena | 0.715 | 1.356 | 1.583 | 1.583 | 6.028 | 1.159 |
| fannkuch | 1.061 | 1.035 | 1.024 | 1.129 | 0.969 | 0.931 |
| mandelbrot | 0.936 | 0.956 | 1.027 | 1.028 | 0.955 | 0.299 |
| strmap | 0.953 | 0.974 | 0.990 | 0.735 | 1.169 | 0.701 |
| ack | 0.832 | 2.716 | 2.721 | 2.749 | 3.673 | 1.034 |
| **geomean all** | 0.731 | 1.232 | 1.295 | 1.233 | 1.798 | 0.422 |
| **geomean core** | 0.678 | 1.137 | 1.169 | 1.135 | 1.609 | 0.564 |

Helium against the best other language per program:

| benchmark | best other | Helium vs best other | result |
|---|---|---:|---|
| fib | C gcc -O3 -march=native | 0.196 | faster |
| nbody | Zig mcpu=native | 0.877 | faster |
| spectral | C gcc -O3 -march=native | 1.036 | slower |
| bintrees | C gcc -O3 -march=native | 0.130 | faster |
| bintrees_arena | C gcc -O3 -march=native | 1.620 | slower |
| fannkuch | Go GOAMD64=v3 | 0.960 | faster |
| mandelbrot | C gcc -O3 -march=native | 0.320 | faster |
| strmap | Zig mcpu=native | 0.954 | faster |
| ack | C gcc -O3 -march=native | 1.242 | slower |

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
| C gcc -O2 | 16416 | 2452 | 44 |
| C gcc -O3 -march=native | 16416 | 2432 | 49 |
| C clang -O2 | 16344 | 2432 | 40 |
| C clang -O3 -march=native | 20568 | 2360 | 75 |
| Rust opt-level=3 | 4539736 | 2352 | 68 |
| Rust target-cpu=native | 4539112 | 2420 | 68 |
| Zig ReleaseFast | 1055936 | 320 | 276 |
| Zig mcpu=native | 1087808 | 320 | 294 |
| Go | 2375877 | 2072 | 16 |
| Go GOAMD64=v3 | 2364581 | 2056 | 16 |
| Helium | 19232 | 68 | 82 |
| Helium --vhost | 20240 | 72 | 73 |
