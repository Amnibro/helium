# Heavyweights

Date 2026-12-09. CPU AMD Ryzen 9 9950X3D 16-Core Processor. Kernel 7.3.6-arch1-2. 7 interleaved rounds per program, user cycles from the hardware counter, output verified byte for byte against the first build.

Toolchains: gcc (GCC) 16.2.1 20260810; clang version 23.1.5; rustc 1.98.1 (48a229cea 2026-09-01); Zig 0.17.0; go version go1.27.3 linux/amd64; Helium commit 23482fe2.

## Portable builds

Every compiler targets the baseline x86-64 instruction set, so the binaries run on any 64-bit PC.

Median wall time in milliseconds (lower is better):

| benchmark | C gcc -O2 | C clang -O2 | Rust opt-level=3 | Zig ReleaseFast | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 73.0 | 168.4 | 165.3 | 168.5 | 291.6 | 12.5 |
| nbody | 375.9 | 362.6 | 252.1 | 249.6 | 435.8 | 254.4 |
| spectral | 276.7 | 285.1 | 276.9 | 275.6 | 283.3 | 146.7 |
| bintrees | 666.1 | 728.1 | 1015.0 | 747.6 | 1123.2 | 114.8 |
| fannkuch | 1821.2 | 1953.3 | 1874.5 | 2050.0 | 1758.7 | 1689.2 |
| mandelbrot | 612.7 | 625.9 | 633.1 | 627.4 | 625.9 | 344.0 |
| strmap | 253.3 | 261.7 | 261.0 | 186.3 | 305.7 | 187.6 |
| ack | 57.9 | 163.2 | 162.7 | 162.7 | 235.6 | 113.2 |

Minimum user cycles relative to C gcc -O2 (lower is better):

| benchmark | C gcc -O2 | C clang -O2 | Rust opt-level=3 | Zig ReleaseFast | Go | Helium |
|---|---:|---:|---:|---:|---:|---:|
| fib | 1.000 | 2.362 | 2.262 | 2.337 | 4.063 | 0.170 |
| nbody | 1.000 | 0.966 | 0.668 | 0.667 | 1.150 | 0.669 |
| spectral | 1.000 | 1.032 | 0.991 | 0.991 | 1.016 | 0.524 |
| bintrees | 1.000 | 1.092 | 1.453 | 1.203 | 1.735 | 0.175 |
| fannkuch | 1.000 | 1.058 | 1.030 | 1.121 | 0.962 | 0.927 |
| mandelbrot | 1.000 | 1.024 | 1.023 | 1.024 | 1.023 | 0.561 |
| strmap | 1.000 | 1.000 | 1.049 | 0.749 | 1.162 | 0.754 |
| ack | 1.000 | 2.855 | 2.857 | 2.857 | 3.856 | 1.948 |
| **geomean all** | 1.000 | 1.296 | 1.272 | 1.209 | 1.567 | 0.547 |
| **geomean core** | 1.000 | 1.206 | 1.131 | 1.084 | 1.314 | 0.803 |

Helium against the best other language per program:

| benchmark | best other | Helium vs best other | result |
|---|---|---:|---|
| fib | C gcc -O2 | 0.170 | faster |
| nbody | Zig ReleaseFast | 1.003 | level |
| spectral | Zig ReleaseFast | 0.529 | faster |
| bintrees | C gcc -O2 | 0.175 | faster |
| fannkuch | Go | 0.964 | faster |
| mandelbrot | C gcc -O2 | 0.561 | faster |
| strmap | Zig ReleaseFast | 1.008 | level |
| ack | C gcc -O2 | 1.948 | slower |

Helium is faster on 5, level (within 3%) on 2 and slower on 1 of 8 programs against the best other language in this tier.

## Native builds

Every compiler may use this machine's whole instruction set (gcc and clang -march=native, rustc target-cpu=native, Zig mcpu=native, Go GOAMD64=v3, Helium --vhost).

Median wall time in milliseconds (lower is better):

