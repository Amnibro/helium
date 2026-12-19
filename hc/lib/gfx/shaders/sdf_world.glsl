#include "atmos.glsl"
layout(set = 3, binding = 0) uniform SdfWorldU { vec4 cam; vec4 fwd; vec4 rgt; vec4 upv; vec4 zen; vec4 sun; vec4 res; vec4 look; vec4 oct[20]; vec4 bnd[5]; vec4 slp[5]; vec4 rk; vec4 tun; };
const int NO = 20;
const float HMAX = 7.0;
const float CLO = 2.0;
const float CHI = 4.5;
float hs(vec3 i) { i = mod(i, 289.0); float a = mod((i.x * 34.0 + 1.0) * i.x + i.y, 289.0); a = mod((a * 34.0 + 1.0) * a + i.z, 289.0); a = mod((a * 34.0 + 1.0) * a, 289.0); return fract(a * 0.0347); }
vec4 pm4(vec4 a) { return (a * 34.0 + 1.0) * a; }
float tri(vec4 l0, vec4 l1, vec3 u) { float a = l0.x, c = l0.y, b = l0.z, d = l0.w, e = l1.x, h = l1.y, g = l1.z, k = l1.w; return a + (b - a) * u.x + (c - a) * u.y + (e - a) * u.z + (a - b - c + d) * u.x * u.y + (a - c - e + h) * u.y * u.z + (a - b - e + g) * u.z * u.x + (-a + b + c - d + e - g - h + k) * u.x * u.y * u.z; }
vec4 vn(vec3 x) {
	vec3 i = floor(x), f = x - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0), i0 = mod(i, 289.0), i1 = mod(i + 1.0, 289.0);
	vec4 xy = mod(((vec4(i0.x, i0.x, i1.x, i1.x) * 34.0 + 1.0) * vec4(i0.x, i0.x, i1.x, i1.x)) + vec4(i0.y, i1.y, i0.y, i1.y), 289.0), b = pm4(xy);
	vec4 r0 = mod(pm4(mod(b + i0.z, 289.0)), 289.0), r1 = mod(pm4(mod(b + i1.z, 289.0)), 289.0);
	vec4 gx0 = fract(r0 * 0.0347) * 2.0 - 1.0, gy0 = fract(r0 * 0.1371) * 2.0 - 1.0, gz0 = fract(r0 * 0.3913) * 2.0 - 1.0, gx1 = fract(r1 * 0.0347) * 2.0 - 1.0, gy1 = fract(r1 * 0.1371) * 2.0 - 1.0, gz1 = fract(r1 * 0.3913) * 2.0 - 1.0;
	vec4 cx = f.x - vec4(0.0, 0.0, 1.0, 1.0), cy = f.y - vec4(0.0, 1.0, 0.0, 1.0), v0 = gx0 * cx + gy0 * cy + gz0 * f.z, v1 = gx1 * cx + gy1 * cy + gz1 * (f.z - 1.0);
	float a = v0.x, c = v0.y, bb = v0.z, d = v0.w, e = v1.x, h = v1.y, g = v1.z, k = v1.w;
	float k4 = a - bb - c + d, k5 = a - c - e + h, k7 = a - bb - e + g, k8 = -a + bb + c - d + e - g - h + k;
	return vec4(clamp(0.5 + 0.5 * tri(v0, v1, u), 0.0, 1.0), 0.5 * (vec3(tri(gx0, gx1, u), tri(gy0, gy1, u), tri(gz0, gz1, u)) + du * vec3(bb - a + k4 * u.y + k7 * u.z + k8 * u.y * u.z, c - a + k5 * u.z + k4 * u.x + k8 * u.z * u.x, e - a + k7 * u.x + k5 * u.y + k8 * u.x * u.y)));
}
float alt(vec3 p) { float dd = A_RG + cam.x, s = 2.0 * dd * dot(p, zen.xyz) + dot(p, p); return cam.x + s / (sqrt(dd * dd + s) + dd); }
vec3 upat(vec3 p) { return normalize(zen.xyz * (A_RG + cam.x) + p); }
float rb(int k) { return bnd[k >> 2][k & 3]; }
float rs(int k) { return slp[k >> 2][k & 3]; }
float hgt(vec3 p, float fp, float a, out float sl) {
	float h = 0.0, amp = 2.0, mask = 1.0, ga = a - look.x; vec3 ds = vec3(0.0); sl = tun.y;
	for (int k = 0; k < NO; k++) {
		float fd = clamp(1.0 / (oct[k].w * fp) - 1.0, 0.0, 1.0);
		if (fd <= 0.0) { sl = rs(k); break; }
		if (ga - h > 2.0 * rb(k) + 2.0 * fp + rk.w) { sl = rs(k); return h + rb(k) + look.x; }
		vec4 n = vn(oct[k].xyz + p * oct[k].w); bool rg = k > 3 && k < 10;
		ds += k > 3 ? n.yzw * (k < 10 ? 1.0 : 0.35) : vec3(0.0);
		h += fd * amp * (rg ? mask * 2.7 : k > 9 ? 0.3 + 0.7 * mask : 1.0) * ((rg ? 1.0 - abs(2.0 * n.x - 1.0) : n.x) - 0.5) / (1.0 + 0.7 * dot(ds, ds));
		mask = k == 3 ? smoothstep(-0.2, 0.5, h) : mask;
		amp *= k < 4 ? 0.75 : k < 10 ? 0.72 : 0.5;
	}
	return h + look.x;
}
vec2 flat2(vec3 v) { vec3 a = abs(zen.xyz); return a.x > a.y && a.x > a.z ? v.yz : a.y > a.z ? v.zx : v.xy; }
float rocks(vec3 p, float fp, float y) {
	if (rk.w <= 0.0 || fp > rk.w * 0.5 || y > rk.w) return 1e9;
	vec3 x3 = rk.xyz + p / rk.w; vec2 x = flat2(x3), i = floor(x); float best = 1e9;
	for (int c = 0; c < 9; c++) {
		vec2 cc = i + vec2(c % 3 - 1, c / 3 - 1); vec3 c3 = vec3(cc, 5.0);
		if (hs(c3 + 41.0) > 0.45) continue;
		float hr = hs(c3 + 17.0), sz = (0.12 + 0.38 * hr * hr * hr) * rk.w, ry = sz * (0.55 + 0.35 * hs(c3 + 23.0));
		vec2 q = (x - cc - 0.5 - (vec2(hs(c3 + 3.0), hs(c3 + 7.0)) - 0.5) * 0.7) * rk.w;
		best = min(best, (length(vec2(length(q) / sz, (y + sz * 0.3) / ry)) - 1.0) * min(sz, ry) * 0.8);
	}
	return best < rk.w ? best + (vn(x3 * 3.0).x - 0.5) * 0.07 * rk.w : best;
}
float sdf(vec3 p, float fp, out float mat) {
	float a = alt(p), sl, h = hgt(p, fp, a, sl), sea = a - look.y, d = (a - h) * tun.x / sqrt(1.0 + sl * sl), r = rocks(p, fp, a - h);
	mat = r < d ? 1.0 : 0.0;
	d = min(d, r);
	mat = sea < d ? 2.0 : mat;
	return min(d, sea);
}
float sdfc(vec3 p, float fp) { float m; return sdf(p, fp, m); }
vec3 nrm(vec3 p, float fp) {
	float e = max(fp, 2e-4); vec2 k = vec2(1.0, -1.0);
	return normalize(k.xyy * sdfc(p + k.xyy * e, fp) + k.yyx * sdfc(p + k.yyx * e, fp) + k.yxy * sdfc(p + k.yxy * e, fp) + k.xxx * sdfc(p + k.xxx * e, fp));
}
vec2 shell(vec3 o, vec3 d, float rad) { float b = dot(o, d), di = b * b - dot(o, o) + rad * rad; return di < 0.0 ? vec2(-1.0) : vec2(-b - sqrt(di), -b + sqrt(di)); }
float shadow(vec3 p, vec3 l, float fp) {
	float s = 1.0, t = max(fp * 2.0, 0.002);
	for (int i = 0; i < 20; i++) {
		vec3 q = p + l * t;
		if (alt(q) > HMAX + look.x) break;
		float d = sdfc(q, max(fp, t * cam.y * 4.0));
		s = min(s, 7.0 * d / t);
		if (s < 0.01) return 0.0;
		t += clamp(d * 0.8, 0.002 + t * 0.03, 2.0);
	}
	return clamp(s, 0.0, 1.0);
}
float odh(float h, float mu, float sh) { float c = 1.2533 * sqrt((A_RG + h) / sh); return sh * exp(-h / sh) * c / ((c - 1.0) * mu + 1.0); }
float odv(float h, float mu, float sh) { return mu >= 0.0 ? odh(h, mu, sh) : 2.0 * odh((A_RG + h) * sqrt(1.0 - mu * mu) - A_RG, 0.0, sh) - odh(h, -mu, sh); }
vec3 trn(vec3 q, vec3 ld) {
	float r = length(q), h = max(r - A_RG, 0.0), mu = dot(q, ld) / r, s = sqrt(max(1.0 - mu * mu, 0.0)), m25 = sqrt(max(1.0 - pow((A_RG + h) / (A_RG + 25.0) * s, 2.0), 1e-3));
	if (mu < 0.0 && (A_RG + h) * s < A_RG) return vec3(0.0);
	return exp(-(vec3(5.802e-3, 13.558e-3, 33.1e-3) * odv(h, mu, 8.0) + vec3(4.44e-3 * odv(h, mu, 1.2)) + vec3(0.650e-3, 1.881e-3, 0.085e-3) * 15.0 * clamp((40.0 - h) / 30.0, 0.0, 1.0) / (h < 25.0 ? m25 : max(mu, 0.03))));
}
float cdens(vec3 w, float h) {
	if (h < CLO || h > CHI) return 0.0;
	float fr = (h - CLO) / (CHI - CLO), sh = smoothstep(0.0, 0.15, fr) * smoothstep(1.0, 0.4, fr);
	vec3 x = oct[5].xyz * 4.0 + w * oct[5].w * 4.0 + vec3(cam.z * 0.01, 0.0, 0.0);
	float b = vn(x).x * 0.5 * sh - (1.0 - look.w - (vn(oct[2].xyz + w * oct[2].w).x - 0.5) * 0.4);
	if (b + 0.5 * sh <= 0.0) return 0.0;
	return max(b + (vn(x * 2.0).x * 0.25 + vn(x * 4.0).x * 0.15 + vn(x * 8.0).x * 0.1) * sh, 0.0) * 2.5;
}
float cshade(vec3 o, vec3 p, vec3 ld) {
	if (look.w <= 0.0) return 1.0;
	float t = a_hit(o + p, ld, A_RG + look.x + 3.2, 1.0);
	return t > 0.0 ? exp(-cdens(p + ld * t, 3.2) * 4.0) : 1.0;
}
void scatter(vec3 o, vec3 d, float tmax, vec3 ld, out vec3 ins, out vec3 tr) {
	float cs = dot(d, ld), pr = 0.0596831037 * (1.0 + cs * cs), pm = 0.119366207 * 0.36 * (1.0 + cs * cs) / (2.64 * pow(max(1.64 - 1.6 * cs, 1e-4), 1.5));
	vec2 at = shell(o, d, A_RT); float t0 = max(at.x, 0.0), t1 = min(at.y, tmax);
	ins = vec3(0.0); tr = vec3(1.0);
	if (at.y < 0.0 || t1 <= t0) return;
	float dt = (t1 - t0) / 14.0;
	for (int i = 0; i < 14; i++) {
		vec3 q = o + d * (t0 + (float(i) + 0.5) * dt); float h = max(length(q) - A_RG, 0.0);
		ins += tr * trn(q, ld) * (a_ray(h) * pr + vec3(3.996e-3 * a_mie(h, 1.0)) * pm) * dt;
		tr *= exp(-a_ext(h, 1.0) * dt);
	}
	ins *= 9.0;
}
vec3 stars(vec3 d) { return vec3(pow(max(hs(floor(d * 420.0)) - 0.985, 0.0) * 77.0, 3.0)); }
vec3 surf(vec3 p, vec3 n, float mat, float fp, vec4 v3) {
	vec3 up = upat(p); float sl = dot(n, up), hh = alt(p) - look.x;
	vec4 v = mix(vec4(0.5), vn(oct[12].xyz + p * oct[12].w), clamp(1.0 / (oct[12].w * fp) - 1.0, 0.0, 1.0)), v2 = mix(vec4(0.5), vn(oct[15].xyz + p * oct[15].w), clamp(1.0 / (oct[15].w * fp) - 1.0, 0.0, 1.0));
	vec3 dirt = mix(vec3(0.30, 0.24, 0.16), vec3(0.40, 0.32, 0.22), v.x), grass = mix(vec3(0.17, 0.20, 0.08), vec3(0.34, 0.31, 0.14), v2.x), rock = mix(vec3(0.22, 0.21, 0.20), vec3(0.36, 0.34, 0.32), v2.x);
	vec3 c = mix(rock, mix(dirt, grass, smoothstep(0.4, 0.7, v.x * 0.5 + v2.x * 0.5 + sl * 0.3 - 0.2)), smoothstep(0.72, 0.82, sl)) * (1.0 + (v3.x - 0.5) * 0.35 * v3.w);
	c = mat > 0.5 ? mix(vec3(0.30, 0.29, 0.27), vec3(0.47, 0.45, 0.42), v2.x) : c;
	c = mix(c, vec3(0.92, 0.94, 0.97), smoothstep(look.z - 0.4, look.z + 0.3, hh + 0.5 * v.x) * smoothstep(0.45, 0.7, sl + 0.2 * v2.x));
	return mat > 1.5 ? vec3(0.02, 0.06, 0.10) : c;
}
vec3 shade(vec3 o, vec3 d, float t, float mat, vec3 ld) {
	vec3 p = d * t, up = upat(p); float fp = t * cam.y; vec3 n = nrm(p, max(fp, 1e-4));
	vec4 v3 = vn(oct[18].xyz + p * oct[18].w); float f3 = clamp(1.0 / (oct[18].w * fp) - 1.0, 0.0, 1.0);
	n = mat > 1.5 ? normalize(up + 0.03 * (vn(oct[14].xyz + p * oct[14].w + vec3(cam.z * 0.3)).yzw - 0.5) * smoothstep(5.0, 0.0, t)) : mat < 0.5 ? normalize(n - 0.15 * f3 * (v3.yzw - up * dot(v3.yzw, up))) : n;
	vec3 alb = surf(p, n, mat, fp, vec4(v3.x, 0.0, 0.0, f3)), sunc = trn(o + p, ld) * 2.2 * cshade(o, p, ld);
	float dif = max(dot(n, ld), 0.0), sh = dif > 0.0 ? shadow(p + n * max(fp, 5e-4), ld, fp) : 0.0, ao = clamp(0.5 + 0.5 * dot(n, up), 0.0, 1.0), oc = 0.0;
	for (int i = 1; i < 4; i++) { float s = max(fp, 0.0015) * float(i * i) * 2.0; oc += (s - sdfc(p + n * s, fp)) / s; }
	ao *= clamp(1.0 - oc * 0.25, 0.0, 1.0);
	vec3 sky = vec3(0.35, 0.5, 0.8) * 0.55 * (0.7 + 0.5 * dot(up, ld));
	vec3 col = alb * (sunc * dif * sh + sky * ao + vec3(0.12, 0.1, 0.08) * ao * max(dot(n, -ld), 0.0) * 0.3);
	float f = 0.02 + 0.98 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
	return mat > 1.5 ? col + f * (sky * 1.4 + sunc * pow(max(dot(reflect(d, n), ld), 0.0), 120.0) * 4.0 * sh) : col;
}
vec3 rayd(vec2 uv) { vec2 ndc = vec2(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0); return normalize(fwd.xyz + rgt.xyz * ndc.x * cam.w * res.x / res.y + upv.xyz * ndc.y * cam.w); }
