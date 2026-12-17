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

static CFStringRef cfPrefUser(int anyUser) {
	return anyUser ? kCFPreferencesAnyUser : kCFPreferencesCurrentUser;
}

static int cfPrefDatChuoi(const char *appID, const char *key, const char *val, int anyUser) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	CFStringRef v = CFStringCreateWithCString(NULL, val, kCFStringEncodingUTF8);
	if (!app || !k || !v) {
		if (v) CFRelease(v);
		if (k) CFRelease(k);
		if (app) CFRelease(app);
		return 0;
	}
	CFPreferencesSetValue(k, v, app, cfPrefUser(anyUser), kCFPreferencesAnyHost);
	CFRelease(v);
	CFRelease(k);
	CFRelease(app);
	return 1;
}

static int cfPrefDatSo(const char *appID, const char *key, long long val, int anyUser) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	CFNumberRef num = CFNumberCreate(NULL, kCFNumberLongLongType, &val);
	if (!app || !k || !num) {
		if (num) CFRelease(num);
		if (k) CFRelease(k);
		if (app) CFRelease(app);
		return 0;
	}
	CFPreferencesSetValue(k, num, app, cfPrefUser(anyUser), kCFPreferencesAnyHost);
	CFRelease(num);
	CFRelease(k);
	CFRelease(app);
	return 1;
}

static int cfPrefDatBool(const char *appID, const char *key, int val, int anyUser) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (k) CFRelease(k);
		if (app) CFRelease(app);
		return 0;
	}
	CFPreferencesSetValue(k, val ? kCFBooleanTrue : kCFBooleanFalse, app, cfPrefUser(anyUser), kCFPreferencesAnyHost);
	CFRelease(k);
	CFRelease(app);
	return 1;
}

static int cfPrefDatMang(const char *appID, const char *key, char **items, int count, int anyUser) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (k) CFRelease(k);
		if (app) CFRelease(app);
		return 0;
	}
	CFMutableArrayRef arr = CFArrayCreateMutable(NULL, count, &kCFTypeArrayCallBacks);
	if (!arr) {
		CFRelease(k);
		CFRelease(app);
		return 0;
	}
	for (int i = 0; i < count; i++) {
		CFStringRef s = CFStringCreateWithCString(NULL, items[i], kCFStringEncodingUTF8);
		if (s) {
			CFArrayAppendValue(arr, s);
			CFRelease(s);
		}
	}
	CFPreferencesSetValue(k, arr, app, cfPrefUser(anyUser), kCFPreferencesAnyHost);
	CFRelease(arr);
	CFRelease(k);
	CFRelease(app);
	return 1;
}

static int cfPrefXoaKhoa(const char *appID, const char *key, int anyUser) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	CFStringRef k = CFStringCreateWithCString(NULL, key, kCFStringEncodingUTF8);
	if (!app || !k) {
		if (k) CFRelease(k);
		if (app) CFRelease(app);
		return 0;
	}
	CFPreferencesSetValue(k, NULL, app, cfPrefUser(anyUser), kCFPreferencesAnyHost);
	CFRelease(k);
	CFRelease(app);
	return 1;
}

static int cfPrefDongBo(const char *appID, int anyUser) {
	CFStringRef app = CFStringCreateWithCString(NULL, appID, kCFStringEncodingUTF8);
	if (!app) return 0;
	Boolean ok = CFPreferencesSynchronize(app, cfPrefUser(anyUser), kCFPreferencesAnyHost);
	CFRelease(app);
	return ok ? 1 : 0;
}
*/
import "C"
import (
	"fmt"
	"unsafe"
)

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

func cfPrefAnyInt(anyUser bool) C.int {
	if anyUser {
		return 1
	}
	return 0
}

