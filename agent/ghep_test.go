package main

import (
	"strings"
	"testing"
)

// Cung bo ca voi worker/tests/giadinh.test.js (chuanHoaMaMoi).
func TestChuanHoaMaMoi(t *testing.T) {
	ca := map[string]string{
		"K7Q2-9XPA":   "K7Q2-9XPA",
		"k7q2 9xpa":   "K7Q2-9XPA",
		" k7q29xpa\n": "K7Q2-9XPA",
		"K7Q2-9XP":    "",
		"K7Q2-9XPA1":  "",
		"K0Q2-9XPA":   "", // 0 khong co trong bo chu
		"KIQ2-9XPA":   "", // I
		"KLQ2-9XPA":   "", // L
		"abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789": "",
	}
	for vao, ra := range ca {
		if g := chuanHoaMaMoi(vao); g != ra {
			t.Errorf("%q => %q, can %q", vao, g, ra)
		}
	}
}

func TestVeQR(t *testing.T) {
	q, err := veQR("https://vi-du.workers.dev/#ghep=AbCdEfGhIjKlMnOpQrStUv")
	if err != nil {
		t.Fatal(err)
	}
	dong := strings.Split(strings.TrimRight(q, "\n"), "\n")
	rong := len([]rune(dong[0]))
	for _, d := range dong {
		if len([]rune(d)) != rong {
			t.Fatalf("dong khong deu: %d vs %d", len([]rune(d)), rong)
		}
	}
	// Hang dau = vien sang toan bo.
	if strings.Trim(dong[0][2:], "█") != "" {
		t.Fatalf("vien tren phai sang het: %q", dong[0])
	}
	if rong > 70 || len(dong) > 30 {
		t.Fatalf("QR qua to cho cua so console: %dx%d", rong, len(dong))
	}
}
