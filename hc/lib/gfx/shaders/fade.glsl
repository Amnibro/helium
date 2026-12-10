#ifndef FADE_GLSL
#define FADE_GLSL 1
float imp_dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float near_cut(vec3 rel, float up, float y, float aim, vec4 nf) { return (nf.x <= 0.0 || aim < 1.4 || (up > 0.6 && y < nf.z)) ? 0.0 : clamp((nf.x - length(rel)) / max(nf.x - nf.y, 0.001), 0.0, 1.0); }
#endif
