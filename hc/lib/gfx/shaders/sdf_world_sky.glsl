float nl(vec3 x, float w, float fp) { float f = clamp(1.4 / (oct[5].w * 4.0 * w * fp) - 1.0, 0.0, 1.0); return f > 0.0 ? mix(0.5, vn(x * w).x, f) : 0.5; }
vec4 sky(vec2 m) { vec2 c = clamp(floor(m * 2.0), 0.0, 1.0); return textureLod(tex_k, vec3(clamp(m * 2.0 - c, 0.0005, 0.9995), 15.0 + c.x + 2.0 * c.y), 0.0); }
vec2 real(vec3 u) { float s = clamp(u.y, -0.9963, 0.9963); vec2 m = vec2(0.5 + atan(-u.z, u.x) * 0.15915494, 0.5 - 0.0795774715 * log((1.0 + s) / (1.0 - s))); vec4 k = sky(m); vec3 l = vec3(0.3, 0.6, 0.1); float a = k.a; if (abs(u.y) > 0.8 && a > 0.0) a = smoothstep(0.3, 1.0, 0.2 * (a + sky(m + vec2(0.0, 0.007)).a + sky(m - vec2(0.0, 0.007)).a + sky(m + vec2(0.0, 0.014)).a + sky(m - vec2(0.0, 0.014)).a)); return vec2(smoothstep(0.16, 0.92, dot(k.rgb, l) - 0.6 * dot(textureLod(tex_k, vec3(m, 0.0), 0.0).rgb, l)), a * smoothstep(0.985, 0.95, abs(u.y))); }
float ccov(vec3 p) { vec3 w = p + zen.xyz * cam.x; vec4 c1 = vn(ow(1) * 2.0 + w * oct[1].w * 2.0 + 5.7); vec3 x3 = ow(3) + w * oct[3].w + c1.yzw * 0.7; vec2 r = geo.x > 0.5 ? real(upat(p)) : vec2(0.0); float d = (vn(x3 * 2.3).x - 0.5) * 0.6 + (vn(x3 * 5.1 + 2.9).x - 0.5) * 0.45; return mix(look.w + (c1.x - 0.5) * 1.5 + (vn(x3).x - 0.5) * 0.9, r.x * mix(0.6, 1.05, smoothstep(3.0, 60.0, cam.x)) * min(look.w * 2.8, 1.0) - 0.08, r.y) + d * mix(1.0, 0.45, r.y); }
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
