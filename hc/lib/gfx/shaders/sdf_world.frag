#include "sdf_world.glsl"
layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2D tex_cone;
layout(location = 0) out vec4 out_rgba;
void main() {
	vec3 d = rayd(in_uv); float tc = sun.w > 0.5 ? texelFetch(tex_cone, ivec2(gl_FragCoord.xy) / 8, 0).r : 0.0;
	vec3 o = zen.xyz * (A_RG + cam.x), ld = normalize(sun.xyz);
	vec2 bs = shell(o, d, A_RG + look.x + HMAX);
	float t = max(max(bs.x, 0.0), tc), hit = -1.0, mat = 0.0, m = 0.0, dd = 1e9;
	if (bs.y > 0.0 && tc < 1e8) {
		for (int i = 0; i < 300; i++) {
			float fp = max(t * cam.y, 1e-5); dd = sdf(d * t, fp * res.z, m);
			mat = m;
			if (dd < fp * 0.7) { hit = t; break; }
			t += max(dd, fp * 0.4);
			if (t > bs.y) break;
		}
		hit = hit < 0.0 && t < bs.y && dd < t * cam.y * 3.0 ? t : hit;
		for (int i = 0; i < 4; i++) { float fp = hit * cam.y; hit += hit > 0.0 ? clamp(sdf(d * hit, fp * res.z, m) * 1.5, -fp * 4.0, fp * 4.0) : 0.0; }
		mat = hit > 0.0 ? m : mat;
	}
	vec3 ins, tr, col;
	scatter(o, d, hit > 0.0 ? hit : 1e9, ld, ins, tr);
	col = hit > 0.0 ? shade(o, d, hit, mat, ld) * tr + ins : ins + tr * (stars(d) * clamp(1.0 - dot(ins, vec3(0.2126, 0.7152, 0.0722)) * 30.0, 0.0, 1.0) + vec3(1.0, 0.95, 0.85) * 70.0 * smoothstep(0.99995, 0.99999, dot(d, ld)));
	float ca = cam.x - look.x;
	vec2 li = shell(o, d, A_RG + look.x + CLO), ho = shell(o, d, A_RG + look.x + CHI);
	float c0 = ca < CLO ? li.y : ca > CHI ? ho.x : 0.0, c1 = min(min(li.x > 0.0 ? li.x : ho.y, hit > 0.0 ? hit : 1e9), c0 + 170.0);
	if (look.w > 0.0 && ho.y > 0.0 && c1 > c0) {
		float dt = (c1 - c0) / 28.0, trc = 1.0, j = hs(vec3(gl_FragCoord.xy, cam.z)); vec3 acc = vec3(0.0), st = trn(o + d * (0.5 * (c0 + c1)), ld) * 2.2, amb = 0.25 * vec3(0.55, 0.65, 0.85) * st, ph = vec3(0.55 + 0.45 * pow(max(dot(d, ld), 0.0), 8.0));
		for (int i = 0; i < 28; i++) {
			if (trc < 0.03) break;
			vec3 w = d * (c0 + (float(i) + j) * dt); float de = cdens(w, length(o + w) - A_RG - look.x);
			if (de <= 0.0) continue;
			vec3 w2 = w + ld * 0.4; float lt = exp(-cdens(w2, length(o + w2) - A_RG - look.x) * 0.9 - de * 0.4), ab = exp(-de * dt * 3.0);
			acc += trc * (1.0 - ab) * (st * lt * ph + amb); trc *= ab;
		}
		col = col * trc + acc;
	}
	col *= res.w;
	col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
	out_rgba = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}
