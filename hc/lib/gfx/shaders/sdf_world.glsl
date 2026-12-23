#include "atmos.glsl"
#ifdef SDF_VERT
#define USET 1
#define TSET 0
#else
#define USET 3
#define TSET 2
#endif
layout(set = USET, binding = 0) uniform SdfWorldU { vec4 cam; vec4 fwd; vec4 rgt; vec4 upv; vec4 zen; vec4 sun; vec4 res; vec4 look; vec4 ae; vec4 an; vec4 az; vec4 lod; vec4 mk; vec4 jit; vec4 pd; vec4 pf; vec4 pr; vec4 pu; vec4 rk[3]; vec4 lev[14]; vec4 oct[24]; vec4 oci[24]; vec4 geo; vec4 tw[28]; vec4 tv[28]; vec4 mp; vec4 rg[7]; vec4 wv[5]; vec4 ov[7]; vec4 op; vec4 oq; };
const int NO = 24;
const float HMAX = 9.2;
const float CLO = 2.4;
const float CHI = 5.0;
const float GN = 1024.0;
float hs(vec3 i) { i = mod(i, 289.0); float a = mod((i.x * 34.0 + 1.0) * i.x + i.y, 289.0); a = mod((a * 34.0 + 1.0) * a + i.z, 289.0); a = mod((a * 34.0 + 1.0) * a, 289.0); return fract(a * 0.0347); }
vec4 pm4(vec4 a) { return (a * 34.0 + 1.0) * a; }
float tri(vec4 l0, vec4 l1, vec3 u) { float a = l0.x, c = l0.y, b = l0.z, d = l0.w, e = l1.x, h = l1.y, g = l1.z, k = l1.w; return a + (b - a) * u.x + (c - a) * u.y + (e - a) * u.z + (a - b - c + d) * u.x * u.y + (a - c - e + h) * u.y * u.z + (a - b - e + g) * u.z * u.x + (-a + b + c - d + e - g - h + k) * u.x * u.y * u.z; }
vec4 vni(vec3 ic, vec3 x) {
	vec3 i = floor(x), f = x - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f * (f - 2.0) + 1.0), i0 = mod(i + ic, 289.0), i1 = mod(i + ic + 1.0, 289.0);
	vec4 xy = mod(((vec4(i0.x, i0.x, i1.x, i1.x) * 34.0 + 1.0) * vec4(i0.x, i0.x, i1.x, i1.x)) + vec4(i0.y, i1.y, i0.y, i1.y), 289.0), b = pm4(xy);
	vec4 r0 = mod(pm4(mod(b + i0.z, 289.0)), 289.0), r1 = mod(pm4(mod(b + i1.z, 289.0)), 289.0);
	vec4 gx0 = fract(r0 * 0.0347) * 2.0 - 1.0, gy0 = fract(r0 * 0.1371) * 2.0 - 1.0, gz0 = fract(r0 * 0.3913) * 2.0 - 1.0, gx1 = fract(r1 * 0.0347) * 2.0 - 1.0, gy1 = fract(r1 * 0.1371) * 2.0 - 1.0, gz1 = fract(r1 * 0.3913) * 2.0 - 1.0;
	vec4 cx = f.x - vec4(0.0, 0.0, 1.0, 1.0), cy = f.y - vec4(0.0, 1.0, 0.0, 1.0), v0 = gx0 * cx + gy0 * cy + gz0 * f.z, v1 = gx1 * cx + gy1 * cy + gz1 * (f.z - 1.0);
	float a = v0.x, c = v0.y, bb = v0.z, d = v0.w, e = v1.x, h = v1.y, g = v1.z, k = v1.w;
	float k4 = a - bb - c + d, k5 = a - c - e + h, k7 = a - bb - e + g, k8 = -a + bb + c - d + e - g - h + k;
	return vec4(clamp(0.5 + 0.5 * tri(v0, v1, u), 0.0, 1.0), 0.5 * (vec3(tri(gx0, gx1, u), tri(gy0, gy1, u), tri(gz0, gz1, u)) + du * vec3(bb - a + k4 * u.y + k7 * u.z + k8 * u.y * u.z, c - a + k5 * u.z + k4 * u.x + k8 * u.z * u.x, e - a + k7 * u.x + k5 * u.y + k8 * u.x * u.y)));
}
vec4 vn(vec3 x) { return vni(vec3(0.0), x); }
vec3 ow(int k) { return oct[k].xyz + oci[k].xyz; }
vec3 hs3(vec3 i) { i = mod(i, 289.0); float a = mod((i.x * 34.0 + 1.0) * i.x + i.y, 289.0); a = mod((a * 34.0 + 1.0) * a + i.z, 289.0); a = mod((a * 34.0 + 1.0) * a, 289.0); return fract(a * vec3(0.0347, 0.1371, 0.3913)); }
float alt(vec3 p) { float dd = A_RG + cam.x, s = 2.0 * dd * dot(p, zen.xyz) + dot(p, p); return cam.x + s / (sqrt(dd * dd + s) + dd); }
vec3 upat(vec3 p) { return normalize(zen.xyz * (A_RG + cam.x) + p); }
vec3 prj(vec3 p, float a) { return (p - zen.xyz * (a - cam.x)) * (A_RG / (A_RG + a)); }
vec2 gno(vec3 p) { float pz = dot(p, az.xyz); return A_RG * vec2(dot(p, ae.xyz) - ae.w * pz, dot(p, an.xyz) - an.w * pz) / (az.w + pz); }
float ridge(float x) { float v = 4.0 * x - 2.0; return 1.0 - sqrt(v * v + 0.004); }
float dridge(float x) { float v = 4.0 * x - 2.0; return -4.0 * v / sqrt(v * v + 0.004); }
vec3 rmf(vec3 v) { return vec3(0.8 * v.y + 0.6 * v.z, -0.8 * v.x + 0.36 * v.y - 0.48 * v.z, -0.6 * v.x - 0.48 * v.y + 0.64 * v.z); }
vec3 rmb(vec3 v) { return vec3(-0.8 * v.y - 0.6 * v.z, 0.8 * v.x + 0.36 * v.y - 0.48 * v.z, 0.6 * v.x - 0.48 * v.y + 0.64 * v.z); }
vec4 oc(int k, vec3 q, float of) { bool r = (k & 1) == 1; vec4 n = vni(oci[k].xyz, oct[k].xyz + (r ? rmf(q) : q) * oct[k].w + of); return r ? vec4(n.x, rmb(n.yzw)) : n; }
float gain(int k, float mask) { return k < 4 ? 1.0 : k < 10 ? 0.3 + (k > 6 ? 3.7 : 2.9) * mask : 0.5 + 1.3 * mask; }
float fall(int k) { return k < 4 ? 0.75 : k < 10 ? 0.85 : 0.5; }
float hgt(vec3 q, float fp, out vec2 ax) {
	float h = 0.0, amp = 2.0, mask = 1.0; vec3 ds = vec3(0.0);
	for (int k = 0; k < NO; k++) {
		float fd = clamp(1.0 / (oct[k].w * fp) - 1.0, 0.0, 1.0);
		if (fd <= 0.0) break;
		vec4 n = oc(k, q, 0.0); bool rg = k > 3 && k < 10;
		ds += k > 3 ? n.yzw * (k < 10 ? 1.0 : 0.35) : vec3(0.0);
		h += fd * amp * (rg ? gain(k, mask) * (ridge(n.x) - 0.6) + 0.9 * mask : gain(k, mask) * mix(n.x - 0.5, 1.2 * (ridge(n.x) - 0.6), k > 9 && k < 14 ? mask : 0.0)) / (1.0 + 0.3 * dot(ds, ds));
		mask = k == 3 ? smoothstep(0.05, 0.45, h) * smoothstep(0.25, 0.75, ridge(oc(2, q, 41.3).x)) : mask;
		amp *= fall(k);
	}
	ax = vec2(1.0 / (1.0 + 0.3 * dot(ds, ds)), mask);
	return h;
}
vec3 det(vec3 q, float fb, float fp, vec2 ax) {
	vec3 g = vec3(0.0); float amp = 2.0;
	for (int k = 0; k < NO; k++) {
		float f1 = clamp(1.0 / (oct[k].w * fp) - 1.0, 0.0, 1.0), df = f1 - clamp(1.0 / (oct[k].w * fb) - 1.0, 0.0, 1.0);
		if (f1 <= 0.0) break;
		if (df > 0.0) { vec4 n = oc(k, q, 0.0); g += df * amp * gain(k, ax.y) * (k > 3 && k < 14 ? mix(1.0, (k < 10 ? 1.0 : 1.2) * dridge(n.x), k < 10 ? 1.0 : ax.y) : 1.0) * n.yzw * oct[k].w * ax.x; }
		amp *= fall(k);
	}
	return g;
}
vec2 shell(vec3 d, float hh) { float r0 = A_RG + cam.x, b = dot(zen.xyz, d) * r0, c = (cam.x - hh) * (r0 + A_RG + hh), di = b * b - c, s = sqrt(max(di, 0.0)), q = b < 0.0 ? s - b : -b - s, k = abs(q) > 1e-9 ? c / q : 0.0; return di < 0.0 ? vec2(-1.0) : b < 0.0 ? vec2(k, q) : vec2(q, k); }
vec3 rayd(vec2 uv) { vec2 ndc = vec2(uv.x * 2.0 - 1.0 - rgt.w, 1.0 - uv.y * 2.0 - upv.w); return normalize(fwd.xyz + rgt.xyz * ndc.x * cam.w * res.x / res.y + upv.xyz * ndc.y * cam.w); }
float odh(float h, float mu, float sh) { float c = 1.2533 * sqrt((A_RG + h) / sh); return sh * exp(-h / sh) * c / ((c - 1.0) * mu + 1.0); }
float odv(float h, float mu, float sh) { return mu >= 0.0 ? odh(h, mu, sh) : 2.0 * odh((A_RG + h) * sqrt(1.0 - mu * mu) - A_RG, 0.0, sh) - odh(h, -mu, sh); }
vec3 trn(vec3 q, vec3 ld) {
	float r = length(q), h = max(r - A_RG, 0.0), mu = dot(q, ld) / r, s = sqrt(max(1.0 - mu * mu, 0.0)), m25 = sqrt(max(1.0 - pow((A_RG + h) / (A_RG + 25.0) * s, 2.0), 1e-3));
	if (mu < 0.0 && (A_RG + h) * s < A_RG) return vec3(0.0);
	return exp(-(vec3(5.802e-3, 13.558e-3, 33.1e-3) * odv(h, mu, 8.0) + vec3(4.44e-3 * odv(h, mu, 1.2)) + vec3(0.650e-3, 1.881e-3, 0.085e-3) * 15.0 * clamp((40.0 - h) / 30.0, 0.0, 1.0) / (h < 25.0 ? m25 : max(mu, 0.03))));
}
