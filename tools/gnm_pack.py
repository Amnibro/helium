#!/usr/bin/env python3
# Convert Google GNM Head .npz weights to a little-endian GNM1 pack, and
# write the synthetic fixtures the Helium tests load. Official weights are
# not stored in the repository.
#
#   python3 tools/gnm_pack.py pack gnm_head.npz build/gnm_head.gnm1
#   python3 tools/gnm_pack.py fetch head build/gnm_head.gnm1
#   python3 tools/gnm_pack.py fetch openxr build/gnm_openxr_head.gnm1
#   python3 tools/gnm_pack.py fixtures
#
# fetch downloads
#   https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_head.npz
#   https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_openxr_head.npz
# verifies the published SHA-256, then writes a GNM1 pack.

import hashlib
import struct
import sys
import urllib.request

import numpy as np

HEAD_URL = "https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_head.npz"
OPENXR_URL = "https://huggingface.co/google/gnm-v4/resolve/main/v4_0/gnm_openxr_head.npz"
HEAD_SHA = "89bfb586614cf9baf7afbbe552877d6e96ea9d1877117fb8d01ebca0b0a2fc44"
OPENXR_SHA = "92b12b276fa9612c529ff58ff68847691ba31ec3551f498f8f7e32a5dc544229"

# GNM1 flags. The Helium reader in hc/lib/gfx/gnm.amni uses the same bits.
FLAG_QUADS = 1
FLAG_TRI_UV = 2
FLAG_QUAD_UV = 4
FLAG_POSE = 8
FLAG_MIRROR = 16


def _put_str(out, text):
    raw = text.encode("utf-8")
    if len(raw) > 65535:
        raise ValueError("string too long")
    out.extend(struct.pack("<H", len(raw)))
    out.extend(raw)


def _f32(a, n):
    arr = np.asarray(a, dtype=np.float32).reshape(-1)
    if arr.size != n:
        raise ValueError(f"expected {n} floats, got {arr.size}")
    return arr.tobytes()


def _i32(a, n):
    arr = np.asarray(a, dtype=np.int32).reshape(-1)
    if arr.size != n:
        raise ValueError(f"expected {n} ints, got {arr.size}")
    return arr.tobytes()


def write_gnm1(path, model):
    """Write one GNM1 pack. Arrays are C-order float32 / int32."""
    verts = np.asarray(model["template_vertex_positions"], dtype=np.float32)
    joints = np.asarray(model["template_joint_positions"], dtype=np.float32)
    ident = np.asarray(model["vertex_identity_basis"], dtype=np.float32)
    jident = np.asarray(model["joint_identity_basis"], dtype=np.float32)
    expr = np.asarray(model["expression_basis"], dtype=np.float32)
    skin = np.asarray(model["skinning_weights"], dtype=np.float32)
    tris = np.asarray(model["triangles"], dtype=np.int32)
    parents = np.asarray(model["joint_parent_indices"], dtype=np.int32)
    groups = np.asarray(model["vertex_groups"], dtype=np.float32)
    nvert = int(verts.shape[0])
    njoint = int(joints.shape[0])
    nident = int(ident.shape[0])
    nexpr = int(expr.shape[0])
    ntri = int(tris.shape[0])
    ngroup = int(groups.shape[0])
    quads = model.get("quads")
    tri_uv = model.get("triangle_uvs")
    quad_uv = model.get("quad_uvs")
    pose = model.get("pose_correctives_regressor")
    mirror = model.get("mirror_indices")
    nquad = 0 if quads is None else int(np.asarray(quads).shape[0])
    flags = 0
    if nquad:
        flags |= FLAG_QUADS
    if tri_uv is not None:
        flags |= FLAG_TRI_UV
    if quad_uv is not None and nquad:
        flags |= FLAG_QUAD_UV
    if pose is not None:
        flags |= FLAG_POSE
    if mirror is not None:
        flags |= FLAG_MIRROR
    comps = model.get("mesh_component_names") or []
    out = bytearray()
    out.extend(b"GNM1")
    out.extend(struct.pack("<HH", 1, flags))
    out.extend(struct.pack("<8I", nvert, ntri, nquad, nident, nexpr, njoint, ngroup, len(comps)))
    out.extend(_f32(verts, nvert * 3))
    out.extend(_f32(joints, njoint * 3))
    out.extend(_f32(ident, nident * nvert * 3))
    out.extend(_f32(jident, nident * njoint * 3))
    out.extend(_f32(expr, nexpr * nvert * 3))
    out.extend(_f32(skin, njoint * nvert))
    out.extend(_i32(tris, ntri * 3))
    if flags & FLAG_QUADS:
        out.extend(_i32(quads, nquad * 4))
    if flags & FLAG_TRI_UV:
        out.extend(_f32(tri_uv, ntri * 6))
    if flags & FLAG_QUAD_UV:
        out.extend(_f32(quad_uv, nquad * 8))
    out.extend(_i32(parents, njoint))
    out.extend(_f32(groups, ngroup * nvert))
    if flags & FLAG_POSE:
        out.extend(_f32(pose, 9 * njoint * nvert * 3))
    if flags & FLAG_MIRROR:
        out.extend(_i32(mirror, nvert))
    _put_str(out, str(model["version"]))
    _put_str(out, str(model["variant"]))
    for name in model["identity_names"]:
        _put_str(out, str(name))
    for name in model["expression_names"]:
        _put_str(out, str(name))
    for name in model["joint_names"]:
        _put_str(out, str(name))
    for name in model["vertex_group_names"]:
        _put_str(out, str(name))
    for name in comps:
        _put_str(out, str(name))
    with open(path, "wb") as f:
        f.write(out)
    return len(out)


