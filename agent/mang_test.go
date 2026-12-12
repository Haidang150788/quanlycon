package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestPhienBan183GiuNguyenHelper181(t *testing.T) {
	cmp, err := SoSanhSemVer(PhienBan, "1.8.3")
	if err != nil || cmp < 0 {
		t.Fatalf("PhienBan=%q, phai >= 1.8.3 (err=%v)", PhienBan, err)
	}
	if PhienBanHelper != "1.8.1" {
		t.Fatalf("PhienBanHelper=%q, muon 1.8.1 de OTA khong dung QuanLyCon.app", PhienBanHelper)
	}
}

func TestChuanHoaWifiSSID(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"WifiNha", "WifiNha"},
		{"  WifiNha 5G  ", "WifiNha 5G"},
		{`"Home_WiFi"`, "Home_WiFi"},
		{"<redacted>", ""},
		{"  <REDACTED>  ", ""},
		{"redacted", ""},
		{"(null)", ""},
		{"null", ""},
		{"none", ""},
		{"You are not associated with an AirPort network.", ""},
		{"** Error: Error obtaining wireless information.", ""},
		{"en0 is not a Wi-Fi interface.", ""},
		{"", ""},
	}
	for _, tc := range cases {
		if got := chuanHoaWifiSSID(tc.in); got != tc.want {
			t.Errorf("chuanHoaWifiSSID(%q) = %q, muon %q", tc.in, got, tc.want)
		}
	}
}

func TestChuanHoaMAC(t *testing.T) {
	cases := []struct {
		in   string
		want string
	}{
		{"AA:BB:CC:DD:EE:FF", "aa:bb:cc:dd:ee:ff"},
		{"c4:2c:7b:6e:7:69", "c4:2c:7b:6e:07:69"},
		{"0:1:2:3:4:5", "00:01:02:03:04:05"},
		{"12-34-56-78-9A-BC", "12:34:56:78:9a:bc"},
		{"(incomplete)", ""},
		{"00:00:00:00:00:00", ""},
		{"ff:ff:ff:ff:ff:ff", ""},
		{"zz:bb:cc:dd:ee:ff", ""},
		{"aa:bb:cc", ""},
		{"", ""},
	}
	for _, tc := range cases {
		if got := chuanHoaMAC(tc.in); got != tc.want {
			t.Errorf("chuanHoaMAC(%q) = %q, muon %q", tc.in, got, tc.want)
		}
	}
}

func TestPhanTichRouteVaArpMacOS(t *testing.T) {
	routeOut := `
   route to: default
destination: default
       mask: default
    gateway: 192.168.1.1
  interface: en1
      flags: <UP,GATEWAY,DONE,STATIC,PRCLONING,GLOBAL>
`
	gw, iface := phanTichRouteDefault(routeOut)
	if gw != "192.168.1.1" || iface != "en1" {
		t.Fatalf("phanTichRouteDefault = (%q, %q), muon (192.168.1.1, en1)", gw, iface)
	}

	arpOut := "? (192.168.1.1) at c4:2c:7b:6e:7:69 on en1 ifscope [ethernet]\n"
	if mac := phanTichArpMAC(arpOut); mac != "c4:2c:7b:6e:07:69" {
		t.Fatalf("phanTichArpMAC = %q, muon c4:2c:7b:6e:07:69", mac)
	}

	arpIncomplete := "? (192.168.1.1) at (incomplete) on en0 ifscope [ethernet]\n"
	if mac := phanTichArpMAC(arpIncomplete); mac != "" {
		t.Fatalf("arp incomplete phai tra rong, nhan %q", mac)
	}

	netstatOut := `
default            192.168.1.1        UGScg                 en1
192.168.1.1/32     link#15            UCS                   en1
192.168.1.1        c4:2c:7b:6e:7:69   UHLWIir               en1   1200
`
	if mac := phanTichNetstatMAC(netstatOut, "192.168.1.1"); mac != "c4:2c:7b:6e:07:69" {
		t.Fatalf("phanTichNetstatMAC = %q, muon c4:2c:7b:6e:07:69", mac)
	}
}

