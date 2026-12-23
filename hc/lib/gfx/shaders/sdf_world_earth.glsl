layout(set = 2, binding = 0) uniform sampler2DArray tex_e;
layout(set = 2, binding = 1) uniform sampler2DArray tex_k;
float ath(float x) { return abs(x) < 0.05 ? x * (1.0 + x * x * (0.33333333 + x * x * 0.2)) : 0.5 * log((1.0 + x) / (1.0 - x)); }
float atn(float y, float x) { float t = y / max(abs(x), 1e-20); return x > 0.0 && abs(t) < 0.05 ? t * (1.0 - t * t * (0.33333333 - t * t * 0.2)) : atan(y, x); }
vec3 mer(vec3 q) {
	vec3 u = q / A_RG; float r0 = zen.y + u.y, s0 = clamp(zen.y, -0.9963, 0.9963), s1 = clamp(r0, -0.9963, 0.9963), ds = abs(zen.y) < 0.9963 && abs(r0) < 0.9963 ? u.y : s1 - s0;
	return vec3(atn(zen.z * u.x - zen.x * u.z, dot(zen.xz, zen.xz) + dot(zen.xz, u.xz)), -ath(ds / (1.0 - s1 * s0)), r0);
}
ivec2 wrp(ivec2 i, int j) { return ivec2(i.x & 1023, j == 0 ? clamp(i.y, 0, 1023) : i.y & 1023); }
vec3 cub(int j, vec2 a) {
	vec2 b = a - 0.5, i = floor(b), f = b - i, g = 1.0 - f; ivec2 o = ivec2(i); vec3 r = vec3(0.0);
	vec4 wx = vec4(g.x * g.x * g.x, (3.0 * f.x - 6.0) * f.x * f.x + 4.0, ((3.0 - 3.0 * f.x) * f.x + 3.0) * f.x + 1.0, f.x * f.x * f.x) / 6.0, wy = vec4(g.y * g.y * g.y, (3.0 * f.y - 6.0) * f.y * f.y + 4.0, ((3.0 - 3.0 * f.y) * f.y + 3.0) * f.y + 1.0, f.y * f.y * f.y) / 6.0;
	vec4 dx = vec4(-g.x * g.x, (3.0 * f.x - 4.0) * f.x, (2.0 - 3.0 * f.x) * f.x + 1.0, f.x * f.x) * 0.5, dy = vec4(-g.y * g.y, (3.0 * f.y - 4.0) * f.y, (2.0 - 3.0 * f.y) * f.y + 1.0, f.y * f.y) * 0.5;
	for (int m = 0; m < 4; m++) { vec4 t; for (int k = 0; k < 4; k++) t[k] = texelFetch(tex_e, ivec3(wrp(o + ivec2(k - 1, m - 1), j), j), 0).r; float s = dot(t, wx); r += vec3(s * wy[m], dot(t, dx) * wy[m], s * dy[m]); }
	return r;
}
vec4 bil(int j, int l, vec2 a) { vec2 b = a - 0.5, i = floor(b), f = b - i; ivec2 o = ivec2(i); return mix(mix(texelFetch(tex_k, ivec3(wrp(o, j), l), 0), texelFetch(tex_k, ivec3(wrp(o + ivec2(1, 0), j), l), 0), f.x), mix(texelFetch(tex_k, ivec3(wrp(o + ivec2(0, 1), j), l), 0), texelFetch(tex_k, ivec3(wrp(o + ivec2(1, 1), j), l), 0), f.x), f.y); }
float edge(int i, vec2 a) { vec2 e = min(a - tv[i].xy, tv[i].zw - a); return tv[i].z <= tv[i].x ? 0.0 : clamp((min(e.x, e.y) - 3.0) / 40.0, 0.0, 1.0); }
vec3 tint(vec3 m) {
	vec2 a = tw[20].xy + m.xy * tw[20].z, b = tw[19].xy + m.xy * tw[19].z; vec4 r = tv[20], q = tv[19]; vec2 e = min(min(a - r.xy, r.zw - a), 2.0 * min(b - q.xy, q.zw - b)); float v = r.z <= r.x || q.z <= q.x ? 0.0 : smoothstep(30.0, 170.0, min(e.x, e.y)); if (v <= 0.0) return vec3(1.0);
	vec3 c = bil(7, 7, a).rgb; vec4 sl = vec4(0.0), sb = vec4(0.0);
	for (int i = 0; i < 49; i++) { vec2 o = (vec2(i % 7, i / 7) - 3.0) * 3.5; vec4 l = bil(7, 7, a + o), t = bil(6, 6, b + o * 0.5); vec3 d = l.rgb - c; float w = exp(-dot(d, d) * 170.0 - dot(o, o) * 0.007) * smoothstep(0.05, 0.13, max(l.r, max(l.g, l.b))) + 1e-5; sl += w * vec4(l.rgb, 1.0); sb += w * vec4(t.rgb, 1.0); }
	return mix(vec3(1.0), clamp((sb.rgb / sb.w + 0.03) / (sl.rgb / sl.w + 0.03), 0.55, 1.7), v * smoothstep(0.27, 0.45, dot(c, vec3(0.3, 0.6, 0.1))));
}
vec3 crisp(int j, vec2 a) {
	vec2 b = a - 0.5, i = floor(b), f = b - i, g = 1.0 - f; ivec2 o = ivec2(i); vec3 c[16]; vec2 G = vec2(0.0); vec3 H = vec3(0.0);
	vec4 wx = vec4(g.x * g.x * g.x, (3.0 * f.x - 6.0) * f.x * f.x + 4.0, ((3.0 - 3.0 * f.x) * f.x + 3.0) * f.x + 1.0, f.x * f.x * f.x) / 6.0, wy = vec4(g.y * g.y * g.y, (3.0 * f.y - 6.0) * f.y * f.y + 4.0, ((3.0 - 3.0 * f.y) * f.y + 3.0) * f.y + 1.0, f.y * f.y * f.y) / 6.0;
	vec4 dx = vec4(-g.x * g.x, (3.0 * f.x - 4.0) * f.x, (2.0 - 3.0 * f.x) * f.x + 1.0, f.x * f.x) * 0.5, dy = vec4(-g.y * g.y, (3.0 * f.y - 4.0) * f.y, (2.0 - 3.0 * f.y) * f.y + 1.0, f.y * f.y) * 0.5, ex = vec4(g.x, 3.0 * f.x - 2.0, 1.0 - 3.0 * f.x, f.x), ey = vec4(g.y, 3.0 * f.y - 2.0, 1.0 - 3.0 * f.y, f.y);
	for (int n = 0; n < 16; n++) { int x = n & 3, y = n >> 2; c[n] = texelFetch(tex_k, ivec3(wrp(o + ivec2(x - 1, y - 1), j), j), 0).rgb; float l = dot(c[n], vec3(0.3, 0.6, 0.1)); G += l * vec2(dx[x] * wy[y], wx[x] * dy[y]); H += l * vec3(ex[x] * wy[y], dx[x] * dy[y], wx[x] * ey[y]); }
	float m = length(G) + 1e-4; vec2 e = G / m; float s = clamp(-(H.x * e.x * e.x + 2.0 * H.y * e.x * e.y + H.z * e.y * e.y) / m, -1.0, 1.0) * smoothstep(0.004, 0.05, m) * 0.7; b += e * s; f = clamp(b - i, -0.7, 1.7);
	vec2 u = clamp(f, 0.0, 1.0); vec3 r = mix(mix(c[5], c[6], u.x), mix(c[9], c[10], u.x), u.y), lo = min(min(c[5], c[6]), min(c[9], c[10])), hi = max(max(c[5], c[6]), max(c[9], c[10])), t = vec3(0.0);
	for (int n = 0; n < 16; n++) t += c[n] * wx[n & 3] * wy[n >> 2];
	return clamp(r + (r - t) * 0.5, lo, hi);
}
vec4 photo(vec3 m, float tx, float cl, out vec3 raw, out float hd) {
	vec4 o = vec4(0.0); float rem = 1.0, ls = 0.0; int j0 = clamp(int(floor(log2(max(tw[13].w * cl / (tx * 0.7), 1.0)))), 0, 14);
	for (int j = j0 == 5 || j0 == 6 ? 7 : min(j0, 10); j >= 0; j--) {
		vec2 a = tw[j + 13].xy + m.xy * tw[j + 13].z; vec4 r = tv[j + 13]; vec2 e = min(a - r.xy, r.zw - a); float w = r.z <= r.x ? 0.0 : rem * smoothstep(3.0, 210.0, min(e.x, e.y));
		if (w <= 0.0) continue;
		float s = exp2(float(j - j0)) * 0.25; vec4 c = j > j0 ? (bil(j, j, a + s) + bil(j, j, a - s) + bil(j, j, a + vec2(s, -s)) + bil(j, j, a + vec2(-s, s))) * 0.25 : bil(j, j, a); w *= j > 6 ? smoothstep(0.05, 0.13, max(c.r, max(c.g, c.b))) : 1.0;
		o += w * vec4(c.rgb, 1.0); rem -= w; ls += j > 6 ? w : 0.0;
		if (rem < 0.01) break;
	}
	ls *= smoothstep(0.02, 0.09, tx) / max(o.w, 1e-4); o /= max(o.w, 1e-4); raw = o.rgb; o.rgb = ls > 0.0 ? min(o.rgb * mix(vec3(1.0), tint(m), ls), vec3(1.0)) : o.rgb; vec3 k = vec3(1.0), tru = vec3(0.0); float hs = 0.0; rem = 1.0; hd = 0.0; float cold = smoothstep(0.62, 0.52, min(o.r, min(o.g, o.b))) * geo.w;
	for (int j = j0; j > 10 && rem > 0.01; j--) {
		vec2 a = tw[j + 13].xy + m.xy * tw[j + 13].z; vec4 r = tv[j + 13]; vec2 e = min(a - r.xy, r.zw - a); float s = exp2(float(j - 10)) * 0.5, w = r.z <= r.x ? 0.0 : smoothstep(3.0 + s * 2.0, 90.0 + s * 2.0, min(e.x, e.y));
		if (w <= 0.0) continue;
		vec4 c = bil(j, j, a), t = vec4(0.0); w *= step(0.99, c.a) * rem; if (w <= 0.0) continue;
		c.rgb = tx < tw[j + 13].w * cl * 0.7 ? crisp(j, a) : c.rgb;
		for (int i = 0; i < 16; i++) t += texelFetch(tex_k, ivec3(wrp(ivec2(floor(a + (vec2(i & 3, i >> 2) - 1.5) * s)), j), j), 0);
		w *= step(15.5, t.a); k += (clamp((c.rgb + 0.03) / (t.rgb / 16.0 + 0.03), 0.45, 1.7) - 1.0) * w; tru += c.rgb * mix(vec3(1.0), clamp((o.rgb + 0.03) / (t.rgb / 16.0 + 0.03), 0.55, 1.6), mix(0.25, 0.85, smoothstep(0.0015, 0.008, tx))) * w; hs += w; hd += w * (j == 11 ? smoothstep(3.0, 310.0, min(e.x, e.y)) : 1.0); rem -= w;
	}
	tru /= max(hs, 1e-4); hd *= cold; return vec4(mix(min(o.rgb * k, max(o.rgb, vec3(0.58))), tru, hd * 0.8), o.w);
}
float ehgt(vec3 q, float fp, float tx, out vec2 ax, out vec4 sc, out float hd) {
	vec3 m = mer(q); float cl = sqrt(max(1.0 - m.z * m.z, 0.0074)), h = 0.0, sl = 0.0, rz = 0.0, rem = 1.0;
	for (int j = clamp(int(floor(log2(max(tw[0].w * cl / (tx * 0.7), 1.0)))), 0, 12); j >= 0; j--) {
		vec2 a = tw[j].xy + m.xy * tw[j].z; float w = j == 0 ? rem * step(0.5, tv[0].z) : rem * edge(j, a);
		if (w <= 0.0) continue;
		vec3 c = cub(j, a); float r = tw[j].w * cl; h += w * c.x; sl += w * length(c.yz) / r; rz += w * r; rem -= w;
		if (rem < 0.001) break;
	}
	vec3 raw; sc = photo(m, tx, cl, raw, hd); raw = mix(raw, sc.rgb, smoothstep(0.9945, 0.9962, abs(m.z)));
	float pol = smoothstep(0.9945, 0.9962, abs(m.z)), rgh = (0.05 + 1.3 * min(sl, 1.2)) * (0.04 + 0.96 * smoothstep(0.0, 0.02, h)), mask = smoothstep(0.25, 0.8, sl), amp = 2.0, acc = 0.0; vec3 ds = vec3(0.0);
	h = mix(h, m.z < 0.0 ? 2.8 : -3.0, pol); sc = mix(sc, m.z < 0.0 ? vec4(0.95, 0.95, 0.96, 1.0) : vec4(0.02, 0.05, 0.1, 1.0), pol);
	float bl = smoothstep(-0.004, 0.012, raw.b - raw.r), wat = max(max(smoothstep(0.015, 0.05, raw.b - raw.r) * smoothstep(0.42, 0.25, raw.r / max(raw.g, 0.02)) * smoothstep(0.35, 0.25, raw.g) * smoothstep(0.012, 0.003, sl), bl * smoothstep(0.004, 0.0015, abs(h)) * smoothstep(0.02, 0.008, sl) * smoothstep(0.42, 0.32, raw.r)), smoothstep(0.21, 0.15, max(raw.r, raw.g)) * smoothstep(0.014, 0.004, max(raw.g, raw.r) - raw.b) * smoothstep(0.004, 0.0012, sl));
	rgh *= 1.0 - wat;
	for (int k = 0; k < NO; k++) {
		float fd = clamp(1.0 / (oct[k].w * fp) - 1.0, 0.0, 1.0), w = smoothstep(0.12, 0.4, oct[k].w * rz);
		if (fd <= 0.0) break;
		if (w > 0.0 && k > 3) { vec4 n = oc(k, q, 0.0); ds += n.yzw * (k < 10 ? 1.0 : 0.35); acc += fd * w * amp * gain(k, mask) * (k < 10 ? ridge(n.x) - 0.6 : mix(n.x - 0.5, 1.2 * (ridge(n.x) - 0.6), k < 14 ? mask : 0.0)) / (1.0 + 0.3 * dot(ds, ds)); }
		amp *= fall(k);
	}
	rgh *= 1.7; ax = vec2(rgh / (1.0 + 0.3 * dot(ds, ds)), mask); sc.a = wat;
	h += acc * rgh;
	return h + mask * smoothstep(0.10, 0.22, sc.r - sc.b) * 0.0042 * (sin(h * 139.626) - 1.0) * clamp(0.0225 / fp - 1.0, 0.0, 1.0);
}
