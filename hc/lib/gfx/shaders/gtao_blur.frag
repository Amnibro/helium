#ifdef GROUND_CONTACT
layout(set = 2, binding = 4) uniform sampler2D tex_bent;
#else
layout(location = 0) in vec2 in_uv;
layout(set = 2, binding = 0) uniform sampler2D tex_ao;
layout(set = 2, binding = 1) uniform sampler2D tex_bent;
layout(set = 3, binding = 0) uniform Blur { vec4 texel; };
layout(location = 0) out vec4 out_ao;
#endif
layout(location = 1) out vec4 out_bent;
float filter_ao(vec2 stride_uv) {
	vec2 c = texture(tex_ao, in_uv).rg;
	vec4 cb = texture(tex_bent, in_uv);
	if (c.g <= 0.0) { out_bent = vec4(cb.xyz, 1.0); return 1.0; }
	float sum = 0.0;
	vec4 bsum = vec4(0.0);
	float wsum = 0.0;
#define ACCUMULATE(S,B) { vec2 s = S; vec4 b = B; float w = (s.g > 0.0 ? 1.0 : 0.0) / (1.0 + 40.0 * abs(s.g - c.g) / c.g); sum += s.r * w; bsum += b * w; wsum += w; }
#ifdef GROUND_CONTACT
#define TAP(X,Y) ACCUMULATE(textureOffset(tex_ao, in_uv, ivec2(X,Y)).rg, textureOffset(tex_bent, in_uv, ivec2(X,Y)))
#define ROW(Y) TAP(-2,Y) TAP(-1,Y) TAP(0,Y) TAP(1,Y) TAP(2,Y)
	ROW(-2)
	ROW(-1)
	TAP(-2,0) TAP(-1,0) ACCUMULATE(c,cb) TAP(1,0) TAP(2,0)
	ROW(1)
	ROW(2)
#else
	for (int y = -2; y <= 2; y++)
		for (int x = -2; x <= 2; x++) {
			vec2 uv = in_uv + vec2(x, y) * stride_uv;
			ACCUMULATE(texture(tex_ao, uv).rg, texture(tex_bent, uv))
		}
#endif
#undef ACCUMULATE
	vec3 bn = wsum > 0.0 && length(bsum.xyz) > 1e-6 ? normalize(bsum.xyz) : cb.xyz;
	out_bent = vec4(bn, wsum > 0.0 ? bsum.w / wsum : cb.w);
	return wsum > 0.0 ? sum / wsum : c.r;
}
#ifndef GROUND_CONTACT
void main() { out_ao = vec4(filter_ao(texel.xy)); }
#endif
