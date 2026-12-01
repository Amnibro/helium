// Camera-facing quads, six vertices per particle, read straight from the
// simulation buffer. Dead particles collapse outside the clip volume.
layout(std430, set = 0, binding = 0) readonly buffer Sparks { vec4 sparks[]; };
layout(set = 1, binding = 0) uniform View { mat4 view_proj; vec4 right; vec4 up; };
layout(location = 0) out vec2 out_corner;
layout(location = 1) out vec4 out_rgba;
void main() {
	int i = gl_VertexIndex / 6;
	int k = gl_VertexIndex % 6;
	vec4 pos_life = sparks[i * 4];
	vec4 vel_span = sparks[i * 4 + 1];
	vec4 rgba = sparks[i * 4 + 2];
	vec4 size = sparks[i * 4 + 3];
	if (pos_life.w <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); out_corner = vec2(0.0); out_rgba = vec4(0.0); return; }
	vec2 corners[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1));
	vec2 c = corners[k];
	float age = clamp(pos_life.w / max(vel_span.w, 1e-4), 0.0, 1.0);
	float r = mix(size.y, size.x, age);
	vec3 p = pos_life.xyz + (right.xyz * c.x + up.xyz * c.y) * r;
	out_corner = c;
	out_rgba = vec4(rgba.rgb, rgba.a * age);
	gl_Position = view_proj * vec4(p, 1.0);
}