def pack_npz(src, dst):
    """Read an official (or any) GNM .npz and write a GNM1 pack."""
    z = np.load(src, allow_pickle=False)
    need = [
        "version",
        "variant",
        "template_vertex_positions",
        "template_joint_positions",
        "vertex_identity_basis",
        "joint_identity_basis",
        "expression_basis",
        "identity_names",
        "joint_names",
        "expression_names",
        "joint_parent_indices",
        "skinning_weights",
        "triangles",
        "vertex_groups",
        "vertex_group_names",
    ]
    missing = [k for k in need if k not in z.files]
    if missing:
        raise SystemExit("npz is missing " + ", ".join(missing))

    def scalar_str(key):
        val = z[key]
        if val.shape == ():
            return str(val)
        return str(val.reshape(-1)[0])

    model = {
        "version": scalar_str("version"),
        "variant": scalar_str("variant"),
        "template_vertex_positions": z["template_vertex_positions"],
        "template_joint_positions": z["template_joint_positions"],
        "vertex_identity_basis": z["vertex_identity_basis"],
        "joint_identity_basis": z["joint_identity_basis"],
        "expression_basis": z["expression_basis"],
        "identity_names": [str(s) for s in z["identity_names"]],
        "expression_names": [str(s) for s in z["expression_names"]],
        "joint_names": [str(s) for s in z["joint_names"]],
        "joint_parent_indices": z["joint_parent_indices"],
        "skinning_weights": z["skinning_weights"],
        "triangles": z["triangles"],
        "vertex_groups": z["vertex_groups"],
        "vertex_group_names": [str(s) for s in z["vertex_group_names"]],
        "mesh_component_names": [str(s) for s in z["mesh_component_names"]] if "mesh_component_names" in z.files else [],
    }
    if "quads" in z.files:
        model["quads"] = z["quads"]
    if "triangle_uvs" in z.files:
        model["triangle_uvs"] = z["triangle_uvs"]
    if "quad_uvs" in z.files:
        model["quad_uvs"] = z["quad_uvs"]
    if "pose_correctives_regressor" in z.files:
        model["pose_correctives_regressor"] = z["pose_correctives_regressor"]
    if "mirror_indices" in z.files:
        model["mirror_indices"] = z["mirror_indices"]
    n = write_gnm1(dst, model)
    print(f"wrote {dst} ({n} bytes) variant={model['variant']} version={model['version']}")


