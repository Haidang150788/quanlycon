//go:build darwin

package main

/*
#cgo LDFLAGS: -framework CoreFoundation
#include <CoreFoundation/CoreFoundation.h>
#include <stdlib.h>

static int cfPrefDocChuoi(const char *appID, const char *key, char *buf, int cap) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (app) CFRelease(app);
		if (k) CFRelease(k);
		return 0;
	}
	CFPreferencesAppSynchronize(app);
	CFPropertyListRef val = CFPreferencesCopyAppValue(k, app);
	int ok = 0;
	if (val && CFGetTypeID(val) == CFStringGetTypeID()) {
		ok = CFStringGetCString((CFStringRef)val, buf, cap, kCFStringEncodingUTF8) ? 1 : 0;
	}
	if (val) CFRelease(val);
	CFRelease(k);
	CFRelease(app);
	return ok;
}

static CFArrayRef cfPrefCopyMang(const char *appID, const char *key) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (app) CFRelease(app);
		if (k) CFRelease(k);
		return NULL;
	}
	CFPreferencesAppSynchronize(app);
	CFPropertyListRef val = CFPreferencesCopyAppValue(k, app);
	CFRelease(k);
	CFRelease(app);
	if (!val) return NULL;
	if (CFGetTypeID(val) != CFArrayGetTypeID()) {
		CFRelease(val);
		return NULL;
	}
	return (CFArrayRef)val;
}

static int cfArrayDocPhanTu(CFArrayRef arr, CFIndex idx, char *buf, int cap) {
	if (!arr) return 0;
	CFTypeRef el = CFArrayGetValueAtIndex(arr, idx);
	if (!el || CFGetTypeID(el) != CFStringGetTypeID()) return 0;
	return CFStringGetCString((CFStringRef)el, buf, cap, kCFStringEncodingUTF8) ? 1 : 0;
}

static int cfPrefTonTai(const char *appID, const char *key) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (app) CFRelease(app);
		if (k) CFRelease(k);
		return 0;
	}
	CFPreferencesAppSynchronize(app);
	CFPropertyListRef val = CFPreferencesCopyAppValue(k, app);
	int ok = val != NULL ? 1 : 0;
	if (val) CFRelease(val);
	CFRelease(k);
	CFRelease(app);
	return ok;
}

static int cfPrefDocSo(const char *appID, const char *key, long long *out) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (app) CFRelease(app);
		if (k) CFRelease(k);
		return 0;
	}
	CFPreferencesAppSynchronize(app);
	CFPropertyListRef val = CFPreferencesCopyAppValue(k, app);
	int ok = 0;
	if (val && CFGetTypeID(val) == CFNumberGetTypeID()) {
		ok = CFNumberGetValue((CFNumberRef)val, kCFNumberLongLongType, out) ? 1 : 0;
	}
	if (val) CFRelease(val);
	CFRelease(k);
	CFRelease(app);
	return ok;
}

static int cfPrefDocBool(const char *appID, const char *key, int *out) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (app) CFRelease(app);
		if (k) CFRelease(k);
		return 0;
	}
	CFPreferencesAppSynchronize(app);
	CFPropertyListRef val = CFPreferencesCopyAppValue(k, app);
	int ok = 0;
	if (val && CFGetTypeID(val) == CFBooleanGetTypeID()) {
		*out = CFBooleanGetValue((CFBooleanRef)val) ? 1 : 0;
		ok = 1;
	}
	if (val) CFRelease(val);
	CFRelease(k);
	CFRelease(app);
	return ok;
}
*/
import "C"
import "unsafe"

// Doc mang chuoi qua dung API CoreFoundation (CFPreferencesAppSynchronize + CFPreferencesCopyAppValue)
// giong het cach Google Chrome (PolicyLoaderMac) doc URLBlocklist / URLAllowlist.
func docCFPrefMangMac(bundleID, key string) ([]string, bool) {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))

	arr := C.cfPrefCopyMang(cApp, cKey)
	if arr == 0 {
		return nil, false
	}
	defer C.CFRelease(C.CFTypeRef(arr))

	n := int(C.CFArrayGetCount(arr))
	out := make([]string, 0, n)
	buf := make([]byte, 1024)
	for i := 0; i < n; i++ {
		if C.cfArrayDocPhanTu(arr, C.CFIndex(i), (*C.char)(unsafe.Pointer(&buf[0])), C.int(len(buf))) != 0 {
			end := 0
			for end < len(buf) && buf[end] != 0 {
				end++
			}
			out = append(out, string(buf[:end]))
		}
	}
	return out, true
}

func docCFPrefChuoiMac(bundleID, key string) (string, bool) {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))

	buf := make([]byte, 512)
	if C.cfPrefDocChuoi(cApp, cKey, (*C.char)(unsafe.Pointer(&buf[0])), C.int(len(buf))) == 0 {
		return "", false
	}
	end := 0
	for end < len(buf) && buf[end] != 0 {
		end++
	}
	return string(buf[:end]), true
}

func docCFPrefTonTaiMac(bundleID, key string) bool {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	return C.cfPrefTonTai(cApp, cKey) != 0
}

func docCFPrefSoMac(bundleID, key string) (int64, bool) {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	var out C.longlong
	if C.cfPrefDocSo(cApp, cKey, &out) == 0 {
		return 0, false
	}
	return int64(out), true
}

func docCFPrefBoolMac(bundleID, key string) (bool, bool) {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	var out C.int
	if C.cfPrefDocBool(cApp, cKey, &out) == 0 {
		return false, false
	}
	return out != 0, true
}
