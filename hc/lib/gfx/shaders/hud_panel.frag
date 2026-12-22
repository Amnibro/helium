#version 450
layout(location = 0) in vec2 v_loc;
layout(location = 1) in vec2 v_half;
layout(location = 2) in vec2 v_rb;
layout(location = 3) in vec4 v_fill;
layout(location = 4) in vec4 v_edge;
layout(location = 5) in vec4 v_fx;
layout(location = 0) out vec4 result;
float slab(vec2 p, vec2 h, float r) {
	vec2 q = abs(p) - h + vec2(r);
	return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float wash(vec2 p) {
	vec2 i = floor(p);
	vec2 f = p - i;
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
	float r = min(v_rb.x, min(v_half.x, v_half.y));
	float d = slab(v_loc, v_half, r);
	float cover = clamp(0.5 - d, 0.0, 1.0);
	float inner = v_rb.y > 0.0 ? clamp(-(d + v_rb.y) + 0.5, 0.0, 1.0) : 1.0;
	float u = clamp(v_loc.y / max(v_half.y, 1.0) * 0.5 + 0.5, 0.0, 1.0);
	float top = (1.0 - u) * (1.0 - u);
	float craft = step(0.001, v_fx.x + v_fx.y + v_fx.z);
	vec3 plain = clamp(v_fill.rgb * (1.03 - 0.08 * u) + vec3(0.042 * top * v_fill.a), vec3(0.0), vec3(1.0));
	float n = wash(v_loc * 0.013 + 7.0) * 0.57 + wash(v_loc * 0.071) * 0.29 + wash(v_loc * 0.47) * 0.14;
	vec3 paper = v_fill.rgb * (1.0 + (n - 0.5) * 0.11 * v_fx.z - 0.07 * v_fx.z * smoothstep(-57.0, 0.0, d)) * (1.0 + v_fx.w * (0.11 - 0.17 * u));
	vec3 fg = mix(plain, clamp(paper, vec3(0.0), vec3(1.0)), craft);
	float face = v_fx.x > 0.0 ? clamp(0.5 - slab(v_loc + vec2(0.0, v_fx.x), v_half - vec2(v_rb.y), max(r - v_rb.y, 0.0)), 0.0, 1.0) : 1.0;
	fg = mix(fg * vec3(0.71, 0.63, 0.67), fg, face);
	vec3 eg = mix(clamp(v_edge.rgb + vec3(0.14 * top), vec3(0.0), vec3(1.0)), v_edge.rgb, craft);
	vec4 c = mix(vec4(eg, v_edge.a), vec4(fg, v_fill.a), inner);
	float a = c.a * cover;
	float shade = v_fx.y > 0.0 ? 0.41 * max(v_fill.a, v_edge.a) * (1.0 - smoothstep(-v_fx.y, v_fx.y, slab(v_loc - vec2(0.0, v_fx.y * 0.47), v_half, r))) : 0.0;
	float under = shade * (1.0 - a);
	float all = a + under;
	result = vec4((c.rgb * a + vec3(0.07, 0.05, 0.13) * under) / max(all, 0.0001), all);
}
