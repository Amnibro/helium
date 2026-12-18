#!/bin/bash
# gfxtest.sh hc: builds hc/test/gfx/gfx_smoke.amni against hc/lib/gfx and checks
# its CPU output against gfx_smoke.out, then runs the headless GPU checks
# (sun-sweep furnace, sphere grid vs hc/test/gfx/golden/spheres.png with the effects off
# and vs golden/spheres_default.png with the shipped look, full frame, timing, motion,
# TAA, upscaling, shadows).
# Needs libSDL3 and a Vulkan device; ci.sh only runs it when HELIUM_GFX_TEST=1.
# Both goldens are required: a missing golden or PSNR <= 40 dB fails.
# GPU_LOCK=<file> serializes the GPU run on a shared machine (blocking flock).
# GFX_OUT=<dir> keeps the rendered PNGs and the raw output (default: a temp dir).
# GFX_MAKE_GOLDEN is handled by gfx_smoke alone (this script only passes the
#   environment through): 1 writes both goldens and fails the run so a new golden is
#   never taken silently (review and commit them, then rerun); 0 or unset runs the
#   checks; anything else fails. A missing golden fails inside gfx_smoke.
# Results meant for hc/test/gfx/results/ come from a clean worktree: the header shows
#   the number of changed files and a warning when it is not 0.
# GPUTIME=0 skips the gputime Vulkan layer (GPU-timestamp frame times) built from
#   tools/hc/gputime with $CC (default cc).
# GFX_REQUIRE_GPU=1 makes "no GPU" a failure instead of "gfxtest: SKIPPED (no GPU)".
# $GFX_OUT/results.txt gets the raw results with a header (date, commit, command, host,
#   Vulkan device and driver, package versions) for hc/test/gfx/results/.
# First, on the CPU: hc/test/gfx/tools/make_ms_lut.amni must reproduce
#   hc/lib/gfx/shaders/ms_lut.glsl byte for byte and pass its grazing-corner check and
#   its independent-integrator check (check 0).
H=${1:?usage: gfxtest.sh hc}; R=$(cd "$(dirname "$0")/../.." && pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
O=${GFX_OUT:-$T}; mkdir -p "$O"; G="$R/hc/test/gfx/golden/spheres.png"; G2="$R/hc/test/gfx/golden/spheres_default.png"; RES="$O/results.txt"
DIRTY=$(git -C "$R" status --porcelain 2>/dev/null | wc -l)
{
	echo "# tools/hc/gfxtest.sh run, raw output"
	[ -n "${GPU_LOCK:-}" ] && echo "# GPU part run under: flock $GPU_LOCK (headless, no window)"
	echo "# date: $(date -Iseconds)"
	echo "# commit: $(git -C "$R" rev-parse HEAD 2>/dev/null)  (worktree changes: $DIRTY)"
	[ "$DIRTY" = 0 ] || echo "# WARNING: the worktree has $DIRTY changed files; these results are not for hc/test/gfx/results/"
	c=""; for v in MESA_VK_DEVICE_SELECT CC GPU_LOCK GPUTIME FURNACE_K GFX_MAKE_GOLDEN GFX_REQUIRE_GPU; do [ -n "${!v+x}" ] && c="$c$v='${!v}' "; done
	[ -n "${GFX_OUT:-}" ] && c="${c}GFX_OUT=<dir> "
	echo "# command: ${c}tools/hc/gfxtest.sh $*"
	echo "# host: $(uname -srm)"
	command -v vulkaninfo > /dev/null && vulkaninfo --summary 2>/dev/null | grep -E "^\s*(apiVersion|conformanceVersion|deviceName|driverInfo|driverName)\s*=" | sed "s/^\s*/# vulkan: /"
	command -v pacman > /dev/null && echo "# packages: $(pacman -Q sdl3 vulkan-radeon mesa 2>/dev/null | tr '\n' ' ')"
	echo "# gpu-timestamp: tools/hc/gputime Vulkan layer, one timestamp pair per primary command"
	echo "#   buffer (TOP_OF_PIPE at begin, BOTTOM_OF_PIPE at end), summed per submit; raw log: gputime.log"
	echo "# wall-clock: gfx::time() around render + submit + fence wait; no readback in either"
	echo "#"
} > "$RES"
say() { echo "$@"; echo "$@" >> "$RES"; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/tools/make_ms_lut.amni" > "$T/ms_lut.glsl" 2> "$O/ms_lut.txt" || { echo "gfxtest: make_ms_lut failed"; tail -n 5 "$T/ms_lut.glsl" "$O/ms_lut.txt"; exit 1; }
cat "$O/ms_lut.txt"; cat "$O/ms_lut.txt" >> "$RES"
cmp -s "$T/ms_lut.glsl" "$R/hc/lib/gfx/shaders/ms_lut.glsl" || { say "gfxtest: FAILED: make_ms_lut output differs from hc/lib/gfx/shaders/ms_lut.glsl"; exit 1; }
grep -q "^make_ms_lut: grazing compensation: .* PASS$" "$O/ms_lut.txt" || { say "gfxtest: FAILED: make_ms_lut grazing check"; exit 1; }
grep -q "^make_ms_lut: nodes vs independent integrator .* PASS$" "$O/ms_lut.txt" || { say "gfxtest: FAILED: make_ms_lut independent-integrator check"; exit 1; }
say "gfxtest: ms_lut.glsl reproduced byte for byte"
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/rt/bvh_check.amni" > "$O/bvh_check.txt" 2>&1; cat "$O/bvh_check.txt"; cat "$O/bvh_check.txt" >> "$RES"
grep -q "^bvh: ok$" "$O/bvh_check.txt" || { say "gfxtest: FAILED: BVH vs brute-force ray check"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/meshlet_check.amni" > "$O/meshlet_check.txt" 2>&1; cat "$O/meshlet_check.txt"; cat "$O/meshlet_check.txt" >> "$RES"
grep -q "^meshlet: ok$" "$O/meshlet_check.txt" || { say "gfxtest: FAILED: meshlet builder checks"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/cloth_check.amni" > "$O/cloth_check.txt" 2>&1; cat "$O/cloth_check.txt"; cat "$O/cloth_check.txt" >> "$RES"
grep -q "^cloth: ok$" "$O/cloth_check.txt" || { say "gfxtest: FAILED: cloth solver checks"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/garment_check.amni" > "$O/garment_check.txt" 2>&1; cat "$O/garment_check.txt"; cat "$O/garment_check.txt" >> "$RES"
grep -q "^garment: ok$" "$O/garment_check.txt" || { say "gfxtest: FAILED: garment bars"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/garment_follow_check.amni" > "$O/garment_follow_check.txt" 2>&1; cat "$O/garment_follow_check.txt"; cat "$O/garment_follow_check.txt" >> "$RES"
grep -q "^follow: ok$" "$O/garment_follow_check.txt" || { say "gfxtest: FAILED: garment follow bars"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/meshopt_check.amni" "$R/hc/test/gfx/fixtures/meshopt_cases.bin" > "$O/meshopt_check.txt" 2>&1; cat "$O/meshopt_check.txt"; cat "$O/meshopt_check.txt" >> "$RES"
grep -q "^meshopt: ok$" "$O/meshopt_check.txt" || { say "gfxtest: FAILED: meshopt decoder checks"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/draco_check.amni" "$R/hc/test/gfx/fixtures/draco_cases.bin" > "$O/draco_check.txt" 2>&1; cat "$O/draco_check.txt"; cat "$O/draco_check.txt" >> "$RES"
grep -q "^draco: ok$" "$O/draco_check.txt" || { say "gfxtest: FAILED: draco decoder checks"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/webp_check.amni" "$R/hc/test/gfx/fixtures/webp_cases.bin" > "$O/webp_check.txt" 2>&1; cat "$O/webp_check.txt"; cat "$O/webp_check.txt" >> "$RES"
grep -q "^webp: ok$" "$O/webp_check.txt" || { say "gfxtest: FAILED: webp decoder checks"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/video_check.amni" "$O" > "$O/video_check.txt" 2>&1; cat "$O/video_check.txt"; cat "$O/video_check.txt" >> "$RES"
grep -q "^video: ok$" "$O/video_check.txt" || { say "gfxtest: FAILED: video encoder checks"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/soak_check.amni" > "$O/soak_check.txt" 2>&1; cat "$O/soak_check.txt"; cat "$O/soak_check.txt" >> "$RES"
grep -q "^soak: ok$" "$O/soak_check.txt" || { say "gfxtest: FAILED: wet fabric bars"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/locks_check.amni" > "$O/locks_check.txt" 2>&1; cat "$O/locks_check.txt"; cat "$O/locks_check.txt" >> "$RES"
grep -q "^locks: ok$" "$O/locks_check.txt" || { say "gfxtest: FAILED: card lock bars"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/mesh2hair_load.amni" > "$O/mesh2hair_load.txt" 2>&1; cat "$O/mesh2hair_load.txt"; cat "$O/mesh2hair_load.txt" >> "$RES"
grep -qE "^mesh2hair load: (ok|skipped)$" "$O/mesh2hair_load.txt" || { say "gfxtest: FAILED: mesh2hair hair::load round trip"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/gnm_load.amni" > "$O/gnm_load.txt" 2>&1; cat "$O/gnm_load.txt"; cat "$O/gnm_load.txt" >> "$RES"
grep -qE "^gnm load: (ok|skipped)$" "$O/gnm_load.txt" || { say "gfxtest: FAILED: gnm hair::load round trip"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" run "$R/hc/test/gfx/gi/cornell_pt.amni" mask > "$T/gi_mask.txt" 2> "$T/gi_mask.err" || { say "gfxtest: FAILED: cornell_pt mask"; tail -n 5 "$T/gi_mask.err"; exit 1; }
[ "$(wc -l < "$T/gi_mask.txt")" = 16384 ] || { say "gfxtest: FAILED: cornell_pt mask is not 128 x 128"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" build "$R/hc/test/gfx/gfx_smoke.amni" -o "$T/gs" > "$T/build.txt" 2>&1 || { echo "gfxtest: build failed"; grep -av "W[0-9]" "$T/build.txt" | tail -n 5; exit 1; }
E=()
if [ "${GPUTIME:-1}" != 0 ]; then
	"$R/tools/hc/gputime/build.sh" "$T/layer" > "$T/layer.txt" 2>&1 || { echo "gfxtest: gputime layer build failed"; tail -n 5 "$T/layer.txt"; exit 1; }
	: > "$O/gputime.log"; E=(env VK_LAYER_PATH="$T/layer" VK_INSTANCE_LAYERS=VK_LAYER_HELIUM_gputime HELIUM_GPUTIME="$O/gputime.log")
fi
L=(); [ -n "${GPU_LOCK:-}" ] && L=(flock "$GPU_LOCK")
"${L[@]}" env GFX_MS_LUT="$R/hc/lib/gfx/shaders/ms_lut.glsl" GFX_GI_DIR="$R/hc/test/gfx/gi" GFX_GI_MASK="$T/gi_mask.txt" "${E[@]}" "$T/gs" "$O" "$G" "$G2" > "$T/all.txt" 2> "$T/err.txt"; rc=$?
cp "$T/all.txt" "$O/gfx_smoke.txt" 2>/dev/null; cat "$T/all.txt" >> "$RES" 2>/dev/null
[ $rc = 0 ] || { echo "gfxtest: run failed"; tail -n 5 "$T/all.txt" "$T/err.txt"; exit 1; }
grep -av "^gpu:" "$T/all.txt" > "$T/cpu.txt"
cmp -s "$T/cpu.txt" "$R/hc/test/gfx/gfx_smoke.out" || { echo "gfxtest: CPU output differs"; diff "$T/cpu.txt" "$R/hc/test/gfx/gfx_smoke.out"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" build "$R/hc/test/gfx/soak_look.amni" -o "$T/sl" > "$T/sl_build.txt" 2>&1 || { echo "gfxtest: soak_look build failed"; grep -av "W[0-9]" "$T/sl_build.txt" | tail -n 5; exit 1; }
"${L[@]}" env GFX_MS_LUT="$R/hc/lib/gfx/shaders/ms_lut.glsl" "$T/sl" > "$O/soak_look.txt" 2>&1; cat "$O/soak_look.txt"; cat "$O/soak_look.txt" >> "$RES"
grep -q "^soak look: \(ok\|skipped\)$" "$O/soak_look.txt" || { say "gfxtest: FAILED: wet fabric look (S6)"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" build "$R/hc/test/gfx/locks_look.amni" -o "$T/ll" > "$T/ll_build.txt" 2>&1 || { echo "gfxtest: locks_look build failed"; grep -av "W[0-9]" "$T/ll_build.txt" | tail -n 5; exit 1; }
"${L[@]}" env GFX_MS_LUT="$R/hc/lib/gfx/shaders/ms_lut.glsl" "$T/ll" > "$O/locks_look.txt" 2>&1; cat "$O/locks_look.txt"; cat "$O/locks_look.txt" >> "$RES"
grep -q "^locks look: \(ok\|skipped\)$" "$O/locks_look.txt" || { say "gfxtest: FAILED: card lock look (L5, L6)"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" build "$R/hc/test/gfx/rt/rq_check.he" -o "$T/rq" > "$T/rq_build.txt" 2>&1 || { echo "gfxtest: rq_check build failed"; grep -av "W[0-9]" "$T/rq_build.txt" | tail -n 5; exit 1; }
"${L[@]}" "$T/rq" > "$O/rq_check.txt" 2>&1; cat "$O/rq_check.txt"; cat "$O/rq_check.txt" >> "$RES"
grep -q "^rq: \(ok\|skipped\)" "$O/rq_check.txt" || { say "gfxtest: FAILED: hardware ray query (R1)"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" build "$R/hc/test/gfx/gi/cornell_hw.he" -o "$T/chw" > "$T/chw_build.txt" 2>&1 || { echo "gfxtest: cornell_hw build failed"; grep -av "W[0-9]" "$T/chw_build.txt" | tail -n 5; exit 1; }
zcat "$R/hc/test/gfx/gi/cornell_ref.txt.gz" > "$T/cornell_ref.txt"
"${L[@]}" "$T/chw" "$T/cornell_ref.txt" > "$O/cornell_hw.txt" 2>&1; cat "$O/cornell_hw.txt"; cat "$O/cornell_hw.txt" >> "$RES"
grep -q "^hwrt cornell: \(ok\|skipped\)" "$O/cornell_hw.txt" || { say "gfxtest: FAILED: hardware ray tracing reference (R2-R5, P3)"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "$H" build "$R/hc/test/gfx/pt/pt_check.he" -o "$T/ptc" > "$T/ptc_build.txt" 2>&1 || { echo "gfxtest: pt_check build failed"; grep -av "W[0-9]" "$T/ptc_build.txt" | tail -n 5; exit 1; }
"${L[@]}" "$T/ptc" "$R/hc/lib/gfx/shaders/ms_lut.glsl" > "$O/pt_check.txt" 2>&1; cat "$O/pt_check.txt"; cat "$O/pt_check.txt" >> "$RES"
grep -q "^pathtrace: \(ok\|skipped\)" "$O/pt_check.txt" || { say "gfxtest: FAILED: path tracer (P1, P2, P4-P12)"; exit 1; }
if [ "${GFX_REQUIRE_GPU:-0}" = 1 ] && grep -q "skipped" "$O/rq_check.txt" "$O/cornell_hw.txt" "$O/pt_check.txt"; then say "gfxtest: FAILED: no ray-query device (GFX_REQUIRE_GPU=1)"; exit 1; fi
HC_LIB=${HC_LIB:-$R/hc/lib} "${L[@]}" env GFX_MS_LUT="$R/hc/lib/gfx/shaders/ms_lut.glsl" "$H" run "$R/hc/test/gfx/local_shadow_check.amni" > "$O/local_shadow_check.txt" 2>&1; grep -av "^WARNING" "$O/local_shadow_check.txt"; cat "$O/local_shadow_check.txt" >> "$RES"
grep -q "^local: ok$" "$O/local_shadow_check.txt" || { say "gfxtest: FAILED: local shadow atlas bars"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "${L[@]}" env GFX_MS_LUT="$R/hc/lib/gfx/shaders/ms_lut.glsl" "$H" run "$R/hc/test/gfx/gi_dynamic_check.amni" > "$O/gi_dynamic_check.txt" 2>&1; grep -av "^WARNING" "$O/gi_dynamic_check.txt"; cat "$O/gi_dynamic_check.txt" >> "$RES"
grep -q "^gi dynamic: ok$" "$O/gi_dynamic_check.txt" || { say "gfxtest: FAILED: dynamic GI bars"; exit 1; }
HC_LIB=${HC_LIB:-$R/hc/lib} "${L[@]}" env GFX_MS_LUT="$R/hc/lib/gfx/shaders/ms_lut.glsl" "$H" run "$R/hc/test/gfx/impostor_check.amni" "$O" > "$O/impostor_check.txt" 2>&1; grep -av "^WARNING" "$O/impostor_check.txt"; cat "$O/impostor_check.txt" >> "$RES"
grep -q "^impostor: \(ok\|skipped\)$" "$O/impostor_check.txt" || { say "gfxtest: FAILED: impostor bars (I1-I5)"; exit 1; }
grep -a "^gpu:" "$T/all.txt"; g=$(grep -a "^gpu: \(ok\|skipped\|FAILED\)" "$T/all.txt")
case "$g" in
	"gpu: ok"*) say "gfxtest: ok";;
	"gpu: skipped"*) if [ "${GFX_REQUIRE_GPU:-0}" = 1 ]; then say "gfxtest: FAILED: no GPU (GFX_REQUIRE_GPU=1)"; exit 1; fi; say "gfxtest: SKIPPED (no GPU); CPU checks ok";;
	*) say "gfxtest: GPU checks failed"; exit 1;;
esac