func datCFPrefChuoiMac(bundleID, key, val string, anyUser bool) error {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	cVal := C.CString(val)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	defer C.free(unsafe.Pointer(cVal))
	if C.cfPrefDatChuoi(cApp, cKey, cVal, cfPrefAnyInt(anyUser)) == 0 {
		return fmt.Errorf("CFPreferencesSetValue(%s, %s) that bai", bundleID, key)
	}
	return nil
}

func datCFPrefSoMac(bundleID, key string, val int64, anyUser bool) error {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	if C.cfPrefDatSo(cApp, cKey, C.longlong(val), cfPrefAnyInt(anyUser)) == 0 {
		return fmt.Errorf("CFPreferencesSetValue(%s, %s) that bai", bundleID, key)
	}
	return nil
}

func datCFPrefBoolMac(bundleID, key string, val bool, anyUser bool) error {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	v := C.int(0)
	if val {
		v = 1
	}
	if C.cfPrefDatBool(cApp, cKey, v, cfPrefAnyInt(anyUser)) == 0 {
		return fmt.Errorf("CFPreferencesSetValue(%s, %s) that bai", bundleID, key)
	}
	return nil
}

func datCFPrefMangMac(bundleID, key string, items []string, anyUser bool) error {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))

	cItems := make([]*C.char, len(items))
	for i, s := range items {
		cItems[i] = C.CString(s)
		defer C.free(unsafe.Pointer(cItems[i]))
	}
	var ptr **C.char
	if len(cItems) > 0 {
		ptr = &cItems[0]
	}
	if C.cfPrefDatMang(cApp, cKey, ptr, C.int(len(cItems)), cfPrefAnyInt(anyUser)) == 0 {
		return fmt.Errorf("CFPreferencesSetValue(%s, %s) mang that bai", bundleID, key)
	}
	return nil
}

func xoaCFPrefKhoaMac(bundleID, key string, anyUser bool) error {
	cApp := C.CString(bundleID)
	cKey := C.CString(key)
	defer C.free(unsafe.Pointer(cApp))
	defer C.free(unsafe.Pointer(cKey))
	if C.cfPrefXoaKhoa(cApp, cKey, cfPrefAnyInt(anyUser)) == 0 {
		return fmt.Errorf("CFPreferencesSetValue(%s, %s, NULL) that bai", bundleID, key)
	}
	return nil
}

func dongBoCFPrefMac(bundleID string, anyUser bool) error {
	cApp := C.CString(bundleID)
	defer C.free(unsafe.Pointer(cApp))
	if C.cfPrefDongBo(cApp, cfPrefAnyInt(anyUser)) == 0 {
		return fmt.Errorf("CFPreferencesSynchronize(%s, anyUser=%v) that bai", bundleID, anyUser)
	}
	return nil
}

