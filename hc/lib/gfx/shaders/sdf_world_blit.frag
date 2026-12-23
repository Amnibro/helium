#include "sdf_world.glsl"
layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2D tex_src;
layout(location = 0) out vec4 out_rgba;
vec3 un(vec2 uv) { vec3 c = textureLod(tex_src, uv, 0.0).rgb; return jit.w > 0.5 ? c : c / (1.0 + max(c.r, max(c.g, c.b))); }
void main() {
	vec2 e = 1.0 / vec2(textureSize(tex_src, 0)); vec3 c = un(in_uv), b = 0.25 * (un(in_uv + vec2(e.x, 0.0)) + un(in_uv - vec2(e.x, 0.0)) + un(in_uv + vec2(0.0, e.y)) + un(in_uv - vec2(0.0, e.y)));
	c = clamp(c + (c - b) * 0.35, 0.0, 0.995); c = c / (1.0 - max(c.r, max(c.g, c.b)));
	c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
	out_rgba = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}
