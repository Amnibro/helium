layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2D tex_src;
layout(set = 3, binding = 0) uniform Tile { vec4 size; vec4 lens; vec4 mode; };
layout(location = 0) out vec4 out_tile;
float coc_px(float z) { float f = lens.y + mode.y; return min(z > 0.0 ? (z < lens.y ? mode.z * lens.x * (1.0 / z - 1.0 / lens.y) : lens.x * max(1.0 / f - 1.0 / z, 0.0)) : lens.x / f, lens.z); }
void main() {
	ivec2 t = ivec2(gl_FragCoord.xy);
	int k = int(size.z);
	bool col = mode.w > 0.5;
	ivec2 lim = ivec2(size.xy) - 1;
	vec2 best = vec2(0.0);
	float bl = 0.0;
	float cm = 0.0;
	for (int i = 0; i < 64; i++) {
		if (i >= k) break;
		vec4 s = texelFetch(tex_src, min(col ? ivec2(t.x, t.y * k + i) : ivec2(t.x * k + i, t.y), lim), 0);
		if (mode.x < 0.5) { vec2 v = col ? s.xy : s.xy * size.xy * lens.w * 0.5; float l = dot(v, v); if (l > bl) { bl = l; best = v; } }
		else cm = max(cm, col ? s.x : coc_px(s.w));
	}
	out_tile = mode.x < 0.5 ? vec4(best, 0.0, 1.0) : vec4(cm, 0.0, 0.0, 1.0);
}
