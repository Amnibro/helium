#include "sdf_world.glsl"
#include "sdf_world_map.glsl"
layout(location = 0) in vec2 in_uv;
layout(location = 0) out vec4 out_rgba;
float nl(vec3 x, float w, float fp) { float f = clamp(1.4 / (oct[5].w * 4.0 * w * fp) - 1.0, 0.0, 1.0); return f > 0.0 ? mix(0.5, vn(x * w).x, f) : 0.5; }
vec4 sky(vec2 m) { vec2 c = clamp(floor(m * 2.0), 0.0, 1.0); return textureLod(tex_k, vec3(clamp(m * 2.0 - c, 0.0005, 0.9995), 11.0 + c.x + 2.0 * c.y), 0.0); }
vec2 real(vec3 u) { float s = clamp(u.y, -0.9963, 0.9963); vec2 m = vec2(0.5 + atan(-u.z, u.x) * 0.15915494, 0.5 - 0.0795774715 * log((1.0 + s) / (1.0 - s))); vec4 k = sky(m); vec3 l = vec3(0.3, 0.6, 0.1); float a = k.a; if (abs(u.y) > 0.8 && a > 0.0) a = smoothstep(0.3, 1.0, 0.2 * (a + sky(m + vec2(0.0, 0.007)).a + sky(m - vec2(0.0, 0.007)).a + sky(m + vec2(0.0, 0.014)).a + sky(m - vec2(0.0, 0.014)).a)); return vec2(smoothstep(0.16, 0.92, dot(k.rgb, l) - 0.6 * dot(textureLod(tex_k, vec3(m, 0.0), 0.0).rgb, l)), a * smoothstep(0.985, 0.95, abs(u.y))); }
float ccov(vec3 p) { vec3 w = p + zen.xyz * cam.x; vec4 c1 = vn(ow(1) * 2.0 + w * oct[1].w * 2.0 + 5.7); vec3 x3 = ow(3) + w * oct[3].w + c1.yzw * 0.7; vec2 r = geo.x > 0.5 ? real(upat(p)) : vec2(0.0); float d = (vn(x3 * 2.3).x - 0.5) * 0.6 + (vn(x3 * 5.1 + 2.9).x - 0.5) * 0.45; return mix(look.w + (c1.x - 0.5) * 1.5 + (vn(x3).x - 0.5) * 0.9, r.x * mix(0.6, 1.05, smoothstep(3.0, 60.0, cam.x)) - 0.08, r.y) + d * mix(1.0, 0.45, r.y); }
float cdens(vec3 p, float h, float cov, int hi, float fp) {
	float fr = (h - CLO) / (CHI - CLO);
	if (h < CLO || h > CHI || cov < 0.05 + 0.3 * fr) return 0.0;
	float far = geo.x * smoothstep(0.8, 5.0, fp), od = -log(1.0 - 0.95 * clamp(cov * 1.1 - 0.05, 0.0, 1.0)) / 13.0; if (far >= 1.0) return od;
	vec3 x = ow(5) * 4.0 + (p + zen.xyz * cam.x) * oct[5].w * 4.0 + vec3(cam.z * 0.007, 0.0, 0.0);
	float base = nl(x, 1.0, fp * 3.0) * 0.6 + nl(x, 2.0, fp * 3.0) * 0.4 - (1.0 - cov) - 0.3 * fr - 0.25 * smoothstep(0.12, 0.0, fr);
	if (base < -0.25 && far <= 0.0) return 0.0;
	float n = nl(x, 4.0, fp) * 0.35 + nl(x, 9.0, fp) * 0.28 + (hi > 0 ? nl(x, 21.0, fp) * 0.22 + nl(x, 45.0, fp) * 0.15 : 0.185);
	return mix(clamp((base + (n - 0.5) * 1.4) * mix(8.0, 2.4, smoothstep(0.7, 7.0, fp)), 0.0, 1.0), od, far);
}
float cshade(vec3 p, float mu, vec3 ld, float a, float fp) { return look.w <= 0.0 || a > 3.1 ? 1.0 : mix(1.0, exp(-cdens(p + ld * (3.1 - a) / max(mu, 0.07), 3.1, ccov(p + ld * (3.1 - a) / max(mu, 0.07)), 0, fp) * 3.0), 0.85); }
void scatter(vec3 o, vec3 d, float tmax, vec3 ld, int n, out vec3 ins, out vec3 tr) {
	float cs = dot(d, ld), pr = 0.0596831037 * (1.0 + cs * cs), pm = 0.119366207 * 0.36 * (1.0 + cs * cs) / (2.64 * pow(max(1.64 - 1.6 * cs, 1e-4), 1.5));
	vec2 at = shell(d, 100.0); float t0 = max(at.x, 0.0), t1 = min(at.y, tmax);
	ins = vec3(0.0); tr = vec3(1.0);
	if (at.y < 0.0 || t1 <= t0) return;
	float dt = (t1 - t0) / float(n);
	for (int i = 0; i < n; i++) {
		vec3 q = o + d * (t0 + (float(i) + 0.5) * dt); float h = max(length(q) - A_RG, 0.0);
		ins += tr * trn(q, ld) * (a_ray(h) * (pr + 0.012) + vec3(3.996e-3 * a_mie(h, 1.0)) * (pm + 0.02)) * dt;
		tr *= exp(-a_ext(h, 1.0) * dt);
	}
	ins *= mix(7.5, 3.4, geo.x * smoothstep(40.0, 900.0, cam.x));
}
vec3 stars(vec3 d) { vec3 x = d * 210.0, i = floor(x), r = hs3(i); float s = length(x - i - 0.3 - 0.4 * r), b = pow(r.x, 300.0); return mix(vec3(1.0, 0.75, 0.55), vec3(0.65, 0.8, 1.0), r.y) * b * 5.0 * exp(-s * s * 260.0 / max(210.0 * 210.0 * cam.y * cam.y * 170.0, 1.0)); }
vec3 skyamb(float mu) { return vec3(0.33, 0.46, 0.72) * 0.6 * smoothstep(-0.2, 0.35, mu) + vec3(0.003, 0.005, 0.010); }
float nz(int k, vec3 q, float fp, float of) { float f = clamp(1.0 / (oct[k].w * fp) - 1.0, 0.0, 1.0); return f > 0.0 ? mix(0.5, oc(k, q, of).x, f) : 0.5; }
vec4 fine(vec3 q, float fp, float m) { float w = rk[0].w / m, f = clamp(w / fp * 0.5 - 0.5, 0.0, 1.0); vec4 n = f > 0.0 ? vn(rmf((rk[0].xyz + q / rk[0].w) * m)) : vec4(0.0); return vec4((n.x - 0.5) * f, rmb(n.yzw) * f); }
vec3 ground(vec3 q, vec3 up, float sl, float hh, float fp, vec4 ax, out float sn) {
	float v0 = nz(11, q, fp, 0.0), v1 = nz(15, q, fp, 0.0), v2 = nz(20, q, fp, 0.0), v3 = nz(23, q, fp, 5.0), tc = look.x - 50.0 * up.y * up.y - 8.0 * max(hh, 0.0) + (v0 - 0.5) * 7.0 + (v1 - 0.5) * 3.0, wet = ax.w + 0.05 * cos(7.5 * abs(up.y)) + (v0 - 0.5) * 0.09 + (v1 - 0.5) * 0.08;
	vec3 sand = mix(vec3(0.40, 0.25, 0.13), vec3(0.54, 0.39, 0.23), v1), sav = mix(vec3(0.27, 0.20, 0.085), vec3(0.36, 0.29, 0.12), v2), gra = mix(vec3(0.085, 0.125, 0.030), vec3(0.17, 0.19, 0.055), v2), fst = mix(vec3(0.022, 0.050, 0.016), vec3(0.050, 0.085, 0.026), v2), tun = mix(vec3(0.15, 0.13, 0.08), vec3(0.23, 0.20, 0.13), v2);
	vec3 c = mix(mix(sand, sav, smoothstep(0.41, 0.46, wet)), mix(gra, fst, smoothstep(0.53, 0.58, wet)), smoothstep(0.46, 0.51, wet));
	c = mix(tun, c, smoothstep(1.0, 9.0, tc));
	float st = vn(vec3(hh * 34.0 + (v1 - 0.5) * 1.4, 3.0 + (v0 - 0.5) * 3.0, 9.0)).x, dry = smoothstep(0.50, 0.42, wet) * smoothstep(5.0, 16.0, tc);
	vec3 rock = mix(mix(vec3(0.15, 0.135, 0.12), vec3(0.27, 0.245, 0.21), st * 0.3 + v1 * 0.3 + v2 * 0.4), mix(vec3(0.32, 0.17, 0.095), vec3(0.45, 0.28, 0.165), st * 0.5 + v2 * 0.5), dry);
	float rk1 = smoothstep(0.90, 0.80, sl + (v2 - 0.5) * 0.12 + (v1 - 0.5) * 0.08);
	c = mix(c, rock, max(rk1, ax.z * 0.35 * smoothstep(0.35, 0.6, v2))) * (0.72 + 0.56 * v3) * (0.85 + 0.3 * v2);
	c = mix(vec3(0.50, 0.42, 0.28) * (0.8 + 0.4 * v3), c, smoothstep(0.001, 0.006, hh - look.y + (v1 - 0.5) * 0.008));
	sn = smoothstep(1.2, -2.2, tc + (v2 - 0.5) * 2.0) * smoothstep(0.72, 0.88, sl + (v2 - 0.5) * 0.1);
	return mix(c, vec3(0.84, 0.87, 0.93), sn);
}
vec3 land(vec3 q, float sl, float hh, float fp, vec4 ax, vec3 sc, out float sn) {
	float v1 = nz(15, q, fp, 0.0), v2 = nz(20, q, fp, 0.0), v3 = nz(23, q, fp, 5.0), b1 = clamp(0.012 / fp - 0.5, 0.0, 1.0), b2 = clamp(0.003 / fp - 0.5, 0.0, 1.0), wv = (nz(9, q, fp, 0.0) - 0.5) * 1.6 + (v1 - 0.5) * 0.5, st = mix(0.5, vn(vec3(hh * 34.0 + wv, 3.0, 9.0)).x, b1), s2 = mix(0.5, vn(vec3(hh * 128.0 + wv * 2.0, 7.0, 2.0)).x, b2), near = smoothstep(0.03, 0.0005, fp); vec3 s = pow(max(sc, 0.0), vec3(2.2)); float lu = dot(s, vec3(0.3, 0.6, 0.1)), wm = min(s.r, min(s.g, s.b)); float gn = smoothstep(0.0, 0.3, (s.g - max(s.r, s.b)) / max(s.g, 1e-3)), bl = smoothstep(0.0, 0.25, (s.b - s.r) / max(s.b, 1e-3)), wd = wood(vec4(sc, 0.0), ax.y); s = max(mix(vec3(lu), s, mix(mix(mix(0.95, 1.45, smoothstep(0.05, 0.3, (s.r - s.g) / max(s.r, 1e-3))), 0.7, gn), 0.25, bl * (1.0 - gn))), 0.0) * mix(vec3(1.0), vec3(1.45, 0.95, 0.85), gn) * mix(0.62, 1.0, smoothstep(0.02, 0.30, lu)) / (0.72 + 2.3 * lu); float ar = smoothstep(0.06, 0.16, s.r - s.b), cf = smoothstep(0.93, 0.72, sl); s *= mix(vec3(1.0), mix(vec3(0.62, 0.40, 0.29), vec3(1.18, 1.10, 1.0), smoothstep(0.28, 0.72, st * 0.65 + s2 * 0.35)), ar * cf * 0.85);
	sn = smoothstep(0.32, 0.60, wm) * mix(1.0, smoothstep(0.64, 0.86, sl + (v2 - 0.5) * 0.14 + (v1 - 0.5) * 0.1), smoothstep(0.05, 0.007, fp));
	s *= mix(1.0, 0.5 + nz(17, q, fp, 0.0), wd) * mix(1.0, 0.7, wd * near);
	vec3 c = s * (0.62 + 0.76 * nz(18, q, fp, 0.0)) * (0.8 + 0.4 * nz(13, q, fp, 0.0)) * mix(1.0, (0.72 + 0.56 * v3) * (0.75 + 0.5 * v2) * (0.8 + 0.4 * v1), near), rock = mix(vec3(0.20, 0.18, 0.16), min(s, 0.32) * 1.1, 0.55) * (0.6 + 0.35 * mix(0.5, st, ar) + 0.45 * v2);
	return mix(mix(c, rock, smoothstep(0.90, 0.75, sl + (v2 - 0.5) * 0.12 + (v1 - 0.5) * 0.08) * 0.8 * (1.0 - 0.75 * gn) * smoothstep(0.05, 0.007, fp)), vec3(0.84, 0.87, 0.93), sn) * mix(1.0, 1.35, smoothstep(40.0, 900.0, cam.x));
}
vec3 rocky(vec3 q, float n, float mat, float hh) { float s = vn(vec3(hh * 330.0 + n * 0.7, 3.0, 7.0)).x * 0.6 + vn(vec3(hh * 1100.0 + n, 9.0, 2.0)).x * 0.4; s = smoothstep(0.3, 0.7, s); return mat > 2.5 ? mix(vec3(0.30, 0.17, 0.10), vec3(0.50, 0.33, 0.21), s) * (0.7 + 0.6 * n) : mix(vec3(0.17, 0.16, 0.15), vec3(0.36, 0.34, 0.31), n); }
vec3 shade(vec3 o, vec3 d, float t, float mat, vec3 ld) {
	vec3 p = d * t, up = upat(p); vec2 g = gno(p); float fp = max(t * cam.y, 2e-6), a = alt(p), mu = dot(up, ld), x = lx(g), L = lvl(g), e = (1.0 + clamp((x - L) * 5.0 + 1.0, 0.0, 1.0)) / lev[slot(L)].z, w = az.w + dot(p, az.xyz), hh = hmap(g), m0, sn = 0.0, ds;
	vec3 q = prj(p, a), sunc = trn(o + p, ld) * 2.2 * cshade(p, mu, ld, a, fp), amb = skyamb(mu), alb, n, dt; vec4 ax = texture(tex_a, guv(g, slot(L))), sc = texture(tex_c, guv(g, slot(L)));
	bool lake = geo.x > 0.5 && mat == 0.0 && sc.a > 0.5; mat = lake ? 2.0 : geo.x > 0.5 && mat == 2.0 && fp > 0.05 && sc.r + 0.02 > sc.b ? 0.0 : mat;
	if (mat == 2.0) {
		vec2 wf = vec2(cam.z * 0.7, cam.z * 0.4); vec3 wn = vec3(0.0); float dep = lake ? 0.03 : max(look.y - hh, 0.0);
		for (int k = 0; k < 4; k++) { int j = 23 - k * 2; float f = clamp(1.0 / (oct[j].w * fp * 2.0) - 1.0, 0.0, 1.0); wn += f * (vn(ow(j) + ((j & 1) == 1 ? rmf(q) : q) * oct[j].w + vec3(wf, wf.x) * (0.5 + 0.25 * float(k))).yzw) * 0.05; }
		n = normalize(up + wn - up * dot(wn, up)); vec3 r = reflect(d, n); float f = 0.02 + 0.98 * pow(1.0 - max(dot(-d, n), 0.0), 5.0), ru = max(dot(r, up), 0.0);
		vec3 deep = mix(vec3(0.16, 0.30, 0.28), vec3(0.008, 0.035, 0.075), 1.0 - exp(-dep * 45.0)), foam = vec3(0.7) * smoothstep(0.0035, 0.0, dep + (nz(21, q, fp, cam.z * 0.2) - 0.5) * 0.004);
		float sp = pow(max(dot(r, ld), 0.0), mix(420.0, 90.0, smoothstep(0.2, 20.0, t))) * mix(7.0, 1.6, smoothstep(0.2, 20.0, t));
		float ice = smoothstep(-6.0, -10.0, look.x - 50.0 * up.y * up.y + (nz(9, q, fp, 0.0) - 0.5) * 14.0 + (nz(12, q, fp, 0.0) - 0.5) * 8.0);
		float wetf = smoothstep(0.0, 0.0007, dep); vec3 c = mix(mix(vec3(0.33, 0.27, 0.18), deep + foam * wetf, wetf), vec3(0.72, 0.80, 0.86), ice); f *= (1.0 - ice * 0.8) * (0.15 + 0.85 * wetf);
		return c * (sunc * max(mu, 0.0) + amb) * (1.0 - f) + f * (mix(vec3(0.55, 0.66, 0.80), vec3(0.16, 0.30, 0.62), pow(ru, 0.5)) * 0.7 * smoothstep(-0.2, 0.3, mu) + sunc * sp);
	}
	vec2 gr = vec2(hmap(g + vec2(e, 0.0)) - hmap(g - vec2(e, 0.0)), hmap(g + vec2(0.0, e)) - hmap(g - vec2(0.0, e))) / (2.0 * e);
	vec3 gh = ((A_RG * ae.xyz - (A_RG * ae.w + g.x) * az.xyz) * gr.x + (A_RG * an.xyz - (A_RG * an.w + g.y) * az.xyz) * gr.y) / w, nm = normalize(up - gh);
	float occ = L + 2.0 <= lod.y ? clamp((hb(guv(g, slot(L + 2.0))) - hh) * lev[slot(L + 2.0)].z * 0.5, 0.0, 0.7) : 0.0, ao = 1.0 - occ;
	if (mat == 0.0) {
		vec4 d1 = fine(q, fp, 7.0), d2 = fine(q, fp, 23.0), d3 = fine(q, fp, 61.0); dt = det(q, 2.0 * e, fp * 1.4, ax.xy) + (d1.yzw + d2.yzw + d3.yzw) * 0.17; dt -= up * dot(dt, up); n = normalize(up - gh - dt);
		alb = (geo.x > 0.5 ? land(q, dot(normalize(nm + n * 0.5), up), hh, fp, ax, sc.rgb, sn) : ground(q, up, dot(normalize(nm + n * 0.5), up), hh, fp, ax, sn)) * (1.0 + 0.7 * d1.x + 0.8 * d2.x + 0.8 * d3.x); n = normalize(mix(n, nm, sn * 0.5));
	} else {
		float h1 = max(fp * 0.7, 4e-6); vec2 k = vec2(1.0, -1.0); vec3 ga = vec3(0.0);
		for (int i = 0; i < 4; i++) { vec3 kk = i == 0 ? k.xyy : i == 1 ? k.yyx : i == 2 ? k.yxy : k.xxx, pp = p + kk * h1; vec2 gg = gno(pp); ga += kk * near(pp, alt(pp) - hmap(gg), fp, gg, up, m0); }
		vec4 r1 = fine(q + up * a, fp, 1.9), r2 = fine(q + up * a, fp, 5.3), rn = vec4(0.5 + r1.x * 0.6 + r2.x * 0.5, r1.yzw * 0.6 + r2.yzw * 0.4 + fine(q + up * a, fp, 17.0).yzw * 0.3);
		n = normalize(normalize(ga) - rn.yzw * 0.35); alb = mat > 3.5 ? mix(vec3(0.055, 0.075, 0.028), pow(max(sc.rgb, 0.0), vec3(2.2)) * vec3(1.5, 1.1, 0.9), 0.4) * (0.35 + 1.3 * clamp(rn.x, 0.0, 1.0)) * (0.8 + 0.5 * nz(21, q, fp, 3.0)) : rocky(q, clamp(rn.x, 0.0, 1.0), mat, a); ax.z = 0.0;
		sn = smoothstep(1.2, -2.2, look.x - 50.0 * up.y * up.y - 8.0 * max(hh, 0.0)) * smoothstep(0.55, 0.8, dot(n, up)) * (mat > 3.5 ? 0.0 : 1.0); alb = mix(alb, vec3(0.84, 0.87, 0.93), sn);
		ao *= 0.55 + 0.45 * clamp((a - hh) * 900.0, 0.0, 1.0);
	}
	float bias = max(mat == 0.0 ? e * 0.7 : 0.0, fp) + 2e-5;
	for (int i = 1; i < 3 && t < 0.4 && mat < 1.5; i++) { float s = 0.0005 * float(i * i); vec3 pp = p + n * s; vec2 gg = gno(pp); ao *= 1.0 - 0.45 * clamp(1.0 - max(near(pp, alt(pp) - hmap(gg), fp, gg, up, m0), 0.0) / s, 0.0, 1.0); }
	float dif = max(dot(n, ld), 0.0), sh = 0.0;
	if (dif > 0.0 && mu > -0.1) march(p + nm * bias, ld, bias, 170.0, 0.0, 0.017, max(fp, 2e-5), 48, m0, sh);
	vec3 bou = alb * 0.28 * max(mu, 0.0) * sunc * clamp(0.5 - 0.5 * dot(n, up) + 0.2, 0.0, 1.0);
	return alb * (sunc * dif * sh * (1.0 + 0.0 * ao) + amb * ao * (0.55 + 0.45 * dot(n, up))) + bou * ao;
}
void main() {
	vec3 d = rayd(in_uv + jit.xy / res.xy), o = zen.xyz * (A_RG + cam.x), ld = normalize(sun.xyz), ins, tr, col;
	vec2 bs = shell(d, HMAX), se = shell(d, look.y); float ts = se.x > 0.0 ? se.x : 1e9, t1 = min(ts, bs.y), mat = 0.0, sh, hit = -1.0, dd = 6e4;
	if (bs.y > 0.0) { hit = march(vec3(0.0), d, max(bs.x, 0.0), t1, cam.y, 0.0, 2e-6, 200, mat, sh); }
	mat = hit < 0.0 && ts < 1e8 ? 2.0 : mat; hit = hit < 0.0 && ts < 1e8 ? ts : hit;
	scatter(o, d, hit > 0.0 ? hit : 1e9, ld, hit > 0.0 && hit < 40.0 ? 5 : 14, ins, tr);
	col = hit > 0.0 ? shade(o, d, hit, mat, ld) * tr + ins : ins + tr * (stars(d) * clamp(1.0 - dot(ins, vec3(0.2126, 0.7152, 0.0722)) * 30.0, 0.0, 1.0) + vec3(1.0, 0.95, 0.85) * 70.0 * smoothstep(0.99995, 0.99999, dot(d, ld)));
	dd = hit > 0.0 ? min(hit, 6e4) : 6e4;
	vec2 li = shell(d, CLO), ho = shell(d, CHI);
	float c0 = cam.x < CLO ? li.y : cam.x > CHI ? ho.x : 0.0, c1 = min(min(cam.x > CLO && li.x > 0.0 ? li.x : ho.y, hit > 0.0 ? hit : 1e9), c0 + 170.0);
	if (look.w > 0.0 && ho.y > 0.0 && c1 > c0 && c0 >= 0.0) {
		float dt = (c1 - c0) / 24.0, trc = 1.0, j = hs(vec3(gl_FragCoord.xy, jit.z)), cs = dot(d, ld); vec3 acc = vec3(0.0), pm = d * (0.5 * (c0 + c1)), st = trn(o + pm, ld) * 2.2, amb = skyamb(dot(upat(pm), ld)) * 0.9; float ph = 0.42 + 0.5 * pow(max(cs, 0.0), 7.0), tw = 0.0, ww = 0.0, s0 = 0.0, s1 = ccov(d * c0);
		for (int i = 0; i < 24; i++) {
			if (trc < 0.03) break;
			if ((i & 3) == 0) { s0 = s1; s1 = ccov(d * (c0 + float(i + 4) * dt)); }
			float tt = c0 + (float(i) + j) * dt, cv = mix(s0, s1, (float(i & 3) + j) * 0.25); vec3 p = d * tt; float h = alt(p), fc = tt * cam.y, de = cdens(p, h, cv, dt < 1.4 ? 1 : 0, fc);
			if (de <= 0.0) continue;
			vec3 p2 = p + ld * 0.35; float lt = exp(-cdens(p2, alt(p2), cv, 0, fc) * 1.4 - de * 0.25), ab = exp(-de * dt * 5.0);
			acc += trc * (1.0 - ab) * (st * lt * ph + amb * (0.5 + 0.5 * (h - CLO) / (CHI - CLO))); tw += trc * (1.0 - ab) * tt; ww += trc * (1.0 - ab); trc *= ab;
		}
		if (ww > 0.0) { vec3 i2, t2; float tc = tw / ww; scatter(o, d, tc, ld, 5, i2, t2); col = col * trc + acc * t2 + i2 * ww; dd = trc < 0.5 ? tc : dd; }
	}
	out_rgba = vec4(min(col * res.w, vec3(200.0)), dd);
}
