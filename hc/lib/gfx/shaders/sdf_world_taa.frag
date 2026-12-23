#include "sdf_world.glsl"
layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2D tex_src;
layout(set = 2, binding = 1) uniform sampler2D tex_hist;
layout(location = 0) out vec4 out_rgba;
vec3 sq(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
void main() {
	vec2 lr = res.xy, sc = vec2(textureSize(tex_hist, 0)) / lr, lp = in_uv * lr, b = floor(lp - jit.xy); vec3 cur = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0); float tw = 0.0, tn = 1e9, near1 = 0.0, mb = 0.0;
	for (int i = 0; i < 9; i++) {
		vec2 c = b + vec2(i % 3 - 1, i / 3 - 1), dl = (c + 0.5 + jit.xy - lp); vec4 s = texelFetch(tex_src, ivec2(clamp(c, vec2(0.0), lr - 1.0)), 0); vec3 k = sq(s.rgb); float r2 = dot(dl * sc, dl * sc), w = exp(-2.2 * dot(dl, dl)) * 0.05 + exp(-1.3 * r2);
		cur += k * w; tw += w; m1 += k; m2 += k * k; tn = min(tn, abs(s.a)); mb = max(mb, step(s.a, -1e-9)); near1 = max(near1, exp(-1.3 * r2));
	}
	cur /= tw; m1 /= 9.0; vec3 sd = sqrt(max(m2 / 9.0 - m1 * m1, vec3(0.0)));
	vec3 p = rayd(in_uv) * tn + pd.xyz; float z = dot(p, pf.xyz); vec2 uv = vec2(0.5 + 0.5 * (dot(p, pr.xyz) / (z * cam.w * res.x / res.y) + pr.w), 0.5 - 0.5 * (dot(p, pu.xyz) / (z * cam.w) + pu.w)), hs1 = vec2(textureSize(tex_hist, 0));
	bool ok = pd.w > 0.5 && z > 0.0 && all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)));
	vec2 hp = uv * hs1, tc = floor(hp - 0.5) + 0.5, f = hp - tc, w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), wc = w1 + w2, u0 = (tc - 1.0) / hs1, u1 = (tc + w2 / wc) / hs1, u3 = (tc + 2.0) / hs1;
	vec3 h = textureLod(tex_hist, u1, 0.0).rgb * wc.x * wc.y + textureLod(tex_hist, vec2(u1.x, u0.y), 0.0).rgb * wc.x * w0.y + textureLod(tex_hist, vec2(u0.x, u1.y), 0.0).rgb * w0.x * wc.y + textureLod(tex_hist, vec2(u3.x, u1.y), 0.0).rgb * w3.x * wc.y + textureLod(tex_hist, vec2(u1.x, u3.y), 0.0).rgb * wc.x * w3.y;
	h /= wc.x * wc.y + wc.x * w0.y + w0.x * wc.y + w3.x * wc.y + wc.x * w3.y;
	float mv = smoothstep(1.0, 9.0, length((uv - in_uv) * hs1)); sd *= mix(1.3, 0.8, mv); vec3 h0 = h; h = clamp(h, m1 - sd, m1 + sd); vec3 hd = abs(h - h0); float fr = mb * (0.21 + 0.5 * smoothstep(0.01, 0.07, max(hd.r, max(hd.g, hd.b))));
	out_rgba = vec4(ok ? mix(h, cur, max(clamp(mix(0.16, 0.27, mv) * near1, 0.03, 0.27), fr)) : cur, 1.0);
}
