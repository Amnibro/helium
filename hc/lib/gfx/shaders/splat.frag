layout(location = 0) in vec2 in_d;
layout(location = 1) in vec4 in_rgba;
layout(location = 2) in vec4 in_conic;
layout(location = 0) out vec4 out_rgba;
void main() {
	if (dot(in_d, in_d) > in_conic.w * in_conic.w) discard;
	float det = in_conic.x * in_conic.z - in_conic.y * in_conic.y;
	float power = -0.5 * (in_conic.z * in_d.x * in_d.x - 2.0 * in_conic.y * in_d.x * in_d.y + in_conic.x * in_d.y * in_d.y) / det;
	float alpha = min(0.99, in_rgba.a * exp(power));
	if (alpha < 1.0 / 255.0) discard;
	out_rgba = vec4(in_rgba.rgb * alpha, alpha);
}
