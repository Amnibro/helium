// Quads, six vertices per particle, read straight from the simulation buffer. size.z holds the shape in its whole part and a seed in its fraction.
layout(std430, set = 0, binding = 0) readonly buffer Sparks { vec4 sparks[]; };
layout(set = 1, binding = 0) uniform View { mat4 view_proj; vec4 right; vec4 up; };
layout(location = 0) out vec2 out_corner;
layout(location = 1) out vec4 out_rgba;
layout(location = 2) out vec4 out_kind;
void main() {
	int i = gl_VertexIndex / 6;
	int k = gl_VertexIndex % 6;
	vec4 pos_life = sparks[i * 4];
	vec4 vel_span = sparks[i * 4 + 1];
	vec4 rgba = sparks[i * 4 + 2];
	vec4 size = sparks[i * 4 + 3];
	if (pos_life.w <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); out_corner = vec2(0.0); out_rgba = vec4(0.0); out_kind = vec4(0.0); return; }
	vec2 corners[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1));
	vec2 c = corners[k];
	float age = clamp(pos_life.w / max(vel_span.w, 1e-4), 0.0, 1.0);
	float t = 1.0 - age;
	float kind = floor(size.z + 0.0001);
	float r = mix(size.y, size.x, age);
	vec3 ax = right.xyz;
	vec3 ay = up.xyz;
	if (kind == 1.0) r = size.y * (0.43 + 0.57 * (1.0 - age * age * age));
	if (kind == 2.0) r = size.y * smoothstep(0.0, 0.13, t) * (1.0 - smoothstep(0.57, 1.0, t));
	if (kind == 5.0) r = size.y * smoothstep(0.0, 0.1, t) * (1.0 - t * t * t);
	if (kind == 9.0) r = size.y * (0.57 + 0.43 * smoothstep(0.0, 0.3, t));
	if (kind == 3.0 || kind == 7.0) r = size.y * (1.0 - age * age * sqrt(age));
	if (kind == 3.0) { ax = vec3(1.0, 0.0, 0.0); ay = vec3(0.0, 0.0, 1.0); }
	if (kind == 4.0) {
		vec3 d = normalize(vel_span.xyz + vec3(0.0, 1e-4, 0.0));
		vec3 s = cross(d, cross(right.xyz, up.xyz));
		ax = s / max(length(s), 1e-3) * 0.13;
		ay = d;
		r = size.y * (0.37 + 0.63 * age);
	}
	if (kind == 8.0) {
		vec3 f = vec3(sin(vel_span.x), 0.0, cos(vel_span.x));
		ay = f;
		ax = vec3(f.z, 0.0, -f.x) * cos(vel_span.y) + vec3(0.0, sin(vel_span.y), 0.0);
		r = size.y;
	}
	vec3 p = pos_life.xyz + (ax * c.x + ay * c.y) * r;
	out_corner = c;
	out_rgba = kind == 0.0 ? vec4(rgba.rgb, rgba.a * age) : vec4(rgba.rgb * right.w, rgba.a);
	out_kind = vec4(kind, t, fract(size.z), vel_span.z);
	gl_Position = view_proj * vec4(p, 1.0);
}
