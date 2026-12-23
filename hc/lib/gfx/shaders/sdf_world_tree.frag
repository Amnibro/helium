#include "sdf_world.glsl"
layout(set = TSET, binding = 0) uniform sampler2DArray tex_tc;
layout(set = TSET, binding = 1) uniform sampler2DArray tex_tn;
layout(set = TSET, binding = 2) uniform sampler2D tex_d;
layout(location = 0) in vec2 in_uv;
layout(location = 1) flat in vec4 in_l;
layout(location = 2) flat in vec4 in_s;
layout(location = 3) flat in vec4 in_i;
layout(location = 4) flat in vec4 in_t;
layout(location = 5) flat in vec4 in_d;
layout(location = 6) flat in vec4 in_a;
layout(location = 7) flat in vec4 in_k;
layout(location = 8) flat in vec4 in_g;
layout(location = 0) out vec4 out_rgba;
void main() {
	float n1 = hs(vec3(gl_FragCoord.xy, jit.z)), n2 = hs(vec3(gl_FragCoord.yx, jit.z + 7.0)), fa = fract(in_l.y), fe = fract(in_l.z); vec2 uv = vec2(0.5 + 0.5 * in_uv.x, 0.5 - 0.5 * in_uv.y), ts = vec2(textureSize(tex_tc, 0).xy), fw = fwidth(uv) * ts;
	float ia = floor(in_l.y) + (n1 < smoothstep(0.45, 0.55, fa) ? 1.0 : 0.0), az = mod(ia, 8.0), el = min(floor(in_l.z) + (n1 < smoothstep(0.45, 0.55, fe) ? 1.0 : 0.0), 2.0), la = in_l.x * 24.0 + el * 8.0 + az, mg = max(fw.x, fw.y);
	float da = (ia - in_l.y) * 0.78539816, eb = el < 0.5 ? 0.0 : el < 1.5 ? 0.45 : 1.1, de = eb - (in_l.z < 1.0 ? in_l.z * 0.45 : 0.45 + (in_l.z - 1.0) * 0.65), rw = in_i.w, rr = in_g.y, lz = max(log2(max(mg, 1.0)) - 0.5, 0.0), zb = 0.0, oc = 0.0; vec2 ex = vec2(rw, in_g.x * cos(eb) + rw * sin(eb)), pp = in_uv * vec2(rw, in_g.z), sn = sin(vec2(da, de)), cs = cos(vec2(da, de)), q = pp / cs;
	if (mg < 4.0) for (int i = 0; i < 3; i++) { vec2 t = clamp(q / ex, -1.0, 1.0); zb = (1.0 - 2.0 * textureLod(tex_tn, vec3(0.5 + 0.5 * t.x, 0.5 - 0.5 * t.y, la), lz).z) * rr; q = mix(q, (pp - zb * sn) / cs, 0.8); }
	if (abs(q.x) > ex.x || abs(q.y) > ex.y) discard; uv = vec2(0.5 + 0.5 * q.x / ex.x, 0.5 - 0.5 * q.y / ex.y);
	if (mg < 2.5 && in_l.x < 3.5) for (int i = 0; i < 5; i++) { vec3 w = vec3(q, zb) + in_d.xyz * rr * 0.13 * (float(i) + 0.25 + 0.75 * n2); vec2 t = w.xy / ex; if (max(abs(t.x), abs(t.y)) > 1.0) break; vec3 u = vec3(0.5 + 0.5 * t.x, 0.5 - 0.5 * t.y, la); oc = max(oc, textureLod(tex_tc, u, lz + 0.5).a * smoothstep(0.02, 0.14, (1.0 - 2.0 * textureLod(tex_tn, u, lz + 0.5).z) - w.z / rr) * (1.0 - 0.12 * float(i))); }
	vec4 c = textureLod(tex_tc, vec3(uv, la), max(log2(max(mg, 1.0)) - 0.5, 0.0)); vec3 nd = textureLod(tex_tn, vec3(uv, la), max(log2(max(mg, 1.0)) - 1.0, 0.0)).xyz;
	float d0 = log2(max(in_l.w * cam.y * ts.x / 0.001, 0.01)), oct = clamp(floor(d0 - 0.4 + in_t.w), 0.0, 3.0), dl = d0 - oct, sz = 0.001 * exp2(oct), go = smoothstep(0.0, 0.03, (c.g - c.r * 0.9 - c.b * 0.1) / max(c.a, 0.05)), dt = in_l.x < 3.5 ? smoothstep(3.0, 1.0, dl) * go : 0.0, kd = 1.0; vec2 dv = vec2(0.0);
	if (dt > 0.01) { float dy = in_l.x < 0.5 ? 145.0 : 144.0; vec3 du = vec3(fract(vec2(pp.x, -pp.y) / vec2(sz, sz * 2.0) + (floor(textureLod(tex_tn, vec3(uv, la), lz + 1.5).z * 3.0) + oct) * vec2(0.37, 0.61) + in_t.w * vec2(7.0, 3.0)), dy), lw = vec3(0.3, 0.6, 0.1); vec4 dc = textureLod(tex_tc, du, max(dl - 0.5, 0.0)); dv = (textureLod(tex_tn, du, max(dl - 1.0, 0.0)).xy * 2.0 - 1.0) * dt; float ib = textureLod(tex_tc, vec3(uv, la), lz + 2.5).a; kd = mix(1.0, clamp(dot(dc.rgb, lw) / max(dc.a, 0.05) / (in_l.x < 0.5 ? 0.1186 : 0.0693), 0.2, 2.6) * mix(0.28, 1.0, smoothstep(0.2, 0.7, dc.a)), dt); c *= mix(1.0, smoothstep(0.15, 0.6, dc.a), dt * smoothstep(0.98, 0.6, ib)); }
	float cut = mix(0.42, 0.06 + 0.9 * n2, smoothstep(0.7, 1.8, mg)); if (c.a < cut) discard;
	float dd = texelFetch(tex_d, ivec2(gl_FragCoord.xy), 0).r; if (in_l.w - in_i.w * 0.5 > dd) discard;
	vec2 e = nd.xy * 2.0 - 1.0; e += dv * 0.55; e /= max(length(e), 1.0); vec3 n = vec3(e, sqrt(max(1.0 - dot(e, e), 0.0))), ns = normalize(vec3(in_uv.x, in_uv.y * 0.55 + 0.25 * in_d.w, 0.75)), alb = c.rgb / max(c.a, 0.05), l = in_d.xyz; n = normalize(mix(n, ns, 0.35));
	bool low = in_l.x > 3.5; float dep = nd.z * 2.0 - 1.0, hy = 0.5 + 0.5 * in_uv.y, ao = clamp(0.95 - 1.1 * dep, 0.35, 1.0) * (low ? mix(0.35, 1.0, smoothstep(0.0, 0.45, hy)) : mix(0.5, 1.0, smoothstep(0.05, 0.75, hy))), nl = dot(n, l), gr = smoothstep(0.0, 0.03, alb.g - alb.r * 0.9 - alb.b * 0.1);
	vec3 s = in_a.rgb; float ls = dot(s, vec3(0.3, 0.6, 0.1)); alb = mix(alb, alb * clamp(s / max(ls, 0.01), 0.6, 1.5), low ? 0.8 : in_l.x < 0.5 ? 0.6 : 0.35) * (0.8 + 0.4 * in_t.w) * (low ? (in_l.x > 4.5 ? 0.5 : 0.85) : in_l.x < 0.5 ? 0.5 : mix(1.3, 0.42, gr)) * (low ? vec3(1.08, 0.88, 0.8) : in_l.x > 0.5 ? vec3(0.88, 0.9, 1.15) : vec3(1.12, 0.88, 0.85)); alb = mix(vec3(dot(alb, vec3(0.3, 0.6, 0.1))), alb, low ? 0.8 : in_l.x < 0.5 ? 0.72 : 1.0) * kd;
	float tl = pow(clamp(-l.z * 0.5 + 0.5, 0.0, 1.0), 2.0) * (low ? 0.4 : 0.3) * gr, ss = 1.0 - 0.82 * oc, df = (max(nl, 0.0) * 1.05 + 0.12 * gr) * ss; vec3 sunc = in_s.rgb * in_s.w * smoothstep(-0.05, 0.05, in_a.w), col = alb * (sunc * (df + tl * mix(0.45, 1.0, ss) * vec3(1.05, 1.2, 0.5)) * mix(ao, 1.0, 0.35) + in_k.rgb * ao * 0.9);
	out_rgba = vec4(min((col * in_t.rgb + in_i.rgb) * res.w, vec3(200.0)), in_l.w);
}
