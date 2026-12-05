layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2D tex_view;
layout(set = 3, binding = 0) uniform PaneU { mat4 vp; vec4 c0; vec4 c1; vec4 c2; vec4 c3; vec4 size; vec4 look; vec4 rim; vec4 ax; };
layout(location = 0) out vec4 out_rgba;
void main() {
	float hx = ax.x;
	float hy = ax.y;
	float x = in_uv.x * hx;
	float y = in_uv.y * hy;
	int shape = int(look.y + 0.5);
	float yc = shape == 2 ? hy - hx : 0.0;
	float d = min(hx - abs(x), hy - abs(y));
	d = shape == 1 ? (1.0 - length(in_uv)) * min(hx, hy) : d;
	d = shape == 2 ? (y > yc ? hx - length(vec2(x, y - yc)) : min(hx - abs(x), y + hy)) : d;
	if (d < 0.0) discard;
	float t = 1.0 - clamp(d / max(look.z, 0.0001), 0.0, 1.0);
	float a = atan(y - yc, x);
	float sw = 0.5 + 0.5 * sin(a * 7.0 + t * 17.0 - look.w * 3.0 * rim.w);
	float g = t * t * (0.55 + 0.45 * sw);
	vec2 px = gl_FragCoord.xy + size.zw + vec2(cos(a), sin(a)) * g * rim.w * 7.0;
	vec3 c = textureLod(tex_view, px / size.xy, 0.0).rgb * look.x;
	out_rgba = vec4(c * (1.0 - 0.7 * t * t) + rim.rgb * g * 4.0 * rim.w, 1.0);
}
