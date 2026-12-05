layout(set = 1, binding = 0) uniform PaneU { mat4 vp; vec4 c0; vec4 c1; vec4 c2; vec4 c3; vec4 size; vec4 look; vec4 rim; vec4 ax; };
layout(location = 0) out vec2 out_uv;
void main() {
	int k = gl_VertexIndex;
	int j = k == 0 || k == 3 ? 0 : (k == 1 ? 1 : (k == 5 ? 3 : 2));
	vec4 p = j == 0 ? c0 : (j == 1 ? c1 : (j == 2 ? c2 : c3));
	out_uv = vec2(j == 1 || j == 2 ? 1.0 : -1.0, j >= 2 ? 1.0 : -1.0);
	gl_Position = vp * vec4(p.xyz, 1.0);
}
