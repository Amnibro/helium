# GNM Head v4

Evaluates a Generative aNthropometric Model head and grows a groom on it.
The default pack is the synthetic fixture (`31` vertices, official parameter
names). Official weights are not in git.

```
python3 tools/gnm_pack.py fetch head build/gnm_head.gnm1
HC_LIB=hc/lib build/hcn build examples/gnm_head/gnm_head.amni -o /tmp/gnm_head
/tmp/gnm_head
/tmp/gnm_head build/gnm_head.gnm1 /tmp/gnm_out
```

`fetch` downloads `gnm_head.npz` from Hugging Face (`google/gnm-v4`, SHA-256
`89bfb586614cf9baf7afbbe552877d6e96ea9d1877117fb8d01ebca0b0a2fc44`), checks the
hash, and writes a GNM1 pack. `python3 tools/gnm_pack.py fetch openxr
build/gnm_openxr_head.gnm1` does the same for the 126-identity / 68-blendshape
OpenXR head. `python3 tools/gnm_pack.py pack model.npz out.gnm1` converts a
file you already have.

The program writes `head.obj` and `groom.hmg` (an `HMG2` groom `hair::load`
can draw). A JSON or `GNP1` pose from GMR, GLR, the OpenXR expression mapper,
or the JAX fitter can be applied with `gnm::apply_json` / `gnm::apply_bin`.
