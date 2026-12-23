layout(location = 0) in vec4 in_p;
layout(location = 1) flat in vec4 in_c;
layout(location = 2) flat in vec4 in_o;
layout(location = 0) out vec4 out_rgba;
layout(location = 1) out vec4 out_m;
void main() {
	float x = max(max(-in_p.y, in_p.y - in_p.z), 0.0), d = length(vec2(in_p.x, x)), w = in_p.w, k = in_o.z > 0.0 ? 1.0 - smoothstep(w * (1.0 - in_o.z), w + 0.5, d) : clamp(w + 0.5 - d, 0.0, 1.0) * min(w * 2.0, 1.0);
	k *= in_o.y > 0.5 ? smoothstep(0.3, 0.65, 0.5 + 0.5 * cos(6.2831853 * in_o.y * clamp(in_p.y / max(in_p.z, 1e-3), 0.0, 1.0))) : 1.0;
	float a = in_c.a * k, m = in_o.x > -9.0 ? clamp(w + in_o.x + 0.5 - d, 0.0, 1.0) * in_o.w : 0.0; out_rgba = vec4(in_c.rgb * a, a); out_m = vec4(m, 0.0, 0.0, m);
}
