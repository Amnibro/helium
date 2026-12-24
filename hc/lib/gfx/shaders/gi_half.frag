layout(set = 2, binding = 0) uniform sampler2D tex_depth;
layout(set = 2, binding = 1) uniform sampler2D tex_nd;
layout(std430, set = 2, binding = 2) readonly buffer Nodes { vec4 bvh_nodes[]; };
layout(std430, set = 2, binding = 3) readonly buffer Tris { vec4 bvh_tris[]; };
layout(std430, set = 2, binding = 4) readonly buffer Irr { vec4 probe_irr[]; };
layout(std430, set = 2, binding = 5) readonly buffer Dist { vec2 probe_dist[]; };
layout(set = 3, binding = 0) uniform Half { vec4 lens; vec4 jit; vec4 origin; vec4 step; vec4 dims; mat4 inv_view; };
layout(location = 0) out vec4 out_c;
layout(location = 1) out vec4 out_z;
#include "gi.glsl"
void main() {
	ivec2 x = min(ivec2(gl_FragCoord.xy) * 2, ivec2(jit.zw) - 1);
	float z = texelFetch(tex_depth, x, 0).r;
	out_c = vec4(0.0, 0.0, 0.0, 1.0);
	out_z = vec4(z, 1.0, 0.0, 0.0);
	if (z <= 0.0) return;
	vec2 q = (vec2(x) + 0.5 + jit.xy) / jit.zw * 2.0 - 1.0;
	vec3 vp = vec3(q.x * lens.x * z, -q.y * lens.y * z, -z);
	vec3 n = normalize((inv_view * vec4(texelFetch(tex_nd, x, 0).xyz, 0.0)).xyz);
	vec3 p = (inv_view * vec4(vp, 1.0)).xyz;
	out_c = gi_rings(p, n, normalize(inv_view[3].xyz - p), origin, step, dims);
}
