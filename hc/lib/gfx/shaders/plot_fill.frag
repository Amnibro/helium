layout(location = 0) in float in_e;
layout(location = 1) flat in vec4 in_f;
layout(location = 2) flat in vec4 in_r;
layout(location = 3) flat in vec2 in_w;
layout(location = 0) out vec4 out_rgba;
layout(location = 1) out vec4 out_m;
void main() {
	float w = max(fwidth(in_e), 1e-5), o = clamp(in_e / w + 0.5, 0.0, 1.0), k = clamp((in_e - max(in_w.x, w)) / w + 0.5, 0.0, 1.0), m = in_w.y * o; vec4 c = mix(vec4(in_r.rgb * in_r.a, in_r.a), vec4(in_f.rgb * in_f.a, in_f.a), k) * o;
	out_rgba = c; out_m = vec4(m, 0.0, 0.0, m);
}
