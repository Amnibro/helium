#include "sdf_world.glsl"
layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2DArray tex_h;
layout(location = 0) out vec4 out_rgba;
void main() {
	ivec2 b = ivec2(gl_FragCoord.xy) * 16; int s = int(lod.z); float m = -1e9;
	for (int i = 0; i < 324; i++) m = max(m, texelFetch(tex_h, ivec3(clamp(b + ivec2(i % 18 - 1, i / 18 - 1), ivec2(0), ivec2(int(GN) - 1)), s), 0).r);
	out_rgba = vec4(m + 0.15 / lev[s].z, 0.0, 0.0, 1.0);
}
