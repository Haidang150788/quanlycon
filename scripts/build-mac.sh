#!/usr/bin/env bash
# Dung bo cai macOS (Universal arm64 + amd64) cho may Mac cua con. Can macOS + Xcode CLT + Go >= 1.22.
# Doc cau hinh tu ./cau-hinh.env (gitignored), vd:
#   SERVER=https://quanlycon.ten-ban.workers.dev
#   CAU_HOI="Hỏi bố mẹ nếu muốn chơi."
#   TOKEN=<AGENT_TOKEN>   # neu co => dung them goi dist/QuanLyCon-Mac-NhaMinh (CHUA MA - KHONG chia se)
#
# Ra:
#   dist/QuanLyCon-Mac/ (+ .zip)          — khong chua ma (nhap ma moi / token luc cai)
#   dist/QuanLyCon-Mac-NhaMinh/ (+ .zip)  — co nhung TOKEN, cai 1 buoc (chi dung cho may nha minh)
#   dist/ota-<phien_ban>/                 — quanlycon-darwin-universal, QuanLyCon.app.tar.gz, manifest-signed.json (OTA)
set -euo pipefail

if [ "$(uname -s)" != "Darwin" ]; then
  echo "LOI: scripts/build-mac.sh can chay tren macOS (de lien ket CoreGraphics/IOKit/libproc + lipo + codesign)." >&2
  exit 1
fi

GOC="$(cd "$(dirname "$0")/.." && pwd)"

# Don ban dung cu vao Thung rac (lay lai duoc), khong xoa thang.
vao_thung_rac() {
  if [ -n "${1:-}" ] && [ -e "$1" ]; then /usr/bin/trash "$1"; fi
}
[ -f "$GOC/cau-hinh.env" ] && set -a && . "$GOC/cau-hinh.env" && set +a
SERVER="${SERVER:-}"
CAU_HOI="${CAU_HOI:-}"
TOKEN="${TOKEN:-}"

mkdir -p "$GOC/dist"
cd "$GOC/agent"

echo "==> Chay go test + go vet..."
go test ./...
go vet ./...
GOOS=windows GOARCH=amd64 go vet ./...

PHIEN_BAN="$(sed -n 's/^const PhienBan = "\(.*\)"/\1/p' main.go | head -n 1)"
PHIEN_BAN="${PHIEN_BAN:-1.8.0}"
PHIEN_BAN_HELPER="$(sed -n 's/^[[:space:]]*PhienBanHelper = "\(.*\)"/\1/p' capnhat.go | head -n 1)"
PHIEN_BAN_HELPER="${PHIEN_BAN_HELPER:-$PHIEN_BAN}"
MACOS_MIN="14.0"
OTA_BASE_URL="${OTA_BASE_URL:-https://github.com/Haidang150788/quanlycon/releases/download/v${PHIEN_BAN}}"
OTA_GHI_CHU="${OTA_GHI_CHU:-Bản ${PHIEN_BAN}: luôn chặn web người lớn và cờ bạc (cả giờ giải lao, giờ chơi, mở tạm), ép Google và Bing tìm kiếm an toàn; có công tắc riêng và trang cho mở lại trên điện thoại. Giữ nguyên QuanLyCon.app 1.8.1 và quyền quay màn hình}"
OTA_INCLUDE_HELPER="${OTA_INCLUDE_HELPER:-}"

# Kiem tra minos cua ca 2 lat arm64 va x86_64 khop chinh xac MACOS_MIN (tranh bi gan theo OS may build).
kiem_tra_minos() {
  local bin="$1"
  local arch got
  for arch in arm64 x86_64; do
    got="$(vtool -arch "$arch" -show-build "$bin" | awk '$1=="minos"{print $2; exit}')"
    if [ "$got" != "$MACOS_MIN" ]; then
      echo "LOI: $bin ($arch) co minos='$got', yeu cau '$MACOS_MIN'" >&2
      vtool -show-build "$bin" >&2
      exit 1
    fi
  done
}

