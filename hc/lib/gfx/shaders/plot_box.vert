#define SDF_VERT 1
#define SOFT 1
#include "sdf_world.glsl"
#include "sdf_world_map.glsl"
#include "sdf_world_sky.glsl"
layout(set = 1, binding = 1) uniform PlotBoxU { vec4 bc; vec4 bs; };
layout(location = 0) in vec3 in_v;
layout(location = 1) in vec3 in_n;
layout(location = 2) in vec4 in_a;
layout(location = 3) in vec4 in_b;
layout(location = 4) in vec4 in_s;
layout(location = 5) in vec4 in_k;
layout(location = 0) out vec4 out_p;
layout(location = 1) flat out vec3 out_l;
layout(location = 2) flat out vec4 out_n;
layout(location = 3) flat out vec4 out_k;
layout(location = 4) flat out vec4 out_s;
layout(location = 5) flat out vec3 out_i;
layout(location = 6) flat out vec3 out_t;
layout(location = 7) flat out vec4 out_a;
void main() {
	vec3 p0 = bc.xyz + in_a.xyz, up = upat(p0), e = normalize(vec3(up.z, 0.0, -up.x)), n = cross(up, e), ld = normalize(sun.xyz), o = zen.xyz * (A_RG + cam.x), ins, tr;
	float hh = clamp(hmap(gno(p0)), look.y, HMAX) + bs.w, cr = cos(in_b.w), sr = sin(in_b.w), un = bs.x, mu = dot(up, ld), sh = 1.0;
	vec3 l = vec3(in_v.xy * in_s.xy * mix(1.0, in_s.w, in_v.z), in_v.z * in_s.z - (in_v.z < 0.5 && in_b.z < bs.z ? bs.y : 0.0)); out_p = vec4(l.xy, l.z + in_b.z, 0.0); l += in_b.xyz;
	vec2 r = vec2(l.x * cr - l.y * sr, l.x * sr + l.y * cr), q = vec2(in_n.x * cr - in_n.y * sr, in_n.x * sr + in_n.y * cr);
	vec3 wp = p0 + up * (hh + l.z * un) + (e * r.x + n * r.y) * un, c = p0 + up * (hh + max(in_b.z + in_s.z * 0.5, 0.1) * un); float t = length(c), w = dot(wp, fwd.xyz);
	for (int j = 0; j < 9; j++) { float d = un * 0.35 * pow(1.7, float(j)); vec3 pp = c + ld * d; sh = min(sh, 0.5 + (alt(pp) - hmap(gno(pp))) / (d * 0.05)); }
	scatter(o, c / t, t, ld, 5, ins, tr);
	out_p.w = length(wp); out_l = in_n; out_n = vec4(e * q.x + n * q.y + up * in_n.z, mu); out_k = in_k; out_s = vec4(trn(o + c, ld) * 2.2 * cshade(c, mu, ld, hh, max(t * cam.y, 2e-6)), clamp(sh, 0.0, 1.0) * (bs.z < 0.0 ? -1.0 : 1.0) - (bs.z < 0.0 ? 0.001 : 0.0)); out_i = ins * 0.3; out_t = mix(vec3(1.0), tr, 0.3); out_a = vec4(skyamb(mu), dot(out_n.xyz, up));
	gl_Position = w < 0.0002 || dot(up, normalize(-c)) < -0.2 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(dot(wp, rgt.xyz) / (cam.w * res.x / res.y) + (rgt.w - 2.0 * jit.x / res.x) * w, dot(wp, upv.xyz) / cam.w + (upv.w + 2.0 * jit.y / res.y) * w, w * w / (w + bc.w), w);
}
