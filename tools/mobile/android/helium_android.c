#include <android/log.h>
#include <jni.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
extern void *SDL_GetAndroidJNIEnv(void);
__attribute__((weak)) void *SDL_GetAndroidActivity(void);
static jclass he_find_class(JNIEnv *env, const char *cls_name) {
	jclass cls = (*env)->FindClass(env, cls_name);
	if (cls && !(*env)->ExceptionCheck(env)) return cls;
	(*env)->ExceptionClear(env);
	if (!SDL_GetAndroidActivity) return 0;
	jobject act = (jobject)SDL_GetAndroidActivity();
	if (!act || (*env)->ExceptionCheck(env)) { (*env)->ExceptionClear(env); return 0; }
	jclass acls = (*env)->GetObjectClass(env, act);
	jmethodID gcl = acls ? (*env)->GetMethodID(env, acls, "getClassLoader", "()Ljava/lang/ClassLoader;") : 0;
	jobject ldr = gcl && !(*env)->ExceptionCheck(env) ? (*env)->CallObjectMethod(env, acls, gcl) : 0;
	(*env)->DeleteLocalRef(env, act);
	if (acls) (*env)->DeleteLocalRef(env, acls);
	if (!ldr || (*env)->ExceptionCheck(env)) { (*env)->ExceptionClear(env); return 0; }
	jclass lcls = (*env)->GetObjectClass(env, ldr);
	jmethodID lc = lcls ? (*env)->GetMethodID(env, lcls, "loadClass", "(Ljava/lang/String;)Ljava/lang/Class;") : 0;
	char dot[512]; size_t i = 0; for (; cls_name[i] && i < sizeof dot - 1; i++) dot[i] = cls_name[i] == '/' ? '.' : cls_name[i]; dot[i] = 0;
	jstring jn = (*env)->NewStringUTF(env, dot);
	jclass out = lc && jn && !(*env)->ExceptionCheck(env) ? (jclass)(*env)->CallObjectMethod(env, ldr, lc, jn) : 0;
	if ((*env)->ExceptionCheck(env)) { (*env)->ExceptionClear(env); out = 0; }
	if (jn) (*env)->DeleteLocalRef(env, jn);
	if (lcls) (*env)->DeleteLocalRef(env, lcls);
	(*env)->DeleteLocalRef(env, ldr);
	return out;
}
static int he_pfd[2];
static void *he_pump(void *a) {
	char buf[1024], line[2048];
	size_t l = 0;
	ssize_t n;
	(void)a;
	while ((n = read(he_pfd[0], buf, sizeof buf)) > 0)
		for (ssize_t i = 0; i < n; i++)
			if (buf[i] == '\n' || l == sizeof line - 1) { line[l] = 0; __android_log_write(ANDROID_LOG_INFO, "helium", line); l = 0; }
			else line[l++] = buf[i];
	return 0;
}
__attribute__((visibility("default"))) int he_plat_jni_static_str(const char *cls_name, const char *method, const char *arg, char *out, int cap) {
	JNIEnv *env = (JNIEnv *)SDL_GetAndroidJNIEnv();
	if (!env || !out || cap <= 0) return -1;
	out[0] = 0;
	jclass cls = he_find_class(env, cls_name);
	if (!cls) return -2;
	jmethodID mid = (*env)->GetStaticMethodID(env, cls, method, "(Ljava/lang/String;)Ljava/lang/String;");
	if (!mid) { (*env)->ExceptionClear(env); (*env)->DeleteLocalRef(env, cls); return -3; }
	jstring jarg = (*env)->NewStringUTF(env, arg ? arg : "");
	jstring jres = (jstring)(*env)->CallStaticObjectMethod(env, cls, mid, jarg);
	(*env)->DeleteLocalRef(env, jarg);
	(*env)->DeleteLocalRef(env, cls);
	if ((*env)->ExceptionCheck(env)) { (*env)->ExceptionClear(env); return -4; }
	if (!jres) return 0;
	const char *utf = (*env)->GetStringUTFChars(env, jres, 0);
	int n = utf ? (int)strlen(utf) : 0;
	if (n >= cap) n = cap - 1;
	if (n > 0) memcpy(out, utf, (size_t)n);
	out[n] = 0;
	if (utf) (*env)->ReleaseStringUTFChars(env, jres, utf);
	(*env)->DeleteLocalRef(env, jres);
	return n;
}
__attribute__((visibility("default"))) int he_plat_call(const char *service, const char *op, const char *payload, char *out, int cap) {
	JNIEnv *env = (JNIEnv *)SDL_GetAndroidJNIEnv();
	if (!env || !out || cap <= 0) return -1;
	out[0] = 0;
	jclass cls = he_find_class(env, "org/amniscient/helium/HeliumActivity");
	if (!cls) return -2;
	jmethodID mid = (*env)->GetStaticMethodID(env, cls, "platDispatch", "(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;");
	if (!mid) { (*env)->ExceptionClear(env); (*env)->DeleteLocalRef(env, cls); return -3; }
	jstring js = (*env)->NewStringUTF(env, service ? service : "");
	jstring jo = (*env)->NewStringUTF(env, op ? op : "");
	jstring jp = (*env)->NewStringUTF(env, payload ? payload : "");
	jstring jr = (jstring)(*env)->CallStaticObjectMethod(env, cls, mid, js, jo, jp);
	(*env)->DeleteLocalRef(env, js); (*env)->DeleteLocalRef(env, jo); (*env)->DeleteLocalRef(env, jp); (*env)->DeleteLocalRef(env, cls);
	if ((*env)->ExceptionCheck(env)) { (*env)->ExceptionClear(env); return -4; }
	if (!jr) return 0;
	const char *utf = (*env)->GetStringUTFChars(env, jr, 0);
	int n = utf ? (int)strlen(utf) : 0;
	if (n >= cap) n = cap - 1;
	if (n > 0) memcpy(out, utf, (size_t)n);
	out[n] = 0;
	if (utf) (*env)->ReleaseStringUTFChars(env, jr, utf);
	(*env)->DeleteLocalRef(env, jr);
	return n;
}
__attribute__((visibility("default"))) int he_plat_poll_event(char *out, int cap) {
	return he_plat_jni_static_str("org/amniscient/helium/HeliumActivity", "pollPlatEvent", "", out, cap);
}
__attribute__((constructor)) static void he_log_init(void) {
	const char *const *k; const char *keys[] = { "SDL_JOYSTICK_HIDAPI", "SDL_AUTO_UPDATE_JOYSTICKS", "SDL_AUTO_UPDATE_SENSORS", "SDL_ACCELEROMETER_AS_JOYSTICK", "SDL_JOYSTICK_ALLOW_BACKGROUND_EVENTS", 0 };
	for (k = keys; *k; k++) setenv(*k, "0", 0);
	pthread_t t;
	setvbuf(stdout, 0, _IOLBF, 0);
	setvbuf(stderr, 0, _IONBF, 0);
	if (pipe(he_pfd) != 0) return;
	dup2(he_pfd[1], 1);
	dup2(he_pfd[1], 2);
	if (pthread_create(&t, 0, he_pump, 0) == 0) pthread_detach(t);
}
