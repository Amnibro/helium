#include "sdf_world.glsl"
layout(set = TSET, binding = 0) uniform sampler2D tex_d;
layout(location = 0) in vec4 in_p;
layout(location = 1) flat in vec3 in_l;
layout(location = 2) flat in vec4 in_n;
layout(location = 3) flat in vec4 in_k;
layout(location = 4) flat in vec4 in_s;
layout(location = 5) flat in vec3 in_i;
layout(location = 6) flat in vec3 in_t;
layout(location = 7) flat in vec4 in_a;
layout(location = 0) out vec4 out_rgba;
void main() {
	if (in_p.w > texelFetch(tex_d, ivec2(gl_FragCoord.xy), 0).r * 1.0005) discard;
	vec3 fp = in_p.xyz, c = in_k.rgb; float u = abs(in_l.x) > 0.5 ? fp.y : fp.x, st = in_k.a, dk = step(dot(c, vec3(0.3, 0.59, 0.11)), 0.5), wu = fwidth(u) + 1e-5, wz = fwidth(fp.z) + 1e-5; bool si = abs(in_l.z) < 0.5 && fp.z > 0.0; vec3 gl = mix(vec3(0.24, 0.42, 0.56), vec3(0.78, 0.9, 0.97), dk);
	if (st > 4.5 && st < 5.5 && si) { float q = fp.z / 0.052; c *= mix(mix(0.66, 1.08, smoothstep(0.5, 0.1, abs(fract(q) - 0.5))), 0.9, smoothstep(0.4, 1.0, wz / 0.052)); }
	if (st > 5.5 && st < 6.5 && si) { float r = fp.z / 0.03; vec2 g = vec2(u / 0.07 + 0.5 * step(1.0, mod(r, 2.0)), r), fw = vec2(wu / 0.07, wz / 0.03), z = abs(fract(g) - 0.5); c = mix(c, vec3(0.93, 0.87, 0.78), 0.5 * max(smoothstep(0.45 - fw.x, 0.45 + fw.x, z.x), smoothstep(0.4 - fw.y, 0.4 + fw.y, z.y)) * smoothstep(1.0, 0.4, max(fw.x, fw.y))); }
	if (((st > 0.5 && st < 1.5) || (st > 4.5 && st < 6.5)) && si) { vec2 s = vec2(0.078, 0.105), g = vec2(u, fp.z) / s, fw = vec2(wu, wz) / s, z = abs(fract(g) - 0.5); float wi = smoothstep(0.33 + fw.x * 0.5, 0.33 - fw.x * 0.5, z.x) * smoothstep(0.31 + fw.y * 0.5, 0.31 - fw.y * 0.5, z.y) * smoothstep(1.3, 0.5, max(fw.x, fw.y)), r = fract(sin(dot(floor(g), vec2(12.9, 78.2))) * 43758.5); c = mix(c, mix(gl, vec3(1.0, 0.87, 0.52), step(0.77, r)), wi * 0.92); }
	if (st > 1.5 && st < 2.5) { float q = u / 0.094, fw = wu / 0.094; c = mix(c, vec3(1.0, 0.985, 0.95), smoothstep(-fw, fw, abs(fract(q) - 0.5) - 0.25)); }
	if (st > 2.5 && st < 3.5 && si) { vec2 s = vec2(0.047, 0.094), g = vec2(u, fp.z) / s, fw = vec2(wu, wz) / s, z = abs(fract(g) - 0.5); float wi = smoothstep(0.29 + fw.y * 0.5, 0.29 - fw.y * 0.5, z.y) * smoothstep(1.3, 0.5, fw.y); c = mix(c, mix(gl, gl * 0.8, smoothstep(0.4, 0.47, z.x) * smoothstep(1.0, 0.4, fw.x)), wi * 0.94); }
	if (st > 3.5 && st < 4.5 && si) { float q = u / 0.13, fw = wu / 0.13; c = mix(vec3(0.62, 0.8, 0.9), c, smoothstep(0.41 - fw, 0.41 + fw, abs(fract(q) - 0.5))); }
	vec3 alb = pow(max(c, 0.0), vec3(2.2)) * op.w, sc = in_s.rgb * smoothstep(-0.05, 0.05, in_n.w); float nl = max(dot(normalize(in_n.xyz), normalize(sun.xyz)), 0.0), ao = mix(0.62, 1.0, smoothstep(0.0, 0.17, fp.z));
	vec3 col = st > 6.5 ? alb * (in_s.rgb * 0.7 + in_a.rgb) : alb * (sc * nl * abs(in_s.w) + in_a.rgb * (0.6 + 0.4 * in_a.w) * ao + sc * 0.13 * (1.0 - 0.7 * in_a.w));
	out_rgba = vec4(min((col * in_t + in_i) * res.w, vec3(200.0)), in_s.w < 0.0 ? -in_p.w : in_p.w);
}
