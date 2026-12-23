layout(set = TSET, binding = 0) uniform sampler2DArray tex_h;
layout(set = TSET, binding = 1) uniform sampler2DArray tex_top;
layout(set = TSET, binding = 2) uniform sampler2DArray tex_a;
#ifdef SOFT
float hb(vec3 u) { vec2 p = u.xy * GN - 0.5, b = floor(p), f = p - b; ivec2 a = clamp(ivec2(b), ivec2(0), ivec2(1023)), c = clamp(ivec2(b) + 1, ivec2(0), ivec2(1023)); int k = int(u.z + 0.5); return mix(mix(texelFetch(tex_h, ivec3(a, k), 0).r, texelFetch(tex_h, ivec3(c.x, a.y, k), 0).r, f.x), mix(texelFetch(tex_h, ivec3(a.x, c.y, k), 0).r, texelFetch(tex_h, ivec3(c, k), 0).r, f.x), f.y); }
#else
float hb(vec3 u) { return textureLod(tex_h, u, 0.0).r; }
#endif
layout(set = TSET, binding = 3) uniform sampler2DArray tex_c;
layout(set = TSET, binding = 4) uniform sampler2DArray tex_k;
#ifdef SDF_VERT
layout(set = TSET, binding = 5) uniform sampler2DArray tex_m;
#else
layout(set = TSET, binding = 8) uniform sampler2DArray tex_o;
layout(set = TSET, binding = 9) uniform sampler2DArray tex_m;
#endif
const float SMAX = 1.5;
int slot(float L) { return int(mod(L + 0.5, 14.0)); }
vec3 guv(vec2 g, int s) { return vec3((g * lev[s].z + lev[s].xy) / GN + 0.5, float(s)); }
float lx(vec2 g) { return log2(max(max(abs(g.x), abs(g.y)), 1e-7) / lod.w); }
float lvl(vec2 g) { return clamp(ceil(lx(g)), lod.x, lod.y); }
float hmap(vec2 g) {
	float x = lx(g), L = clamp(ceil(x), lod.x, lod.y), f = L < lod.y ? clamp((x - L) * 5.0 + 1.0, 0.0, 1.0) : 0.0, h = hb(guv(g, slot(L)));
	return f > 0.0 ? mix(h, hb(guv(g, slot(L + 1.0))), f) : h;
}
float wood(vec4 c, float m) { return geo.x * smoothstep(0.0, 0.05, c.g - max(c.r, c.b)) * smoothstep(0.46, 0.26, c.g) * (1.0 - 0.45 * m) * step(c.a, 0.04); }
int oslot(float L) { return int(mod(op.x + L + 0.5, 7.0)); }
vec3 ouv(vec2 g, int s) { return vec3((g * ov[s].z + ov[s].xy) / (oq.z * 2.2857143) + 0.5, float(s)); }
float ofar(vec2 g) { vec2 c = abs(g + oq.xy) * op.z; return log2(max(max(c.x, c.y), 1.0) / oq.z); }
float olev(float L) { for (int j = 0; j < 7 && L < 6.0 && ov[oslot(L)].w < 0.5; j++) L += 1.0; return L; }
float clr(vec2 g) { float m = ofar(g); if (op.y < 0.5 || m > 6.0) return 0.0; int s = oslot(olev(max(ceil(m), 0.0))); return ov[s].w * textureLod(tex_m, ouv(g, s), 0.0).r; }
#ifndef SDF_VERT
vec4 over(vec2 g, float fq) {
	float m = ofar(g); if (op.y < 0.5 || m > 6.0) return vec4(0.0);
	float L = max(ceil(m), 0.0), x = min(max(log2(max(fq * op.z, 1.0)), L + clamp((m - L) * 5.0 + 1.0, 0.0, 1.0)), 6.0), b = olev(floor(x)); int s = oslot(b), n = oslot(min(b + 1.0, 6.0)); vec4 c = textureLod(tex_o, ouv(g, s), 0.0) * ov[s].w;
	return (ov[n].w > 0.5 && x > b ? mix(c, textureLod(tex_o, ouv(g, n), 0.0), x - b) : c) * smoothstep(6.0, 5.6, m);
}
vec3 flat3(vec3 up, vec2 v) { vec3 a = abs(up); return a.x > a.y && a.x > a.z ? vec3(-(v.x * up.y + v.y * up.z) / up.x, v) : a.y > a.z ? vec3(v.y, -(v.x * up.z + v.y * up.x) / up.y, v.x) : vec3(v, -(v.x * up.x + v.y * up.y) / up.z); }
vec2 flat2(vec3 up, vec3 v) { vec3 a = abs(up); return a.x > a.y && a.x > a.z ? v.yz : a.y > a.z ? v.zx : v.xy; }
float cut(vec3 v, float s, vec3 c3, int n, float lim) {
	float e = length(v) - s;
	if (e > min(s * 0.4, lim)) return e;
	for (int j = 0; j < n; j++) { vec3 r = hs3(c3 + float(j) * 13.0 + 53.0); e = max(e, dot(v, normalize(r - 0.5)) - s * (0.52 + 0.3 * fract(r.x * 7.0))); }
	return e;
}
float rocks(vec3 q, float y, float fp, float dens, vec3 up) {
	float best = 1e9; if (dens < 0.01) return best;
	for (int l = 0; l < 3; l++) {
		float c = rk[l].w, fa = clamp(c / (fp * 28.0) - 0.5, 0.0, 1.0), top = c * 0.36;
		if (fa <= 0.0) continue;
		if (y > top) { best = min(best, y - top + c * 0.09); continue; }
		vec2 x = flat2(up, rk[l].xyz + q / c), b = floor(x - 0.5); best = min(best, c * 0.48);
		for (int n = 0; n < 4; n++) {
			vec2 cc = b + vec2(n & 1, n >> 1); vec3 c3 = vec3(cc, float(l) * 7.0 + 5.0);
			if (hs(c3 + 41.0) > dens * (l == 2 ? 0.3 : 0.8)) continue;
			vec3 r = hs3(c3); float sz = (0.06 + 0.22 * r.z * r.z) * c * fa; vec3 v = flat3(up, (x - cc - 0.5 - (r.xy - 0.5) * 0.4) * c) + up * (y * 1.25 - sz * 0.25);
			best = min(best, cut(v, sz, c3, 7, best * 1.25) * 0.8);
		}
	}
	return best;
}
float mark(vec3 p, vec3 u) {
	vec3 v = (p - mk.xyz) / mk.w; float y = dot(v, u); vec3 h3 = v - u * y; float r = length(h3), w = vn(v * 5.0 + 11.0).x - 0.5, w2 = vn(v * 19.0 + 3.0).x - 0.5;
	float rad = 0.06 + 0.22 * pow(clamp(1.0 - y / 0.62, 0.0, 1.0), 2.2) + 0.014 * sin(y * 31.0 + w * 14.0) + 0.09 * w + 0.03 * w2;
	float col = max((r - rad) * 0.6, y - 0.7), e = cut(h3 * 0.8 + u * (y - 0.83) * 1.15 + 0.05 * w, 0.2, vec3(3.0, 8.0, 2.0), 14, 1e9) - 0.03 * w2 - 0.03 * w;
	return min(col, e) * mk.w * 0.8;
}
float near(vec3 p, float y, float fp, vec2 g, vec3 up, out float mt) {
	float r = 1e9, m = 1e9; mt = 1.0;
	if (y < rk[2].w * 0.5 && fp < rk[2].w * 0.05) { vec3 uv = guv(g, slot(lvl(g))), pq = prj(p, alt(p)); vec4 ta = texture(tex_a, uv); r = rocks(pq, y, fp, ta.z * (1.0 - clr(g)), up); }
	if (mk.w > 0.0) { vec3 u = upat(mk.xyz), c = p - mk.xyz - u * mk.w * 0.5; float b = length(c) - mk.w * 0.72; m = b > mk.w * 0.2 ? b : mark(p, u); }
	mt = m < r ? 3.0 : 1.0;
	return min(r, m);
}
float march(vec3 s, vec3 d, float t0, float t1, float px, float pen, float fb, int cap, out float mt, out float sh) {
	float t = t0, lt = t0, ly = 0.0, w0 = az.w + dot(s, az.xyz), w1 = dot(d, az.xyz); mt = 0.0; sh = 1.0;
	vec2 n0 = A_RG * vec2(dot(s, ae.xyz) - ae.w * dot(s, az.xyz), dot(s, an.xyz) - an.w * dot(s, az.xyz)), n1 = A_RG * vec2(dot(d, ae.xyz) - ae.w * w1, dot(d, an.xyz) - an.w * w1), dg = n1 * w0 - n0 * w1, sg = step(vec2(0.0), dg);
	vec3 mc = mk.xyz + upat(mk.xyz) * mk.w * 0.5 - s; float mb = dot(mc, d), mq = mk.w * mk.w * 0.6 - dot(mc, mc) + mb * mb; vec2 mi = mk.w > 0.0 && mq > 0.0 ? vec2(mb - sqrt(mq), mb + sqrt(mq)) : vec2(1e9, -1e9);
	for (int i = 0; i < cap; i++) {
		if (t > t1) return -1.0;
		vec3 p = s + d * t, up = upat(p); vec2 g = gno(p); float a = alt(p), L = lvl(g), dn = dot(d, up), fp = max(t * px, fb), band = i < cap * 3 / 5 && fp < rk[2].w * 0.05 ? rk[2].w * mix(0.36, 0.47, geo.x) : 0.0; bool go = false, im = t >= mi.x && t < mi.y;
		if (a > HMAX && dn > 0.0) return -1.0;
		for (int j = 2; j >= 0 && !go && !im; j -= 2) {
			float M = L + float(j); if (M > lod.y) continue;
			int k = slot(M); vec4 v = lev[k]; vec2 b = floor((g * v.z + sg * 0.6 - 0.3 + v.xy + GN * 0.5) / 16.0); float mx = texelFetch(tex_top, ivec3(clamp(ivec2(b), ivec2(0), ivec2(63)), k), 0).r + band;
			if (a < mx) continue;
			vec2 X = ((b + sg) * 16.0 - GN * 0.5 - v.xy) / v.z, dv = n1 - X * w1, te2 = (X * w0 - n0) / (dv + (1.0 - step(vec2(1e-20), abs(dv))) * 1e-12);
			float te = min(abs(dg.x) > 1e-9 ? te2.x : 1e9, abs(dg.y) > 1e-9 ? te2.y : 1e9);
			te = min(max(te, t) + 0.02 / v.z, t1); te = t < mi.x ? min(te, max(mi.x, t + 1e-6)) : te;
			float st = te - t;
			if (min(a, alt(s + d * min(te, 2e4))) - st * st / (8.0 * A_RG) > mx + te * pen) { lt = t; ly = a - mx; t = te; go = true; }
		}
		if (go) { if (t >= t1) return -1.0; continue; }
		float y = a - hmap(g), tx = 1.0 / lev[slot(L)].z, m2 = 1.0;
		if (y < 0.0) {
			float hi = t; t = lt;
			for (int j = 0; j < 7; j++) { float tm = 0.5 * (t + hi); vec3 pm = s + d * tm; float ym = alt(pm) - hmap(gno(pm)); t = ym > 0.0 ? tm : t; hi = ym > 0.0 ? hi : tm; }
			sh = 0.0; return hi;
		}
		float r = near(p, y, i < cap * 3 / 5 ? fp : 1e3, g, up, m2);
		if (r < fp * 0.5) { mt = m2; sh = 0.0; return t; }
		sh = pen > 0.0 ? min(sh, min(y, r) / max(t * pen, 1e-6)) : 1.0;
		if (t >= t1) return -1.0;
		lt = t; ly = y;
		t = min(t1, t + min(max(y / max(SMAX * sqrt(max(1.0 - dn * dn, 0.0)) - dn, 1e-3), i < cap * 3 / 5 ? max(tx, fp) * 0.7 : max(max(tx, fp) * 2.0, t * 0.01)), min(max(r, fp * 0.8), max(max(tx, fp) * 4.0, i < cap * 3 / 5 ? 0.0 : t * 0.01))));
	}
	return pen > 0.0 || (dot(d, upat(s + d * t)) > 0.0 && ly > t * px * 4.0) ? -1.0 : t;
}
#endif
