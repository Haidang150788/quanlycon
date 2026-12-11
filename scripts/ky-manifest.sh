#!/usr/bin/env bash
# Ky va xac minh nguoc manifest-signed.json cho ban phat hanh OTA macOS.
# Cach dung:
#   scripts/ky-manifest.sh <phien_ban> <daemon_bin> <daemon_url> [helper_tar_gz] [helper_url] [helper_version] [ghi_chu] [out_file]
set -euo pipefail

if [ $# -lt 3 ]; then
  echo "Cach dung: $0 <phien_ban> <daemon_bin> <daemon_url> [helper_tar_gz] [helper_url] [helper_version] [ghi_chu] [out_file]" >&2
  exit 2
fi

GOC="$(cd "$(dirname "$0")/.." && pwd)"
PHIEN_BAN="$1"
DAEMON_BIN="$2"
DAEMON_URL="$3"
HELPER_TAR="${4:-}"
HELPER_URL="${5:-}"
HELPER_VER="${6:-$PHIEN_BAN}"
GHI_CHU="${7:-Bản cập nhật $PHIEN_BAN}"
OUT_FILE="${8:-$GOC/dist/ota-${PHIEN_BAN}/manifest-signed.json}"
PRIV_KEY="${OTA_PRIV_KEY:-$GOC/khoa-cap-nhat.key}"

if [ ! -f "$PRIV_KEY" ]; then
  echo "LOI: khong tim thay khoa bi mat $PRIV_KEY (chay scripts/tao-khoa-cap-nhat.sh truoc)." >&2
  exit 1
fi

ARGS=(
  sign
  -priv "$PRIV_KEY"
  -version "$PHIEN_BAN"
  -ngay "$(date +%Y-%m-%d)"
  -ghi-chu "$GHI_CHU"
  -daemon "$DAEMON_BIN"
  -daemon-url "$DAEMON_URL"
  -out "$OUT_FILE"
)

if [ -n "$HELPER_TAR" ]; then
  ARGS+=(-helper "$HELPER_TAR" -helper-url "$HELPER_URL" -helper-version "$HELPER_VER")
fi

go run "$GOC/scripts/ota-tool.go" "${ARGS[@]}"
go run "$GOC/scripts/ota-tool.go" verify \
  -pub-go "$GOC/agent/capnhat_khoa.go" \
  -manifest "$OUT_FILE"
