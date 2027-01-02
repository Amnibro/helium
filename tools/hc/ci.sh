#!/bin/bash
set -u
R=$(cd "$(dirname "$0")/../.." && pwd); cd "$R"
B=${BUILD:-$R/build}; W=${CI_DIR:-$B/ci}; rm -rf "${W:?}"; mkdir -p "$W"
[ -x "$B/hcn" ] && [ -x "$B/hc" ] && [ -z "${REBUILD:-}" ] || BUILD="$B" hc/bootstrap.sh || exit 1
HN=${HC:-$B/hcn}; HC_=${HCC:-$B/hc}; fail=0
step() { local n=$1; shift; local o; o=$("$@" 2>&1); local r=$?; printf '%-9s %s\n' "$n" "$(printf '%s\n' "$o" | grep -v '^$' | if [[ $n =~ ^(native|c|web)$ ]]; then head -1; else tail -1; fi)"; [ $r -eq 0 ] || { fail=1; printf '%s\n' "$o" | grep -v '^$' | tail -n 15 | sed 's/^/    /'; }; }
base() { local l=$1 r=$2 f=$3; grep -P "^(pass|gpu)\t" "$r" | cut -f2 | sort > "$W/$l.pass"; [ -f "$f" ] && { local lost; lost=$(comm -23 "$f" "$W/$l.pass"); [ -z "$lost" ] || { echo "$l lost: $lost"; fail=1; }; }; }
step native env HC_NATIVE=1 nice -n 19 timeout 2400 python3 tools/hc/difftest.py . "$HN" "$W/native"; base native "$W/native/report.txt" tools/hc/baseline/native.txt
step c nice -n 19 timeout 2400 python3 tools/hc/difftest.py . "$HC_" "$W/c"; base c "$W/c/report.txt" tools/hc/baseline/c.txt
step web env HCW="$HN" HC_NATIVE=1 nice -n 19 timeout 2400 python3 tools/hc/difftest.py . tools/hc/hcweb.sh "$W/web"; base web "$W/web/report.txt" tools/hc/baseline/web.txt
step vecfuzz python3 tools/hc/vecfuzz.py "$HN" 600 1
step vecweb env VFWEB=1 python3 tools/hc/vecfuzz.py "$HN" 140 7001
step he tools/hc/hetest.sh "$HN"
step lsp timeout 300 python3 tools/hc/lsptest.py "$HN"
step webhost tools/hc/webtest.sh "$HN"
step pkg python3 tools/hc/pkgtest.py "$HN"
step lut tools/hc/luttest.sh "$HN"
step err python3 tools/hc/errtest.py "$HN"
step warn tools/hc/warntest.sh "$HN"
step nav sh -c 'HC_LIB=hc/lib "$0" build hc/test/nav/nav_test.amni -o "$1/nt" 2>/dev/null && "$1/nt"' "$HN" "$W"
step grow sh -c 'HC_LIB=hc/lib "$0" build hc/test/grow/grow_test.amni -o "$1/gt" 2>/dev/null && "$1/gt"' "$HN" "$W"
step physkit sh -c 'for t in mover_test ragdoll_test; do HC_LIB=hc/lib "$0" build hc/test/physics/$t.amni -o "$1/$t" 2>/dev/null && "$1/$t" || exit 1; done' "$HN" "$W"
step crowd sh -c 'HC_LIB=hc/lib "$0" build hc/test/nav/crowd_test.amni -o "$1/ct" 2>/dev/null && "$1/ct"' "$HN" "$W"
step meshpack sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/meshpack_test.amni -o "$1/mp" 2>/dev/null && "$1/mp"' "$HN" "$W"
step mesh2hair sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/mesh2hair_test.amni -o "$1/m2h" 2>/dev/null && "$1/m2h"' "$HN" "$W"
step gnm sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/gnm_test.amni -o "$1/gnm" 2>/dev/null && "$1/gnm" && HC_LIB=hc/lib "$0" build examples/gnm_head/gnm_head.amni -o "$1/gnm_ex" 2>/dev/null && "$1/gnm_ex"' "$HN" "$W"
step vbd sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/vbd_check.amni -o "$1/vbd" 2>/dev/null && "$1/vbd" | grep -qx "vbd: ok"' "$HN" "$W"
step v4 sh -c 'HC_LIB=hc/lib "$0" build bench/heavyweights/helium/mandelbrot.amni -o "$1/m4" --vhost 2>/dev/null && HC_LIB=hc/lib "$0" build bench/heavyweights/helium/mandelbrot.amni -o "$1/m0" 2>/dev/null && for n in 1 2 3 5 7 13 50 201 333 1000; do [ "$("$1/m4" $n)" = "$("$1/m0" $n)" ] || { echo "v4 differs at $n"; exit 1; }; done; echo "v4: mandelbrot matches the default build at 10 sizes"' "$HN" "$W"
step vecsmall sh -c 'HC_LIB=hc/lib "$0" build hc/test/vec_small_array.he -o "$1/vs" --v3 2>/dev/null && [ "$("$1/vs")" = "$(cat hc/test/vec_small_array.out)" ] && objdump -D -b binary -mi386:x86-64 -M intel "$1/vs" | grep -qE "v(mul|add|sub)pd +ymm" || { echo "small fixed-array loops wrong or no longer vectorized"; exit 1; }; echo "vecsmall: constant loops over 32-element arrays use packed doubles"' "$HN" "$W"
step noise sh -c 'HC_LIB=hc/lib "$0" build hc/test/noise/noise_test.amni -o "$1/nz" 2>/dev/null && "$1/nz"' "$HN" "$W"
step terrain sh -c 'HC_LIB=hc/lib "$0" build hc/test/terrain/terrain_test.amni -o "$1/tr" 2>/dev/null && "$1/tr"' "$HN" "$W"
step ocean sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/ocean_test.amni -o "$1/oc" 2>/dev/null && "$1/oc"' "$HN" "$W"
step fluid sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/fluid_test.amni -o "$1/fl" 2>/dev/null && "$1/fl"' "$HN" "$W"
step voxel sh -c 'HC_LIB=hc/lib "$0" build hc/test/voxel/voxel_test.amni -o "$1/vx" 2>/dev/null && "$1/vx"' "$HN" "$W"
step texgen sh -c 'HC_LIB=hc/lib "$0" build hc/test/texgen/texgen_test.amni -o "$1/tg" 2>/dev/null && "$1/tg"' "$HN" "$W"
step splat sh -c 'HC_LIB=hc/lib "$0" build hc/test/splat/splat_test.amni -o "$1/sp" 2>/dev/null && "$1/sp"' "$HN" "$W"
LEAN=${LEAN:-/mnt/data/ai/tools/lean4/lean-4.36.0-linux/bin/lean}
[ -x "$LEAN" ] && step prove sh -c 'HC_LIB=hc/lib "$0" build tools/prove/prove.amni -o "$1/prove" 2>/dev/null && "$1/prove" hc/lib/gfx/meshopt.amni "$1/Meshopt.lean" Meshopt hc/lib/gfx/meshopt.lean unzig s8 s16 && "$2" "$1/Meshopt.lean" && "$1/prove" hc/lib/splat/splat.amni "$1/Splat.lean" Splat hc/lib/splat/splat.lean stream_total && "$2" "$1/Splat.lean"' "$HN" "$W" "$LEAN"
step net sh -c 'HC_LIB=hc/lib "$0" build hc/test/net/net_test.amni -o "$1/net" 2>/dev/null && "$1/net"' "$HN" "$W"
step stream sh -c 'HC_LIB=hc/lib "$0" build hc/test/stream/stream_test.amni -o "$1/st" 2>/dev/null && STREAM_DIR="$1/stream" "$1/st"' "$HN" "$W"
step audio3d sh -c 'HC_LIB=hc/lib "$0" build hc/test/audio3d/audio3d_test.amni -o "$1/a3" 2>/dev/null && "$1/a3"' "$HN" "$W"
step vorbis sh -c 'HC_LIB=hc/lib "$0" build hc/test/audio/vorbis_check.amni -o "$1/vb" 2>/dev/null && "$1/vb"' "$HN" "$W"
step hud sh -c 'gunzip -c hc/test/hud/trees.txt.gz > "$1/trees.txt" && HC_LIB=hc/lib "$0" build hc/test/hud/hud_test.amni -o "$1/hud" 2>/dev/null && HUD_TREES="$1/trees.txt" "$1/hud"' "$HN" "$W"
step edit sh -c 'HC_LIB=hc/lib "$0" build hc/test/edit/edit_test.amni -o "$1/edit" 2>/dev/null && "$1/edit" && HC_LIB=hc/lib "$0" build hc/apps/editor/editor.amni -o "$1/editor" 2>/dev/null' "$HN" "$W"
step touch sh -c 'HC_LIB=hc/lib "$0" build hc/test/mobile/touch_test.amni -o "$1/touch" 2>/dev/null && "$1/touch"' "$HN" "$W"
step scal sh -c 'HC_LIB=hc/lib "$0" build hc/test/mobile/scal_test.amni -o "$1/scal" 2>/dev/null && "$1/scal" && HC_LIB=hc/lib "$0" build hc/apps/mobile/mobile.amni -o "$1/mobile" 2>/dev/null' "$HN" "$W"
step import_up sh -c 'HC_LIB=hc/lib "$0" build hc/test/import_up/app/main.amni -o "$1/iu" 2>/dev/null && "$1/iu" | grep -q "parent directory" && ! HC_LIB=hc/lib "$0" build hc/test/import_up/bad.amni -o "$1/iub" 2>&1 | grep -q "runtime error" && ! HC_LIB=hc/lib "$0" build hc/test/import_up/kw.amni -o "$1/iub" 2>&1 | grep -q "runtime error"' "$HN" "$W"
step adl sh -c 'cd hc/test/adl && HC_LIB=../../lib "$0" build main.amni -o "$1/adl" 2>/dev/null && "$1/adl" | cmp -s - main.out && HC_LIB=../../lib "$2" build main.amni -o "$1/adl.c" 2>/dev/null && cc -w -I../.. -o "$1/adlc" "$1/adl.c" -lm && "$1/adlc" | cmp -s - main.out && echo ok' "$HN" "$W" "$HC_"
step libm sh -c 'HC_LIB=hc/lib "$0" build test/libm/drive_libm.amni -o "$1/libm" 2>/dev/null && "$1/libm" < test/libm/cases.txt | grep -q "| libm 12000/12000" && echo ok' "$HN" "$W"
step net_sock sh -c 'for t in net_tcp net_udp net_poll; do HC_LIB=hc/lib "$0" build hc/test/net_sock/$t.he -o "$1/$t" 2>/dev/null && "$1/$t" | cmp -s - hc/test/net_sock/$t.out || exit 1; done' "$HN" "$W"
step net_quic sh -c 'for t in cert tls wire conn link udp speed; do HC_LIB=hc/lib "$0" build hc/test/net_quic/$t.he -o "$1/$t" 2>/dev/null && "$1/$t" "$1/$t.d" | cmp -s - hc/test/net_quic/$t.out || exit 1; done' "$HN" "$W"
step net_httpd sh -c 'for t in wsproto_test httpd_wire_test httpd_fuzz_test httpd_loop_test; do HC_LIB=hc/lib "$0" build hc/test/net_httpd/$t.he -o "$1/$t" 2>/dev/null && "$1/$t" | cmp -s - hc/test/net_httpd/$t.out || exit 1; done' "$HN" "$W"
step net_tls sh -c 'HC_LIB=hc/lib "$0" build hc/test/net_tls/tls_depth_test.he -o "$1/tls_depth" 2>/dev/null && "$1/tls_depth" | cmp -s - hc/test/net_tls/tls_depth_test.out' "$HN" "$W"
step codec_deflate sh -c 'HC_LIB=hc/lib "$0" build hc/test/codec_deflate/deflate_test.he -o "$1/deflate_t" 2>/dev/null && "$1/deflate_t" | cmp -s - hc/test/codec_deflate/deflate_test.out' "$HN" "$W"
step net_http_client sh -c 'HC_LIB=hc/lib "$0" build hc/test/net_http_client/http_client_test.he -o "$1/hc_t" 2>/dev/null && "$1/hc_t" | cmp -s - hc/test/net_http_client/http_client_test.out' "$HN" "$W"
step proc sh -c 'HC_LIB=hc/lib "$0" build hc/test/proc/proc_test.he -o "$1/proc_t" 2>/dev/null && "$1/proc_t" | cmp -s - hc/test/proc/proc_test.out' "$HN" "$W"
step db sh -c 'HC_LIB=hc/lib "$0" build hc/test/db/db_test.he -o "$1/db_t" 2>/dev/null && "$1/db_t" | cmp -s - hc/test/db/db_test.out' "$HN" "$W"
step fmt sh -c 'HC_LIB=hc/lib "$0" build hc/test/fmt/fmt_test.he -o "$1/fmt_t" 2>/dev/null && "$1/fmt_t" | cmp -s - hc/test/fmt/fmt_test.out' "$HN" "$W"
step args sh -c 'for v in X=1 HC_INL=0 HC_INL=3 HC_INL=7 HC_XA3=1 HC_NOXA=1; do env $v HC_LIB=hc/lib "$0" build hc/test/args/args_test.he -o "$1/args_t" 2>/dev/null && "$1/args_t" | cmp -s - hc/test/args/args_test.out || { echo "$v differs"; exit 1; }; done' "$HN" "$W"
step args_fuzz sh -c 'HC_LIB=hc/lib "$0" build hc/test/args/args_fuzz.he -o "$1/args_f" 2>/dev/null && HC_LIB=hc/lib nice -n 19 "$1/args_f" "$0" clang hc "$1/args_w" 1 7 12 7' "$HN" "$W"
step crypto env HC="$HN" tools/crypto/check.sh
step crypto_depth sh -c 'HC_LIB=hc/lib "$0" build hc/test/crypto_depth/crypto_depth_test.he -o "$1/cd_t" 2>/dev/null && "$1/cd_t" | cmp -s - hc/test/crypto_depth/crypto_depth_test.out' "$HN" "$W"
step codec_audio sh -c 'HC_LIB=hc/lib "$0" build hc/test/codec_audio/audio_rtc_test.he -o "$1/ar_t" 2>/dev/null && "$1/ar_t" | cmp -s - hc/test/codec_audio/audio_rtc_test.out' "$HN" "$W"
step text_a11y sh -c 'HC_LIB=hc/lib "$0" build hc/test/text_a11y/text_a11y_test.he -o "$1/ta_t" 2>/dev/null && "$1/ta_t" | cmp -s - hc/test/text_a11y/text_a11y_test.out' "$HN" "$W"
step plat sh -c 'HC_LIB=hc/lib "$0" build hc/test/plat/plat_test.he -o "$1/pl_t" 2>/dev/null && "$1/pl_t" | cmp -s - hc/test/plat/plat_test.out' "$HN" "$W"
step desk_webview sh -c 'HC_LIB=hc/lib "$0" build hc/test/desk_webview/desk_webview_test.he -o "$1/dw_t" 2>/dev/null && "$1/dw_t" | cmp -s - hc/test/desk_webview/desk_webview_test.out' "$HN" "$W"
step gf sh -c 'for v in HC_VK HC_NOVK HC_NOA64; do for t in gf/gf_dot gf/gf17_tab hex_vk words_vk ord_vk; do env "$v=1" HC_LIB=hc/lib "$0" build hc/test/$t.he -o "$1/gf" 2>/dev/null && "$1/gf" $v | cmp -s - hc/test/$t.out || exit 1; done; done' "$HN" "$W"
[ -n "${HELIUM_QUIC_INTEROP:-}" ] && step quic_interop sh -c 'HC_LIB=hc/lib "$0" build hc/test/net_quic/interop.he -o "$1/interop" 2>/dev/null && "$1/interop" "$1/interop.d" | cmp -s - hc/test/net_quic/interop.out' "$HN" "$W"
[ -n "${HELIUM_GFX_TEST:-}" ] && step gfx env GFX_OUT="${GFX_OUT:-$W/gfx}" tools/hc/gfxtest.sh "$HN"
[ -n "${HELIUM_GFX_TEST:-}" ] && step splats sh -c 'HC_LIB=hc/lib "$0" build hc/test/gfx/splats_check.amni -o "$1/sc" 2>/dev/null && "$1/sc" | grep -qx "splats: ok"' "$HN" "$W"
[ -n "${HELIUM_WGSL_TEST:-}" ] && step wgsl node tools/hc/wgsltest.mjs "$HN"
[ -n "${HELIUM_WEBGPU_TEST:-}" ] && step webgpu sh -c '${GPU_LOCK:+flock "$GPU_LOCK"} node tools/hc/webgputest.mjs "$0"' "$HN"
[ $fail -eq 0 ] && echo "ci: ok" || echo "ci: FAILED"; exit $fail
