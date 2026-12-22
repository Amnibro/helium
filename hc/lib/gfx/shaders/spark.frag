layout(location = 0) in vec2 in_corner;
layout(location = 1) in vec4 in_rgba;
layout(location = 2) in vec4 in_kind;
layout(location = 0) out vec4 out_rgba;
const vec3 INK = vec3(0.03, 0.021, 0.06);
float star(vec2 p, float n, float inner) {
	float step_a = 6.2831853 / n;
	float a = abs(mod(atan(p.x, p.y) + step_a * 0.5, step_a) - step_a * 0.5);
	vec2 q = length(p) * vec2(sin(a), cos(a));
	vec2 tip = vec2(0.0, 1.0);
	vec2 dip = inner * vec2(sin(step_a * 0.5), cos(step_a * 0.5));
	vec2 e = dip - tip;
	return ((q.x - tip.x) * e.y - (q.y - tip.y) * e.x) / length(e);
}
void main() {
	vec2 c = in_corner;
	float d2 = dot(c, c);
	float kind = floor(in_kind.x + 0.5);
	float t = in_kind.y;
	float seed = in_kind.z * 6.2831853;
	if (kind == 0.0) {
		if (d2 > 1.0) discard;
		float glow = (1.0 - d2) * (1.0 - d2);
		out_rgba = vec4(in_rgba.rgb * in_rgba.a * glow, 0.0);
		return;
	}
	float d = sqrt(d2);
	vec3 rgb = in_rgba.rgb;
	float a = 0.0;
	if (kind == 1.0) {
		float w = atan(c.y, c.x);
		float lump = 0.84 + 0.09 * sin(w * 3.0 + seed) + 0.06 * sin(w * 5.0 - seed * 2.3);
		float soft = max(fwidth(d) * 1.5, 0.05);
		float eat = length(c - 0.57 * vec2(cos(seed), sin(seed) - 0.5)) - (t - 0.3) * 2.3;
		a = smoothstep(lump, lump - soft, d) * (t > 0.3 ? smoothstep(0.0, soft * 1.7, eat) : 1.0);
		rgb *= mix(0.63, 1.07, smoothstep(-0.7, 0.5, c.y + 0.3 * c.x));
	} else if (kind == 2.0) {
		float s = seed + t * (in_kind.z > 0.5 ? 2.7 : -2.7);
		float e = star(mat2(cos(s), -sin(s), sin(s), cos(s)) * c * 1.04, 5.0, 0.53);
		float soft = fwidth(e) * 1.2;
		a = smoothstep(-soft, 0.0, e);
		rgb = mix(INK, rgb * mix(0.83, 1.17, smoothstep(-0.4, 0.4, c.y)), smoothstep(0.1, 0.1 + soft, e));
	} else if (kind == 5.0) {
		float soft = fwidth(d) * 1.2;
		a = smoothstep(1.0, 1.0 - soft, d);
		rgb = mix(rgb * mix(0.77, 1.13, smoothstep(-0.6, 0.5, c.y)), vec3(1.0), 0.7 * smoothstep(0.31, 0.21, length(c - vec2(-0.27, 0.31))));
		rgb = mix(rgb, INK, smoothstep(0.77 - soft, 0.77, d));
	} else if (kind == 3.0 || kind == 7.0) {
		float band = 0.23 * (1.0 - t) * (1.0 - t) + 0.012;
		float soft = fwidth(d) + 0.015;
		a = smoothstep(1.0, 1.0 - soft, d) * smoothstep(1.0 - band - soft * 2.0, 1.0 - band, d) * (1.0 - smoothstep(0.57, 1.0, t));
	} else if (kind == 4.0) {
		float w = (1.0 - abs(c.y)) * 0.97;
		a = smoothstep(w, w * 0.57, abs(c.x)) * (1.0 - t * t);
	} else if (kind == 8.0) {
		float way = in_kind.w;
		float k = 1.0 - (1.0 - t) * (1.0 - t) * (1.0 - t);
		float head = mix(-1.7, 1.9, k);
		float u = (head - atan(c.x, c.y) * way) / (0.5 + 2.3 * k * (1.0 - t * 0.7));
		if (u < 0.0 || u > 1.0 || d > 1.0) discard;
		float wide = 0.57 * pow(1.0 - u, 0.57) * sqrt(clamp(u * 4.3, 0.0, 1.0)) * (1.0 - t * t);
		float edge = smoothstep(0.985, 0.95, d);
		float in_edge = 0.97 - wide;
		a = edge * smoothstep(in_edge - 0.045, in_edge + 0.03, d) * (1.0 - u * u * u) * (1.0 - smoothstep(0.71, 1.0, t));
		rgb = mix(rgb, vec3(1.27, 1.23, 1.11) * max(max(rgb.r, rgb.g), rgb.b), smoothstep(in_edge + wide * 0.4, 0.97, d) * (1.0 - u * 0.7));
		rgb = mix(rgb * vec3(0.77, 0.43, 0.27), rgb, smoothstep(in_edge, in_edge + 0.09, d));
	} else {
		float s = seed;
		float e = star(mat2(cos(s), -sin(s), sin(s), cos(s)) * c * 1.02, 8.0, 0.43);
		float gone = smoothstep(0.35, 1.0, t);
		a = smoothstep(0.0, 0.05, e - gone * 0.4);
		rgb = mix(rgb, vec3(1.3), smoothstep(0.13, 0.3, e - gone * 0.4));
	}
	a *= in_rgba.a;
	if (a < 0.004) discard;
	out_rgba = vec4(rgb * a, a);
}