build_universal() {
  local out_bin="$1"
  local ldflags="$2"
  local tmpd
  tmpd="$(mktemp -d)"
  local cflags="${CGO_CFLAGS:+$CGO_CFLAGS }-mmacosx-version-min=$MACOS_MIN"
  local cldflags="${CGO_LDFLAGS:+$CGO_LDFLAGS }-mmacosx-version-min=$MACOS_MIN"
  MACOSX_DEPLOYMENT_TARGET="$MACOS_MIN" CGO_ENABLED=1 CGO_CFLAGS="$cflags" CGO_LDFLAGS="$cldflags" \
    GOOS=darwin GOARCH=arm64 go build -trimpath -ldflags "$ldflags" -o "$tmpd/quanlycon-arm64" .
  MACOSX_DEPLOYMENT_TARGET="$MACOS_MIN" CGO_ENABLED=1 CGO_CFLAGS="$cflags" CGO_LDFLAGS="$cldflags" \
    GOOS=darwin GOARCH=amd64 go build -trimpath -ldflags "$ldflags" -o "$tmpd/quanlycon-amd64" .
  lipo -create -output "$out_bin" "$tmpd/quanlycon-arm64" "$tmpd/quanlycon-amd64"
  chmod 755 "$out_bin"
  vao_thung_rac "$tmpd"
  kiem_tra_minos "$out_bin"
  codesign --force --sign - "$out_bin" >/dev/null 2>&1
  codesign --verify --strict "$out_bin"
}

