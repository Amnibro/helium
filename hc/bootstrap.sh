#!/bin/bash
set -euo pipefail
d=$(cd "$(dirname "$0")" && pwd); b=${BUILD:-$d/../build}; mkdir -p "$b"; b=$(cd "$b" && pwd); cd "$d"
cc=${CC:-clang}; fl="-O2 -fwrapv -w -I$d"; nd=${HCN_DEFS--DGS_STACK_RESERVE=4294967296}
stage() { HC_LIB=lib "$1" hc.he "$2" || { echo "bootstrap: $1 failed on hc.he" >&2; exit 1; }; }
if [ -f "$d/seed/hc.c" ]; then $cc $fl "$d/seed/hc.c" -o "$b/hc0" -lm; else ${STAGE0:-helium} build "$d/hc.he" -o "$b/hc0"; fi
stage "$b/hc0" "$b/hc1.c"; $cc $fl "$b/hc1.c" -o "$b/hc1" -lm
stage "$b/hc1" "$b/hc2.c"; $cc $fl "$b/hc2.c" -o "$b/hc2" -lm
stage "$b/hc2" "$b/hc3.c"
cmp -s "$b/hc2.c" "$b/hc3.c" || { echo "bootstrap: stage2 and stage3 differ" >&2; exit 1; }
HC_LIB=lib "$b/hc2" hc.he "$b/hcn1" --native $nd || { echo "bootstrap: native build of hc failed" >&2; exit 1; }
HC_LIB=lib "$b/hcn1" hc.he "$b/hcn" --native $nd || { echo "bootstrap: native hc failed on hc.he" >&2; exit 1; }
cmp -s "$b/hcn1" "$b/hcn" || { echo "bootstrap: native self-build differs" >&2; exit 1; }
HC_LIB=lib "$b/hcn" hc.he "$b/hcn.c" && cmp -s "$b/hc3.c" "$b/hcn.c" || { echo "bootstrap: native hc emits different C" >&2; exit 1; }
mv "$b/hc2" "$b/hc"; cp "$b/hc3.c" "$d/seed/hc.c"; rm -f "$b"/hc0 "$b"/hc1 "$b"/hc1.c "$b"/hc2.c "$b"/hc3.c "$b"/hcn1 "$b"/hcn.c
echo "bootstrap ok: $b/hc (native self-host: $b/hcn)"
