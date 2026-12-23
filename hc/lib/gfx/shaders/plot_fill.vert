layout(set = 1, binding = 0) uniform PlotU { vec4 vx; vec4 vy; vec4 vz; vec4 pm; vec4 col[14]; vec4 cas[14]; vec4 opt[14]; vec4 dsh[14]; };
layout(location = 0) in vec4 in_p;
layout(location = 1) in vec4 in_f;
layout(location = 2) in vec4 in_r;
layout(location = 3) in vec2 in_w;
layout(location = 0) out float out_e;
layout(location = 1) flat out vec4 out_f;
layout(location = 2) flat out vec4 out_r;
layout(location = 3) flat out vec2 out_w;
void main() {
	float d = dot(in_p.xyz, vz.xyz) + vz.w; vec2 p = vec2(dot(in_p.xyz, vx.xyz) + vx.w, dot(in_p.xyz, vy.xyz) + vy.w) / d;
	out_e = in_p.w; out_f = in_f; out_r = in_r; out_w = in_w; gl_Position = d < 0.15 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(p.x / pm.w, -p.y / pm.w, 0.5, 1.0);
}
