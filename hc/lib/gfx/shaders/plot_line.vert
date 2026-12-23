layout(set = 1, binding = 0) uniform PlotU { vec4 vx; vec4 vy; vec4 vz; vec4 pm; vec4 col[14]; vec4 cas[14]; vec4 opt[14]; vec4 dsh[14]; };
layout(location = 0) in vec4 in_a;
layout(location = 1) in vec4 in_b;
layout(location = 0) out vec4 out_p;
layout(location = 1) flat out vec4 out_c;
layout(location = 2) flat out vec4 out_o;
vec3 pl(vec3 r) { float d = dot(r, vz.xyz) + vz.w; return vec3((dot(r, vx.xyz) + vx.w) / d, (dot(r, vy.xyz) + vy.w) / d, d); }
void main() {
	int t = int(in_b.w + 0.5), vi = gl_VertexIndex; bool cs = pm.y > 0.5;
	vec3 a = pl(in_a.xyz), b = pl(in_b.xyz); vec2 d = b.xy - a.xy; float l = length(d); d = l > 1e-4 ? d / l : vec2(1.0, 0.0);
	float fd = 1.0 - smoothstep(opt[t].y, opt[t].z, pm.z), wd = max(in_a.w * pm.x, opt[t].x) * mix(0.5, 1.0, fd) + (cs ? cas[t].w : 0.0), pd = !cs && opt[t].w > 0.0 ? opt[t].w * pm.x : -99.0, r = wd + max(pd, 0.0) + 1.0, e = float(vi >> 1), s = float(vi & 1) * 2.0 - 1.0;
	vec2 p = mix(a.xy, b.xy, e) + (vec2(-d.y, d.x) * s + d * (e * 2.0 - 1.0)) * r;
	out_p = vec4(s * r, e > 0.5 ? l + r : -r, l, wd); out_c = cs ? vec4(cas[t].rgb, fd) : vec4(col[t].rgb, col[t].a * fd); out_o = vec4(pd, dsh[t].xy, fd);
	gl_Position = fd < 0.02 || min(a.z, b.z) < 0.15 || (cs && cas[t].w < 0.0) || min(a.x, b.x) - r > pm.w || max(a.x, b.x) + r < -pm.w || min(a.y, b.y) - r > pm.w || max(a.y, b.y) + r < -pm.w ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(p.x / pm.w, -p.y / pm.w, 0.5, 1.0);
}
