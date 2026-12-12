// Xac thuc mang Wi-Fi & Router o nha cho tinh nang lam bai tap (khong can migration D1).
// Toan bo ham thuan, khong phu thuoc DB/network de de unit test 100%.

export const HAN_MANG_MAY_MS = 5 * 60 * 1000; // 5 phut khong co heartbeat -> coi nhu chua nhan duoc mang

export function chuanHoaWifiSsid(raw) {
  let s = String(raw ?? '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  if (!s) return '';
  const low = s.toLowerCase();
  if (
    low === '<redacted>' ||
    low === 'redacted' ||
    low === '(null)' ||
    low === 'null' ||
    low === 'none' ||
    low === 'n/a' ||
    low === '<none>' ||
    low === 'not associated' ||
    low.includes('<redacted>') ||
    low.startsWith('you are not associated') ||
    low.startsWith('** error') ||
    low.includes('is not a wi-fi interface') ||
    low.includes('error obtaining wireless')
  ) {
    return '';
  }
  return s.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 64);
}

export function chuanHoaDsWifi(input) {
  const arr = Array.isArray(input)
    ? input
    : (typeof input === 'string' ? input.split(/[,\n;]+/) : []);
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const s = chuanHoaWifiSsid(item);
    if (!s) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
    if (out.length >= 20) break;
  }
  return out;
}

export function chuanHoaMac(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s || s === '(incomplete)') return '';
  const sep = s.includes('-') && !s.includes(':') ? '-' : ':';
  const parts = s.split(sep);
  if (parts.length !== 6) return '';
  const out = [];
  for (const p of parts) {
    if (!/^[0-9a-f]{1,2}$/.test(p)) return '';
    out.push(p.padStart(2, '0'));
  }
  const mac = out.join(':');
  if (mac === '00:00:00:00:00:00' || mac === 'ff:ff:ff:ff:ff:ff') return '';
  return mac;
}

export function chuanHoaDsMac(input) {
  const arr = Array.isArray(input)
    ? input
    : (typeof input === 'string' ? input.split(/[,\n;]+/) : []);
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const mac = chuanHoaMac(item);
    if (!mac || seen.has(mac)) continue;
    seen.add(mac);
    out.push(mac);
    if (out.length >= 20) break;
  }
  return out;
}

export function chuanHoaIp(raw) {
  const s = String(raw ?? '').trim().slice(0, 64);
  if (!s || /\s/.test(s)) return '';
  // Chap nhan IPv4 hoac IPv6 co ban
  if (/^[0-9]{1,3}(\.[0-9]{1,3}){3}$/.test(s) || /^[0-9a-fA-F:]+$/.test(s)) {
    return s;
  }
  return '';
}

export function chuanHoaMangMay(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      wifi_ssid: '',
      gateway_mac: '',
      ip_cong_khai: '',
      cap_nhat_luc: 0,
      may_id: '',
    };
  }
  return {
    wifi_ssid: chuanHoaWifiSsid(raw.wifi_ssid),
    gateway_mac: chuanHoaMac(raw.gateway_mac),
    ip_cong_khai: chuanHoaIp(raw.ip_cong_khai),
    cap_nhat_luc: Number.isFinite(Number(raw.cap_nhat_luc)) ? Number(raw.cap_nhat_luc) : 0,
    may_id: String(raw.may_id || '').slice(0, 64),
  };
}

// Kiem tra may con va thiet bi truy cap /api/hoc/* co dang o mang Wi-Fi nha hay khong.
// Tra ve: { hop_le: boolean, ly_do: string }
export function kiemTraMangONha(cauHinhHoc, mangMay, reqIp = '', now = Date.now()) {
  if (!cauHinhHoc || cauHinhHoc.chi_hoc_o_nha !== true) {
    return { hop_le: true, ly_do: '' };
  }

  const m = chuanHoaMangMay(mangMay);
  if (!m.cap_nhat_luc || (now - m.cap_nhat_luc) > HAN_MANG_MAY_MS) {
    return {
      hop_le: false,
      ly_do: 'Chưa nhận được kết nối mạng từ máy tính ở nhà.',
    };
  }

  // Chong dung dien thoai 4G lam ho: neu ca reqIp va ip_cong_khai cua may con deu co ma khac nhau -> chan!
  const ipReq = chuanHoaIp(reqIp);
  if (ipReq && m.ip_cong_khai && ipReq !== m.ip_cong_khai) {
    return {
      hop_le: false,
      ly_do: 'Thiết bị đang không dùng chung mạng Wi-Fi với máy tính ở nhà.',
    };
  }

  const dsWifi = chuanHoaDsWifi(cauHinhHoc.wifi_cho_phep);
  const dsMac = chuanHoaDsMac(cauHinhHoc.router_mac_nha);
  const ipNha = chuanHoaIp(cauHinhHoc.ip_nha_cho_phep);

  if (m.wifi_ssid) {
    if (dsWifi.length === 0 && dsMac.length === 0 && !ipNha) {
      return {
        hop_le: false,
        ly_do: "Chưa cấu hình Wi-Fi hoặc router ở nhà — bố mẹ hãy nhập tên Wi-Fi hoặc bấm 'Lưu mạng nhà hiện tại'.",
      };
    }
    if (dsWifi.length > 0 && !dsWifi.some((w) => w.toLowerCase() === m.wifi_ssid.toLowerCase())) {
      return {
        hop_le: false,
        ly_do: 'Máy đang bắt Wi-Fi khác, chỉ được làm bài khi kết nối Wi-Fi ở nhà.',
      };
    }
    if (dsMac.length > 0 && m.gateway_mac && !dsMac.includes(m.gateway_mac)) {
      return {
        hop_le: false,
        ly_do: 'Bộ phát Wi-Fi không khớp router ở nhà (không chấp nhận phát điểm truy cập/hotspot).',
      };
    }
    if (dsWifi.length === 0 && dsMac.length === 0 && ipNha && m.ip_cong_khai !== ipNha) {
      return {
        hop_le: false,
        ly_do: 'Địa chỉ mạng hiện tại không khớp mạng Wi-Fi ở nhà.',
      };
    }
    return { hop_le: true, ly_do: '' };
  }

  // Truong hop macOS an SSID thanh <redacted> (m.wifi_ssid === ''):
  if (dsMac.length > 0 && m.gateway_mac) {
    if (dsMac.includes(m.gateway_mac)) {
      return { hop_le: true, ly_do: '' };
    }
    return {
      hop_le: false,
      ly_do: 'Bộ phát Wi-Fi không khớp router ở nhà (không chấp nhận phát điểm truy cập/hotspot).',
    };
  }
  if (dsMac.length === 0 && ipNha) {
    if (m.ip_cong_khai && m.ip_cong_khai === ipNha) {
      return { hop_le: true, ly_do: '' };
    }
    return {
      hop_le: false,
      ly_do: 'Địa chỉ mạng hiện tại không khớp mạng Wi-Fi ở nhà.',
    };
  }
  return {
    hop_le: false,
    ly_do: "macOS đang ẩn tên Wi-Fi — bố mẹ hãy bấm 'Lưu mạng nhà hiện tại' trên điện thoại khi máy đang ở nhà để xác thực theo router nhà.",
  };
}
