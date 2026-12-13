#include <SDL3/SDL.h>
static int hr_sdl_lean;
static SDL_GPUDevice *hr_sdl_mkdev(SDL_GPUShaderFormat f, bool dbg, const char *name) {
	int k = 0; SDL_GPUDevice *d = SDL_CreateGPUDevice(f, dbg, name);
	while (!d && k < 2) {
		SDL_PropertiesID p = SDL_CreateProperties(); k++;
		SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_DEBUGMODE_BOOLEAN, dbg); if (name) SDL_SetStringProperty(p, SDL_PROP_GPU_DEVICE_CREATE_NAME_STRING, name);
		SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_SHADERS_PRIVATE_BOOLEAN, (f & SDL_GPU_SHADERFORMAT_PRIVATE) != 0); SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_SHADERS_SPIRV_BOOLEAN, (f & SDL_GPU_SHADERFORMAT_SPIRV) != 0);
		SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_SHADERS_DXBC_BOOLEAN, (f & SDL_GPU_SHADERFORMAT_DXBC) != 0); SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_SHADERS_DXIL_BOOLEAN, (f & SDL_GPU_SHADERFORMAT_DXIL) != 0);
		SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_SHADERS_MSL_BOOLEAN, (f & SDL_GPU_SHADERFORMAT_MSL) != 0); SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_SHADERS_METALLIB_BOOLEAN, (f & SDL_GPU_SHADERFORMAT_METALLIB) != 0);
		SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_FEATURE_CLIP_DISTANCE_BOOLEAN, false); SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_FEATURE_DEPTH_CLAMPING_BOOLEAN, false);
		SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_FEATURE_INDIRECT_DRAW_FIRST_INSTANCE_BOOLEAN, false); SDL_SetBooleanProperty(p, SDL_PROP_GPU_DEVICE_CREATE_FEATURE_ANISOTROPY_BOOLEAN, k < 2);
		d = SDL_CreateGPUDeviceWithProperties(p); SDL_DestroyProperties(p);
	}
	hr_sdl_lean = d ? k : 0; return d;
}
static SDL_GPUSampler *hr_sdl_mksamp(SDL_GPUDevice *d, const SDL_GPUSamplerCreateInfo *ci) { SDL_GPUSamplerCreateInfo c = *ci; if (hr_sdl_lean > 1) { c.enable_anisotropy = false; c.max_anisotropy = 1.0f; } return SDL_CreateGPUSampler(d, &c); }
int64_t hr_sdl_lean_level(void) { return hr_sdl_lean; }
#if __SIZEOF_POINTER__ == 4
_Static_assert(sizeof(SDL_GPUTextureSamplerBinding) == 16 && sizeof(SDL_GPUBufferBinding) == 16 && offsetof(SDL_TextInputEvent, text) == 24 && offsetof(SDL_GPUShaderCreateInfo, code) == 8, "32-bit builds need SDL headers whose pointer members are 64 bits wide");
static bool hr_sdl_poll(SDL_Event *e) { bool r = SDL_PollEvent(e); if (r && e->type == SDL_EVENT_TEXT_INPUT) e->text.text_w = (uintptr_t)e->text.text; return r; }
static bool hr_sdl_waitf(SDL_GPUDevice *d, bool all, const Uint64 *f, Uint32 n) { SDL_GPUFence *t[n + 1]; for (Uint32 i = 0; i < n; i++) t[i] = (SDL_GPUFence *)(uintptr_t)f[i]; return SDL_WaitForGPUFences(d, all, t, n); }
static bool hr_sdl_swap(SDL_GPUCommandBuffer *c, SDL_Window *w, Uint64 *t, Uint32 *sw, Uint32 *sh) { SDL_GPUTexture *x = 0; bool r = SDL_WaitAndAcquireGPUSwapchainTexture(c, w, &x, sw, sh); *t = (uintptr_t)x; return r; }
static Uint32 hr_sdl_step(Uint64 *p, Uint64 *n) { const char *s = (const char *)(uintptr_t)*p; size_t z = n ? (size_t)*n : 0; Uint32 r = SDL_StepUTF8(&s, n ? &z : 0); *p = (uintptr_t)s; if (n) *n = z; return r; }
#define HR_SDL_SB(nm, fn, P) static void nm(P *p, Uint32 s, const Uint64 *b, Uint32 n) { SDL_GPUBuffer *t[n + 1]; for (Uint32 i = 0; i < n; i++) t[i] = (SDL_GPUBuffer *)(uintptr_t)b[i]; fn(p, s, t, n); }
HR_SDL_SB(hr_sdl_bvsb, SDL_BindGPUVertexStorageBuffers, SDL_GPURenderPass)
HR_SDL_SB(hr_sdl_bfsb, SDL_BindGPUFragmentStorageBuffers, SDL_GPURenderPass)
HR_SDL_SB(hr_sdl_bcsb, SDL_BindGPUComputeStorageBuffers, SDL_GPUComputePass)
#define SDL_PollEvent hr_sdl_poll
#define SDL_WaitForGPUFences hr_sdl_waitf
#define SDL_WaitAndAcquireGPUSwapchainTexture hr_sdl_swap
#define SDL_StepUTF8 hr_sdl_step
#define SDL_BindGPUVertexStorageBuffers hr_sdl_bvsb
#define SDL_BindGPUFragmentStorageBuffers hr_sdl_bfsb
#define SDL_BindGPUComputeStorageBuffers hr_sdl_bcsb
#endif
#define SDL_CreateGPUDevice hr_sdl_mkdev
#define SDL_CreateGPUSampler hr_sdl_mksamp