tao_goi() {
  local thu_muc="$1"
  local ldflags="$2"
  local co_token="$3"
  local app_bin_sach="${4:-}"

  vao_thung_rac "$thu_muc"
  mkdir -p "$thu_muc/QuanLyCon.app/Contents/MacOS"

  build_universal "$thu_muc/quanlycon" "$ldflags"

  # Tao QuanLyCon.app helper (bundle ID co dinh + ky ad-hoc de giu quyen Screen Recording on dinh)
  if [ -n "$app_bin_sach" ] && [ -f "$app_bin_sach" ]; then
    cp "$app_bin_sach" "$thu_muc/QuanLyCon.app/Contents/MacOS/quanlycon"
  else
    cp "$thu_muc/quanlycon" "$thu_muc/QuanLyCon.app/Contents/MacOS/quanlycon"
  fi
  chmod 755 "$thu_muc/QuanLyCon.app/Contents/MacOS/quanlycon"
  cat > "$thu_muc/QuanLyCon.app/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleExecutable</key>
	<string>quanlycon</string>
	<key>CFBundleIdentifier</key>
	<string>vn.quanlycon.helper</string>
	<key>CFBundleName</key>
	<string>QuanLyCon</string>
	<key>CFBundleDisplayName</key>
	<string>Quản lý học tập</string>
	<key>CFBundlePackageType</key>
	<string>APPL</string>
	<key>CFBundleShortVersionString</key>
	<string>${PHIEN_BAN}</string>
	<key>CFBundleVersion</key>
	<string>${PHIEN_BAN}</string>
	<key>LSMinimumSystemVersion</key>
	<string>${MACOS_MIN}</string>
	<key>LSUIElement</key>
	<true/>
</dict>
</plist>
PLIST
  kiem_tra_minos "$thu_muc/QuanLyCon.app/Contents/MacOS/quanlycon"
  codesign --force --deep --sign - --identifier vn.quanlycon.helper "$thu_muc/QuanLyCon.app" >/dev/null 2>&1
  codesign --verify --deep --strict "$thu_muc/QuanLyCon.app"

  # Xuat ho so .mobileconfig chong lach tuy chon (tu chinh binary da kiem thu)
  "$thu_muc/quanlycon" mobileconfig > "$thu_muc/QuanLyCon-ChongLach.mobileconfig"

  # Script cai dat 1 buoc
  cat > "$thu_muc/cai-dat.sh" <<'INSTALLSH'
#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ "$(id -u)" -ne 0 ]; then
  echo "Cần quyền quản trị (Admin) để cài đặt — nhập mật khẩu tài khoản Admin:"
  exec sudo bash "$0" "$@"
fi
NANG_CAP=0
if [ -f "/Library/Application Support/QuanLyCon/may.json" ]; then
  NANG_CAP=1
  echo "Đã phát hiện bản cài cũ — nâng cấp giữ nguyên kết nối (may.json), quỹ chơi (quychoi.json) và Bundle ID (không mất quyền Screen Recording)."
fi
if [ $# -ge 1 ]; then
  "$DIR/quanlycon" cai "$@"
else
  "$DIR/quanlycon" caitay
fi
echo ""
if [ "$NANG_CAP" -eq 1 ]; then
  echo "=== NÂNG CẤP HOÀN TẤT ==="
  echo "- Đã giữ nguyên kết nối server, quỹ chơi và tải lại LaunchDaemon + LaunchAgent (Menu Bar + Nhãn đếm ngược)."
  echo "- Đã lưu dấu vân tay QuanLyCon.app (helper-info.json): từ bản sau có thể bấm cập nhật từ xa ngay trên điện thoại mà không mất quyền Screen Recording."
  echo "- Nếu trước đây đã cấp quyền Screen Recording cho /Applications/QuanLyCon.app thì không cần cấp lại."
  echo "- Đăng nhập tài khoản của con để thấy đồng hồ quỹ chơi trên thanh Menu Bar (khi bật trên web điện thoại)."
else
  echo "=== BƯỚC CẤP QUYỀN CHỤP MÀN HÌNH (chỉ làm 1 lần) ==="
  echo "1. Mở Cài đặt hệ thống (System Settings) → Quyền riêng tư & Bảo mật → Ghi màn hình & âm thanh hệ thống (Screen & System Audio Recording)."
  echo "2. Bấm dấu '+' và chọn /Applications/QuanLyCon.app, sau đó gạt BẬT."
  echo "3. (Tuỳ chọn tăng cường chống lách) Nhấp đúp file QuanLyCon-ChongLach.mobileconfig rồi vào Cài đặt hệ thống → Hồ sơ (Profiles) để cài."
  echo "4. Mở Google Chrome gõ chrome://policy để xác nhận URLBlocklist/URLAllowlist đã hiện."
fi
INSTALLSH
  chmod 755 "$thu_muc/cai-dat.sh"

  # Script go cai dat sach se
  cat > "$thu_muc/go-cai-dat.sh" <<'UNINSTALLSH'
#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
if [ "$(id -u)" -ne 0 ]; then
  echo "Cần quyền quản trị (Admin) để gỡ cài đặt — nhập mật khẩu tài khoản Admin:"
  exec sudo bash "$0" "$@"
fi
if [ -x "/Library/Application Support/QuanLyCon/quanlycon" ]; then
  "/Library/Application Support/QuanLyCon/quanlycon" go
else
  "$DIR/quanlycon" go
fi
UNINSTALLSH
  chmod 755 "$thu_muc/go-cai-dat.sh"

  if [ "$co_token" = "1" ]; then
    cat > "$thu_muc/CaiDat-Nhanh.command" <<'CMDFILE'
#!/usr/bin/env bash
cd "$(dirname "$0")"
./cai-dat.sh
CMDFILE
    chmod 755 "$thu_muc/CaiDat-Nhanh.command"
  fi

  cat > "$thu_muc/HUONG-DAN-CAI-MAC.txt" <<GUIDE
=== HƯỚNG DẪN CÀI QUẢN LÝ HỌC TẬP TRÊN MACOS (bản ${PHIEN_BAN}) ===

ĐIỀU KIỆN BẮT BUỘC (để con không tự gỡ được):
1. Tạo 1 tài khoản Standard (Tiêu chuẩn — KHÔNG phải Admin) cho con:
   System Settings → Users & Groups → Add User → chọn "Standard".
2. Cài đặt Google Chrome trong /Applications/Google Chrome.app.
3. Trong System Settings → Lock Screen: bật yêu cầu mật khẩu ngay khi màn hình tắt/nghỉ ("Require password after screen saver begins or display is turned off" → Immediately).

CÁCH CÀI ĐẶT (đăng nhập bằng tài khoản Admin):
- Cách 1 (Terminal): mở Terminal vào thư mục này, chạy:
    sudo ./cai-dat.sh
  (Nếu chưa nhúng sẵn mã: nhập mã mời XXXX-XXXX hoặc dán AGENT_TOKEN khi được hỏi. Nếu máy đã cài bản cũ, lệnh này tự nâng cấp mượt và giữ nguyên may.json.)
- Cách 2 (bản có nhúng mã): nhấp đúp file CaiDat-Nhanh.command, nhập mật khẩu Admin.

QUỸ PHÚT CHƠI TÍCH LUỸ (từ bản 1.7.0):
- Bật mục "Quỹ phút chơi tích luỹ" trên web điện thoại (vd: +10 phút/ngày, trần 0 = cộng dồn không giới hạn).
- Trên thanh Menu Bar của máy Mac sẽ hiện 🎮 10:00 → con tự bấm "▶ Bắt đầu chơi" / "⏸ Tạm dừng", lúc đang chơi sẽ có nhãn đếm ngược nổi ở góc phải trên màn hình (đổi màu cam-đỏ cảnh báo khi còn ≤ 60 giây).
- Khi gập máy hoặc khoá màn hình, quỹ tự động tạm dừng để bảo lưu số giây còn dư.

TỰ CẬP NHẬT TỪ XA (từ bản 1.8.0):
- Từ các bản 1.8.x trở về sau, bố mẹ chỉ cần bấm "Cập nhật máy con ngay" (hoặc bật tự động cập nhật) trên web điện thoại.
- Máy con tự xác minh chữ ký Ed25519 + SHA-256, kiểm thử binary mới trước khi thay thế, giữ nguyên /Applications/QuanLyCon.app khi chỉ sửa daemon (không mất quyền Screen Recording) và tự khôi phục bản cũ nếu khởi động lỗi.

SAU KHI CÀI XONG (làm 1 lần duy nhất):
1. Cấp quyền chụp màn hình & đọc tiêu đề cửa sổ:
   System Settings → Privacy & Security → Screen & System Audio Recording
   → bấm "+" → chọn /Applications/QuanLyCon.app → gạt BẬT.
2. (Tuỳ chọn chống lách mạnh nhất cho Chrome/Edge):
   Nhấp đúp file QuanLyCon-ChongLach.mobileconfig → vào System Settings → Device Management / Profiles → bấm Cài đặt (Install).
   (Khóa cứng tắt DoH, tắt ẩn danh, tắt chế độ Khách ở mức Mandatory.)
3. Chuyển sang tài khoản Standard của con, mở Google Chrome:
   - Gõ chrome://policy để kiểm tra URLBlocklist / URLAllowlist / DnsOverHttpsMode.
   - Mở trang web điều khiển trên điện thoại để kiểm tra máy đã báo về, bấm "Chụp ngay" để xác nhận ảnh màn hình.
   - Biểu tượng "Xin thêm giờ" nằm tại /Users/Shared/Xin thêm giờ.webloc (kéo vào Dock/Desktop của con nếu muốn).

KIỂM TRA / GỠ CÀI ĐẶT (bằng tài khoản Admin):
- Xem trạng thái:  sudo "/Library/Application Support/QuanLyCon/quanlycon" xem
- In mã QR ghép:   sudo "/Library/Application Support/QuanLyCon/quanlycon" ghep
- Gỡ sạch hoàn toàn: sudo ./go-cai-dat.sh
GUIDE
}

LD="-s -w"
[ -n "$SERVER" ] && LD="$LD -X 'main.ServerMacDinh=$SERVER'"
[ -n "$CAU_HOI" ] && LD="$LD -X 'main.CauHoiBo=$CAU_HOI'"

echo "==> Dung goi chuan (khong chua ma): dist/QuanLyCon-Mac"
tao_goi "$GOC/dist/QuanLyCon-Mac" "$LD" "0"

# Dong goi phat hanh OTA cong khai sach 100% (KHONG nhung SERVER/CAU_HOI/TOKEN rieng): dist/ota-<PHIEN_BAN>/
OTA_DIR="$GOC/dist/ota-${PHIEN_BAN}"
vao_thung_rac "$OTA_DIR"
mkdir -p "$OTA_DIR"
build_universal "$OTA_DIR/quanlycon-darwin-universal" "-s -w"
chmod 755 "$OTA_DIR/quanlycon-darwin-universal"
kiem_tra_minos "$OTA_DIR/quanlycon-darwin-universal"
codesign --verify --strict "$OTA_DIR/quanlycon-darwin-universal"

OTA_APP_TMP="$(mktemp -d)"
cp -R "$GOC/dist/QuanLyCon-Mac/QuanLyCon.app" "$OTA_APP_TMP/QuanLyCon.app"
cp "$OTA_DIR/quanlycon-darwin-universal" "$OTA_APP_TMP/QuanLyCon.app/Contents/MacOS/quanlycon"
chmod 755 "$OTA_APP_TMP/QuanLyCon.app/Contents/MacOS/quanlycon"
codesign --force --deep --sign - --identifier vn.quanlycon.helper "$OTA_APP_TMP/QuanLyCon.app" >/dev/null 2>&1
codesign --verify --deep --strict "$OTA_APP_TMP/QuanLyCon.app"
COPYFILE_DISABLE=1 tar -czf "$OTA_DIR/QuanLyCon.app.tar.gz" -C "$OTA_APP_TMP" QuanLyCon.app
vao_thung_rac "$OTA_APP_TMP"
HELPER_SHA256="$(shasum -a 256 "$OTA_DIR/QuanLyCon.app.tar.gz" | awk '{print $1}')"
printf '%s\n' "$HELPER_SHA256" > "$GOC/dist/QuanLyCon-Mac/helper-sha256.txt"

if [ -f "$GOC/khoa-cap-nhat.key" ]; then
  echo "==> Ky so manifest OTA: $OTA_DIR/manifest-signed.json"
  # Neu PhienBanHelper KHAC PhienBan (chi sua LaunchDaemon, khong sua QuanLyCon.app) => bo helper_app khoi manifest OTA
  # de may con cap nhat tu xa CHI thay binary LaunchDaemon, 100% KHONG DUNG /Applications/QuanLyCon.app va KHONG mat quyen Screen Recording.
  if [ "$PHIEN_BAN_HELPER" = "$PHIEN_BAN" ] || [ "$OTA_INCLUDE_HELPER" = "1" ]; then
    "$GOC/scripts/ky-manifest.sh" \
      "$PHIEN_BAN" \
      "$OTA_DIR/quanlycon-darwin-universal" \
      "${OTA_BASE_URL}/quanlycon-darwin-universal" \
      "$OTA_DIR/QuanLyCon.app.tar.gz" \
      "${OTA_BASE_URL}/QuanLyCon.app.tar.gz" \
      "$PHIEN_BAN_HELPER" \
      "$OTA_GHI_CHU" \
      "$OTA_DIR/manifest-signed.json"
  else
    echo "==> Giu nguyen QuanLyCon.app (PhienBanHelper=${PHIEN_BAN_HELPER} != ${PHIEN_BAN}) -> manifest OTA chi cap nhat LaunchDaemon (giu quyen Screen Recording)"
    "$GOC/scripts/ky-manifest.sh" \
      "$PHIEN_BAN" \
      "$OTA_DIR/quanlycon-darwin-universal" \
      "${OTA_BASE_URL}/quanlycon-darwin-universal" \
      "" \
      "" \
      "$PHIEN_BAN_HELPER" \
      "$OTA_GHI_CHU" \
      "$OTA_DIR/manifest-signed.json"
  fi
  echo "==> Xac minh manifest-signed.json bang chinh binary vua build..."
  "$OTA_DIR/quanlycon-darwin-universal" kiem-manifest "$OTA_DIR/manifest-signed.json"
else
  echo "Canh bao: chua co khoa-cap-nhat.key — bo qua ky manifest-signed.json (chay scripts/tao-khoa-cap-nhat.sh)."
fi

(cd "$GOC/dist" && vao_thung_rac QuanLyCon-Mac.zip && zip -rq QuanLyCon-Mac.zip QuanLyCon-Mac)
echo "Đã dựng dist/QuanLyCon-Mac/ và dist/QuanLyCon-Mac.zip"
echo "Đã dựng gói OTA: dist/ota-${PHIEN_BAN}/ (helper_sha256=${HELPER_SHA256})"

if [ -n "$TOKEN" ]; then
  echo "==> Dung goi cai 1 buoc (co nhung ma): dist/QuanLyCon-Mac-NhaMinh"
  tao_goi "$GOC/dist/QuanLyCon-Mac-NhaMinh" "$LD -X main.tokenNhung=QLCTOKEN=$TOKEN" "1" "$GOC/dist/QuanLyCon-Mac/quanlycon"
  printf '%s\n' "$HELPER_SHA256" > "$GOC/dist/QuanLyCon-Mac-NhaMinh/helper-sha256.txt"
  (cd "$GOC/dist" && vao_thung_rac QuanLyCon-Mac-NhaMinh.zip && zip -rq QuanLyCon-Mac-NhaMinh.zip QuanLyCon-Mac-NhaMinh)
  echo "Đã dựng dist/QuanLyCon-Mac-NhaMinh/ và dist/QuanLyCon-Mac-NhaMinh.zip (CHỨA MÃ — không chia sẻ công khai, cài xong thì xoá)"
fi