def _download(url, sha, dest):
    print(f"downloading {url}")
    urllib.request.urlretrieve(url, dest)
    digest = hashlib.sha256(open(dest, "rb").read()).hexdigest()
    if digest != sha:
        raise SystemExit(f"sha256 mismatch for {dest}: {digest} != {sha}")
    print(f"sha256 ok {digest}")


def fetch(which, dst):
    if which in ("head", "gnm_head"):
        url, sha, tmp = HEAD_URL, HEAD_SHA, dst + ".npz"
    elif which in ("openxr", "openxr_head", "gnm_openxr_head"):
        url, sha, tmp = OPENXR_URL, OPENXR_SHA, dst + ".npz"
    else:
        raise SystemExit("fetch variant must be head or openxr")
    _download(url, sha, tmp)
    pack_npz(tmp, dst)


HEAD_GROUPS = [
    "skin", "skin_exterior", "left", "right", "hockey_mask",
    "upper_lip", "lower_lip", "mouth_sock", "tongue", "gums", "teeth",
    "upper_teeth_and_gums", "lower_teeth_and_gums", "eyes",
    "left_eye", "right_eye", "eye_sockets", "eye_interiors", "eye_exteriors",
    "scleras", "irises", "pupils", "ears",
    "expression_basis_left_eye", "expression_basis_right_eye",
    "expression_basis_mouth_nose_ears",
    "forehead_region", "left_brow_region", "middle_brow_region", "right_brow_region",
    "left_temple_region", "right_temple_region",
    "left_orbital_region", "right_orbital_region",
    "left_zygomatic_region", "right_zygomatic_region",
    "nose_region", "left_parotid_region", "right_parotid_region",
    "left_infraorbital_region", "right_infraorbital_region",
    "left_cheek_region", "right_cheek_region",
    "upper_lip_region", "lower_lip_region", "chin_region",
]

OPENXR_EXPR = [
    "brow_lowerer_l", "brow_lowerer_r", "cheek_puff_l", "cheek_puff_r",
    "cheek_raiser_l", "cheek_raiser_r", "cheek_suck_l", "cheek_suck_r",
    "chin_raiser_b", "chin_raiser_t", "dimpler_l", "dimpler_r",
    "eyes_closed_l", "eyes_closed_r",
    "eyes_look_down_l", "eyes_look_down_r", "eyes_look_left_l", "eyes_look_left_r",
    "eyes_look_right_l", "eyes_look_right_r", "eyes_look_up_l", "eyes_look_up_r",
    "inner_brow_raiser_l", "inner_brow_raiser_r",
    "jaw_drop", "jaw_sideways_left", "jaw_sideways_right", "jaw_thrust",
    "lid_tightener_l", "lid_tightener_r",
    "lip_corner_depressor_l", "lip_corner_depressor_r",
    "lip_corner_puller_l", "lip_corner_puller_r",
    "lip_funneler_lb", "lip_funneler_lt", "lip_funneler_rb", "lip_funneler_rt",
    "lip_pressor_l", "lip_pressor_r", "lip_pucker_l", "lip_pucker_r",
    "lip_stretcher_l", "lip_stretcher_r",
    "lip_suck_lb", "lip_suck_lt", "lip_suck_rb", "lip_suck_rt",
    "lip_tightener_l", "lip_tightener_r", "lips_toward",
    "lower_lip_depressor_l", "lower_lip_depressor_r",
    "mouth_left", "mouth_right", "nose_wrinkler_l", "nose_wrinkler_r",
    "outer_brow_raiser_l", "outer_brow_raiser_r",
    "upper_lid_raiser_l", "upper_lid_raiser_r",
    "upper_lip_raiser_l", "upper_lip_raiser_r",
    "tongue_out", "tongue_left", "tongue_right", "tongue_up", "tongue_down",
]


def _head_ident_names():
    return [f"head_{i:03d}" for i in range(170)] + [f"eyes_{i:03d}" for i in range(3)] + [f"teeth_{i:03d}" for i in range(80)]


