#include "sdf_world.glsl"
#include "sdf_world_earth.glsl"
layout(location = 0) in vec2 in_uv;
layout(location = 0) out vec4 out_h;
layout(location = 1) out vec4 out_a;
layout(location = 2) out vec4 out_c;
void main() {
	vec4 v = lev[int(lod.z)], sc = vec4(0.0); vec2 g = (gl_FragCoord.xy - GN * 0.5 - v.xy) / v.z, s = vec2(ae.w, an.w), ax;
	float hd = 0.0, gl = A_RG * sqrt(1.0 + dot(s, s)), dm = 2.0 * A_RG * dot(s, g) + dot(g, g), m = sqrt(gl * gl + dm), fp = 2.0 / v.z;
	vec3 q = (ae.xyz * g.x + an.xyz * g.y - zen.xyz * (dm / (m + gl))) * (A_RG / m);
	float h = geo.x > 0.5 ? ehgt(q, fp, 1.0 / v.z, ax, sc, hd) : hgt(q, fp, ax), wet = 0.5 * oc(2, q, 91.3).x + 0.25 * oc(4, q, 17.7).x + 0.15 * oc(6, q, 17.7).x + 0.1 * oc(8, q, 17.7).x;
	float f13 = clamp(1.0 / (oct[13].w * fp) - 1.0, 0.0, 1.0), pat = 0.5 * mix(0.5, oc(13, q, 7.1).x, f13) + 0.5 * oc(10, q, 3.3).x;
	out_h = vec4(h, 0.0, 0.0, 1.0);
	out_a = vec4(ax, smoothstep(1.1, 0.7, length(vec2(dFdx(h), dFdy(h))) * v.z) * smoothstep(0.46, 0.62, pat) * (geo.x > 0.5 ? smoothstep(0.0, 0.12, sc.r - sc.g + 0.35 * ax.y) * (1.0 - sc.a) * smoothstep(0.75, 0.6, sc.b) * (1.0 - hd * smoothstep(0.12, 0.04, max(sc.r, max(sc.g, sc.b)) - min(sc.r, min(sc.g, sc.b)))) : 1.0), geo.x > 0.5 ? hd * (1.0 - sc.a) : wet);
	out_c = sc;
}
