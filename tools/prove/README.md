# prove

Turns pure integer functions of a Helium source file into Lean 4 definitions, so properties of the shipped code are proved by the Lean checker (the idea of google/anneal for Rust, applied to Helium).

    prove SOURCE OUT NAMESPACE PROOFS FUNCTION...
    lean OUT

Each function becomes `def name` over Lean's unbounded `Int`, and `def name_fits`, a proposition saying the 64-bit run never overflows, divides by zero or shifts out of range. A theorem about `name` holds for the machine code on every input where `name_fits` holds. PROOFS is a file of hand-written theorems appended to OUT (`-` for none); `sorry`, `admit` and `axiom` are refused.

The subset: int parameters, an int or bool result, `let`, guard returns, conditionals, calls to earlier listed functions, `min`, `max`, `abs`, and the operators `* / % + - << >> < > <= >= == != && ||` plus `&` with a low-bit mask. Anything else is reported as outside the subset.

Proved today (tools/hc/ci.sh step `prove`, run when Lean 4 is installed):

- `hc/lib/gfx/meshopt.lean`: `unzig` inverts zigzag coding and never overflows; `s8` and `s16` land in range, keep the low bits and leave in-range values alone.
- `hc/lib/splat/splat.lean`: `stream_total` stays between 0 and n, is at least 1 for a non-empty cloud and equals n at the last level.

Built from `prove.gold`.