func TestPhanTichSSIDTuCacLenhMacOS(t *testing.T) {
	ipcfgOK := `
<dictionary> {
  BSSID : aa:bb:cc:dd:ee:ff
  LinkStatusActive : TRUE
  SSID : WifiNha 5G
}
`
	if got := phanTichIpconfigSSID(ipcfgOK); got != "WifiNha 5G" {
		t.Fatalf("phanTichIpconfigSSID = %q, muon WifiNha 5G", got)
	}

	ipcfgRedacted := `
  BSSID : <redacted>
  LinkStatusActive : TRUE
  SSID : <redacted>
`
	if got := phanTichIpconfigSSID(ipcfgRedacted); got != "" {
		t.Fatalf("ipconfig <redacted> phai tra rong, nhan %q", got)
	}

	nsOK := "Current Wi-Fi Network: NhaCuaBe\n"
	if got := phanTichNetworksetupSSID(nsOK); got != "NhaCuaBe" {
		t.Fatalf("phanTichNetworksetupSSID = %q, muon NhaCuaBe", got)
	}
	nsNo := "You are not associated with an AirPort network.\n"
	if got := phanTichNetworksetupSSID(nsNo); got != "" {
		t.Fatalf("networksetup not associated phai tra rong, nhan %q", got)
	}

	wdOK := "WIFI\n    MAC Address          : aa:bb:cc:dd:ee:01\n    SSID                 : WifiTang2\n"
	if got := phanTichWdutilSSID(wdOK); got != "WifiTang2" {
		t.Fatalf("phanTichWdutilSSID = %q, muon WifiTang2", got)
	}
	wdRedacted := "WIFI\n    SSID                 : <redacted>\n"
	if got := phanTichWdutilSSID(wdRedacted); got != "" {
		t.Fatalf("wdutil <redacted> phai tra rong, nhan %q", got)
	}

	hwPorts := `
Hardware Port: Ethernet
Device: en0
Ethernet Address: d0:11:e5:b5:fe:b7

Hardware Port: Wi-Fi
Device: en1
Ethernet Address: d0:11:e5:c7:fc:01
`
	if got := phanTichHardwarePortWifi(hwPorts); got != "en1" {
		t.Fatalf("phanTichHardwarePortWifi = %q, muon en1", got)
	}
}

func TestCacheVaGuiThongTinMangLenHoiServer(t *testing.T) {
	cuFn := docMangFunc
	defer func() {
		mangCacheMu.Lock()
		docMangFunc = cuFn
		mangCacheLuc = time.Time{}
		mangCacheVal = ThongTinMang{}
		mangCacheMu.Unlock()
	}()

	soLanDoc := 0
	mangCacheMu.Lock()
	docMangFunc = func() ThongTinMang {
		soLanDoc++
		return ThongTinMang{WifiSSID: "  WifiNha 5G ", GatewayMAC: "AA:BB:CC:1:2:3"}
	}
	mangCacheLuc = time.Time{}
	mangCacheMu.Unlock()

	t0 := time.Now()
	m1 := layThongTinMangCoCache(t0)
	m2 := layThongTinMangCoCache(t0.Add(2 * time.Second))
	if soLanDoc != 1 {
		t.Fatalf("cache phai dung lai trong TTL, soLanDoc=%d", soLanDoc)
	}
	if m1.WifiSSID != "WifiNha 5G" || m1.GatewayMAC != "aa:bb:cc:01:02:03" || m2 != m1 {
		t.Fatalf("ket qua cache sai: m1=%+v m2=%+v", m1, m2)
	}

	// Het TTL -> doc lai
	_ = layThongTinMangCoCache(t0.Add(mangCacheTTL + time.Second))
	if soLanDoc != 2 {
		t.Fatalf("het TTL phai doc lai, soLanDoc=%d", soLanDoc)
	}

	// Xac minh hoiServer gui wifi_ssid va gateway_mac trong JSON
	var nhan map[string]any
	sv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/may/hoi" {
			http.NotFound(w, r)
			return
		}
		_ = json.NewDecoder(r.Body).Decode(&nhan)
		w.Header().Set("content-type", "application/json")
		_, _ = w.Write([]byte(`{"now":1700000000000,"bat":true}`))
	}))
	defer sv.Close()

	t.Setenv("QUANLYCON_DATA_DIR", t.TempDir())
	tn := &TacNhan{
		ch: CauHinhMay{Server: sv.URL, Token: "tok-test", ID: "may-test"},
	}
	if err := tn.hoiServer(); err != nil {
		t.Fatalf("hoiServer loi: %v", err)
	}
	if nhan["wifi_ssid"] != "WifiNha 5G" {
		t.Fatalf("payload wifi_ssid=%v, muon WifiNha 5G", nhan["wifi_ssid"])
	}
	if nhan["gateway_mac"] != "aa:bb:cc:01:02:03" {
		t.Fatalf("payload gateway_mac=%v, muon aa:bb:cc:01:02:03", nhan["gateway_mac"])
	}
	if nhan["phien_ban"] != PhienBan {
		t.Fatalf("payload phien_ban=%v, muon %s", nhan["phien_ban"], PhienBan)
	}
}

func TestDocThongTinMangOSKhongLoRedacted(t *testing.T) {
	m := docThongTinMangOS()
	if chuanHoaWifiSSID(m.WifiSSID) != m.WifiSSID {
		t.Fatalf("WifiSSID chua chuan hoa: %q", m.WifiSSID)
	}
	if m.GatewayMAC != "" && chuanHoaMAC(m.GatewayMAC) != m.GatewayMAC {
		t.Fatalf("GatewayMAC chua chuan hoa: %q", m.GatewayMAC)
	}
	t.Logf("Ket qua doc that tren may hien tai: wifi_ssid=%q gateway_mac=%q", m.WifiSSID, m.GatewayMAC)
}

