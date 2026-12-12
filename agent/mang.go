package main

import (
	"fmt"
	"strconv"
	"strings"
	"sync"
	"time"
)

// ThongTinMang mo ta mang Wi-Fi & router hien tai cua may con gui len server (/api/may/hoi).
type ThongTinMang struct {
	WifiSSID   string `json:"wifi_ssid"`
	GatewayMAC string `json:"gateway_mac"`
}

var (
	mangCacheMu  sync.Mutex
	mangCacheVal ThongTinMang
	mangCacheLuc time.Time
	mangCacheTTL = 5 * time.Second
	docMangFunc  = docThongTinMangOS
)

// layThongTinMangCoCache doc thong tin mang co cache nhe vài giay de khong lam cham vong poll 2s.
func layThongTinMangCoCache(now time.Time) ThongTinMang {
	mangCacheMu.Lock()
	if !mangCacheLuc.IsZero() && now.Sub(mangCacheLuc) < mangCacheTTL {
		v := mangCacheVal
		mangCacheMu.Unlock()
		return v
	}
	fn := docMangFunc
	mangCacheMu.Unlock()

	v := ThongTinMang{}
	if fn != nil {
		v = fn()
	}
	v.WifiSSID = chuanHoaWifiSSID(v.WifiSSID)
	v.GatewayMAC = chuanHoaMAC(v.GatewayMAC)

	mangCacheMu.Lock()
	mangCacheVal = v
	mangCacheLuc = now
	mangCacheMu.Unlock()
	return v
}

// chuanHoaWifiSSID loc bo cac chuoi an ten (<redacted>, not associated, loi) va cat khoang trang.
func chuanHoaWifiSSID(raw string) string {
	s := strings.TrimSpace(raw)
	s = strings.Trim(s, `"'`)
	s = strings.TrimSpace(s)
	if s == "" {
		return ""
	}
	low := strings.ToLower(s)
	switch low {
	case "<redacted>", "redacted", "(null)", "null", "none", "n/a", "<none>", "not associated":
		return ""
	}
	if strings.Contains(low, "<redacted>") ||
		strings.HasPrefix(low, "you are not associated") ||
		strings.HasPrefix(low, "** error") ||
		strings.Contains(low, "is not a wi-fi interface") ||
		strings.Contains(low, "error obtaining wireless") {
		return ""
	}
	// Bo ky tu dieu khien neu co
	var b strings.Builder
	for _, r := range s {
		if r < 32 || r == 127 {
			continue
		}
		b.WriteRune(r)
		if b.Len() >= 64 {
			break
		}
	}
	return strings.TrimSpace(b.String())
}

// chuanHoaMAC chuan hoa dia chi MAC ve dang chu thuong aa:bb:cc:dd:ee:ff (ho tro ca dang thieu so 0 nhu arp macOS).
func chuanHoaMAC(raw string) string {
	s := strings.TrimSpace(strings.ToLower(raw))
	if s == "" || s == "(incomplete)" {
		return ""
	}
	sep := ":"
	if strings.Contains(s, "-") && !strings.Contains(s, ":") {
		sep = "-"
	}
	parts := strings.Split(s, sep)
	if len(parts) != 6 {
		return ""
	}
	out := make([]string, 6)
	for i, p := range parts {
		if len(p) == 0 || len(p) > 2 {
			return ""
		}
		v, err := strconv.ParseUint(p, 16, 8)
		if err != nil {
			return ""
		}
		out[i] = fmt.Sprintf("%02x", v)
	}
	res := strings.Join(out, ":")
	if res == "00:00:00:00:00:00" || res == "ff:ff:ff:ff:ff:ff" {
		return ""
	}
	return res
}

// phanTichRouteDefault lay gateway IP va interface tu dau ra `route -n get default` tren macOS.
func phanTichRouteDefault(out string) (gateway string, iface string) {
	for _, line := range strings.Split(out, "\n") {
		t := strings.TrimSpace(line)
		if strings.HasPrefix(t, "gateway:") {
			gateway = strings.TrimSpace(strings.TrimPrefix(t, "gateway:"))
		} else if strings.HasPrefix(t, "interface:") {
			iface = strings.TrimSpace(strings.TrimPrefix(t, "interface:"))
		}
	}
	return gateway, iface
}

// phanTichArpMAC lay dia chi MAC chuan hoa tu dau ra `arp -n <gateway>` tren macOS.
func phanTichArpMAC(out string) string {
	for _, line := range strings.Split(out, "\n") {
		idx := strings.Index(line, " at ")
		if idx < 0 {
			continue
		}
		rest := strings.TrimSpace(line[idx+4:])
		fields := strings.Fields(rest)
		if len(fields) == 0 {
			continue
		}
		if mac := chuanHoaMAC(fields[0]); mac != "" {
			return mac
		}
	}
	return ""
}

// phanTichNetstatMAC lay dia chi MAC cua gateway tu dau ra `netstat -rn -f inet` (du phong cho arp).
func phanTichNetstatMAC(out, gateway string) string {
	gw := strings.TrimSpace(gateway)
	if gw == "" {
		return ""
	}
	for _, line := range strings.Split(out, "\n") {
		fields := strings.Fields(line)
		if len(fields) >= 2 && fields[0] == gw {
			if mac := chuanHoaMAC(fields[1]); mac != "" {
				return mac
			}
		}
	}
	return ""
}

// phanTichIpconfigSSID doc truong SSID (khong nham BSSID) tu dau ra `ipconfig getsummary <iface>`.
func phanTichIpconfigSSID(out string) string {
	for _, line := range strings.Split(out, "\n") {
		k, v, ok := strings.Cut(line, ":")
		if !ok {
			continue
		}
		if strings.TrimSpace(k) == "SSID" {
			return chuanHoaWifiSSID(v)
		}
	}
	return ""
}

// phanTichNetworksetupSSID doc ten mang tu dau ra `networksetup -getairportnetwork <iface>`.
func phanTichNetworksetupSSID(out string) string {
	for _, line := range strings.Split(out, "\n") {
		t := strings.TrimSpace(line)
		low := strings.ToLower(t)
		for _, prefix := range []string{"current wi-fi network:", "current airport network:"} {
			if strings.HasPrefix(low, prefix) {
				return chuanHoaWifiSSID(t[len(prefix):])
			}
		}
	}
	return ""
}

// phanTichWdutilSSID doc truong SSID tu dau ra `wdutil info`.
func phanTichWdutilSSID(out string) string {
	for _, line := range strings.Split(out, "\n") {
		k, v, ok := strings.Cut(line, ":")
		if !ok {
			continue
		}
		if strings.TrimSpace(k) == "SSID" {
			if ssid := chuanHoaWifiSSID(v); ssid != "" {
				return ssid
			}
		}
	}
	return ""
}

// phanTichHardwarePortWifi tim ten device (vd en0/en1) cua card Wi-Fi tu `networksetup -listallhardwareports`.
func phanTichHardwarePortWifi(out string) string {
	laWifi := false
	for _, line := range strings.Split(out, "\n") {
		t := strings.TrimSpace(line)
		if strings.HasPrefix(t, "Hardware Port:") {
			port := strings.ToLower(strings.TrimSpace(strings.TrimPrefix(t, "Hardware Port:")))
			laWifi = port == "wi-fi" || port == "airport"
			continue
		}
		if laWifi && strings.HasPrefix(t, "Device:") {
			return strings.TrimSpace(strings.TrimPrefix(t, "Device:"))
		}
		if t == "" {
			laWifi = false
		}
	}
	return ""
}
