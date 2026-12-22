#ifndef FADE_GLSL
#define FADE_GLSL 1
float imp_dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float near_cut(vec3 rel, vec3 dir, float up, float y, float aim, vec4 nf) {
	if (nf.x <= 0.0 || aim < 1.4 || (up > 0.6 && y < nf.z)) return 0.0;
	float ball = clamp((nf.x - length(rel)) / max(nf.x - nf.y, 0.001), 0.0, 1.0);
	float along = dot(rel, dir);
	float wide = 0.37 + 0.87 * clamp(along / max(nf.w, 0.001), 0.0, 1.0);
	float cone = clamp((wide - length(rel - dir * along)) / (wide * 0.57), 0.0, 1.0) * clamp((nf.w - 1.57 - along) / 0.9, 0.0, 1.0);
	return max(ball, cone);
}
#endif
