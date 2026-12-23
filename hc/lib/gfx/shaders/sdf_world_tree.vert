#define SDF_VERT 1
#define SOFT 1
#include "sdf_world.glsl"
#include "sdf_world_map.glsl"
#include "sdf_world_sky.glsl"
#include "sdf_world_wood.glsl"
layout(set = 1, binding = 1) uniform SdfTreeU { vec4 tk; vec4 bl[128]; };
layout(location = 0) out vec2 out_uv;
layout(location = 1) flat out vec4 out_l;
layout(location = 2) flat out vec4 out_s;
layout(location = 3) flat out vec4 out_i;
layout(location = 4) flat out vec4 out_t;
layout(location = 5) flat out vec4 out_d;
layout(location = 6) flat out vec4 out_a;
layout(location = 7) flat out vec4 out_k;
layout(location = 8) flat out vec4 out_g;
void main() {
	int bi = gl_InstanceIndex >> 8, ci = gl_InstanceIndex & 255, k = int(tk.x), vi = gl_VertexIndex;
	vec2 b = (bi & 1) == 0 ? bl[bi >> 1].xy : bl[bi >> 1].zw, i = b + vec2(ci & 15, ci >> 4), g; float h, sp; vec3 r;
	gl_Position = vec4(2.0, 2.0, 2.0, 1.0); out_uv = vec2(0.0); out_l = vec4(0.0); out_s = vec4(0.0); out_i = vec4(0.0); out_t = vec4(0.0); out_d = vec4(0.0); out_a = vec4(0.0); out_k = vec4(0.0); out_g = vec4(0.0);
	if (!plant(k, i, g, h, sp, r)) return;
	float hh = hmap(g), e = k == 2 ? 0.0004 : 0.004, sl = length(vec2(hmap(g + vec2(e, 0.0)) - hh, hmap(g + vec2(0.0, e)) - hh)) / e; if (sl > (k == 2 ? 1.1 : 1.7)) return;
	vec3 dl = (ae.xyz * g.x + an.xyz * g.y) * dot(zen.xyz, az.xyz) / A_RG; float s = 2.0 * dot(zen.xyz, dl) + dot(dl, dl), m = sqrt(1.0 + s); vec3 dz = (dl - zen.xyz * (s / (m + 1.0))) / m, up = normalize(zen.xyz + dz), p = zen.xyz * (hh - cam.x) + dz * (A_RG + hh);
	float ds = length(p), far = rg[k * 2].w, nr = rg[k * 2 + 1].z, lim = far * (0.72 + 0.26 * r.z), gz = clamp((lim - ds) / (far * 0.07), 0.0, 1.0) * (nr > 0.0 ? clamp((ds - nr * (0.72 + 0.26 * r.z)) / (nr * 0.07), 0.0, 1.0) : 1.0); h *= gz; if (gz <= 0.0 || h < ds * cam.y * 1.5) return;
	p -= up * h * (sp > 0.5 && sp < 3.5 ? 0.035 : 0.01);
	vec3 c = p + up * h * 0.5; float t = length(c), rw = h * slim(sp) * (k == 1 ? 1.35 : 1.0); vec3 v = -c / t; float vu = clamp(dot(v, up), -0.99, 0.985), el = max(asin(vu), 0.0);
	vec3 hd = normalize(v - up * vu), x = normalize(ae.xyz - up * dot(ae.xyz, up)), z = cross(x, up), rt = cross(up, hd), ua = up * cos(el) - hd * sin(el), da = hd * cos(el) + up * sin(el); float yw = r.z * 6.2831853, a0 = atan(dot(hd, x), dot(hd, z)) + yw, he = h * 0.5 * cos(el) + rw * sin(el);
	vec2 cr = vec2(vi & 1, vi >> 1) * 2.0 - 1.0; vec3 wp = c + rt * (cr.x * rw + (cr.y > 0.0 ? sin(cam.z * 1.4 + r.x * 40.0) * h * (k == 2 ? 0.03 : 0.004) : 0.0)) + ua * cr.y * he; float w = dot(wp, fwd.xyz); if (w < 0.0002) return;
	gl_Position = vec4(dot(wp, rgt.xyz) / (cam.w * res.x / res.y) + (rgt.w - 2.0 * jit.x / res.x) * w, dot(wp, upv.xyz) / cam.w + (upv.w + 2.0 * jit.y / res.y) * w, w * w / (w + 0.05), w);
	vec3 ld = normalize(sun.xyz), o = zen.xyz * (A_RG + cam.x), ins, tr; float mu = dot(up, ld), sh = 1.0;
	for (int j = 0; j < 12; j++) { float q = 0.016 * pow(1.62, float(j)); vec3 pp = c + ld * q; sh = min(sh, 0.5 + (alt(pp) - hmap(gno(pp))) / (q * 0.03)); if (sh <= 0.0) break; }
	scatter(o, c / t, t, ld, 5, ins, tr);
	vec3 sc = pow(max(textureLod(tex_c, guv(g, slot(lvl(g))), 0.0).rgb, 0.0), vec3(2.2));
	out_uv = cr; out_l = vec4(sp, lay(a0, el), t); out_s = vec4(trn(o + c, ld) * 2.2 * cshade(c, mu, ld, hh + h, max(t * cam.y, 2e-6)), clamp(sh, 0.0, 1.0)); out_i = vec4(ins, rw); out_t = vec4(tr, r.x); out_d = vec4(dot(ld, rt), dot(ld, ua), dot(ld, da), dot(up, ua)); out_a = vec4(sc, mu); out_k = vec4(skyamb(mu), 0.0); out_g = vec4(h * 0.5, sqrt(h * h * 0.25 + 2.0 * rw * rw), he, 0.0);
}
