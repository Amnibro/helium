vec3 water_wave(vec2 p, float tm, vec3 wb, int n) {
	vec2 g = vec2(0.0);
	vec2 q = p;
	float h = 0.0;
	vec2 d = vec2(0.76484219, 0.64421769);
	float f = wb.x;
	float a = wb.y;
	float af = wb.y / max(wb.x, 1e-8);
	float wt = tm * sqrt(max(9.81 * wb.x, 0.0)) * wb.z;
	for (int i = 0; i < n; i++) {
		float ph = dot(q, d) * f + wt;
		float s = sin(ph) * af;
		g += d * a * cos(ph);
		h += s;
		q += d * s * 0.5;
		d = vec2(d.x * -0.73739372 - d.y * 0.67546318, d.x * 0.67546318 - d.y * 0.73739372);
		f *= 1.31;
		a *= 0.87;
		af *= 0.66412214;
		wt *= 1.14455231;
	}
	return vec3(g, h);
}
vec3 sea_wave(vec2 p, float tm, vec3 wb) { return water_wave(p, tm, wb, 11); }
