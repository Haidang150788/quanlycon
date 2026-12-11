#!/usr/bin/env bash
# Sinh cap khoa Ed25519 dung de ky so manifest cap nhat tu xa (OTA).
# - Private key: ./khoa-cap-nhat.key (chmod 0600, gitignored — TUYET DOI KHONG chia se/commit)
# - Public key:  ./agent/capnhat_khoa.go (nhung san trong agent de xac minh chu ky)
set -euo pipefail

GOC="$(cd "$(dirname "$0")/.." && pwd)"
exec go run "$GOC/scripts/ota-tool.go" genkey \
  -priv "$GOC/khoa-cap-nhat.key" \
  -pub-go "$GOC/agent/capnhat_khoa.go" \
  "$@"
