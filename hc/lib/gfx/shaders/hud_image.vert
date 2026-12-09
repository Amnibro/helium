#version 450
layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 a_tint;
layout(set = 1, binding = 0) uniform HudProj { mat4 proj; };
layout(location = 0) out vec2 v_uv;
layout(location = 1) out vec4 v_tint;
void main() { v_uv = a_uv; v_tint = a_tint; gl_Position = proj * vec4(a_pos, 0.0, 1.0); }
