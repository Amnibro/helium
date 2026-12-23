layout(set = TSET, binding = 5) uniform sampler2DArray tex_mc;
layout(set = TSET, binding = 6) uniform sampler2DArray tex_mn;
layout(set = TSET, binding = 7) uniform sampler2DArray tex_tc;
void mtl(int ns, float m, vec2 p, vec3 tx, vec3 ty, float fp, float w, float hd, inout vec3 k, inout vec3 dn, inout float ao) {
	vec3 mean = textureLod(tex_mc, vec3(0.5, 0.5, m), 10.0).rgb + 0.004, kk = vec3(1.0); float s = 0.002, oo = 1.0, big = float(textureSize(tex_mc, 0).x);
	for (int i = 0; i < ns; i++) {
		float l = log2(max(fp / s * big, 0.01)), f = (i == 0 ? 1.4 : i == 1 ? 1.25 : i == 2 ? 1.5 : 1.8) * (i == 0 ? 1.0 : i == 1 ? 1.0 - 0.35 * hd : 1.0 - 0.9 * hd) * smoothstep(9.0, 50.0, s / fp);
		if (l < 9.5) { vec2 uv = (i & 1) == 1 ? vec2(p.y, -p.x) / s : p / s; vec3 c = textureLod(tex_mc, vec3(uv, m), max(l - (i == 0 ? 1.1 : 0.7), 0.0)).rgb / mean, n = textureLod(tex_mn, vec3(uv, m), max(l - 1.6, 0.0)).xyz; vec2 e = n.xy * 2.0 - 1.0; e.y = -e.y; e = (i & 1) == 1 ? vec2(-e.y, e.x) : e; kk *= max(mix(vec3(1.0), mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, i == 0 ? 0.5 : 0.08), f), 0.1); oo *= mix(1.0, n.z, min(f, 1.0) * 0.7); dn += (tx * e.x + ty * e.y) * w * f; }
		s *= i == 0 ? 8.0 : 7.0;
	}
	k += (kk - 1.0) * w; ao *= mix(1.0, oo, w);
}
void clad(float m, vec3 nl, vec2 g, float hh, vec3 ea, vec3 no, vec3 up, float fp, float hd, inout vec3 k, inout vec3 dn, inout float ao) {
	float sd = smoothstep(0.84, 0.62, nl.z), t = smoothstep(0.35, 0.65, abs(nl.x) / max(abs(nl.x) + abs(nl.y), 1e-4)); vec2 p = mp.xy + g; float cl = m > 5.5 ? 6.0 : 0.0;
	if (sd < 0.99) mtl(3, m, p, ea, no, fp, 1.0 - sd, hd, k, dn, ao);
	if (sd * t > 0.01) mtl(m > 5.5 ? 3 : 4, cl, vec2(p.y, -hh), no, -up, fp, sd * t, 0.0, k, dn, ao);
	if (sd * (1.0 - t) > 0.01) mtl(m > 5.5 ? 3 : 4, cl, vec2(p.x, -hh), ea, -up, fp, sd * (1.0 - t), 0.0, k, dn, ao);
}
float leaf(vec3 p, vec2 g, float hh, vec3 ld, vec3 up, vec3 ea, vec3 no, float fp) {
	float se = dot(ld, up), sh = 1.0; if (mp.w < 0.5 || fp > 0.0022 || se < 0.04) return 1.0;
	vec2 hd = vec2(dot(ld, ea), dot(ld, no)); float hl = max(length(hd), 1e-4), tn = se / hl; hd /= hl; vec2 sd = vec2(-hd.y, hd.x); float cell = rg[0].z, fade = smoothstep(0.0022, 0.0014, fp); vec2 c0 = g / cell + rg[0].xy;
	for (int i = 0; i < 12; i++) {
		vec2 w = c0 + hd * (float(i >> 1) * 0.9 - 0.2) + sd * (float(i & 1) - 0.5) * 0.9, tg; float th, sp; vec3 r;
		if (float(i >> 1) * 0.9 * cell * tn > 0.036) break;
		if (!plant(0, floor(w), tg, th, sp, r)) continue;
		vec2 v = tg - g; float al = dot(v, hd), y = (al * tn + hh - hmap(tg)) / th, x = dot(v, sd) / (th * slim(sp)); if (y < 0.0 || y > 1.0 || abs(x) > 1.0 || al < -0.002) continue;
		float a = textureLod(tex_tc, vec3(0.5 + 0.5 * x, 1.0 - y, sp * 24.0 + floor(lay(atan(hd.x, -hd.y) + r.z * 6.2831853, 0.0).x)), clamp(log2(max(max(al * 0.012, fp) / th * float(textureSize(tex_tc, 0).y), 1.0)), 0.0, 7.0)).a; sh *= 1.0 - a * 0.92 * fade;
	}
	return sh;
}
