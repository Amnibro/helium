vec4 swell(vec2 p, float fw, float am, float sw, vec2 wp, int i0, int n) {
	vec2 da = vec2(0.9553, 0.2955), db = vec2(0.5817, -0.8134), d = vec2(0.76484219, 0.64421769), q = p, g; float k = sw * (1.0 - smoothstep(4.0, 20.0, fw)), pa = dot(p, da) * 0.07 + wv[4].z, pb = dot(p, db) * 0.105 + wv[4].w, f = 0.26, a = am, h = am * k * (9.0 * sin(pa) + 5.0 * sin(pb)), v = am * am * 0.34 * (sw * sw - k * k);
	g = am * k * (0.63 * cos(pa) * da + 0.525 * cos(pb) * db);
	for (int i = 0; i < n; i++) {
		k = 1.0 - smoothstep(0.1, 0.4, fw * f * 0.159); if (k <= 0.0) { v += 2.06 * a * a * (1.0 - pow(0.7569, float(n - max(i, i0)))); break; } if (i >= i0) { float ph = dot(q, d) * f + wv[i >> 2][i & 3] + dot(wp, vec2(sin(float(i) * 2.4), cos(float(i) * 2.4))) * 7.0, s = sin(ph) * a / f; v += 0.5 * a * a * (1.0 - k * k); g += d * a * cos(ph) * k; h += s * k; q += d * s * 0.5; a *= 0.87; }
		d = vec2(d.x * -0.73739372 - d.y * 0.67546318, d.x * 0.67546318 - d.y * 0.73739372); f *= 1.31;
	}
	return vec4(g, h, v);
}
vec3 sea(vec3 o, vec3 d, vec3 p, vec3 up, vec3 pn, float a, float t, float fp, float mu, vec3 ld, vec3 sunc, vec3 amb, float dep, vec3 deep, float calm, float clr) {
	int i0 = calm > 0.5 ? 2 : 0; vec2 wp = vec2(nz(15, pn, fp, 3.0) + 0.7 * nz(16, pn, fp, 5.0), nz(15, pn, fp, 9.0) + 0.7 * nz(16, pn, fp, 11.0)) - 0.85; float cv = max(-dot(d, up), 0.02), fw = fp * 1000.0 * inversesqrt(max(cv, 0.04)), dm = dep * 1000.0, am = calm > 0.5 ? 0.017 : look.z * mix(0.35, 1.0, smoothstep(0.0, 14.0, dm)), sw = (1.0 - calm) * mix(0.14, 1.0, smoothstep(1.0, 20.0, dm)) * (0.35 + 1.1 * nz(8, pn, fp, 0.0)) * (0.35 + 1.1 * nz(10, pn, fp, 0.0)); vec2 m = gno(p) * 1000.0;
	float g1 = nz(13, pn, fp, cam.z * 0.02), g2 = nz(15, pn, fp, cam.z * 0.05), g3 = nz(17, pn, fp, 0.0); m += (vec2(g1, nz(13, pn, fp, 7.0)) - 0.5) * 70.0 + (vec2(g2, nz(15, pn, fp, 7.0)) - 0.5) * 21.0; am *= 0.35 + 0.7 * smoothstep(0.2, 0.8, g1) + 0.55 * smoothstep(0.25, 0.75, g2) * (0.6 + 0.8 * g3);
	vec3 ea = normalize(ae.xyz - up * dot(ae.xyz, up)), no = normalize(an.xyz - up * dot(an.xyz, up)), E = sunc * max(mu, 0.0) + amb;
	if (fw < 1.0) { vec2 s = vec2(dot(d, ea), dot(d, no)) / max(cv, 0.14); float z = 0.0; for (int i = 0; i < 3; i++) z = mix(z, swell(m - s * z, fw, am, sw, wp, i0, i0 + 7).z, 0.7); m -= s * z; }
	vec4 w = swell(m, fw, am, sw, wp, i0, 18); vec3 n = normalize(up - ea * w.x - no * w.y); float nv = max(dot(n, -d), 0.03), s2 = w.w * 0.5 + 0.0007 + 0.014 * smoothstep(0.5, 30.0, fw), ro = sqrt(s2), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0 * exp(-2.69 * ro)) / (1.0 + 22.7 * pow(ro, 1.5));
	vec3 r = reflect(d, n), si, st; float ru = dot(r, up); r = normalize(r + up * (max(-ru, 0.0) * 2.0 + ro * 0.35)); r = normalize(r + up * max(0.025 - dot(r, up), 0.0)); ru = max(dot(r, up), 0.01);
	scatter(o + p + up * 0.007, r, 1e9, ld, 5, si, st); si = mix(sunc * 0.42 + amb * 0.7, si, clamp((cshade(p, ru, r, a, fp) - 0.15) / 0.85, 0.0, 1.0));
	if (t < 40.0) { float q = 0.007; for (int i = 0; i < 14; i++) { vec3 e = p + r * q; vec2 ge = gno(e); float h = alt(e) - hmap(ge); if (h < -0.004) { si = mix(si, pow(max(texture(tex_c, guv(ge, slot(lvl(ge)))).rgb, 0.0), vec3(2.2)) * (sunc * 0.5 + amb), exp(-q * 0.035)); break; } q += max(h * 0.8, q * 0.45); if (alt(e) > HMAX) break; } }
	float cr = sqrt(1.0 - (1.0 - nv * nv) * 0.5653), ln = dm * (1.0 + 1.0 / cr), nr = clamp(2.0 - fw * 3.0, 0.0, 1.0) * exp(-dm * 0.09), rg = 0.0; vec3 T = exp(-mix(vec3(2.1, 1.9, 2.3), vec3(0.29, 0.058, 0.04), clr) * ln);
	if (nr > 0.01) { vec4 x = swell(m + vec2(dot(d, ea), dot(d, no)) * dm * 0.8, fw, 0.045, 0.0, wp, 3, 12); rg = pow(1.0 - clamp(abs(x.x + x.y) * 7.0, 0.0, 1.0), 3.0); }
	vec3 bed = vec3(0.44, 0.37, 0.25) * mix(0.4, 1.0, clr) * mix(0.35, 1.1, smoothstep(0.3, 0.6, nz(17, pn, fp, 0.0))) * (1.0 + nr * (rg * 2.2 - 0.35)), c = (bed * T + deep * (1.0 - T)) * E;
	c += mix(vec3(0.012, 0.03, 0.022), vec3(0.0, 0.09, 0.075), clr) * E * (1.0 - calm) * clamp(w.z / (am * 11.0) + 0.25, 0.0, 1.0) * clamp(1.0 - fw * 0.2, 0.0, 1.0) * (0.35 + 0.65 * max(dot(d, normalize(ld - up * mu + 1e-5)), 0.0));
	float ns = nz(20, pn, fp, cam.z * 0.12), nf = abs(nz(22, pn, fp, cam.z * 0.21) - 0.5) + abs(nz(24, pn, fp, cam.z * 0.4) - 0.5) * 0.6 + abs(nz(25, pn, fp, 3.0) - 0.5) * 0.4, sb = (1.0 - calm) * clamp(smoothstep(1.2, 0.1, dm + (ns - 0.5) * 1.4) * smoothstep(0.2, 0.95, sin(dm * 7.0 + cam.z * 0.8 + ns * 7.0)) + smoothstep(0.35, 0.0, dm) * 0.8, 0.0, 1.0), fo = sb * smoothstep(0.42 * sb + 0.03, 0.17 * sb, nf);
	vec3 H = normalize(ld - d); float hu = max(dot(H, n), 0.02), h2 = hu * hu, D = exp(-(1.0 / h2 - 1.0) / (2.0 * s2)) / (6.2832 * s2 * h2 * h2), G = min(0.785 * D * (0.02 + 0.98 * pow(1.0 - max(dot(H, -d), 0.0), 5.0)) / max(nv, 0.12), 34.0);
	return mix(c * (1.0 - F) + si * F + sunc * G, vec3(0.78) * E, fo * 0.85);
}
