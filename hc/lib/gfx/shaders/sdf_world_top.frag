#include "sdf_world.glsl"
layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2DArray tex_h;
layout(location = 0) out vec4 out_rgba;
void main() {
	ivec2 b = ivec2(gl_FragCoord.xy) * 16; int s = int(lod.z); float m = -1e9, e = 0.0, row[18];
	for (int i = 0; i < 18; i++) row[i] = -1e9;
	for (int j = 0; j < 18; j++) { float w = -1e9; for (int i = 0; i < 18; i++) { float h = texelFetch(tex_h, ivec3(clamp(b + ivec2(i - 1, j - 1), ivec2(0), ivec2(int(GN) - 1)), s), 0).r; m = max(m, h); e = max(e, max(w < -1e8 ? 0.0 : abs(h - w), row[i] < -1e8 ? 0.0 : abs(h - row[i]))); row[i] = h; w = h; } }
	out_rgba = vec4(m + 0.7 * e + 0.15 / lev[s].z, 0.0, 0.0, 1.0);
}
