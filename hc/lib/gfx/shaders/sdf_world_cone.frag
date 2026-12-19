#include "sdf_world.glsl"
layout(location = 0) in vec2 in_uv;
layout(location = 0) out vec4 out_rgba;
void main() {
	vec3 d = rayd(gl_FragCoord.xy * 8.0 / res.xy), o = zen.xyz * (A_RG + cam.x);
	float cr = cam.y * 7.0, top = HMAX + look.x, t = max(shell(o, d, A_RG + top + cr * max(shell(o, d, A_RG + top).x, 0.0) * 1.1).x, 0.0), r = -1.0, m;
	for (int i = 0; i < 96; i++) {
		vec3 p = d * t; float rr = t * cr;
		if (alt(p) > top + rr && dot(d, upat(p)) > 0.0) { r = 1e9; break; }
		float fp = max(t * cam.y, 1e-5), dd = sdf(p, fp * res.z, m);
		if (dd - rr < fp * 0.5) { r = t; break; }
		t += dd - rr;
	}
	out_rgba = vec4(r < 0.0 ? t : r, 0.0, 0.0, 1.0);
}
