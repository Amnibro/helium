#version 450
layout(location = 0) in vec2 v_uv;
layout(location = 1) in vec4 v_tint;
layout(set = 2, binding = 0) uniform sampler2D img;
layout(location = 0) out vec4 result;
void main() { result = texture(img, v_uv) * v_tint; }
