package main

// BoNhoDNS: mot lan do bo nho dich vu tra ten mien cua macOS (mDNSResponder), don vi byte.
//   - RSS: so cua `ps`, phan dang nam trong RAM. May thieu RAM nen/day ra dia thi RSS TU GIAM du tien trinh van om => khong dung lam nguong.
//   - Footprint: so "Memory" cua Activity Monitor, gom ca phan da nen => dung so nay lam nguong.
type BoNhoDNS struct {
	Pid            int
	RSS, Footprint uint64
	RAM            uint64
}
