#!/usr/bin/env python3
# Fetch the CC0 Smithsonian / pyvista Washington bust used by examples/tissue.
# The mesh is not stored in git.
#
#   python3 tools/tissue_fetch.py build/tissue_model

import hashlib
import os
import sys
import urllib.request

OBJ_URL = "https://github.com/pyvista/data/raw/master/Data/washington_bust/washington_bust.obj"
DIFF_URL = "https://github.com/pyvista/data/raw/master/Data/washington_bust/washington_bust_diffuse.jpg"
OBJ_SHA = "b97b76991d612158ee1945a74cb9dd86c0d65e001c7912d862041f36b0850893"
DIFF_SHA = "721d0e391fd1ccd3c5d643b32ba03ab5be383f85aa8301175e3f17dd966d1b60"


def fetch(url, path, sha):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    if os.path.isfile(path):
        got = hashlib.sha256(open(path, "rb").read()).hexdigest()
        if got == sha:
            print("have", path)
            return
    print("get", url)
    urllib.request.urlretrieve(url, path)
    got = hashlib.sha256(open(path, "rb").read()).hexdigest()
    if got != sha:
        raise SystemExit(f"hash mismatch for {path}: {got}")
    print("ok", path)


def main():
    dest = sys.argv[1] if len(sys.argv) > 1 else "build/tissue_model"
    fetch(OBJ_URL, os.path.join(dest, "washington_bust.obj"), OBJ_SHA)
    fetch(DIFF_URL, os.path.join(dest, "washington_bust_diffuse.jpg"), DIFF_SHA)
    print("tissue model ready in", dest)


if __name__ == "__main__":
    main()
