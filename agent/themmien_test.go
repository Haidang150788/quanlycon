package main

import (
	"reflect"
	"testing"
)

// Ca that 04/12/2026: dang gio chan, server them bloxdhop.io vao danh muc => phai dong trinh duyet
// (tab game da mo khong tu chet vi URLBlocklist chi chan lan mo trang moi).
func TestMienMoiThem(t *testing.T) {
	truoc := []string{"poki.com", "krunker.io"}
	if got := mienMoiThem(truoc, []string{"krunker.io", "poki.com"}); len(got) != 0 {
		t.Fatalf("khong doi ma bao them: %v", got)
	}
	if got := mienMoiThem(truoc, []string{"poki.com", "krunker.io", "bloxdhop.io", "www.bloxdhop.io"}); !reflect.DeepEqual(got, []string{"bloxdhop.io", "www.bloxdhop.io"}) {
		t.Fatalf("them bloxdhop: %v", got)
	}
	// Bot ten mien (bo mot nen tang) khong phai ly do dong trinh duyet.
	if got := mienMoiThem(truoc, []string{"poki.com"}); len(got) != 0 {
		t.Fatalf("bot ma bao them: %v", got)
	}
	// Chua co moc (vua khoi dong / vua vao gio chan) => khong tinh la them.
	if got := mienMoiThem(nil, []string{"poki.com"}); len(got) != 0 {
		t.Fatalf("chua co moc ma bao them: %v", got)
	}
}
