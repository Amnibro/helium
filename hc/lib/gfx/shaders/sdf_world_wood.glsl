vec2 lay(float az, float el) { float e = el < 0.45 ? el / 0.45 : 1.0 + min((el - 0.45) / 0.65, 1.0); return vec2(mod(az * 1.27323954 + 16.0, 8.0), e); }
float slim(float sp) { return sp < 0.5 ? 0.471 : sp < 1.5 ? 0.26 : sp < 2.5 ? 0.26 : sp < 3.5 ? 0.31 : sp < 4.5 ? 0.969 : 2.306; }
float clump(vec2 c) { return clamp(0.5 + 0.3 * (sin(c.x * 0.47 + 2.1 * sin(c.y * 0.29)) + sin(c.y * 0.53 + 2.3 * sin(c.x * 0.23 + 1.7))), 0.0, 1.0); }
bool plant(int k, vec2 i, out vec2 g, out float h, out float sp, out vec3 r) {
	vec4 a = rg[k * 2], b = rg[k * 2 + 1]; vec3 c3 = vec3(b.xy + i, 23.0 + float(k) * 7.0); r = hs3(c3); g = (i + 0.5 + (r.xy - 0.5) * 0.98 - a.xy) * a.z; h = 0.0; sp = 0.0;
	float q = hs(c3 + 9.0), ds = length(g), w = fract(r.z * 7.31), v = fract(r.x * 5.7 + r.y * 3.1); if (q > 0.92 || ds > a.w || clr(g) > 0.3) return false;
	vec3 u = guv(g, slot(lvl(g))); vec4 c = textureLod(tex_c, u, 0.0); float m = textureLod(tex_a, u, 0.0).y, wd = wood(c, m), s2 = zen.y * zen.y; if (hb(u) < look.y + 0.0007 || textureLod(tex_c, guv(g, slot(min(lvl(g) + 2.0, lod.y))), 0.0).a > 0.5) return false;
	if (k == 2) { float gr = smoothstep(-0.03, 0.05, c.g - c.b) * smoothstep(-0.07, 0.01, c.g - c.r) * smoothstep(0.6, 0.42, c.b) * (1.0 - 0.8 * m) * step(c.a, 0.3); if (q > gr * 0.92) return false; sp = v < wd * 0.22 ? 5.0 : 4.0; h = (sp > 4.5 ? 0.00032 + 0.00028 * w : 0.00022 + 0.0003 * w) * mix(0.55, 1.0, wd); return true; }
	float cp = clump(c3.xy); if (q > smoothstep(0.02, 0.6, wd) * mix(0.62, 0.92, smoothstep(0.2, 0.6, cp))) return false;
	float t = look.x - 50.0 * s2 - 8.0 * hb(u), con = smoothstep(0.13, 0.27, s2) * smoothstep(17.0, 11.0, t);
	sp = v < con ? (w < 0.42 ? 1.0 : w < 0.80 ? 2.0 : 3.0) : 0.0;
	h = (sp < 0.5 ? 0.0075 + 0.009 * r.z : sp > 2.5 ? 0.006 + 0.007 * r.z : 0.011 + 0.024 * r.z * r.z) * mix(0.72, 1.18, cp) * mix(0.35, 1.0, smoothstep(-7.0, 1.0, t)) * (k == 1 ? 1.2 : 1.0);
	return true;
}