def _head_expr_names():
    names = []
    for prefix, n in (("left_eye_region", 100), ("right_eye_region", 100), ("lower_face_region", 150)):
        names.extend(f"{prefix}_{i:03d}" for i in range(n))
    names.append("tongue_mean")
    names.extend(f"tongue_{i:03d}" for i in range(31))
    names.append("pupils_000")
    return names


def _openxr_ident_names():
    return [f"head_{i:03d}" for i in range(113)] + [f"eyes_{i:03d}" for i in range(3)] + [f"teeth_{i:03d}" for i in range(10)]


def _mini_geometry():
    """A 28-vertex stand-in that carries the official parameter names.

    Vertex roles, shared with hc/test/gfx/gnm_test.amni:
      0 crown, 1..3 brows L/M/R, 4..5 temples, 6..7 cheeks, 8 nose,
      9..11 upper lip, 12..14 lower lip, 15 chin, 16 neck,
      17..19 left eye interior, 20..22 right eye exterior,
      23 tongue, 24 upper tooth, 25 lower tooth, 26 back, 27 jaw.
    """
    p = np.zeros((28, 3), np.float32)
    p[0] = (0.00, 0.30, 0.00)
    p[1] = (-0.04, 0.25, 0.08)
    p[2] = (0.00, 0.25, 0.09)
    p[3] = (0.04, 0.25, 0.08)
    p[4] = (-0.08, 0.22, 0.00)
    p[5] = (0.08, 0.22, 0.00)
    p[6] = (-0.06, 0.16, 0.06)
    p[7] = (0.06, 0.16, 0.06)
    p[8] = (0.00, 0.18, 0.11)
    p[9] = (-0.02, 0.145, 0.09)
    p[10] = (0.00, 0.14, 0.10)
    p[11] = (0.02, 0.145, 0.09)
    p[12] = (-0.02, 0.115, 0.08)
    p[13] = (0.00, 0.11, 0.09)
    p[14] = (0.02, 0.115, 0.08)
    p[15] = (0.00, 0.08, 0.06)
    p[16] = (0.00, 0.02, 0.00)
    p[17] = (-0.035, 0.225, 0.09)
    p[18] = (-0.025, 0.220, 0.095)
    p[19] = (-0.030, 0.210, 0.09)
    p[20] = (0.035, 0.225, 0.09)
    p[21] = (0.025, 0.220, 0.095)
    p[22] = (0.030, 0.210, 0.09)
    p[23] = (0.00, 0.12, 0.04)
    p[24] = (0.00, 0.135, 0.07)
    p[25] = (0.00, 0.112, 0.065)
    p[26] = (0.00, 0.20, -0.08)
    p[27] = (0.00, 0.07, 0.04)
    # Extra tongue and tooth vertices so those UDIM tiles have a pure triangle.
    p = np.vstack([p, np.array([
        [0.01, 0.12, 0.045],
        [-0.01, 0.118, 0.04],
        [0.012, 0.136, 0.072],
    ], np.float32)])
    tris = np.array([
        [0, 4, 26], [0, 26, 5], [0, 1, 2], [0, 2, 3],
        [1, 2, 3],
        [9, 10, 11],
        [12, 13, 14],
        [15, 27, 13],
        [6, 8, 7],
        [17, 18, 19],
        [20, 21, 22],
        [23, 28, 29],
        [24, 30, 25],
        [16, 26, 6],
        [4, 6, 1], [5, 3, 7],
    ], np.int32)
    quads = np.array([[0, 4, 26, 5]], np.int32)
    tri_uv = np.zeros((len(tris), 3, 2), np.float32)
    for t in range(len(tris)):
        tri_uv[t, 0] = (0.0, 0.0)
        tri_uv[t, 1] = (1.0, 0.0)
        tri_uv[t, 2] = (0.0, 1.0)
    quad_uv = np.array([[[0.1, 0.2], [0.8, 0.2], [0.8, 0.9], [0.1, 0.9]]], np.float32)
    joints = np.array([
        [0.00, 0.04, 0.00],
        [0.00, 0.18, 0.02],
        [-0.03, 0.22, 0.09],
        [0.03, 0.22, 0.09],
    ], np.float32)
    parents = np.array([-1, 0, 1, 1], np.int32)
    nv = p.shape[0]
    skin = np.zeros((4, nv), np.float32)
    skin[1, :] = 1
    skin[1, 16] = 0
    skin[0, 16] = 1
    skin[1, 17:20] = 0
    skin[2, 17:20] = 1
    skin[1, 20:23] = 0
    skin[3, 20:23] = 1
    g = {name: np.zeros(nv, np.float32) for name in HEAD_GROUPS}
    def put(name, ids, w=1):
        for i in ids:
            g[name][i] = w
    skin_ids = [i for i in range(28) if i not in (17, 18, 19, 20, 21, 22, 23, 24, 25)]
    put("skin", skin_ids)
    put("skin_exterior", skin_ids)
    put("left", [1, 4, 6, 9, 12, 17, 18, 19])
    put("right", [3, 5, 7, 11, 14, 20, 21, 22])
    put("hockey_mask", [1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
    put("upper_lip", [9, 10, 11])
    put("lower_lip", [12, 13, 14])
    put("mouth_sock", [10, 13, 23])
    put("tongue", [23, 28, 29])
    put("gums", [24, 25, 30])
    put("teeth", [24, 25, 30])
    put("upper_teeth_and_gums", [24, 30])
    put("lower_teeth_and_gums", [25])
    put("eyes", [17, 18, 19, 20, 21, 22])
    put("left_eye", [17, 18, 19])
    put("right_eye", [20, 21, 22])
    put("eye_sockets", [1, 2, 3])
    put("eye_interiors", [17, 18, 19])
    put("eye_exteriors", [20, 21, 22])
    put("scleras", [17, 20])
    put("irises", [18, 21])
    put("pupils", [19, 22])
    put("ears", [4, 5], 0.4)
    put("expression_basis_left_eye", [1, 17, 18, 19])
    put("expression_basis_right_eye", [3, 20, 21, 22])
    put("expression_basis_mouth_nose_ears", [4, 5, 8, 9, 10, 11, 12, 13, 14, 15])
    put("forehead_region", [0])
    put("left_brow_region", [1])
    put("middle_brow_region", [2])
    put("right_brow_region", [3])
    put("left_temple_region", [4])
    put("right_temple_region", [5])
    put("left_orbital_region", [1, 17])
    put("right_orbital_region", [3, 20])
    put("left_zygomatic_region", [6])
    put("right_zygomatic_region", [7])
    put("nose_region", [8])
    put("left_parotid_region", [4, 6])
    put("right_parotid_region", [5, 7])
    put("left_infraorbital_region", [6])
    put("right_infraorbital_region", [7])
    put("left_cheek_region", [6])
    put("right_cheek_region", [7])
    put("upper_lip_region", [9, 10, 11])
    put("lower_lip_region", [12, 13, 14])
    put("chin_region", [15, 27])
    groups = np.stack([g[name] for name in HEAD_GROUPS], axis=0)
    mirror = np.arange(nv, dtype=np.int32)
    pairs = [(1, 3), (4, 5), (6, 7), (9, 11), (12, 14), (17, 20), (18, 21), (19, 22)]
    for a, b in pairs:
        mirror[a] = b
        mirror[b] = a
    return {
        "verts": p,
        "tris": tris,
        "quads": quads,
        "tri_uv": tri_uv,
        "quad_uv": quad_uv,
        "joints": joints,
        "parents": parents,
        "skin": skin,
        "groups": groups,
        "mirror": mirror,
    }


def _bases(geo, nident, nexpr, jaw_index, crown_scale):
    v = geo["verts"].shape[0]
    ident = np.zeros((nident, v, 3), np.float32)
    jident = np.zeros((nident, 4, 3), np.float32)
    expr = np.zeros((nexpr, v, 3), np.float32)
    # Identity 0 lengthens the crown and lifts the head joint with it.
    ident[0, 0, 1] = 0.02 * crown_scale
    jident[0, 1, 1] = 0.01 * crown_scale
    if nident > 170:
        ident[170, 17:20, 0] = 0.005
    if nident > 173:
        ident[173, 24, 1] = 0.01
        ident[173, 30, 1] = 0.01
    # One expression moves the chin and the lower lip. On the head model that
    # column is lower_face_region_000 (200). On OpenXR it is jaw_drop (24).
    # Column norm is about 1 so a 1e-4 Tikhonov term barely shrinks the map.
    expr[jaw_index, 15, 1] = -0.8
    expr[jaw_index, 12:15, 1] = -0.4
    pose = np.zeros((36, v * 3), np.float32)
    # Neck rotation's (R00 - 1) feature pushes the crown on x.
    pose[0, 0] = 0.05
    return ident, jident, expr, pose


def _model(variant):
    geo = _mini_geometry()
    if variant == "head":
        ident_names = _head_ident_names()
        expr_names = _head_expr_names()
        jaw = 200
    else:
        ident_names = _openxr_ident_names()
        expr_names = OPENXR_EXPR
        jaw = 24
    ident, jident, expr, pose = _bases(geo, len(ident_names), len(expr_names), jaw, 1.0)
    return {
        "version": "4.0",
        "variant": "head" if variant == "head" else "openxr_head",
        "template_vertex_positions": geo["verts"],
        "template_joint_positions": geo["joints"],
        "vertex_identity_basis": ident,
        "joint_identity_basis": jident,
        "expression_basis": expr,
        "identity_names": ident_names,
        "expression_names": expr_names,
        "joint_names": ["neck", "head", "left_eye", "right_eye"],
        "joint_parent_indices": geo["parents"],
        "skinning_weights": geo["skin"],
        "triangles": geo["tris"],
        "quads": geo["quads"],
        "triangle_uvs": geo["tri_uv"],
        "quad_uvs": geo["quad_uv"],
        "vertex_groups": geo["groups"],
        "vertex_group_names": HEAD_GROUPS,
        "mesh_component_names": [
            "skin", "left_eye", "right_eye",
            "upper_teeth_and_gums", "lower_teeth_and_gums", "tongue",
        ],
        "pose_correctives_regressor": pose,
        "mirror_indices": geo["mirror"],
    }


def write_fixtures(folder):
    import os
    os.makedirs(folder, exist_ok=True)
    head = _model("head")
    ox = _model("openxr")
    # The OpenXR jaw column equals the head lower-face column, so the
    # least-squares map sends jaw_drop onto lower_face_region_000.
    ox["expression_basis"][24] = head["expression_basis"][200]
    h = write_gnm1(os.path.join(folder, "gnm_mini_head.gnm1"), head)
    o = write_gnm1(os.path.join(folder, "gnm_mini_openxr.gnm1"), ox)
    np.savez_compressed(os.path.join(folder, "gnm_mini_head.npz"), **_npz_dict(head))
    print(f"fixtures {h} and {o} bytes")


def _npz_dict(model):
    d = {}
    for key, val in model.items():
        if isinstance(val, list):
            width = max(1, max(len(s) for s in val))
            d[key] = np.array(val, dtype=f"<U{width}")
        elif isinstance(val, str):
            d[key] = np.array(val, dtype=f"<U{max(1, len(val))}")
        else:
            d[key] = val
    return d


def main(argv):
    if len(argv) < 2:
        raise SystemExit(__doc__)
    cmd = argv[1]
    if cmd == "pack" and len(argv) == 4:
        pack_npz(argv[2], argv[3])
    elif cmd == "fetch" and len(argv) == 4:
        fetch(argv[2], argv[3])
    elif cmd == "fixtures":
        folder = argv[2] if len(argv) > 2 else "hc/test/gfx/fixtures"
        write_fixtures(folder)
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main(sys.argv)
