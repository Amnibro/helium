layout(std430, set = 0, binding = 0) readonly buffer Splats { vec4 splats[]; };
layout(set = 1, binding = 0) uniform View { mat4 view_proj; vec4 eye; vec4 right; vec4 up; vec4 fwd; vec4 focal; };
layout(location = 0) out vec2 out_d;
layout(location = 1) out vec4 out_rgba;
layout(location = 2) out vec4 out_conic;
void main() {
	int i = gl_VertexIndex / 6;
	int k = gl_VertexIndex % 6;
	vec4 po = splats[i * 4];
	vec4 c0 = splats[i * 4 + 1];
	vec4 c1 = splats[i * 4 + 2];
	vec4 col = splats[i * 4 + 3];
	vec3 d = po.xyz - eye.xyz;
	float x = dot(d, right.xyz);
	float y = dot(d, up.xyz);
	float z = dot(d, fwd.xyz);
	out_d = vec2(0.0);
	out_rgba = vec4(0.0);
	out_conic = vec4(1.0, 0.0, 1.0, 0.0);
	gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
	if (z < eye.w) { return; }
	vec3 r0 = vec3(c0.x, c0.y, c0.z);
	vec3 r1 = vec3(c0.y, c0.w, c1.x);
	vec3 r2 = vec3(c0.z, c1.x, c1.y);
	vec3 j0 = right.xyz * (focal.x / z) - fwd.xyz * (focal.x * x / (z * z));
	vec3 j1 = fwd.xyz * (focal.y * y / (z * z)) - up.xyz * (focal.y / z);
	vec3 s0 = vec3(dot(r0, j0), dot(r1, j0), dot(r2, j0));
	vec3 s1 = vec3(dot(r0, j1), dot(r1, j1), dot(r2, j1));
	float a = dot(j0, s0) + 0.3;
	float b = dot(j0, s1);
	float c = dot(j1, s1) + 0.3;
	if (a * c - b * b <= 0.0) { return; }
	float hd = 0.5 * (a - c);
	float r = 3.0 * sqrt(0.5 * (a + c) + sqrt(hd * hd + b * b));
	vec2 corners[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1));
	vec2 o = corners[k] * r;
	vec4 clip = view_proj * vec4(po.xyz, 1.0);
	float s = (view_proj * vec4(up.xyz, 0.0)).y > 0.0 ? -1.0 : 1.0;
	out_d = o;
	out_rgba = vec4(col.rgb, po.w);
	out_conic = vec4(a, b, c, r);
	gl_Position = vec4(clip.xy + vec2(o.x * 2.0 / focal.z, o.y * 2.0 / focal.w * s) * clip.w, clip.z, clip.w);
}