| benchmark | C gcc -O3 -march=native | C clang -O3 -march=native | Rust target-cpu=native | Zig mcpu=native | Go GOAMD64=v3 | Helium --vhost |
|---|---:|---:|---:|---:|---:|---:|
| fib | 64.1 | 168.4 | 163.6 | 161.6 | 289.3 | 12.4 |
| nbody | 330.1 | 264.3 | 248.3 | 241.6 | 427.2 | 214.8 |
| spectral | 37.7 | 272.6 | 276.4 | 277.2 | 286.7 | 39.3 |
| bintrees | 663.3 | 719.1 | 1008.5 | 746.5 | 1110.8 | 113.7 |
| fannkuch | 1937.2 | 1899.3 | 1862.0 | 2065.6 | 1787.3 | 1699.7 |
| mandelbrot | 568.1 | 577.2 | 628.4 | 626.2 | 583.7 | 182.8 |
| strmap | 252.8 | 251.5 | 264.8 | 192.7 | 301.9 | 187.1 |
| ack | 48.0 | 163.8 | 165.3 | 162.5 | 233.5 | 110.7 |

Minimum user cycles relative to C gcc -O2 (lower is better):

| benchmark | C gcc -O3 -march=native | C clang -O3 -march=native | Rust target-cpu=native | Zig mcpu=native | Go GOAMD64=v3 | Helium --vhost |
|---|---:|---:|---:|---:|---:|---:|
| fib | 0.876 | 2.360 | 2.272 | 2.253 | 4.032 | 0.169 |
| nbody | 0.883 | 0.701 | 0.665 | 0.646 | 1.129 | 0.567 |
| spectral | 0.132 | 0.988 | 1.002 | 1.006 | 1.029 | 0.137 |
| bintrees | 1.002 | 1.094 | 1.445 | 1.199 | 1.720 | 0.174 |
| fannkuch | 1.060 | 1.037 | 1.021 | 1.129 | 0.965 | 0.932 |
| mandelbrot | 0.924 | 0.943 | 1.015 | 1.013 | 0.953 | 0.297 |
| strmap | 0.986 | 0.971 | 1.049 | 0.759 | 1.160 | 0.753 |
| ack | 0.834 | 2.855 | 2.866 | 2.865 | 3.869 | 1.910 |
| **geomean all** | 0.732 | 1.218 | 1.271 | 1.202 | 1.550 | 0.417 |
| **geomean core** | 0.674 | 1.111 | 1.130 | 1.083 | 1.299 | 0.560 |

Helium against the best other language per program:

| benchmark | best other | Helium vs best other | result |
|---|---|---:|---|
| fib | C gcc -O3 -march=native | 0.193 | faster |
| nbody | Zig mcpu=native | 0.878 | faster |
| spectral | C gcc -O3 -march=native | 1.035 | slower |
| bintrees | C gcc -O3 -march=native | 0.174 | faster |
| fannkuch | Go GOAMD64=v3 | 0.966 | faster |
| mandelbrot | C gcc -O3 -march=native | 0.322 | faster |
| strmap | Zig mcpu=native | 0.992 | level |
| ack | C gcc -O3 -march=native | 2.291 | slower |

Helium is faster on 5, level (within 3%) on 1 and slower on 2 of 8 programs against the best other language in this tier.

## Size, memory and compile time (nbody)

| toolchain | binary bytes | peak memory KB | compile ms |
|---|---:|---:|---:|
| C gcc -O2 | 16416 | 2480 | 45 |
| C gcc -O3 -march=native | 16416 | 2460 | 47 |
| C clang -O2 | 16344 | 2472 | 42 |
| C clang -O3 -march=native | 20568 | 2420 | 75 |
| Rust opt-level=3 | 4539768 | 2408 | 72 |
| Rust target-cpu=native | 4539160 | 2392 | 76 |
| Zig ReleaseFast | 1055952 | 316 | 286 |
| Zig mcpu=native | 1087824 | 320 | 311 |
| Go | 2375877 | 3760 | 21 |
| Go GOAMD64=v3 | 2364581 | 3748 | 18 |
| Helium | 20448 | 72 | 63 |
| Helium --vhost | 21456 | 72 | 64 |