// Ghi / xoa chinh sach trinh duyet TRUC TIEP qua CoreFoundation IPC
// (CFPreferencesSetValue + CFPreferencesSynchronize tren dung bo (bundleID, AnyUser/CurrentUser, AnyHost)).
// KHONG can killall cfprefsd: shmem generation counter cua cfprefsd duoc tang nguyen tu,
// giu nguyen ket noi XPC/shmem song cua Chrome dang mo de PolicyLoaderMac::Load() doc ra ngay lap tuc.
func ghiChinhSachCFPrefs(bundleID string, p chinhSachTrinhDuyet, anyUser bool) error {
	if p.ChongLach {
		if err := datCFPrefChuoiMac(bundleID, "DnsOverHttpsMode", "off", anyUser); err != nil {
			return err
		}
		if p.AnDanhKey != "" {
			if err := datCFPrefSoMac(bundleID, p.AnDanhKey, 1, anyUser); err != nil {
				return err
			}
		}
		if err := datCFPrefBoolMac(bundleID, "BrowserGuestModeEnabled", false, anyUser); err != nil {
			return err
		}
	} else {
		if p.TatDoH {
			if err := datCFPrefChuoiMac(bundleID, "DnsOverHttpsMode", "off", anyUser); err != nil {
				return err
			}
		} else {
			_ = xoaCFPrefKhoaMac(bundleID, "DnsOverHttpsMode", anyUser)
		}
		_ = xoaCFPrefKhoaMac(bundleID, "IncognitoModeAvailability", anyUser)
		_ = xoaCFPrefKhoaMac(bundleID, "InPrivateModeAvailability", anyUser)
		if p.AnDanhKey != "" && p.AnDanhKey != "IncognitoModeAvailability" && p.AnDanhKey != "InPrivateModeAvailability" {
			_ = xoaCFPrefKhoaMac(bundleID, p.AnDanhKey, anyUser)
		}
		_ = xoaCFPrefKhoaMac(bundleID, "BrowserGuestModeEnabled", anyUser)
	}
	if p.TimAnToan {
		if err := datCFPrefBoolMac(bundleID, "ForceGoogleSafeSearch", true, anyUser); err != nil {
			return err
		}
	} else {
		_ = xoaCFPrefKhoaMac(bundleID, "ForceGoogleSafeSearch", anyUser)
	}
	if p.epBing() {
		if err := datCFPrefSoMac(bundleID, "ForceBingSafeSearch", 2, anyUser); err != nil {
			return err
		}
	} else {
		_ = xoaCFPrefKhoaMac(bundleID, "ForceBingSafeSearch", anyUser)
	}

	// Thu tu an toan:
	//   - Khi BAT chan: ghi URLAllowlist TRUOC URLBlocklist (tranh khoang trong khoa luon trang duoc phep).
	//   - Khi GO chan: xoa URLBlocklist TRUOC URLAllowlist (tranh khoang trong xoa allowlist truoc khi go "*").
	if len(p.UrlBlocklist) > 0 {
		if len(p.UrlAllowlist) > 0 {
			if err := datCFPrefMangMac(bundleID, "URLAllowlist", p.UrlAllowlist, anyUser); err != nil {
				return err
			}
		} else {
			_ = xoaCFPrefKhoaMac(bundleID, "URLAllowlist", anyUser)
		}
		if err := datCFPrefMangMac(bundleID, "URLBlocklist", p.UrlBlocklist, anyUser); err != nil {
			return err
		}
	} else {
		_ = xoaCFPrefKhoaMac(bundleID, "URLBlocklist", anyUser)
		if len(p.UrlAllowlist) > 0 {
			if err := datCFPrefMangMac(bundleID, "URLAllowlist", p.UrlAllowlist, anyUser); err != nil {
				return err
			}
		} else {
			_ = xoaCFPrefKhoaMac(bundleID, "URLAllowlist", anyUser)
		}
	}

	if len(p.ExtForcelist) > 0 {
		if err := datCFPrefMangMac(bundleID, "ExtensionInstallForcelist", p.ExtForcelist, anyUser); err != nil {
			return err
		}
		if err := datCFPrefSoMac(bundleID, "DeveloperToolsAvailability", 2, anyUser); err != nil {
			return err
		}
		if err := datCFPrefSoMac(bundleID, "ExtensionDeveloperModeSettings", 1, anyUser); err != nil {
			return err
		}
	} else {
		_ = xoaCFPrefKhoaMac(bundleID, "ExtensionInstallForcelist", anyUser)
		_ = xoaCFPrefKhoaMac(bundleID, "DeveloperToolsAvailability", anyUser)
		_ = xoaCFPrefKhoaMac(bundleID, "ExtensionDeveloperModeSettings", anyUser)
	}

	return dongBoCFPrefMac(bundleID, anyUser)
}

func xoaKhoaQuanLyCFPrefs(bundleID string, anyUser bool) error {
	for _, k := range khoaQuanLyTrinhDuyet {
		_ = xoaCFPrefKhoaMac(bundleID, k, anyUser)
	}
	return dongBoCFPrefMac(bundleID, anyUser)
}
