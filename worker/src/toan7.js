// Bo sinh bai tap Toan lop 7 (chuong trinh GDPT 2018) + cham dap an thong minh.
// Thuan JS, zero external deps, chay duoc tren Cloudflare Worker va Node test (ho tro seed xac dinh).
// Dap so 100% do code tinh chinh xac — KHONG bao gio giao AI tinh dap an hay cham diem.

export const CHUYEN_DE_TOAN7 = [
  // Hoc ky 1 (mac dinh BAT — giai doan on thi HK1)
  { ma: 'so_huu_ti', ten: 'Số hữu tỉ & lũy thừa', mo_ta: 'Cộng trừ nhân chia, lũy thừa, tìm x, toán lời văn', hoc_ky: 1, mac_dinh: true },
  { ma: 'so_thuc', ten: 'Số thực, căn bậc hai & |x|', mo_ta: 'Căn bậc hai số học, giá trị tuyệt đối 2 nghiệm, làm tròn', hoc_ky: 1, mac_dinh: true },
  { ma: 'goc_song_song', ten: 'Góc & đường thẳng song song', mo_ta: 'Kề bù, đối đỉnh, tia phân giác, so le trong / đồng vị (có hình)', hoc_ky: 1, mac_dinh: true },
  { ma: 'tam_giac', ten: 'Tam giác & tam giác bằng nhau', mo_ta: 'Tổng 3 góc 180°, góc ngoài, tam giác cân, hai tam giác bằng nhau', hoc_ky: 1, mac_dinh: true },
  { ma: 'thong_ke', ten: 'Biểu đồ & thống kê', mo_ta: 'Đọc biểu đồ quạt tròn, biểu đồ cột, tính phần trăm & số liệu', hoc_ky: 1, mac_dinh: true },
  // Hoc ky 2 (co san de bo me bat dan)
  { ma: 'ti_le', ten: 'Tỉ lệ thức & đại lượng tỉ lệ', mo_ta: 'Tỉ lệ thức, dãy tỉ số bằng nhau, tỉ lệ thuận / nghịch', hoc_ky: 2, mac_dinh: false },
  { ma: 'da_thuc', ten: 'Đa thức một biến', mo_ta: 'Giá trị biểu thức, bậc, hệ số cao nhất, nghiệm đa thức', hoc_ky: 2, mac_dinh: false },
  { ma: 'xac_suat', ten: 'Xác suất biến cố', mo_ta: 'Xúc xắc, rút thẻ, chọn bi màu (phân số / thập phân)', hoc_ky: 2, mac_dinh: false },
  { ma: 'hinh_khoi', ten: 'Hình khối trong thực tiễn', mo_ta: 'Hình hộp chữ nhật, lập phương, lăng trụ đứng tam giác', hoc_ky: 2, mac_dinh: false },
];

export const MA_CHUYEN_DE_HOP_LE = new Set(CHUYEN_DE_TOAN7.map((c) => c.ma));
export const CHUYEN_DE_MAC_DINH = CHUYEN_DE_TOAN7.filter((c) => c.mac_dinh).map((c) => c.ma);

export const NGUONG_QUA_NHANH_GIAY = {
  co_ban: 25,    // <= 25s dung khong goi y => qua nhanh
  van_dung: 45,  // <= 45s dung khong goi y => qua nhanh
  nang_cao: 75,  // <= 75s dung khong goi y => qua nhanh
  thu_thach: 110, // <= 110s dung khong goi y => qua nhanh (xuat sac)
};

export const NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY = {
  co_ban: 15,    // <= 15s trac nghiem co ban dung khong goi y => qua nhanh
  van_dung: 25,  // <= 25s trac nghiem van dung dung khong goi y => qua nhanh
  nang_cao: 40,  // <= 40s trac nghiem nang cao dung khong goi y => qua nhanh
  thu_thach: 55, // <= 55s trac nghiem thu thach dung khong goi y => qua nhanh
};

export const TAI_LIEU_TOAN7 = {
  so_huu_ti: {
    tieu_de: 'Số hữu tỉ & Luỹ thừa (Toán 7)',
    tom_tat: 'Số hữu tỉ viết được dưới dạng phân số a/b (với a, b ∈ ℤ, b ≠ 0). Nắm vững quy tắc dấu, thứ tự thực hiện phép tính, quy tắc chuyển vế và công thức luỹ thừa.',
    diem_chinh: [
      'Cộng/trừ phân số: quy đồng mẫu dương chung rồi cộng/trừ tử số; nhân hai phân số lấy tử × tử, mẫu × mẫu; chia phân số thì nhân với phân số nghịch đảo.',
      'Quy tắc chuyển vế: chuyển một số hạng từ vế này sang vế kia phải đổi dấu (+ thành −, − thành +).',
      'Thứ tự phép tính: ngoặc ( ) → [ ] → { } trước, rồi luỹ thừa → nhân/chia → cộng/trừ.',
      'Công thức luỹ thừa: a^m · a^n = a^(m+n); a^m : a^n = a^(m−n) (a ≠ 0); (a^m)^n = a^(m·n); a^0 = 1 (a ≠ 0).',
      'Giảm giá p%: giá mới = giá gốc × (100% − p%). Giảm 2 lần liên tiếp thì nhân liên tiếp hai hệ số (không cộng thẳng phần trăm); cộng thuế VAT v% thì nhân tiếp với (100% + v%).',
      'Mẹo HSG (khử liên tiếp / telescoping): k / (n·(n+k)) = 1/n − 1/(n+k). Khi tổng có tử số là 1 nhưng mẫu cách nhau k (vd 1/(n·(n+2))), đặt 1/k ra ngoài ngoặc trước khi khử! Với phương trình luỹ thừa tổng/hiệu a^(x+k) ± a^x = M, đặt nhân tử chung a^x ra ngoài.',
    ],
    vi_du: 'Ví dụ: Tìm x biết (2/3)x − 1/2 = 5/6.\nBước 1: Chuyển −1/2 sang vế phải: (2/3)x = 5/6 + 1/2 = 5/6 + 3/6 = 8/6 = 4/3.\nBước 2: Chia hai vế cho 2/3: x = (4/3) · (3/2) = 2.',
  },
  so_thuc: {
    tieu_de: 'Số thực, Căn bậc hai số học & Giá trị tuyệt đối |x|',
    tom_tat: 'Căn bậc hai số học √a của số không âm a là số không âm x sao cho x² = a. Giá trị tuyệt đối |A| luôn không âm và phương trình |A| = k (k > 0) có đúng 2 trường hợp.',
    diem_chinh: [
      'Căn bậc hai số học: với a ≥ 0, √a ≥ 0 và (√a)² = a. Ví dụ: √49 = 7 (không lấy −7).',
      'Tính chất giá trị tuyệt đối: |A| = A nếu A ≥ 0; |A| = −A nếu A < 0. Luôn có |A| ≥ 0.',
      'Giải |A| = k (với k > 0): tách thành 2 trường hợp A = k HOẶC A = −k, giải từng trường hợp rồi kết luận cả hai nghiệm.',
      'Làm tròn số: nhìn chữ số ngay sau hàng cần làm tròn; nếu < 5 thì giữ nguyên, nếu ≥ 5 thì cộng thêm 1 vào hàng làm tròn.',
      'So sánh căn bậc hai: với 0 ≤ a < b thì √a < √b. Để tìm số nguyên giữa √m và √n, hãy so sánh với bình phương các số nguyên (1, 4, 9, 16, 25, 36, 49, 64, 81, 100...).',
      'Mẹo HSG: |A| = |B| ⇔ A = B hoặc A = −B. Tìm GTNN/GTLN: luôn dùng |A| ≥ 0 và A² ≥ 0 ⇒ m + k·|A| ≥ m (GTNN = m khi A = 0), còn m − k·A² ≤ m (GTLN = m khi A = 0, với k > 0).',
    ],
    vi_du: 'Ví dụ: Tìm x biết |x − 4| = 6.\nTrường hợp 1: x − 4 = 6 ⇒ x = 10.\nTrường hợp 2: x − 4 = −6 ⇒ x = −2.\nVậy x ∈ {−2; 10}.',
  },
  goc_song_song: {
    tieu_de: 'Góc ở vị trí đặc biệt & Hai đường thẳng song song',
    tom_tat: 'Nhận biết mối quan hệ giữa các góc kề bù, đối đỉnh, tia phân giác và các cặp góc tạo bởi một đường thẳng cắt hai đường thẳng song song.',
    diem_chinh: [
      'Hai góc kề bù có tổng số đo bằng 180°. Hai góc phụ nhau có tổng bằng 90°.',
      'Hai góc đối đỉnh thì bằng nhau.',
      'Tia phân giác của một góc chia góc đó thành hai góc bằng nhau, mỗi góc bằng một nửa góc ban đầu.',
      'Khi hai đường thẳng song song a // b bị đường thẳng c cắt: các góc so le trong bằng nhau, các góc đồng vị bằng nhau, các góc trong cùng phía bù nhau (tổng 180°).',
      'Mẹo nâng cao với đường gãy khúc giữa a // b: kẻ thêm đường thẳng phụ song song với a và b đi qua từng đỉnh gấp khúc (1 đỉnh kẻ 1 đường, 2 đỉnh M, N kẻ 2 đường). Tổng các góc nhọn mở sang trái luôn bằng tổng các góc nhọn mở sang phải.',
    ],
    vi_du: 'Ví dụ: Cho a // b và một góc nhọn tạo bởi cát tuyến bằng 55°.\nGóc đồng vị và góc so le trong với nó đều bằng 55°.\nGóc trong cùng phía với nó bằng 180° − 55° = 125°.',
  },
  tam_giac: {
    tieu_de: 'Tổng ba góc trong tam giác, Tam giác cân & Tam giác bằng nhau',
    tom_tat: 'Mọi tam giác đều có tổng ba góc trong bằng 180°. Hiểu tính chất góc ngoài, tam giác cân/đều và tương ứng đỉnh của hai tam giác bằng nhau.',
    diem_chinh: [
      'Tổng 3 góc trong tam giác ABC: ∠A + ∠B + ∠C = 180°. Tam giác vuông có hai góc nhọn phụ nhau (tổng 90°).',
      'Định lí góc ngoài: mỗi góc ngoài của tam giác bằng tổng hai góc trong không kề với nó.',
      'Tam giác cân tại A: AB = AC và hai góc ở đáy bằng nhau (∠B = ∠C = (180° − ∠A) / 2). Tam giác đều có 3 cạnh bằng nhau và 3 góc bằng 60°.',
      'Nếu ΔABC = ΔDEF (đúng thứ tự đỉnh) thì các cạnh tương ứng bằng nhau (AB = DE, BC = EF, AC = DF) và các góc tương ứng bằng nhau (∠A = ∠D, ∠B = ∠E, ∠C = ∠F).',
      'Mẹo giao hai tia phân giác I của ∠B và ∠C trong ΔABC: ∠BIC = 90° + ∠A / 2. Với hai tam giác ghép chung cạnh, chú ý cạnh chung và các điều kiện bằng nhau (c.c.c, c.g.c, g.c.g) để suy ra góc/cạnh tương ứng.',
    ],
    vi_du: 'Ví dụ: Tam giác ABC cân tại A có góc ở đỉnh ∠A = 40°. Tính ∠B.\nVì ΔABC cân tại A nên ∠B = ∠C = (180° − 40°) / 2 = 70°.',
  },
  thong_ke: {
    tieu_de: 'Biểu đồ hình quạt tròn & Biểu đồ đoạn thẳng / cột',
    tom_tat: 'Đọc số liệu từ biểu đồ, chuyển đổi linh hoạt giữa tỉ lệ phần trăm (%) và số lượng thực tế.',
    diem_chinh: [
      'Tổng tỉ lệ phần trăm của tất cả các hình quạt trong một biểu đồ hình quạt tròn luôn bằng 100%.',
      'Tìm giá trị một phần khi biết tổng N và tỉ lệ p%: Giá trị = N × p / 100.',
      'Bài toán ngược — tìm tổng N khi biết một phần có giá trị k chiếm p%: Tổng N = k : (p / 100) = (k × 100) / p.',
      'Tính tỉ lệ phần trăm tăng/giảm từ số cũ A sang số mới B: % thay đổi = (|B − A| / A) × 100%.',
      'Khi đọc biểu đồ cột/đoạn thẳng: kiểm tra kỹ đơn vị trên trục tung (người, triệu đồng, sản phẩm...) và so sánh đúng mốc thời gian.',
    ],
    vi_du: 'Ví dụ: Trong biểu đồ quạt tròn khảo sát 200 học sinh, nhóm thích đọc sách chiếm 35%.\nSố học sinh thích đọc sách là: 200 × 35 / 100 = 70 (học sinh).',
  },
  ti_le: {
    tieu_de: 'Tỉ lệ thức, Dãy tỉ số bằng nhau & Đại lượng tỉ lệ',
    tom_tat: 'Dùng tính chất dãy tỉ số bằng nhau để giải bài toán chia theo tỉ lệ, phân biệt rõ đại lượng tỉ lệ thuận và tỉ lệ nghịch.',
    diem_chinh: [
      'Tỉ lệ thức a/b = c/d ⇔ a · d = b · c (tích ngoại tỉ bằng tích trung tỉ).',
      'Tính chất dãy tỉ số bằng nhau: x/a = y/b = z/c = (x + y + z)/(a + b + c) = (k₁x + k₂y)/(k₁a + k₂b).',
      'Đại lượng tỉ lệ thuận (y = k·x): tỉ số y/x luôn không đổi (x tăng bao nhiêu lần thì y tăng bấy nhiêu lần).',
      'Đại lượng tỉ lệ nghịch (x·y = a): tích x·y luôn không đổi (số người tăng gấp đôi thì thời gian làm xong giảm một nửa).',
      'Mẹo chia theo tỉ lệ nghịch với a, b, c: chuyển thành tỉ lệ thuận với 1/a, 1/b, 1/c rồi quy đồng tử/mẫu để dùng dãy tỉ số bằng nhau.',
    ],
    vi_du: 'Ví dụ: Tìm x, y biết x/3 = y/5 và x + y = 32.\nÁp dụng dãy tỉ số bằng nhau: x/3 = y/5 = (x + y)/(3 + 5) = 32/8 = 4.\nSuy ra x = 3 · 4 = 12 và y = 5 · 4 = 20.',
  },
  da_thuc: {
    tieu_de: 'Đa thức một biến: Bậc, Hệ số & Nghiệm',
    tom_tat: 'Thu gọn đa thức một biến theo lũy thừa giảm dần của x, xác định bậc, hệ số cao nhất, hệ số tự do và tìm nghiệm.',
    diem_chinh: [
      'Thu gọn đa thức: cộng/trừ hệ số của các đơn thức đồng dạng (cùng số mũ của biến x).',
      'Bậc của đa thức (đã thu gọn, khác 0) là số mũ lớn nhất của biến x có hệ số khác 0.',
      'Hệ số cao nhất là hệ số đi với lũy thừa bậc cao nhất; hệ số tự do là hạng tử không chứa biến x (chính là P(0)).',
      'Tính giá trị P(a): thay mọi vị trí của x bằng số a (nhớ đặt ngoặc khi a là số âm, vd (−2)² = 4).',
      'Nghiệm của đa thức P(x): số a là nghiệm của P(x) khi và chỉ khi P(a) = 0.',
    ],
    vi_du: 'Ví dụ: Cho P(x) = 3x² − 2x + 5. Tính P(−1).\nThay x = −1: P(−1) = 3·(−1)² − 2·(−1) + 5 = 3·1 + 2 + 5 = 10.',
  },
  xac_suat: {
    tieu_de: 'Xác suất của biến cố ngẫu nhiên',
    tom_tat: 'Khi các kết quả có khả năng xảy ra như nhau (đồng khả năng), xác suất của biến cố bằng tỉ số giữa số kết quả thuận lợi và tổng số kết quả có thể.',
    diem_chinh: [
      'Công thức: P(A) = (Số kết quả thuận lợi cho biến cố A) / (Tổng số kết quả có thể xảy ra). Luôn rút gọn phân số.',
      'Giá trị xác suất luôn nằm từ 0 đến 1: biến cố không thể có P = 0, biến cố chắc chắn có P = 1.',
      'Gieo 1 xúc xắc cân đối có 6 kết quả {1, 2, 3, 4, 5, 6}. Gieo 2 xúc xắc có 6 × 6 = 36 cặp kết quả có thứ tự (a, b).',
      'Quy tắc biến cố đối: P(không A) = 1 − P(A).',
      'Quy tắc bao hàm – loại trừ (chia hết cho a HOẶC b): Số phần tử = (chia hết cho a) + (chia hết cho b) − (chia hết cho BCNN(a, b)).',
      'Rút 2 vật liên tiếp KHÔNG hoàn lại từ n vật: tổng số cách chọn cặp có thứ tự là n·(n−1) (hoặc không thứ tự là n·(n−1)/2). Ví dụ hộp có r bi đỏ trong n bi: xác suất 2 bi đều đỏ là (r/n)·((r−1)/(n−1)).',
    ],
    vi_du: 'Ví dụ: Một hộp có 3 bi đỏ và 5 bi xanh (cùng kích thước). Lấy ngẫu nhiên 1 bi.\nTổng số bi: 3 + 5 = 8. Xác suất lấy được bi đỏ là 3/8.',
  },
  hinh_khoi: {
    tieu_de: 'Hình hộp chữ nhật, Hình lập phương & Lăng trụ đứng tam giác',
    tom_tat: 'Tính diện tích xung quanh, diện tích toàn phần và thể tích của các hình khối thường gặp trong thực tiễn.',
    diem_chinh: [
      'Hình hộp chữ nhật kích thước a, b, c: S_xq = 2(a + b)c; V = a · b · c. Chú ý thùng KHÔNG NẮP chỉ có 1 đáy (5 mặt).',
      'Hình lập phương cạnh a: S_xq = 4a²; S_tp = 6a²; V = a³.',
      'Hình lăng trụ đứng tam giác (chu vi đáy C_đáy, diện tích đáy S_đáy, chiều cao h): S_xq = C_đáy · h; S_tp = S_xq + 2·S_đáy; V = S_đáy · h.',
      'Đổi đơn vị thể tích hay dùng: 1 dm³ = 1 lít = 1000 cm³; 1 m³ = 1000 lít.',
      'Bài toán đổ nước / thả vật chìm vào bể: khi thả vật chìm hoàn toàn (nước không tràn), thể tích phần nước dâng thêm bằng đúng thể tích vật thả vào ⇒ Δh = V_vật / S_đáy_bể.',
    ],
    vi_du: 'Ví dụ: Hình hộp chữ nhật dài 5 dm, rộng 4 dm, cao 3 dm.\nDiện tích xung quanh: 2·(5 + 4)·3 = 54 dm².\nThể tích: 5 · 4 · 3 = 60 dm³ = 60 lít.',
  },
};

export const GIOI_HAN_OUTLIER_GIAY = 600; // > 10 phut: loai khi tinh TB toc do / danh gia do kho
export const TOI_DA_LICH_SU_BAI = 50;

export const CAP_DO_KHO = { 1: 'co_ban', 2: 'van_dung', 3: 'nang_cao', 4: 'thu_thach' };
export const DO_KHO_SANG_CAP = { co_ban: 1, van_dung: 2, nang_cao: 3, thu_thach: 4 };
export const TEN_DO_KHO = { co_ban: 'Cơ bản', van_dung: 'Vận dụng', nang_cao: 'Nâng cao', thu_thach: 'Thử thách' };
export const SAN_DO_KHO_HOP_LE = ['co_ban', 'van_dung', 'nang_cao', 'thu_thach'];
export const DO_KHO_HOP_LE = ['co_ban', 'van_dung', 'nang_cao', 'thu_thach', 'hon_hop', 'tu_dong'];
export const SAN_DO_KHO_MAC_DINH = 'van_dung';

export const HOC_CAU_HINH_MAC_DINH = {
  bat: true,
  ma_hoc: '',
  chuyen_de: [...CHUYEN_DE_MAC_DINH],
  do_kho: 'tu_dong', // 'tu_dong' | 'co_ban' | 'van_dung' | 'nang_cao' | 'thu_thach' | 'hon_hop'
  san_do_kho: SAN_DO_KHO_MAC_DINH, // 'co_ban' | 'van_dung' | 'nang_cao' | 'thu_thach' (mac dinh van_dung)
  tu_dong_do_kho: true,
  thuong_khong_goi_y: 120, // +2 phut
  thuong_goi_y_1: 60,      // +1 phut
  thuong_goi_y_2: 30,      // +0.5 phut
  tran_ngay_giay: 1200,    // +20 phut/ngay
  bat_ai: true,
  bat_buoc_khoa_lam_bai: true, // bat buoc khoa toan bo web khac (chong dung AI) moi cho lay de & cham thuong
};

export function chuanHoaHocCauHinh(v, cu = null) {
  const goc = cu && typeof cu === 'object' ? { ...HOC_CAU_HINH_MAC_DINH, ...cu } : { ...HOC_CAU_HINH_MAC_DINH };
  const s = v && typeof v === 'object' ? v : {};

  const bat = s.bat !== undefined ? s.bat === true : goc.bat === true;
  const cdIn = s.chuyen_de !== undefined ? s.chuyen_de : goc.chuyen_de;
  const chuyen_de = [...new Set((Array.isArray(cdIn) ? cdIn : []).filter((m) => MA_CHUYEN_DE_HOP_LE.has(m)))];
  if (!chuyen_de.length) return { loi: 'Cần chọn ít nhất 1 chuyên đề Toán 7' };

  const dk = s.do_kho !== undefined ? String(s.do_kho) : goc.do_kho;
  if (!DO_KHO_HOP_LE.includes(dk)) return { loi: 'Độ khó không hợp lệ' };

  const san_do_kho = s.san_do_kho !== undefined ? String(s.san_do_kho) : (goc.san_do_kho || SAN_DO_KHO_MAC_DINH);
  if (!SAN_DO_KHO_HOP_LE.includes(san_do_kho)) return { loi: 'Sàn độ khó không hợp lệ' };

  // Tuong thich nguoc: cau hinh cu chua co tu_dong_do_kho => coi nhu true neu do_kho la hon_hop/tu_dong, nguoc lai false.
  let tu_dong_do_kho;
  if (s.tu_dong_do_kho !== undefined) {
    tu_dong_do_kho = s.tu_dong_do_kho === true;
  } else if (cu && typeof cu.tu_dong_do_kho === 'boolean') {
    tu_dong_do_kho = cu.tu_dong_do_kho;
  } else {
    tu_dong_do_kho = dk === 'hon_hop' || dk === 'tu_dong';
  }

  const t0 = s.thuong_khong_goi_y !== undefined ? Number(s.thuong_khong_goi_y) : goc.thuong_khong_goi_y;
  const t1 = s.thuong_goi_y_1 !== undefined ? Number(s.thuong_goi_y_1) : goc.thuong_goi_y_1;
  const t2 = s.thuong_goi_y_2 !== undefined ? Number(s.thuong_goi_y_2) : goc.thuong_goi_y_2;
  const tran = s.tran_ngay_giay !== undefined ? Number(s.tran_ngay_giay) : goc.tran_ngay_giay;

  if (!Number.isInteger(t0) || t0 < 10 || t0 > 1800) return { loi: 'Thưởng tự làm phải từ 10 đến 1800 giây' };
  if (!Number.isInteger(t1) || t1 < 0 || t1 > t0) return { loi: 'Thưởng gợi ý 1 phải từ 0 đến mức tự làm' };
  if (!Number.isInteger(t2) || t2 < 0 || t2 > t1) return { loi: 'Thưởng gợi ý 2 phải từ 0 đến mức gợi ý 1' };
  if (!Number.isInteger(tran) || tran < 60 || tran > 14400) return { loi: 'Trần thưởng mỗi ngày phải từ 1 đến 240 phút' };

  const bat_ai = s.bat_ai !== undefined ? s.bat_ai === true : goc.bat_ai !== false;
  const bat_buoc_khoa_lam_bai = s.bat_buoc_khoa_lam_bai !== undefined ? s.bat_buoc_khoa_lam_bai === true : goc.bat_buoc_khoa_lam_bai !== false;
  const ma_hoc = typeof goc.ma_hoc === 'string' ? goc.ma_hoc : '';

  return {
    cau_hinh: {
      bat,
      ma_hoc,
      chuyen_de,
      do_kho: dk,
      san_do_kho,
      tu_dong_do_kho,
      thuong_khong_goi_y: t0,
      thuong_goi_y_1: t1,
      thuong_goi_y_2: t2,
      tran_ngay_giay: tran,
      bat_ai,
      bat_buoc_khoa_lam_bai,
    },
  };
}

// ---------- Do thoi gian, phat hien qua nhanh & tu dong dieu chinh do kho (100% bang CODE) ----------

export function tinhThoiGianLamBaiGiay(batDauLuc, nopLuc) {
  const bd = Number(batDauLuc) || 0;
  const np = Number(nopLuc) || 0;
  if (bd <= 0 || np <= bd) return 1;
  return Math.max(1, Math.round((np - bd) / 1000));
}

export function laQuaNhanh({ do_kho, thoi_gian_giay, dung, goi_y, kieu }) {
  if (dung !== true) return false;
  if ((Number(goi_y) || 0) > 0) return false;
  const tg = Number(thoi_gian_giay);
  if (!Number.isFinite(tg) || tg <= 0) return false;
  const bang = kieu === 'trac_nghiem' ? NGUONG_QUA_NHANH_TRAC_NGHIEM_GIAY : NGUONG_QUA_NHANH_GIAY;
  const nguong = bang[do_kho] ?? bang.van_dung;
  return tg <= nguong;
}

export function tinhTbGiayLocOutlier(dsGiay) {
  if (!Array.isArray(dsGiay) || !dsGiay.length) return null;
  const hopLe = dsGiay
    .map((x) => Number(x))
    .filter((x) => Number.isFinite(x) && x > 0 && x <= GIOI_HAN_OUTLIER_GIAY);
  if (!hopLe.length) return null;
  const tong = hopLe.reduce((a, b) => a + b, 0);
  return Math.round(tong / hopLe.length);
}

export function capSanTheoCauHinh(cfgOrSan) {
  const san = typeof cfgOrSan === 'string' ? cfgOrSan : (cfgOrSan && cfgOrSan.san_do_kho);
  return DO_KHO_SANG_CAP[san] || DO_KHO_SANG_CAP[SAN_DO_KHO_MAC_DINH];
}

export function capKhoiDauTheoCauHinh(doKho, sanDoKho = SAN_DO_KHO_MAC_DINH) {
  const capSan = DO_KHO_SANG_CAP[sanDoKho] || DO_KHO_SANG_CAP[SAN_DO_KHO_MAC_DINH];
  const capDk = DO_KHO_SANG_CAP[doKho] || 0;
  return Math.max(capSan, capDk || capSan);
}

export function chonDoKhoChoBai(cfg, mucDoChuyenDe, chuyenDe) {
  const dk = (cfg && cfg.do_kho) || 'tu_dong';
  const tuDong = cfg && cfg.tu_dong_do_kho !== undefined
    ? cfg.tu_dong_do_kho === true
    : (dk === 'hon_hop' || dk === 'tu_dong');
  if (!tuDong) {
    if (SAN_DO_KHO_HOP_LE.includes(dk)) return dk;
    return 'hon_hop';
  }
  const capSan = capSanTheoCauHinh(cfg);
  const banGhi = mucDoChuyenDe && mucDoChuyenDe[chuyenDe];
  const cap = banGhi && Number.isInteger(banGhi.cap) && banGhi.cap >= 1 && banGhi.cap <= 4
    ? Math.max(banGhi.cap, capSan)
    : capKhoiDauTheoCauHinh(dk, cfg && cfg.san_do_kho);
  return CAP_DO_KHO[cap] || SAN_DO_KHO_MAC_DINH;
}

export function capNhatMucDoChuyenDe(mucDoCu, ketQua, cfg = null) {
  const goc = mucDoCu && typeof mucDoCu === 'object' ? { ...mucDoCu } : {};
  const cd = ketQua.chuyen_de;
  if (!cd) return { muc_do_chuyen_de: goc, thay_doi_cap: null };

  const dkCfg = (cfg && cfg.do_kho) || 'tu_dong';
  const capSan = cfg ? capSanTheoCauHinh(cfg) : 1;
  const cu = goc[cd] && typeof goc[cd] === 'object' ? goc[cd] : null;
  const capGoc = cu && Number.isInteger(cu.cap) && cu.cap >= 1 && cu.cap <= 4
    ? cu.cap
    : (DO_KHO_SANG_CAP[ketQua.do_kho] || capKhoiDauTheoCauHinh(dkCfg, cfg ? cfg.san_do_kho : 'co_ban'));
  const capMacDinh = Math.max(capGoc, capSan);

  const quaNhanh = ketQua.qua_nhanh !== undefined
    ? ketQua.qua_nhanh === true
    : laQuaNhanh(ketQua);

  const mucMoi = {
    luc: Number(ketQua.luc) || Date.now(),
    muc_do: ketQua.do_kho || CAP_DO_KHO[capMacDinh],
    thoi_gian_giay: Math.max(1, Math.round(Number(ketQua.thoi_gian_giay) || 1)),
    dung: ketQua.dung === true,
    goi_y: Number(ketQua.goi_y) || 0,
    qua_nhanh: quaNhanh,
  };

  const ganNhat = [...(Array.isArray(cu?.gan_nhat) ? cu.gan_nhat : []), mucMoi].slice(-6);
  let cap = capMacDinh;
  let thayDoiCapLuc = Number(cu?.thay_doi_cap_luc) || 0;
  let lyDoCap = typeof cu?.ly_do_cap === 'string' ? cu.ly_do_cap : '';
  let thayDoiCap = null;
  let ganNhatSau = ganNhat;

  // 1. Kiem tra TU TANG BAC NHANH (1 -> 2 -> 3 -> 4)
  if (cap < 4) {
    let tang = false;
    let lyDo = '';
    const tenLen = TEN_DO_KHO[CAP_DO_KHO[cap + 1]];

    if (cap === 1) {
      // O co_ban: 1 bai dung khong goi y trong <= nguong HOAC 2 bai lien tiep dung khong goi y => nang ngay len van_dung!
      if (mucMoi.dung && mucMoi.goi_y === 0 && mucMoi.qua_nhanh) {
        tang = true;
        lyDo = `Tự nâng lên ${tenLen}: giải nhanh Cơ bản (${mucMoi.thoi_gian_giay}s), không gợi ý`;
      } else if (ganNhat.length >= 2 && ganNhat.slice(-2).every((x) => x.dung && x.goi_y === 0)) {
        tang = true;
        lyDo = `Tự nâng lên ${tenLen}: đúng 2 bài liên tiếp không gợi ý`;
      }
    } else {
      // O van_dung (2) hoac nang_cao (3):
      // 2 bai lien tiep dung khong goi y nhanh (<= nguong) HOAC 3 bai lien tiep dung khong goi y => len bac!
      const haiCuoi = ganNhat.slice(-2);
      if (haiCuoi.length === 2 && haiCuoi.every((x) => x.dung && x.goi_y === 0 && x.qua_nhanh)) {
        const tb2 = tinhTbGiayLocOutlier(haiCuoi.map((x) => x.thoi_gian_giay));
        tang = true;
        lyDo = `Tự nâng lên ${tenLen}: 2 bài liên tiếp nhanh${tb2 !== null ? ` (TB ${tb2}s)` : ''}, không gợi ý`;
      } else if (ganNhat.length >= 3 && ganNhat.slice(-3).every((x) => x.dung && x.goi_y === 0)) {
        tang = true;
        lyDo = `Tự nâng lên ${tenLen}: đúng 3 bài liên tiếp không gợi ý`;
      }
    }

    if (tang) {
      const tu = CAP_DO_KHO[cap];
      cap += 1;
      const len = CAP_DO_KHO[cap];
      thayDoiCapLuc = mucMoi.luc;
      lyDoCap = lyDo;
      ganNhatSau = [];
      thayDoiCap = {
        huong: 'tang',
        tu,
        len,
        chuyen_de: cd,
        ten_chuyen_de: ketQua.ten_chuyen_de || cd,
        ly_do: lyDo,
      };
    }
  }

  // 2. Kiem tra TU HA NHE BAC (khong bao gio ha thap hon san_do_kho!)
  if (!thayDoiCap && cap > capSan && ganNhat.length >= 3) {
    const baCuoi = ganNhat.slice(-3);
    const soKho = baCuoi.filter((x) => !x.dung || x.goi_y >= 2).length;
    if (soKho >= 2) {
      const tu = CAP_DO_KHO[cap];
      cap = Math.max(capSan, cap - 1);
      const len = CAP_DO_KHO[cap];
      const tenVe = TEN_DO_KHO[len];
      const lyDo = `Tự hạ về ${tenVe}: ${soKho}/3 bài gần nhất sai hoặc cần Gợi ý 2`;
      thayDoiCapLuc = mucMoi.luc;
      lyDoCap = lyDo;
      ganNhatSau = [];
      thayDoiCap = {
        huong: 'giam',
        tu,
        len,
        chuyen_de: cd,
        ten_chuyen_de: ketQua.ten_chuyen_de || cd,
        ly_do: lyDo,
      };
    }
  }

  goc[cd] = {
    cap,
    gan_nhat: ganNhatSau,
    thay_doi_cap_luc: thayDoiCapLuc,
    ly_do_cap: lyDoCap,
  };
  return { muc_do_chuyen_de: goc, thay_doi_cap: thayDoiCap };
}

export function danhGiaTocDoChung({ hom_nay, thong_ke_chuyen_de = [] } = {}) {
  const hn = hom_nay || {};
  const tongHomNay = (hn.so_bai_dung || 0) + (hn.so_bai_sai_het || 0);
  const soNhanhHomNay = hn.so_qua_nhanh_hom_nay ?? hn.so_qua_nhanh ?? 0;
  const coCanhBaoQuaDe = Array.isArray(thong_ke_chuyen_de) && thong_ke_chuyen_de.some((c) => c && c.canh_bao_qua_de);
  const tongTatCa = Array.isArray(thong_ke_chuyen_de)
    ? thong_ke_chuyen_de.reduce((s, c) => s + (c?.so_bai || ((c?.dung || 0) + (c?.sai || 0))), 0)
    : 0;

  if (tongHomNay === 0 && tongTatCa === 0) {
    return { trang_thai: 'chua_co', nhan: 'Chưa có dữ liệu tốc độ' };
  }
  if (coCanhBaoQuaDe || (tongHomNay >= 3 && soNhanhHomNay * 2 >= tongHomNay)) {
    return { trang_thai: 'qua_de', nhan: 'Đang quá dễ — đã/nên tăng độ khó' };
  }
  const soKhoHomNay = (hn.so_bai_sai_het || 0) + (hn.dung_goi_y_2 || 0);
  if (tongHomNay >= 3 && soKhoHomNay * 2 >= tongHomNay) {
    return { trang_thai: 'hoi_kho', nhan: 'Hơi khó — hay cần gợi ý' };
  }
  if (tongHomNay === 0 && Array.isArray(thong_ke_chuyen_de)) {
    const tongSai = thong_ke_chuyen_de.reduce((s, c) => s + (c?.sai || 0), 0);
    if (tongTatCa >= 3 && tongSai * 2 >= tongTatCa) {
      return { trang_thai: 'hoi_kho', nhan: 'Hơi khó — hay cần gợi ý' };
    }
  }
  return { trang_thai: 'vua_suc', nhan: 'Vừa sức' };
}

// ---------- PRNG xac dinh (Mulberry32) ----------
export function taoRng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function rng() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const ngauNhienMacDinh = () => {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
};
const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const chon = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// ---------- So hoc huu ti chinh xac ----------
function gcdNum(a, b) {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y) { const t = x % y; x = y; y = t; }
  return x || 1;
}
function ps(n, d = 1) {
  if (d === 0) throw new Error('Mau so bang 0');
  if (d < 0) { n = -n; d = -d; }
  const g = gcdNum(n, d);
  return { n: n / g, d: d / g };
}
const congPS = (a, b) => ps(a.n * b.d + b.n * a.d, a.d * b.d);
const truPS = (a, b) => ps(a.n * b.d - b.n * a.d, a.d * b.d);
const nhanPS = (a, b) => ps(a.n * b.n, a.d * b.d);
const chiaPS = (a, b) => ps(a.n * b.d, a.d * b.n);
const fmtPS = (f) => (f.d === 1 ? String(f.n) : `${f.n}/${f.d}`);
const fmtPSNgoac = (f) => (f.n < 0 || f.d !== 1 ? `(${fmtPS(f)})` : fmtPS(f));
const fmtSoAm = (n) => (n < 0 ? `(${n})` : String(n));
const fmtVN = (num) => String(num).replace('.', ',');

// ---------- BigInt rational parser cho chamDapAn ----------
function gcdBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) { const t = x % y; x = y; y = t; }
  return x === 0n ? 1n : x;
}
function rutGonBig(n, d) {
  if (d === 0n) return null;
  if (d < 0n) { n = -n; d = -d; }
  const g = gcdBig(n, d);
  return { n: n / g, d: d / g };
}
function parseSoDon(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return null;
  s = s.replace(/[\u2212\u2013\u2014]/g, '-');
  // Bo tien to bien so nhu "x =", "y =", "A =", "góc C ="
  s = s.replace(/^[a-zA-ZÀ-ỹ∠\s]+\s*=\s*/, '').trim();
  // Bo ngoac bao ngoai neu co
  while (s.startsWith('(') && s.endsWith(')')) s = s.slice(1, -1).trim();
  const honSo = docHonSo(s);
  if (honSo) return honSo.gia_tri;
  s = s.replace(/\s+/g, '');
  if (!s) return null;

  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const a = parseThapPhanBig(parts[0]);
    const b = parseThapPhanBig(parts[1]);
    if (!a || !b || b.n === 0n) return null;
    return rutGonBig(a.n * b.d, a.d * b.n);
  }
  return parseThapPhanBig(s);
}
// Hon so "1 1/2" = 3/2. Phan phan so phai nho hon 1, neu khong thi tra ve gia_tri null de hoi lai.
function docHonSo(s) {
  const m = String(s).trim().match(/^([+-]?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (!m) return null;
  const [nguyen, tu, mau] = [BigInt(m[2]), BigInt(m[3]), BigInt(m[4])];
  if (mau === 0n || tu >= mau || nguyen === 0n) return { gia_tri: null };
  const n = nguyen * mau + tu;
  return { gia_tri: rutGonBig(m[1] === '-' ? -n : n, mau), viet_lien: rutGonBig(BigInt(m[1] + m[2] + m[3]), mau) };
}
function parseThapPhanBig(s) {
  // Dau cham hang nghin khong the nham: "1.200.000" hoac "1.200,5"
  if (/^[+-]?[1-9]\d{0,2}(\.\d{3}){2,}(,\d+)?$|^[+-]?[1-9]\d{0,2}\.\d{3},\d+$/.test(s)) s = s.replace(/\./g, '');
  const norm = s.replace(',', '.');
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(norm)) return null;
  const neg = norm.startsWith('-');
  const body = norm.replace(/^[+-]/, '');
  const [intPart, decPart = ''] = body.split('.');
  const digits = (intPart || '0') + decPart;
  const scale = 10n ** BigInt(decPart.length);
  const val = BigInt(digits);
  return rutGonBig(neg ? -val : val, scale);
}

function boDonVi(raw, kieu) {
  let s = String(raw ?? '').trim();
  if (kieu === 'goc') {
    s = s.replace(/\s*(°|độ|do)\s*$/i, '').trim();
  } else if (kieu === 'phan_tram') {
    s = s.replace(/\s*(%|phần trăm|phan tram)\s*$/i, '').trim();
  } else if (kieu === 'gio') {
    s = s.replace(/^\s*(?:lúc|luc)\s+/i, '').trim();
    s = s.replace(/\s*(?::|h|giờ|gio)\s*00\s*(?:phút|phut)?\s*$/i, '').trim();
    s = s.replace(/\s*(giờ|gio|h)\s*$/i, '').trim();
  } else if (kieu === 'nam') {
    s = s.replace(/^\s*(?:năm|nam)\s+/i, '').trim();
    s = s.replace(/\s*(năm|nam)\s*$/i, '').trim();
  } else {
    // Bo don vi pho bien neu con go kem (vd "170 nghìn đồng", "24 cm", "12 cm²", "36 km/h", "10 m/s", "18 °C", "640 kcal")
    s = s.replace(/^\s*(?:thế k[ỷỉ]|the k[yi])\s+/i, '').trim();
    s = s.replace(/\s*(km\/h|km\/giờ|km\/gio|m\/s|m\/giây|m\/giay|người\/km[²2]|nguoi\/km[²2]|nghìn đồng|nghin dong|nghìn|nghin|triệu đồng|trieu dong|số nguyên|so nguyen|độ c|do c|°c|kcal|calo|thế k[ỷỉ]|the k[yi]|proton|neutron|electron|cm[²³23]?|dm[²³23]?|m[²³23]?|mm|km|lít|lit|học sinh|hs|đồng|dong|đ|người|nguoi|ngày|ngay|giờ|gio|phút|phut|giây|giay|năm|nam|trang|quả|quyển|cây|hạt|hat|máy|may|amu|hz|kg|g|s|h|°|%)\s*$/i, '').trim();
  }
  return s;
}

function tachTapSo(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return [];
  s = s.replace(/[\u2212\u2013\u2014]/g, '-');
  // "±5" la hai so 5 va -5
  const congTru = s.match(/^(?:[a-z]\s*=\s*)?(?:±|\+\s*[/-]\s*-?)\s*(\d[\d.,/\s]*)$/i);
  if (congTru) return [congTru[1].trim(), `-${congTru[1].trim()}`];
  s = s.replace(/^[\{\[\(]\s*/, '').replace(/\s*[\}\]\)]$/, '').trim();
  // Uu tien tach theo ";", "hoặc", "và", "hay", "or", "and"
  if (/[;]|\s+(?:hoặc|hoac|và|va|hay|or|and)\s+/i.test(s)) {
    return s.split(/\s*;\s*|\s+(?:hoặc|hoac|và|va|hay|or|and)\s+/i).map((x) => x.trim()).filter(Boolean);
  }
  // Tach theo dau phay co khoang trang (vd "-1, 5")
  if (/,\s+/.test(s)) {
    return s.split(/,\s+/).map((x) => x.trim()).filter(Boolean);
  }
  // Truong hop khong co khoang trang nhung co nhieu hon 1 dau phay, hoac dang "5,-1"
  if (s.split(',').length > 2 || /,\s*-/.test(s)) {
    return s.split(',').map((x) => x.trim()).filter(Boolean);
  }
  return [s];
}

export function chamDapAn(traLoi, dapAn, kieuDapAn = 'so') {
  const kieu = kieuDapAn || 'so';
  const raw = String(traLoi ?? '').trim();
  if (!raw) return { dung: false, hop_le: false, ly_do: 'Con chưa nhập đáp số' };

  if (kieu === 'tap_so') {
    const mucTieu = String(dapAn).split(';').map((x) => parseSoDon(x)).filter(Boolean);
    let cacPhan = tachTapSo(raw);
    // Neu chi ra 1 phan co dau phay va muc tieu la 2 so nguyen (vd con go "-1,5" thay vi "-1; 5")
    if (cacPhan.length === 1 && raw.includes(',') && mucTieu.every((m) => m.d === 1n)) {
      const thu = raw.split(',').map((x) => x.trim()).filter(Boolean);
      const daParse = thu.map(parseSoDon);
      if (daParse.length === mucTieu.length && daParse.every(Boolean)) {
        const khopThu = soSanhTap(daParse, mucTieu);
        if (khopThu) return { dung: true, hop_le: true, gia_tri: daParse };
      }
    }
    const daParse = cacPhan.map((p) => parseSoDon(boDonVi(p, 'so')));
    if (!daParse.length || daParse.some((x) => !x)) {
      return { dung: false, hop_le: false, ly_do: 'Hãy nhập các nghiệm cách nhau bằng dấu chấm phẩy, ví dụ: 5; -1' };
    }
    return { dung: soSanhTap(daParse, mucTieu), hop_le: true, gia_tri: daParse };
  }

  const sach = boDonVi(raw, kieu).replace(/[\u2212\u2013\u2014]/g, '-').trim();
  let valCon = parseSoDon(sach);
  const valDung = parseSoDon(boDonVi(String(dapAn), kieu));
  const bang = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d;

  // Hon so: "1 1/2" la 3/2; chi hoi lai khi phan phan so >= 1 hoac khi viet lien "11/2" moi dung
  const honSo = docHonSo(sach);
  if (honSo && (!honSo.gia_tri || (!bang(honSo.gia_tri, valDung) && bang(honSo.viet_lien, valDung)))) {
    return { dung: false, hop_le: false, ly_do: 'Con muốn viết hỗn số hay phân số? Con viết lại thành một phân số nhé, ví dụ: 3/2' };
  }
  // "1.200": doc la 1200 (kieu Viet Nam) neu khop dap so, khong thi giu cach doc so thap phan nhu cu.
  // "1,200": khong ro la 1,2 hay 1200 nen hoi lai, hoi ca khi sai de loi hoi khong lo dap an.
  const nhomNghin = sach.replace(/\s+/g, '').match(/^([+-]?[1-9]\d{0,2})([.,])(\d{3})$/);
  if (nhomNghin && !bang(valCon, valDung)) {
    const lien = nhomNghin[1] + nhomNghin[3];
    const valNghin = parseThapPhanBig(lien);
    if (nhomNghin[2] === ',') {
      return { dung: false, hop_le: false, ly_do: `Con muốn viết ${lien} hay ${fmtVN(Number(`${nhomNghin[1]}.${nhomNghin[3]}`))}? Con viết lại cho rõ nhé (số nghìn thì viết liền, ví dụ: 1500)` };
    }
    if (bang(valNghin, valDung)) valCon = valNghin;
  }
  if (!valCon) {
    return { dung: false, hop_le: false, ly_do: 'Đáp số cần là số nguyên, phân số (vd: -3/4) hoặc số thập phân (vd: 1,5)' };
  }
  if (!valDung) return { dung: false, hop_le: true };
  return { dung: bang(valCon, valDung), hop_le: true, gia_tri: valCon };
}

function soSanhTap(a, b) {
  const key = (r) => `${r.n}/${r.d}`;
  const setA = new Set(a.map(key));
  const setB = new Set(b.map(key));
  if (setA.size !== setB.size) return false;
  for (const k of setB) if (!setA.has(k)) return false;
  return true;
}

// ---------- SVG minh hoa hinh hoc & bieu do ----------
const deg2rad = (deg) => (deg * Math.PI) / 180;
const r1 = (x) => Math.round(x * 10) / 10;

function svgGocKeBu(gocA, hoiTrai) {
  const cx = 160, cy = 128, L = 115;
  const rad = deg2rad(180 - gocA);
  const tx = r1(cx + L * Math.cos(rad));
  const ty = r1(cy - L * Math.sin(rad));
  const rArc = 34;
  const ax = r1(cx + rArc * Math.cos(rad));
  const ay = r1(cy - rArc * Math.sin(rad));
  const midL = deg2rad(180 - gocA / 2);
  const midR = deg2rad((180 - gocA) / 2);
  const lblL = hoiTrai ? '?' : `${gocA}°`;
  const lblR = hoiTrai ? `${180 - gocA}°` : '?';
  return `<svg viewBox="0 0 320 165" width="320" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai góc kề bù">
    <rect width="320" height="165" rx="12" fill="#f8fafc"/>
    <line x1="25" y1="${cy}" x2="295" y2="${cy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="#2563eb" stroke-width="2.5"/>
    <path d="M ${cx - rArc} ${cy} A ${rArc} ${rArc} 0 0 1 ${ax} ${ay}" fill="none" stroke="${hoiTrai ? '#ea580c' : '#2563eb'}" stroke-width="2"/>
    <path d="M ${ax} ${ay} A ${rArc} ${rArc} 0 0 1 ${cx + rArc} ${cy}" fill="none" stroke="${hoiTrai ? '#2563eb' : '#ea580c'}" stroke-width="2"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#1e293b"/>
    <text x="20" y="${cy + 18}" font-size="13" font-weight="700" fill="#334155">x</text>
    <text x="292" y="${cy + 18}" font-size="13" font-weight="700" fill="#334155">y</text>
    <text x="${cx - 5}" y="${cy + 20}" font-size="13" font-weight="700" fill="#1e293b">O</text>
    <text x="${r1(tx + 6)}" y="${r1(ty - 4)}" font-size="13" font-weight="700" fill="#2563eb">z</text>
    <text x="${r1(cx + 54 * Math.cos(midL))}" y="${r1(cy - 54 * Math.sin(midL))}" text-anchor="middle" font-size="14" font-weight="700" fill="${hoiTrai ? '#ea580c' : '#1d4ed8'}">${lblL}</text>
    <text x="${r1(cx + 54 * Math.cos(midR))}" y="${r1(cy - 54 * Math.sin(midR))}" text-anchor="middle" font-size="14" font-weight="700" fill="${hoiTrai ? '#1d4ed8' : '#ea580c'}">${lblR}</text>
  </svg>`;
}

function svgGocDoiDinh(gocA, laKeBu) {
  const cx = 160, cy = 85, L = 110;
  const aDraw = Math.max(32, Math.min(72, gocA <= 90 ? gocA : 180 - gocA));
  const rad = deg2rad(aDraw);
  const x1 = r1(cx + L * Math.cos(rad)), y1 = r1(cy - L * Math.sin(rad));
  const x2 = r1(cx - L * Math.cos(rad)), y2 = r1(cy + L * Math.sin(rad));
  const lblTopRight = `${gocA}°`;
  const lblAsk = '?';
  const askX = laKeBu ? cx - 44 : cx - 56;
  const askY = laKeBu ? cy - 26 : cy + 22;
  return `<svg viewBox="0 0 320 170" width="320" height="170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai đường thẳng cắt nhau">
    <rect width="320" height="170" rx="12" fill="#f8fafc"/>
    <line x1="35" y1="${cy}" x2="285" y2="${cy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${x2}" y1="${y2}" x2="${x1}" y2="${y1}" stroke="#2563eb" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="#1e293b"/>
    <text x="${cx + 8}" y="${cy + 18}" font-size="13" font-weight="700" fill="#1e293b">O</text>
    <text x="278" y="${cy - 8}" font-size="12" font-weight="700" fill="#334155">x</text>
    <text x="34" y="${cy - 8}" font-size="12" font-weight="700" fill="#334155">x'</text>
    <text x="${r1(x1 + 4)}" y="${r1(y1 + 4)}" font-size="12" font-weight="700" fill="#2563eb">y</text>
    <text x="${r1(x2 - 14)}" y="${r1(y2 + 4)}" font-size="12" font-weight="700" fill="#2563eb">y'</text>
    <text x="${cx + 52}" y="${cy - 14}" font-size="14" font-weight="700" fill="#1d4ed8">${lblTopRight}</text>
    <text x="${askX}" y="${askY}" font-size="15" font-weight="700" fill="#ea580c">${lblAsk}</text>
  </svg>`;
}

function svgTiaPhanGiac(gocTong, bietCon) {
  const ox = 60, oy = 138, L = 170;
  const drawTong = Math.max(46, Math.min(110, gocTong));
  const rFull = deg2rad(drawTong);
  const rHalf = deg2rad(drawTong / 2);
  const yx = r1(ox + L * Math.cos(rFull)), yy = r1(oy - L * Math.sin(rFull));
  const zx = r1(ox + L * Math.cos(rHalf)), zy = r1(oy - L * Math.sin(rHalf));
  const lbl = bietCon ? `∠xOz = ${gocTong / 2}°` : `∠xOy = ${gocTong}°`;
  const ask = bietCon ? '∠xOy = ?' : '∠xOz = ?';
  return `<svg viewBox="0 0 320 170" width="320" height="170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình tia phân giác của một góc">
    <rect width="320" height="170" rx="12" fill="#f8fafc"/>
    <line x1="${ox}" y1="${oy}" x2="${ox + L + 20}" y2="${oy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${ox}" y1="${oy}" x2="${yx}" y2="${yy}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="${ox}" y1="${oy}" x2="${zx}" y2="${zy}" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="6,4"/>
    <circle cx="${ox}" cy="${oy}" r="3.5" fill="#1e293b"/>
    <text x="${ox - 16}" y="${oy + 5}" font-size="13" font-weight="700" fill="#1e293b">O</text>
    <text x="${ox + L + 24}" y="${oy + 5}" font-size="13" font-weight="700" fill="#1e293b">x</text>
    <text x="${r1(yx + 4)}" y="${r1(yy - 4)}" font-size="13" font-weight="700" fill="#1e293b">y</text>
    <text x="${r1(zx + 6)}" y="${r1(zy - 2)}" font-size="13" font-weight="700" fill="#ea580c">z (phân giác)</text>
    <text x="195" y="42" font-size="13" font-weight="700" fill="#1d4ed8">${lbl}</text>
    <text x="195" y="64" font-size="14" font-weight="700" fill="#ea580c">${ask}</text>
  </svg>`;
}

// Ve DUNG so do: goc trong ben phai tai A (duoi a, ben phai c) bang `goc`; voi 'dong_vi' goc da biet nam tren a nen la 180 - goc.
// kieu 'phan_giac': nhu 'trong_cung_phia' nhung ve them tia phan giac Bt, dau "?" nam trong MOT NUA goc.
function svgHaiDuongSongSong(gocBiet, kieu) {
  const y1 = 52, y2 = 128, cx = 162, cy = 90;
  const goc = kieu === 'dong_vi' ? 180 - gocBiet : gocBiet;
  const rad = deg2rad(goc);
  const cot = Math.cos(rad) / Math.sin(rad);
  const ax = r1(cx + (y1 - cy) * cot), bx = r1(cx + (y2 - cy) * cot);
  // Keo dai c qua a va b, nhung khong ra khoi khung hinh
  const cao = Math.min(76, 130 / Math.max(Math.abs(cot), 0.01));
  const cx1 = r1(cx - cao * cot), cx2 = r1(cx + cao * cot);
  // Nhan nam tren duong phan giac cua goc, goc cang nhon thi cang lui ra xa dinh
  const dat = (x, y, tu, den, gan = 24) => {
    const giua = deg2rad((tu + den) / 2);
    const xa = Math.max(gan, 11 / Math.sin(deg2rad(Math.abs(den - tu)) / 2));
    return [r1(x + xa * Math.cos(giua)), r1(y - xa * Math.sin(giua) + 5)];
  };
  const bu = 180 - goc;
  const biet = kieu === 'dong_vi' ? dat(ax, y1, 0, bu, 30) : dat(ax, y1, -goc, 0, 30);
  const nua = bu / 2;
  const hoi = kieu === 'so_le_trong' ? dat(bx, y2, bu, 180)
    : (kieu === 'phan_giac' ? dat(bx, y2, 0, nua, 40) : dat(bx, y2, 0, bu));
  const tenA = goc >= 90 ? dat(ax, y1, bu, 180, 16) : dat(ax, y1, -180, -goc, 16);
  const tenB = goc >= 90 ? dat(bx, y2, -goc, 0, 16) : dat(bx, y2, -180, -goc, 16);
  const tag = { so_le_trong: 'so le trong', dong_vi: 'đồng vị' }[kieu] || 'trong cùng phía';
  const btx = r1(bx + 74 * Math.cos(deg2rad(nua))), bty = r1(y2 - 74 * Math.sin(deg2rad(nua)));
  const tiaBt = kieu !== 'phan_giac' ? '' : `
    <line data-ten="Bt" x1="${bx}" y1="${y2}" x2="${btx}" y2="${bty}" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="6,4"/>
    <text x="${r1(btx + 5)}" y="${r1(bty + 2)}" font-size="13" font-weight="700" fill="#ea580c">t</text>`;
  return `<svg viewBox="0 0 320 180" width="320" height="180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai đường thẳng song song">
    <rect width="320" height="180" rx="12" fill="#f8fafc"/>
    <line x1="25" y1="${y1}" x2="295" y2="${y1}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="25" y1="${y2}" x2="295" y2="${y2}" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 40 ${y1 - 5} L 48 ${y1} L 40 ${y1 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 40 ${y2 - 5} L 48 ${y2} L 40 ${y2 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <line data-ten="c" x1="${cx1}" y1="${r1(cy - cao)}" x2="${cx2}" y2="${r1(cy + cao)}" stroke="#2563eb" stroke-width="2.5"/>${tiaBt}
    <text x="10" y="${y1 + 5}" font-size="13" font-weight="700" fill="#1e293b">a</text>
    <text x="10" y="${y2 + 5}" font-size="13" font-weight="700" fill="#1e293b">b</text>
    <text x="${r1(cx2 + (cot >= 0 ? 6 : -14))}" y="${r1(cy + cao + 2)}" font-size="13" font-weight="700" fill="#2563eb">c</text>
    <text x="${tenA[0]}" y="${tenA[1]}" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">A</text>
    <text x="${tenB[0]}" y="${tenB[1]}" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">B</text>
    <text x="${biet[0]}" y="${biet[1]}" text-anchor="middle" font-size="14" font-weight="700" fill="#1d4ed8">${gocBiet}°</text>
    <text x="${hoi[0]}" y="${hoi[1]}" text-anchor="middle" font-size="15" font-weight="700" fill="#ea580c">?</text>
    <text x="10" y="172" font-size="11" fill="#64748b">a // b (${tag})</text>
  </svg>`;
}

function svgTamGiac({ lblA, lblB, lblC, vuongA = false, canA = false, gocNgoaiC = '' }) {
  const ax = vuongA ? 62 : 145, ay = 30;
  const bx = 62, by = 142;
  const cx = 232, cy = 142;
  let extra = '';
  if (vuongA) {
    extra += `<polyline points="${bx},${by - 14} ${bx + 14},${by - 14} ${bx + 14},${by}" fill="none" stroke="#16a34a" stroke-width="2"/>`;
  }
  if (canA) {
    const m1x = (ax + bx) / 2, m1y = (ay + by) / 2;
    const m2x = (ax + cx) / 2, m2y = (ay + cy) / 2;
    extra += `<line x1="${r1(m1x - 5)}" y1="${r1(m1y - 3)}" x2="${r1(m1x + 5)}" y2="${r1(m1y + 3)}" stroke="#16a34a" stroke-width="2.2"/>`;
    extra += `<line x1="${r1(m2x - 5)}" y1="${r1(m2y + 3)}" x2="${r1(m2x + 5)}" y2="${r1(m2y - 3)}" stroke="#16a34a" stroke-width="2.2"/>`;
  }
  if (gocNgoaiC) {
    extra += `<line x1="${cx}" y1="${cy}" x2="305" y2="${cy}" stroke="#2563eb" stroke-width="2.2"/>`;
    extra += `<text x="296" y="${cy + 16}" font-size="12" font-weight="700" fill="#2563eb">x</text>`;
    extra += `<text x="${cx + 26}" y="${cy - 10}" font-size="14" font-weight="700" fill="${gocNgoaiC === '?' ? '#ea580c' : '#1d4ed8'}">${gocNgoaiC}</text>`;
  }
  return `<svg viewBox="0 0 320 175" width="320" height="175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình tam giác ABC">
    <rect width="320" height="175" rx="12" fill="#f8fafc"/>
    <polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
    ${extra}
    <text x="${ax - 4}" y="${ay - 8}" font-size="13" font-weight="700" fill="#1e293b">A</text>
    <text x="${bx - 14}" y="${by + 16}" font-size="13" font-weight="700" fill="#1e293b">B</text>
    <text x="${cx - 2}" y="${cy + 16}" font-size="13" font-weight="700" fill="#1e293b">C</text>
    <text x="${ax + (vuongA ? 14 : -10)}" y="${ay + 24}" font-size="13" font-weight="700" fill="${lblA === '?' ? '#ea580c' : '#1d4ed8'}">${lblA}</text>
    <text x="${bx + 18}" y="${by - 10}" font-size="13" font-weight="700" fill="${lblB === '?' ? '#ea580c' : '#1d4ed8'}">${lblB}</text>
    <text x="${cx - 42}" y="${cy - 10}" font-size="13" font-weight="700" fill="${lblC === '?' ? '#ea580c' : '#1d4ed8'}">${lblC}</text>
  </svg>`;
}

function svgHaiTamGiac(gA, gB, askF) {
  return `<svg viewBox="0 0 340 155" width="340" height="155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai tam giác bằng nhau">
    <rect width="340" height="155" rx="12" fill="#f8fafc"/>
    <polygon points="68,26 24,128 142,128" fill="#eff6ff" stroke="#1e293b" stroke-width="2.2"/>
    <text x="64" y="20" font-size="12" font-weight="700">A</text>
    <text x="12" y="140" font-size="12" font-weight="700">B</text>
    <text x="142" y="140" font-size="12" font-weight="700">C</text>
    <text x="58" y="54" font-size="12" font-weight="700" fill="#1d4ed8">${gA}°</text>
    <text x="38" y="120" font-size="12" font-weight="700" fill="#1d4ed8">${gB}°</text>
    <text x="162" y="84" font-size="16" font-weight="800" fill="#16a34a">=</text>
    <polygon points="242,26 198,128 316,128" fill="#fefce8" stroke="#1e293b" stroke-width="2.2"/>
    <text x="238" y="20" font-size="12" font-weight="700">D</text>
    <text x="186" y="140" font-size="12" font-weight="700">E</text>
    <text x="316" y="140" font-size="12" font-weight="700">F</text>
    <text x="282" y="120" font-size="14" font-weight="700" fill="#ea580c">${askF}</text>
  </svg>`;
}

function svgBieuDoQuatTron(muc) {
  const cx = 92, cy = 88, R = 68;
  const mau = ['#3b82f6', '#f59e0b', '#10b981', '#ec4899'];
  let goc = -90;
  let paths = '';
  let legend = '';
  muc.forEach((m, idx) => {
    const sweep = (m.pct / 100) * 360;
    const rad1 = deg2rad(goc);
    const rad2 = deg2rad(goc + sweep);
    const x1 = r1(cx + R * Math.cos(rad1)), y1 = r1(cy + R * Math.sin(rad1));
    const x2 = r1(cx + R * Math.cos(rad2)), y2 = r1(cy + R * Math.sin(rad2));
    const large = sweep > 180 ? 1 : 0;
    const col = mau[idx % mau.length];
    paths += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    const mid = deg2rad(goc + sweep / 2);
    const lx = r1(cx + R * 0.62 * Math.cos(mid));
    const ly = r1(cy + R * 0.62 * Math.sin(mid) + 4);
    paths += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${m.an ? '?' : m.pct + '%'}</text>`;
    const lyLeg = 42 + idx * 30;
    legend += `<rect x="182" y="${lyLeg - 11}" width="12" height="12" rx="3" fill="${col}"/>`;
    legend += `<text x="200" y="${lyLeg}" font-size="12" font-weight="600" fill="#1e293b">${m.ten}: ${m.an ? '?' : m.pct + '%'}</text>`;
    goc += sweep;
  });
  return `<svg viewBox="0 0 340 176" width="340" height="176" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ hình quạt tròn">
    <rect width="340" height="176" rx="12" fill="#f8fafc"/>
    ${paths}${legend}
  </svg>`;
}

function svgBieuDoCot(muc, donVi = '') {
  const maxV = Math.max(...muc.map((m) => m.gt), 10);
  const mau = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
  let bars = '';
  muc.forEach((m, idx) => {
    const h = Math.round((m.gt / maxV) * 95);
    const x = 44 + idx * 70;
    const y = 132 - h;
    bars += `<rect x="${x}" y="${y}" width="42" height="${h}" rx="5" fill="${mau[idx % mau.length]}"/>`;
    bars += `<text x="${x + 21}" y="${y - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">${m.gt}</text>`;
    bars += `<text x="${x + 21}" y="150" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${m.ten}</text>`;
  });
  return `<svg viewBox="0 0 340 168" width="340" height="168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ cột">
    <rect width="340" height="168" rx="12" fill="#f8fafc"/>
    <line x1="32" y1="22" x2="32" y2="132" stroke="#64748b" stroke-width="1.8"/>
    <line x1="32" y1="132" x2="322" y2="132" stroke="#64748b" stroke-width="1.8"/>
    <text x="38" y="18" font-size="10" fill="#64748b">${donVi}</text>
    ${bars}
  </svg>`;
}

function svgHinhHop(a, b, c, donVi = 'cm') {
  return `<svg viewBox="0 0 300 165" width="300" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hộp chữ nhật">
    <rect width="300" height="165" rx="12" fill="#f8fafc"/>
    <polygon points="68,62 198,62 238,32 108,32" fill="#dbeafe" stroke="#1e293b" stroke-width="2"/>
    <rect x="68" y="62" width="130" height="72" fill="#eff6ff" stroke="#1e293b" stroke-width="2"/>
    <polygon points="198,62 238,32 238,104 198,134" fill="#bfdbfe" stroke="#1e293b" stroke-width="2"/>
    <line x1="108" y1="32" x2="108" y2="104" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="68" y1="134" x2="108" y2="104" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="108" y1="104" x2="238" y2="104" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <text x="132" y="152" text-anchor="middle" font-size="13" font-weight="700" fill="#1d4ed8">${a} ${donVi}</text>
    <text x="242" y="128" font-size="13" font-weight="700" fill="#1d4ed8">${b} ${donVi}</text>
    <text x="32" y="102" font-size="13" font-weight="700" fill="#ea580c">${c} ${donVi}</text>
  </svg>`;
}

function svgLangTruTamGiac(a, b, c, h) {
  return `<svg viewBox="0 0 300 165" width="300" height="165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình lăng trụ đứng tam giác vuông">
    <rect width="300" height="165" rx="12" fill="#f8fafc"/>
    <polygon points="75,52 175,52 115,24" fill="#dbeafe" stroke="#1e293b" stroke-width="2"/>
    <polygon points="75,52 175,52 175,134 75,134" fill="#eff6ff" stroke="#1e293b" stroke-width="2"/>
    <line x1="115" y1="24" x2="115" y2="106" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="75" y1="134" x2="115" y2="106" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <line x1="115" y1="106" x2="175" y2="134" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
    <text x="72" y="34" font-size="12" font-weight="700" fill="#1d4ed8">${a} cm</text>
    <text x="152" y="34" font-size="12" font-weight="700" fill="#1d4ed8">${b} cm</text>
    <text x="125" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">${c} cm</text>
    <text x="190" y="96" font-size="13" font-weight="700" fill="#ea580c">h = ${h} cm</text>
    <text x="190" y="116" font-size="11" fill="#64748b">(đáy vuông: ${a} và ${b})</text>
  </svg>`;
}

function svgDuongGayKhuc({ lblA, lblM, lblB }) {
  return `<svg viewBox="0 0 340 190" width="340" height="190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai đường thẳng song song và đường gãy khúc">
    <rect width="340" height="190" rx="12" fill="#f8fafc"/>
    <line x1="24" y1="42" x2="316" y2="42" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="24" y1="152" x2="316" y2="152" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 55 37 L 63 42 L 55 47" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 55 147 L 63 152 L 55 157" fill="none" stroke="#16a34a" stroke-width="2"/>
    <polyline points="118,42 214,98 128,152" fill="none" stroke="#2563eb" stroke-width="2.6"/>
    <circle cx="118" cy="42" r="3.5" fill="#1e293b"/>
    <circle cx="214" cy="98" r="3.5" fill="#2563eb"/>
    <circle cx="128" cy="152" r="3.5" fill="#1e293b"/>
    <text x="26" y="34" font-size="13" font-weight="700" fill="#1e293b">a</text>
    <text x="26" y="144" font-size="13" font-weight="700" fill="#1e293b">b (a // b)</text>
    <text x="112" y="32" font-size="12" font-weight="700" fill="#334155">A</text>
    <text x="223" y="102" font-size="13" font-weight="700" fill="#2563eb">M</text>
    <text x="122" y="170" font-size="12" font-weight="700" fill="#334155">B</text>
    <text x="160" y="59" font-size="13" font-weight="700" fill="${lblA === '?' ? '#ea580c' : '#1d4ed8'}">${lblA}</text>
    <text x="164" y="103" font-size="14" font-weight="700" fill="${lblM === '?' ? '#ea580c' : '#1d4ed8'}">${lblM}</text>
    <text x="166" y="145" font-size="13" font-weight="700" fill="${lblB === '?' ? '#ea580c' : '#1d4ed8'}">${lblB}</text>
  </svg>`;
}

function svgSongSongDaiSo(expr1, expr2, kieu) {
  const y1 = 54, y2 = 134;
  return `<svg viewBox="0 0 340 185" width="340" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình hai đường thẳng song song với biểu thức góc">
    <rect width="340" height="185" rx="12" fill="#f8fafc"/>
    <line x1="22" y1="${y1}" x2="318" y2="${y1}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="22" y1="${y2}" x2="318" y2="${y2}" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 54 ${y1 - 5} L 62 ${y1} L 54 ${y1 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 54 ${y2 - 5} L 62 ${y2} L 54 ${y2 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <line x1="115" y1="14" x2="195" y2="174" stroke="#2563eb" stroke-width="2.5"/>
    <text x="26" y="${y1 - 8}" font-size="13" font-weight="700" fill="#1e293b">a</text>
    <text x="26" y="${y2 - 8}" font-size="13" font-weight="700" fill="#1e293b">b (a // b)</text>
    <text x="198" y="170" font-size="13" font-weight="700" fill="#2563eb">c</text>
    <text x="150" y="${y1 + 22}" font-size="13" font-weight="700" fill="#1d4ed8">${expr1}</text>
    <text x="184" y="${y2 - 11}" font-size="13" font-weight="700" fill="#ea580c">${expr2}</text>
    <text x="218" y="26" font-size="11" fill="#64748b">(${kieu})</text>
  </svg>`;
}

function svgTamGiacPhanGiacI({ lblA, lblB, lblC, lblI }) {
  return `<svg viewBox="0 0 330 185" width="330" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình tam giác ABC và giao điểm hai tia phân giác I">
    <rect width="330" height="185" rx="12" fill="#f8fafc"/>
    <polygon points="155,26 52,154 274,154" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
    <line x1="52" y1="154" x2="162" y2="108" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5,3"/>
    <line x1="274" y1="154" x2="162" y2="108" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5,3"/>
    <circle cx="162" cy="108" r="3.8" fill="#ea580c"/>
    <text x="151" y="19" font-size="13" font-weight="700" fill="#1e293b">A</text>
    <text x="38" y="166" font-size="13" font-weight="700" fill="#1e293b">B</text>
    <text x="276" y="166" font-size="13" font-weight="700" fill="#1e293b">C</text>
    <text x="158" y="99" font-size="13" font-weight="700" fill="#ea580c">I</text>
    <text x="144" y="54" font-size="13" font-weight="700" fill="${lblA === '?' ? '#ea580c' : '#1d4ed8'}">${lblA}</text>
    <text x="72" y="148" font-size="12" font-weight="700" fill="#1d4ed8">${lblB}</text>
    <text x="230" y="148" font-size="12" font-weight="700" fill="#1d4ed8">${lblC}</text>
    <text x="152" y="132" font-size="14" font-weight="700" fill="${lblI === '?' ? '#ea580c' : '#1d4ed8'}">${lblI}</text>
  </svg>`;
}

function svgTamGiacCanPhanGiac({ extC, askLbl }) {
  return `<svg viewBox="0 0 340 185" width="340" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hình tam giác cân có góc ngoài và tia phân giác">
    <rect width="340" height="185" rx="12" fill="#f8fafc"/>
    <polygon points="145,26 62,150 228,150" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
    <line x1="228" y1="150" x2="318" y2="150" stroke="#2563eb" stroke-width="2.2"/>
    <line x1="62" y1="150" x2="188" y2="90" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5,3"/>
    <line x1="98" y1="84" x2="108" y2="90" stroke="#16a34a" stroke-width="2.2"/>
    <line x1="184" y1="90" x2="194" y2="84" stroke="#16a34a" stroke-width="2.2"/>
    <circle cx="188" cy="90" r="3.5" fill="#ea580c"/>
    <text x="141" y="19" font-size="13" font-weight="700">A</text>
    <text x="48" y="164" font-size="13" font-weight="700">B</text>
    <text x="224" y="166" font-size="13" font-weight="700">C</text>
    <text x="310" y="165" font-size="12" font-weight="700" fill="#2563eb">x</text>
    <text x="195" y="88" font-size="13" font-weight="700" fill="#ea580c">D</text>
    <text x="246" y="140" font-size="13" font-weight="700" fill="#1d4ed8">${extC}°</text>
    <text x="155" y="114" font-size="13" font-weight="700" fill="#ea580c">${askLbl}</text>
  </svg>`;
}

function svgDuongGayKhuc2Dinh({ lblA, lblM, lblN, lblB }) {
  return `<svg viewBox="0 0 350 205" width="350" height="205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Đường gãy khúc 2 đỉnh giữa hai đường thẳng song song">
    <rect width="350" height="205" rx="12" fill="#f8fafc"/>
    <line x1="22" y1="36" x2="328" y2="36" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="22" y1="172" x2="328" y2="172" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 52 31 L 60 36 L 52 41" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 52 167 L 60 172 L 52 177" fill="none" stroke="#16a34a" stroke-width="2"/>
    <polyline points="116,36 226,80 132,126 232,172" fill="none" stroke="#2563eb" stroke-width="2.6"/>
    <circle cx="116" cy="36" r="3.5" fill="#1e293b"/>
    <circle cx="226" cy="80" r="3.8" fill="#7c3aed"/>
    <circle cx="132" cy="126" r="3.8" fill="#7c3aed"/>
    <circle cx="232" cy="172" r="3.5" fill="#1e293b"/>
    <text x="24" y="28" font-size="13" font-weight="700" fill="#1e293b">a</text>
    <text x="24" y="164" font-size="13" font-weight="700" fill="#1e293b">b (a // b)</text>
    <text x="110" y="26" font-size="12" font-weight="700" fill="#334155">A</text>
    <text x="234" y="84" font-size="13" font-weight="700" fill="#7c3aed">M</text>
    <text x="115" y="130" font-size="13" font-weight="700" fill="#7c3aed">N</text>
    <text x="236" y="190" font-size="12" font-weight="700" fill="#334155">B</text>
    <text x="160" y="51" font-size="12.5" font-weight="700" fill="${lblA === '?' ? '#ea580c' : '#1d4ed8'}">${lblA}</text>
    <text x="174" y="87" font-size="13" font-weight="700" fill="${lblM === '?' ? '#ea580c' : '#1d4ed8'}">${lblM}</text>
    <text x="164" y="131" font-size="13" font-weight="700" fill="${lblN === '?' ? '#ea580c' : '#1d4ed8'}">${lblN}</text>
    <text x="164" y="166" font-size="12.5" font-weight="700" fill="${lblB === '?' ? '#ea580c' : '#1d4ed8'}">${lblB}</text>
  </svg>`;
}

function svgSongSongDaiSoPhanGiac({ exprA, exprB, askLbl }) {
  const y1 = 48, y2 = 144;
  return `<svg viewBox="0 0 350 192" width="350" height="192" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hai đường thẳng song song kết hợp tia phân giác">
    <rect width="350" height="192" rx="12" fill="#f8fafc"/>
    <line x1="22" y1="${y1}" x2="328" y2="${y1}" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="22" y1="${y2}" x2="328" y2="${y2}" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 52 ${y1 - 5} L 60 ${y1} L 52 ${y1 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 52 ${y2 - 5} L 60 ${y2} L 52 ${y2 + 5}" fill="none" stroke="#16a34a" stroke-width="2"/>
    <line x1="110" y1="12" x2="188" y2="182" stroke="#2563eb" stroke-width="2.5"/>
    <line x1="170" y1="${y2}" x2="274" y2="90" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="6,4"/>
    <text x="24" y="${y1 - 8}" font-size="13" font-weight="700" fill="#1e293b">a</text>
    <text x="24" y="${y2 - 8}" font-size="13" font-weight="700" fill="#1e293b">b (a // b)</text>
    <text x="116" y="${y1 - 8}" font-size="12" font-weight="700" fill="#334155">A</text>
    <text x="154" y="${y2 + 18}" font-size="12" font-weight="700" fill="#334155">B</text>
    <text x="278" y="90" font-size="12.5" font-weight="700" fill="#ea580c">t (phân giác)</text>
    <text x="148" y="${y1 + 22}" font-size="12.5" font-weight="700" fill="#1d4ed8">${exprA}</text>
    <text x="192" y="${y2 - 22}" font-size="12.5" font-weight="700" fill="#7c3aed">${exprB}</text>
    <text x="228" y="${y2 - 6}" font-size="13.5" font-weight="700" fill="#ea580c">${askLbl}</text>
  </svg>`;
}

function svgHaiPhanGiacSongSong({ lblDiff, askLbl }) {
  return `<svg viewBox="0 0 350 190" width="350" height="190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hai tia phân giác của hai góc trong cùng phía">
    <rect width="350" height="190" rx="12" fill="#f8fafc"/>
    <line x1="22" y1="42" x2="328" y2="42" stroke="#1e293b" stroke-width="2.5"/>
    <line x1="22" y1="150" x2="328" y2="150" stroke="#1e293b" stroke-width="2.5"/>
    <path d="M 50 37 L 58 42 L 50 47" fill="none" stroke="#16a34a" stroke-width="2"/>
    <path d="M 50 145 L 58 150 L 50 155" fill="none" stroke="#16a34a" stroke-width="2"/>
    <line x1="112" y1="14" x2="178" y2="180" stroke="#2563eb" stroke-width="2.5"/>
    <line x1="123" y1="42" x2="224" y2="98" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5,3"/>
    <line x1="166" y1="150" x2="224" y2="98" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="5,3"/>
    <circle cx="224" cy="98" r="3.8" fill="#16a34a"/>
    <text x="24" y="34" font-size="13" font-weight="700">a</text>
    <text x="24" y="142" font-size="13" font-weight="700">b (a // b)</text>
    <text x="108" y="34" font-size="12" font-weight="700">A</text>
    <text x="148" y="168" font-size="12" font-weight="700">B</text>
    <text x="232" y="102" font-size="13" font-weight="700" fill="#16a34a">I</text>
    <text x="235" y="28" font-size="11.5" font-weight="700" fill="#1d4ed8">${lblDiff}</text>
    <text x="218" y="140" font-size="13" font-weight="700" fill="#ea580c">${askLbl}</text>
  </svg>`;
}

function svgTamGiacCanDuongCaoPhanGiac({ gocA }) {
  return `<svg viewBox="0 0 340 190" width="340" height="190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tam giác cân có đường cao và tia phân giác">
    <rect width="340" height="190" rx="12" fill="#f8fafc"/>
    <polygon points="155,22 72,158 238,158" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
    <line x1="72" y1="158" x2="213" y2="117" stroke="#2563eb" stroke-width="2.2"/>
    <line x1="72" y1="158" x2="195" y2="88" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="5,3"/>
    <line x1="108" y1="86" x2="118" y2="92" stroke="#16a34a" stroke-width="2.2"/>
    <line x1="194" y1="92" x2="204" y2="86" stroke="#16a34a" stroke-width="2.2"/>
    <circle cx="213" cy="117" r="3.3" fill="#2563eb"/>
    <circle cx="195" cy="88" r="3.3" fill="#ea580c"/>
    <text x="151" y="16" font-size="13" font-weight="700">A</text>
    <text x="56" y="170" font-size="13" font-weight="700">B</text>
    <text x="242" y="170" font-size="13" font-weight="700">C</text>
    <text x="220" y="121" font-size="12.5" font-weight="700" fill="#2563eb">H (⊥AC)</text>
    <text x="202" y="88" font-size="12.5" font-weight="700" fill="#ea580c">D (phân giác)</text>
    <text x="142" y="54" font-size="13" font-weight="700" fill="#1d4ed8">${gocA}°</text>
    <text x="120" y="138" font-size="13.5" font-weight="700" fill="#7c3aed">∠HBD = ?</text>
  </svg>`;
}

function svgHaiTamGiacChungCanh({ mode, lblTop, lblMid, lblAsk }) {
  if (mode === 'canh_dieu') {
    return `<svg viewBox="0 0 340 185" width="340" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hai tam giác ghép chung cạnh AC">
      <rect width="340" height="185" rx="12" fill="#f8fafc"/>
      <polygon points="48,92 152,30 288,92 152,154" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
      <line x1="48" y1="92" x2="288" y2="92" stroke="#2563eb" stroke-width="2" stroke-dasharray="5,4"/>
      <text x="32" y="96" font-size="13" font-weight="700">A</text>
      <text x="148" y="22" font-size="13" font-weight="700">B</text>
      <text x="294" y="96" font-size="13" font-weight="700">C</text>
      <text x="148" y="172" font-size="13" font-weight="700">D</text>
      <text x="64" y="84" font-size="12" font-weight="700" fill="#1d4ed8">${lblTop}</text>
      <text x="140" y="54" font-size="12.5" font-weight="700" fill="#16a34a">${lblMid}</text>
      <text x="234" y="84" font-size="13.5" font-weight="700" fill="#ea580c">${lblAsk}</text>
    </svg>`;
  }
  return `<svg viewBox="0 0 340 185" width="340" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hai tam giác chung cạnh AB">
    <rect width="340" height="185" rx="12" fill="#f8fafc"/>
    <polygon points="62,146 278,146 112,42" fill="rgba(59,130,246,.12)" stroke="#1d4ed8" stroke-width="2.2"/>
    <polygon points="62,146 278,146 228,42" fill="rgba(234,88,12,.10)" stroke="#ea580c" stroke-width="2.2"/>
    <line x1="62" y1="146" x2="278" y2="146" stroke="#1e293b" stroke-width="2.8"/>
    <text x="48" y="160" font-size="13" font-weight="700">A</text>
    <text x="282" y="160" font-size="13" font-weight="700">B</text>
    <text x="106" y="34" font-size="13" font-weight="700" fill="#1d4ed8">C</text>
    <text x="226" y="34" font-size="13" font-weight="700" fill="#ea580c">D</text>
    <text x="148" y="168" font-size="12.5" font-weight="700" fill="#1e293b">${lblMid}</text>
    <text x="24" y="92" font-size="12" font-weight="700" fill="#1d4ed8">${lblTop}</text>
    <text x="246" y="92" font-size="12" font-weight="700" fill="#ea580c">${lblAsk}</text>
  </svg>`;
}

function svgTamGiacCanKep({ gocA }) {
  return `<svg viewBox="0 0 340 185" width="340" height="185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tam giác cân kép ABC và BDC">
    <rect width="340" height="185" rx="12" fill="#f8fafc"/>
    <polygon points="155,22 86,154 224,154" fill="#eff6ff" stroke="#1e293b" stroke-width="2.4"/>
    <line x1="86" y1="154" x2="196" y2="100" stroke="#7c3aed" stroke-width="2.4"/>
    <circle cx="196" cy="100" r="3.6" fill="#7c3aed"/>
    <text x="151" y="16" font-size="13" font-weight="700">A</text>
    <text x="70" y="168" font-size="13" font-weight="700">B</text>
    <text x="228" y="168" font-size="13" font-weight="700">C</text>
    <text x="204" y="98" font-size="13" font-weight="700" fill="#7c3aed">D (BD = BC)</text>
    <text x="143" y="54" font-size="13" font-weight="700" fill="#1d4ed8">${gocA}°</text>
    <text x="108" y="114" font-size="13" font-weight="700" fill="#ea580c">∠ABD = ?</text>
  </svg>`;
}

function svgBieuDoCotAn(muc, donVi = '') {
  const maxV = Math.max(...muc.map((m) => (m.an ? 0 : m.gt)), 10);
  const mau = ['#3b82f6', '#10b981', '#f59e0b', '#7c3aed'];
  let bars = '';
  muc.forEach((m, idx) => {
    const valDraw = m.an ? Math.round(maxV * 0.72) : m.gt;
    const h = Math.round((valDraw / maxV) * 95);
    const x = 44 + idx * 70;
    const y = 132 - h;
    bars += `<rect x="${x}" y="${y}" width="42" height="${h}" rx="5" fill="${m.an ? '#ede9fe' : mau[idx % mau.length]}" ${m.an ? 'stroke="#7c3aed" stroke-width="2" stroke-dasharray="4,3"' : ''}/>`;
    bars += `<text x="${x + 21}" y="${y - 6}" text-anchor="middle" font-size="13" font-weight="800" fill="${m.an ? '#7c3aed' : '#1e293b'}">${m.an ? '?' : m.gt}</text>`;
    bars += `<text x="${x + 21}" y="150" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${m.ten}</text>`;
  });
  return `<svg viewBox="0 0 340 168" width="340" height="168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ cột có cột ẩn">
    <rect width="340" height="168" rx="12" fill="#f8fafc"/>
    <line x1="32" y1="22" x2="32" y2="132" stroke="#64748b" stroke-width="1.8"/>
    <line x1="32" y1="132" x2="322" y2="132" stroke="#64748b" stroke-width="1.8"/>
    <text x="38" y="18" font-size="10" fill="#64748b">${donVi}</text>
    ${bars}
  </svg>`;
}

function svgBeNuocThaKhoi(a, b, h0, c, k) {
  return `<svg viewBox="0 0 330 175" width="330" height="175" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bể nước hình hộp chữ nhật thả khối lập phương">
    <rect width="330" height="175" rx="12" fill="#f8fafc"/>
    <rect x="46" y="34" width="146" height="106" fill="#fff" stroke="#1e293b" stroke-width="2.2"/>
    <rect x="47" y="78" width="144" height="61" fill="#bae6fd" opacity=".75"/>
    <line x1="47" y1="62" x2="191" y2="62" stroke="#0284c7" stroke-width="2" stroke-dasharray="5,3"/>
    <rect x="96" y="102" width="36" height="36" fill="#7c3aed" opacity=".82" stroke="#4c1d95" stroke-width="1.8"/>
    <text x="114" y="125" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${k}×${c}³</text>
    <text x="119" y="158" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1d4ed8">Đáy: ${a} × ${b} cm</text>
    <text x="204" y="84" font-size="12" font-weight="700" fill="#0369a1">Mực cũ: ${h0} cm</text>
    <text x="204" y="64" font-size="12.5" font-weight="800" fill="#ea580c">Mực mới = ?</text>
    <text x="204" y="118" font-size="11.5" font-weight="600" fill="#5b21b6">Thả ${k} khối cạnh ${c} cm</text>
  </svg>`;
}

// ---------- Cac mau bai tap theo tung chuyen de ----------
const MAU_BAI = {
  so_huu_ti: [
    {
      id: 'sht_cong_tru_ps', do_kho: 'co_ban',
      sinh(rng) {
        const d1 = chon(rng, [2, 3, 4, 5, 6]);
        const d2 = chon(rng, [3, 4, 5, 6, 8].filter((x) => x !== d1));
        const n1 = chon(rng, [-5, -3, -1, 1, 2, 3, 5]);
        const n2 = chon(rng, [-5, -3, -2, 1, 2, 3, 5]);
        const f1 = ps(n1, d1), f2 = ps(n2, d2);
        const laCong = rng() < 0.5;
        const kq = laCong ? congPS(f1, f2) : truPS(f1, f2);
        const dau = laCong ? '+' : '−';
        const bcnn = (f1.d * f2.d) / gcdNum(f1.d, f2.d);
        const m1 = bcnn / f1.d, m2 = bcnn / f2.d;
        return {
          de_bai: `Tính giá trị biểu thức (rút gọn kết quả về phân số tối giản):\n${fmtPS(f1)} ${dau} ${fmtPSNgoac(f2)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Quy đồng mẫu hai phân số ${fmtPS(f1)} và ${fmtPS(f2)} với mẫu số chung nhỏ nhất là ${bcnn}.`,
          goi_y_2: `Ta có ${fmtPS(f1)} = ${f1.n * m1}/${bcnn} và ${fmtPS(f2)} = ${f2.n * m2}/${bcnn}. Bây giờ chỉ cần lấy tử số ${f1.n * m1} ${dau} ${fmtSoAm(f2.n * m2)} trên mẫu chung ${bcnn}, rồi rút gọn!`,
          loi_giai: `Quy đồng mẫu chung ${bcnn}:\n${fmtPS(f1)} ${dau} ${fmtPSNgoac(f2)} = ${f1.n * m1}/${bcnn} ${dau} ${fmtSoAm(f2.n * m2)}/${bcnn} = ${(laCong ? f1.n * m1 + f2.n * m2 : f1.n * m1 - f2.n * m2)}/${bcnn} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_nhan_chia_ps', do_kho: 'co_ban',
      sinh(rng) {
        const f1 = ps(chon(rng, [-7, -5, -3, -2, 2, 3, 4, 5]), chon(rng, [3, 4, 5, 6, 8]));
        const f2 = ps(chon(rng, [-5, -4, -3, -2, 2, 3, 5]), chon(rng, [2, 3, 4, 5, 6]));
        const laNhan = rng() < 0.5;
        const kq = laNhan ? nhanPS(f1, f2) : chiaPS(f1, f2);
        const dau = laNhan ? '·' : ':';
        const nghichDao = ps(f2.d, f2.n);
        return {
          de_bai: `Tính kết quả (dạng phân số tối giản hoặc số nguyên):\n${fmtPS(f1)} ${dau} ${fmtPSNgoac(f2)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: laNhan
            ? 'Nhân hai phân số: lấy tử nhân tử, mẫu nhân mẫu; nhớ quy tắc dấu: âm nhân âm ra dương, trái dấu ra âm.'
            : `Chia cho phân số ${fmtPS(f2)} chính là nhân với phân số nghịch đảo ${fmtPS(nghichDao)}.`,
          goi_y_2: laNhan
            ? `Tử mới = ${f1.n} · ${fmtSoAm(f2.n)}, mẫu mới = ${f1.d} · ${f2.d}. Tính rồi rút gọn phân số.`
            : `Viết thành ${fmtPS(f1)} · ${fmtPSNgoac(nghichDao)}, rồi nhân tử với tử, mẫu với mẫu và rút gọn.`,
          loi_giai: laNhan
            ? `${fmtPS(f1)} · ${fmtPSNgoac(f2)} = (${f1.n} · ${f2.n}) / (${f1.d} · ${f2.d}) = ${f1.n * f2.n}/${f1.d * f2.d} = ${fmtPS(kq)}.`
            : `${fmtPS(f1)} : ${fmtPSNgoac(f2)} = ${fmtPS(f1)} · ${fmtPSNgoac(nghichDao)} = ${f1.n * nghichDao.n}/${f1.d * nghichDao.d} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_luy_thua', do_kho: 'co_ban',
      sinh(rng) {
        const coSo = chon(rng, [-3, -2, 2, 3, 5]);
        const kieu = rng() < 0.5 ? 'chia' : 'nhan';
        let m, n, hieu, kq;
        if (kieu === 'chia') {
          n = randInt(rng, 2, 5);
          hieu = randInt(rng, 1, 3);
          m = n + hieu;
          kq = Math.pow(coSo, hieu);
        } else {
          m = randInt(rng, 1, 2);
          n = randInt(rng, 1, 2);
          hieu = m + n;
          kq = Math.pow(coSo, hieu);
        }
        const csStr = coSo < 0 ? `(${coSo})` : String(coSo);
        const dau = kieu === 'chia' ? ':' : '·';
        return {
          de_bai: `Tính giá trị của biểu thức lũy thừa:\n${csStr}^${m} ${dau} ${csStr}^${n}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: kieu === 'chia'
            ? 'Chia hai lũy thừa cùng cơ số: giữ nguyên cơ số và lấy hai số mũ trừ nhau (a^m : a^n = a^(m − n)).'
            : 'Nhân hai lũy thừa cùng cơ số: giữ nguyên cơ số và cộng hai số mũ (a^m · a^n = a^(m + n)).',
          goi_y_2: `Biểu thức rút gọn thành ${csStr}^${hieu}. Hãy tính ${csStr} nhân với chính nó ${hieu} lần (chú ý dấu nếu cơ số âm).`,
          loi_giai: `${csStr}^${m} ${dau} ${csStr}^${n} = ${csStr}^(${m} ${kieu === 'chia' ? '−' : '+'} ${n}) = ${csStr}^${hieu} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_tim_x_cb', do_kho: 'co_ban',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4, 5, -2, -3]);
        const xVal = randInt(rng, -6, 8);
        const b = randInt(rng, -12, 12) || 5;
        const c = a * xVal + b;
        const bStr = b > 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
        return {
          de_bai: `Tìm x biết:\n${a}x ${bStr} = ${c}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(xVal), dap_an_hien_thi: String(xVal),
          goi_y_1: `Áp dụng quy tắc chuyển vế: chuyển ${bStr} sang vế phải và nhớ đổi dấu.`,
          goi_y_2: `Ta được ${a}x = ${c} ${b > 0 ? `− ${b}` : `+ ${Math.abs(b)}`} = ${c - b}. Bước cuối chia cả hai vế cho ${a}.`,
          loi_giai: `${a}x ${bStr} = ${c}\n⇒ ${a}x = ${c - b}\n⇒ x = ${c - b} : ${fmtSoAm(a)} = ${xVal}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_bieu_thuc_hh', do_kho: 'van_dung',
      sinh(rng) {
        const chung = ps(chon(rng, [-3, -2, 2, 3, 5]), chon(rng, [4, 5, 6, 7]));
        const d = chon(rng, [3, 4, 5]);
        const b1 = randInt(rng, 1, d - 1);
        const b2 = d - b1; // tong = 1 de tinh nhanh bang tinh chat phan phoi!
        const cong = ps(chon(rng, [-3, -1, 1, 2, 3]), chung.d);
        const kq = congPS(chung, cong);
        return {
          de_bai: `Tính hợp lý giá trị biểu thức:\n${fmtPS(chung)} · ${b1}/${d} + ${fmtPS(chung)} · ${b2}/${d} + ${fmtPSNgoac(cong)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Quan sát hai tích đầu có chung thừa số ${fmtPS(chung)}. Áp dụng tính chất phân phối để đặt thừa số chung ra ngoài!`,
          goi_y_2: `Ta có ${fmtPS(chung)} · (${b1}/${d} + ${b2}/${d}) + ${fmtPSNgoac(cong)}. Tổng trong ngoặc bằng 1, nên chỉ cần tính ${fmtPS(chung)} + ${fmtPSNgoac(cong)}.`,
          loi_giai: `Đặt ${fmtPS(chung)} làm thừa số chung:\n= ${fmtPS(chung)} · (${b1}/${d} + ${b2}/${d}) + ${fmtPSNgoac(cong)}\n= ${fmtPS(chung)} · 1 + ${fmtPSNgoac(cong)} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_tim_x_vd', do_kho: 'van_dung',
      sinh(rng) {
        const a = ps(chon(rng, [2, 3, 4, 5]), chon(rng, [3, 4, 5]));
        const x = ps(chon(rng, [-5, -3, -2, 2, 3, 5]), chon(rng, [2, 3, 4]));
        const b = ps(chon(rng, [-3, -1, 1, 2, 3]), chon(rng, [2, 3, 4]));
        const c = congPS(nhanPS(a, x), b);
        const vp = truPS(c, b);
        return {
          de_bai: `Tìm x (dạng phân số tối giản hoặc số nguyên):\n${fmtPS(a)} · x + ${fmtPSNgoac(b)} = ${fmtPS(c)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(x), dap_an_hien_thi: fmtPS(x),
          goi_y_1: `Chuyển ${fmtPSNgoac(b)} sang vế phải thành trừ để tìm ${fmtPS(a)} · x trước.`,
          goi_y_2: `Ta có ${fmtPS(a)} · x = ${fmtPS(c)} − ${fmtPSNgoac(b)} = ${fmtPS(vp)}. Sau đó lấy ${fmtPS(vp)} chia cho ${fmtPS(a)}.`,
          loi_giai: `${fmtPS(a)} · x = ${fmtPS(c)} − ${fmtPSNgoac(b)} = ${fmtPS(vp)}\n⇒ x = ${fmtPS(vp)} : ${fmtPS(a)} = ${fmtPS(x)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_loi_van_giam_gia', do_kho: 'van_dung',
      sinh(rng) {
        const gia = chon(rng, [120, 150, 160, 200, 240, 250, 300, 320, 400, 500]);
        const giam = chon(rng, [10, 15, 20, 25, 30]);
        const tienGiam = (gia * giam) / 100;
        const sauGiam = gia - tienGiam;
        return {
          de_bai: `Một chiếc ba lô học sinh có giá niêm yết ${gia} nghìn đồng. Nhân dịp cuối học kỳ, cửa hàng giảm giá ${giam}%. Hỏi giá chiếc ba lô sau khi giảm là bao nhiêu nghìn đồng?`,
          svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
          dap_an: String(sauGiam), dap_an_hien_thi: `${fmtVN(sauGiam)} nghìn đồng`,
          goi_y_1: `Tính số tiền được giảm bằng cách lấy giá niêm yết nhân với ${giam}%, hoặc lấy giá niêm yết nhân với (100% − ${giam}%).`,
          goi_y_2: `Số tiền được giảm là ${gia} · ${giam}/100 = ${fmtVN(tienGiam)} (nghìn đồng). Lấy giá ban đầu ${gia} trừ đi ${fmtVN(tienGiam)}.`,
          loi_giai: `Số tiền được giảm: ${gia} · ${giam}% = ${fmtVN(tienGiam)} (nghìn đồng).\nGiá chiếc ba lô sau khi giảm: ${gia} − ${fmtVN(tienGiam)} = ${fmtVN(sauGiam)} (nghìn đồng).`,
          bai_loi_van: true,
          du_kien_ai: {
            so_bat_buoc: [String(gia), `${giam}%`],
            tom_tat: `món đồ giá gốc ${gia} nghìn đồng, giảm giá ${giam}%, hỏi giá sau giảm (đơn vị nghìn đồng)`,
          },
        };
      },
    },
    {
      id: 'sht_loi_van_do_dac', do_kho: 'van_dung',
      sinh(rng) {
        const tong = chon(rng, [24, 30, 36, 40, 48, 60]);
        const [n1, d1, n2, d2] = chon(rng, [[1, 3, 1, 4], [1, 4, 1, 3], [1, 2, 1, 6], [1, 3, 1, 6], [2, 5, 1, 4]]);
        const p1 = (tong * n1) / d1;
        const p2 = (tong * n2) / d2;
        if (!Number.isInteger(p1) || !Number.isInteger(p2)) {
          // Chon du lieu chac chan chia het
          const t = 60, a1 = 20, a2 = 15, con = 25;
          return {
            de_bai: `Một bể nước chứa ${t} lít. Buổi sáng dùng 1/3 lượng nước, buổi chiều dùng tiếp 1/4 lượng nước ban đầu. Hỏi trong bể còn lại bao nhiêu lít nước?`,
            svg: '', don_vi: 'lít', kieu_dap_an: 'so',
            dap_an: String(con), dap_an_hien_thi: `${con} lít`,
            goi_y_1: 'Tính số lít nước dùng buổi sáng và buổi chiều từ tổng lượng nước ban đầu, rồi lấy tổng trừ đi.',
            goi_y_2: `Buổi sáng dùng ${t} · 1/3 = ${a1} lít, buổi chiều dùng ${t} · 1/4 = ${a2} lít. Lấy ${t} trừ tổng (${a1} + ${a2}).`,
            loi_giai: `Buổi sáng dùng: ${t} · 1/3 = ${a1} (lít).\nBuổi chiều dùng: ${t} · 1/4 = ${a2} (lít).\nCòn lại: ${t} − ${a1} − ${a2} = ${con} (lít).`,
            bai_loi_van: true,
            du_kien_ai: { so_bat_buoc: [String(t), '1/3', '1/4'], tom_tat: `tổng ${t} lít, dùng 1/3 rồi dùng thêm 1/4 ban đầu, hỏi còn lại bao nhiêu lít` },
          };
        }
        const con = tong - p1 - p2;
        return {
          de_bai: `Một người đi quãng đường dài ${tong} km. Giờ thứ nhất đi được ${n1}/${d1} quãng đường, giờ thứ hai đi được ${n2}/${d2} quãng đường đó. Hỏi người đó còn phải đi bao nhiêu km nữa?`,
          svg: '', don_vi: 'km', kieu_dap_an: 'so',
          dap_an: String(con), dap_an_hien_thi: `${con} km`,
          goi_y_1: 'Tính quãng đường đã đi trong giờ thứ nhất và giờ thứ hai, sau đó lấy tổng quãng đường trừ đi phần đã đi.',
          goi_y_2: `Giờ 1 đi được ${tong} · ${n1}/${d1} = ${p1} km; giờ 2 đi được ${tong} · ${n2}/${d2} = ${p2} km. Lấy ${tong} − (${p1} + ${p2}).`,
          loi_giai: `Giờ thứ nhất đi: ${tong} · ${n1}/${d1} = ${p1} (km).\nGiờ thứ hai đi: ${tong} · ${n2}/${d2} = ${p2} (km).\nCòn lại: ${tong} − ${p1} − ${p2} = ${con} (km).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(tong), `${n1}/${d1}`, `${n2}/${d2}`], tom_tat: `quãng đường ${tong} km, đi ${n1}/${d1} rồi ${n2}/${d2}, hỏi còn bao nhiêu km` },
        };
      },
    },
    {
      id: 'sht_nc_luy_thua_khac_co_so', do_kho: 'nang_cao',
      sinh(rng) {
        const bo = chon(rng, [
          { base: 2, p1: 4, e1: 2, p2: 8, e2: 3, p3: 16, e3: 4 },
          { base: 3, p1: 9, e1: 2, p2: 27, e2: 3, p3: 81, e3: 4 },
        ]);
        const a = randInt(rng, 3, 6);
        const b = randInt(rng, 2, 4);
        const d = randInt(rng, 1, 2);
        const tongTu = bo.e1 * a + bo.e2 * b;
        const hieuMu = chon(rng, [-2, -1, 1, 2, 3]);
        const c = tongTu - bo.e3 * d - hieuMu;
        const valLt = hieuMu >= 0 ? ps(Math.pow(bo.base, hieuMu), 1) : ps(1, Math.pow(bo.base, -hieuMu));
        const them = ps(chon(rng, [-3, -1, 1, 3, 5]), chon(rng, [2, 3, 4]));
        const laCong = rng() < 0.5;
        const kq = laCong ? congPS(valLt, them) : truPS(valLt, them);
        const dau = laCong ? '+' : '−';
        return {
          de_bai: `Tính giá trị biểu thức (rút gọn về số nguyên hoặc phân số tối giản):\n(${bo.p1}^${a} · ${bo.p2}^${b}) / (${bo.base}^${c} · ${bo.p3}^${d}) ${dau} ${fmtPSNgoac(them)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Đưa tất cả các lũy thừa về cùng cơ số ${bo.base} (nhớ: ${bo.p1} = ${bo.base}^${bo.e1}, ${bo.p2} = ${bo.base}^${bo.e2}, ${bo.p3} = ${bo.base}^${bo.e3}).`,
          goi_y_2: `Tử số có số mũ của ${bo.base} là ${bo.e1}·${a} + ${bo.e2}·${b} = ${tongTu}; mẫu số có số mũ là ${c} + ${bo.e3}·${d} = ${c + bo.e3 * d}. Rút gọn phân số lũy thừa được ${fmtPS(valLt)}, rồi tính ${fmtPS(valLt)} ${dau} ${fmtPSNgoac(them)}.`,
          loi_giai: `Quy về cùng cơ số ${bo.base}:\nTử số = (${bo.base}^${bo.e1})^${a} · (${bo.base}^${bo.e2})^${b} = ${bo.base}^${tongTu}.\nMẫu số = ${bo.base}^${c} · (${bo.base}^${bo.e3})^${d} = ${bo.base}^${c + bo.e3 * d}.\nThương lũy thừa = ${bo.base}^(${tongTu} − ${c + bo.e3 * d}) = ${bo.base}^(${hieuMu}) = ${fmtPS(valLt)}.\nKết quả: ${fmtPS(valLt)} ${dau} ${fmtPSNgoac(them)} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_nc_tim_x_nhieu_buoc', do_kho: 'nang_cao',
      sinh(rng) {
        const a = ps(chon(rng, [2, 3, 4, 5]), chon(rng, [3, 4, 5]));
        const tp = chon(rng, [
          { str: '0,5', f: ps(1, 2) },
          { str: '0,75', f: ps(3, 4) },
          { str: '1,25', f: ps(5, 4) },
          { str: '1,5', f: ps(3, 2) },
        ]);
        const x = ps(chon(rng, [-7, -5, -3, -1, 1, 3, 5, 7]), chon(rng, [2, 3, 4, 6]));
        const b = ps(chon(rng, [-5, -3, -2, 2, 3, 5]), chon(rng, [3, 4, 6]));
        // a * (tp - x) + b = c
        const trongNgoac = truPS(tp.f, x);
        const tich = nhanPS(a, trongNgoac);
        const c = congPS(tich, b);
        return {
          de_bai: `Tìm x (dạng phân số tối giản hoặc số nguyên):\n${fmtPS(a)} · (${tp.str} − x) + ${fmtPSNgoac(b)} = ${fmtPS(c)}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(x), dap_an_hien_thi: fmtPS(x),
          goi_y_1: `Đổi số thập phân ${tp.str} = ${fmtPS(tp.f)}, sau đó chuyển ${fmtPSNgoac(b)} sang vế phải để tìm ${fmtPS(a)} · (${fmtPS(tp.f)} − x).`,
          goi_y_2: `Ta có ${fmtPS(a)} · (${fmtPS(tp.f)} − x) = ${fmtPS(c)} − ${fmtPSNgoac(b)} = ${fmtPS(tich)} ⇒ ${fmtPS(tp.f)} − x = ${fmtPS(tich)} : ${fmtPS(a)} = ${fmtPS(trongNgoac)}.`,
          loi_giai: `Đổi ${tp.str} = ${fmtPS(tp.f)}.\n${fmtPS(a)} · (${fmtPS(tp.f)} − x) = ${fmtPS(c)} − ${fmtPSNgoac(b)} = ${fmtPS(tich)}\n⇒ ${fmtPS(tp.f)} − x = ${fmtPS(tich)} : ${fmtPS(a)} = ${fmtPS(trongNgoac)}\n⇒ x = ${fmtPS(tp.f)} − ${fmtPSNgoac(trongNgoac)} = ${fmtPS(x)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_nc_giam_gia_kep', do_kho: 'nang_cao',
      sinh(rng) {
        const bo = chon(rng, [
          { gia: 500, p1: 20, p2: 10 }, // 500 -> 400 -> 360
          { gia: 600, p1: 25, p2: 20 }, // 600 -> 450 -> 360
          { gia: 800, p1: 15, p2: 10 }, // 800 -> 680 -> 612
          { gia: 1000, p1: 20, p2: 15 }, // 1000 -> 800 -> 680
          { gia: 1200, p1: 25, p2: 10 }, // 1200 -> 900 -> 810
          { gia: 400, p1: 10, p2: 25 }, // 400 -> 360 -> 270
        ]);
        const sau1 = (bo.gia * (100 - bo.p1)) / 100;
        const sau2 = (sau1 * (100 - bo.p2)) / 100;
        const hoiNguoc = rng() < 0.55;
        if (hoiNguoc) {
          return {
            de_bai: `Một chiếc xe đạp thể thao được cửa hàng giảm giá ${bo.p1}% so với giá niêm yết. Đến ngày lễ, cửa hàng giảm tiếp ${bo.p2}% trên giá đã giảm nên khách mua chỉ phải trả ${sau2} nghìn đồng. Hỏi giá niêm yết ban đầu của chiếc xe đạp là bao nhiêu nghìn đồng?`,
            svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
            dap_an: String(bo.gia), dap_an_hien_thi: `${bo.gia} nghìn đồng`,
            goi_y_1: `Chú ý: lần giảm thứ hai (${bo.p2}%) tính trên GIÁ ĐÃ GIẢM, không cộng trực tiếp ${bo.p1}% + ${bo.p2}%. Hãy tính ngược từ giá cuối cùng ${sau2} nghìn đồng!`,
            goi_y_2: `Giá sau lần giảm 1 chiếm ${100 - bo.p2}% nên giá sau lần giảm 1 là ${sau2} : ${100 - bo.p2}% = ${sau1} nghìn đồng. Tiếp tục chia cho ${100 - bo.p1}% để ra giá ban đầu.`,
            loi_giai: `Giá sau lần giảm thứ nhất: ${sau2} : (100% − ${bo.p2}%) = ${sau2} : ${fmtVN((100 - bo.p2) / 100)} = ${sau1} (nghìn đồng).\nGiá niêm yết ban đầu: ${sau1} : (100% − ${bo.p1}%) = ${sau1} : ${fmtVN((100 - bo.p1) / 100)} = ${bo.gia} (nghìn đồng).`,
            bai_loi_van: true,
            du_kien_ai: { so_bat_buoc: [`${bo.p1}%`, `${bo.p2}%`, String(sau2)], tom_tat: `món đồ giảm ${bo.p1}% rồi giảm tiếp ${bo.p2}% trên giá đã giảm, giá cuối cùng là ${sau2} nghìn đồng, hỏi giá gốc ban đầu (nghìn đồng)` },
          };
        }
        const tietKiem = bo.gia - sau2;
        return {
          de_bai: `Một bộ sách tham khảo có giá niêm yết ${bo.gia} nghìn đồng. Đợt 1 nhà sách giảm ${bo.p1}%, đợt 2 giảm tiếp ${bo.p2}% trên giá đã giảm của đợt 1. Hỏi người mua tiết kiệm được tổng cộng bao nhiêu nghìn đồng so với giá niêm yết?`,
          svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
          dap_an: String(tietKiem), dap_an_hien_thi: `${tietKiem} nghìn đồng`,
          goi_y_1: `Tính giá sau đợt 1 (nhân với ${100 - bo.p1}%), rồi tính giá sau đợt 2 (nhân tiếp với ${100 - bo.p2}%), sau đó lấy giá gốc trừ giá cuối.`,
          goi_y_2: `Giá sau đợt 1 là ${bo.gia} · ${100 - bo.p1}% = ${sau1} nghìn đồng. Giá sau đợt 2 là ${sau1} · ${100 - bo.p2}% = ${sau2} nghìn đồng. Lấy ${bo.gia} − ${sau2}.`,
          loi_giai: `Giá sau đợt 1: ${bo.gia} · (100% − ${bo.p1}%) = ${sau1} (nghìn đồng).\nGiá sau đợt 2: ${sau1} · (100% − ${bo.p2}%) = ${sau2} (nghìn đồng).\nTổng tiền tiết kiệm: ${bo.gia} − ${sau2} = ${tietKiem} (nghìn đồng).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(bo.gia), `${bo.p1}%`, `${bo.p2}%`], tom_tat: `món đồ giá gốc ${bo.gia} nghìn đồng, giảm ${bo.p1}% rồi giảm tiếp ${bo.p2}% trên giá đã giảm, hỏi tiết kiệm tổng cộng bao nhiêu nghìn đồng` },
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'sht_tt_tong_khu_lien_tiep', do_kho: 'thu_thach',
      sinh(rng) {
        const buoc2 = rng() < 0.5;
        if (!buoc2) {
          const a = randInt(rng, 1, 5);
          const n = randInt(rng, 7, 14);
          const b = a + n - 1;
          const kq = ps(b + 1 - a, a * (b + 1));
          return {
            de_bai: `Tính giá trị tổng sau (rút gọn về phân số tối giản):\nS = 1/(${a}·${a + 1}) + 1/(${a + 1}·${a + 2}) + 1/(${a + 2}·${a + 3}) + … + 1/(${b}·${b + 1})`,
            svg: '', don_vi: '', kieu_dap_an: 'so',
            dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
            goi_y_1: 'Dùng hằng đẳng thức khử liên tiếp: 1/(k·(k+1)) = 1/k − 1/(k+1) để các số hạng ở giữa triệt tiêu hết!',
            goi_y_2: `S = (1/${a} − 1/${a + 1}) + (1/${a + 1} − 1/${a + 2}) + … + (1/${b} − 1/${b + 1}) = 1/${a} − 1/${b + 1}. Quy đồng rồi rút gọn.`,
            loi_giai: `Áp dụng 1/(k·(k+1)) = 1/k − 1/(k+1):\nS = 1/${a} − 1/${a + 1} + 1/${a + 1} − 1/${a + 2} + … + 1/${b} − 1/${b + 1}\nS = 1/${a} − 1/${b + 1} = (${b + 1} − ${a}) / (${a}·${b + 1}) = ${b + 1 - a}/${a * (b + 1)} = ${fmtPS(kq)}.`,
            bai_loi_van: false,
          };
        }
        const a = chon(rng, [1, 2, 3, 5]);
        const n = randInt(rng, 6, 10);
        const b = a + 2 * (n - 1);
        const kq = ps(b + 2 - a, 2 * a * (b + 2));
        return {
          de_bai: `Tính giá trị tổng sau (rút gọn về phân số tối giản):\nS = 1/(${a}·${a + 2}) + 1/(${a + 2}·${a + 4}) + 1/(${a + 4}·${a + 6}) + … + 1/(${b}·${b + 2})`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Chú ý hai thừa số ở mẫu cách nhau 2 đơn vị! Ta có 2/(k·(k+2)) = 1/k − 1/(k+2), nên cần nhân cả tổng với 2 (hoặc đặt 1/2 ra ngoài ngoặc).',
          goi_y_2: `2·S = (1/${a} − 1/${a + 2}) + (1/${a + 2} − 1/${a + 4}) + … + (1/${b} − 1/${b + 2}) = 1/${a} − 1/${b + 2}. Chia đôi kết quả đó để tìm S!`,
          loi_giai: `Nhân hai vế với 2:\n2·S = 2/(${a}·${a + 2}) + 2/(${a + 2}·${a + 4}) + … + 2/(${b}·${b + 2})\n= (1/${a} − 1/${a + 2}) + (1/${a + 2} − 1/${a + 4}) + … + (1/${b} − 1/${b + 2})\n= 1/${a} − 1/${b + 2} = ${b + 2 - a}/${a * (b + 2)}.\nSuy ra S = ${b + 2 - a} / (2·${a * (b + 2)}) = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_tt_phuong_trinh_luy_thua', do_kho: 'thu_thach',
      sinh(rng) {
        if (rng() < 0.55) {
          const p = chon(rng, [2, 3]);
          const k = chon(rng, p === 2 ? [1, 2, 3] : [1, 2]);
          const xVal = randInt(rng, 2, p === 2 ? 6 : 4);
          const laCong = rng() < 0.6;
          const heSo = laCong ? (Math.pow(p, k) + 1) : (Math.pow(p, k) - 1);
          const M = Math.pow(p, xVal) * heSo;
          const dau = laCong ? '+' : '−';
          return {
            de_bai: `Tìm số tự nhiên x biết:\n${p}^(x + ${k}) ${dau} ${p}^x = ${M}`,
            svg: '', don_vi: '', kieu_dap_an: 'so',
            dap_an: String(xVal), dap_an_hien_thi: `x = ${xVal}`,
            goi_y_1: `Phân tích ${p}^(x + ${k}) = ${p}^x · ${p}^${k} rồi đặt nhân tử chung ${p}^x ra ngoài ngoặc.`,
            goi_y_2: `Ta được ${p}^x · (${p}^${k} ${dau} 1) = ${M} ⇒ ${p}^x · ${heSo} = ${M} ⇒ ${p}^x = ${Math.pow(p, xVal)}. Đưa về cùng cơ số ${p}.`,
            loi_giai: `${p}^(x + ${k}) ${dau} ${p}^x = ${M}\n⇒ ${p}^x · (${p}^${k} ${dau} 1) = ${M}\n⇒ ${p}^x · ${heSo} = ${M}\n⇒ ${p}^x = ${M} : ${heSo} = ${Math.pow(p, xVal)} = ${p}^${xVal}\n⇒ x = ${xVal}.`,
            bai_loi_van: false,
          };
        }
        const p = chon(rng, [2, 3]);
        const c2 = p * p;
        const c3 = p * p * p;
        const a = randInt(rng, 2, 5);
        const b = randInt(rng, a + 1, a + 4);
        const xVal = 3 * b - 2 * a;
        return {
          de_bai: `Tìm số nguyên dương x biết:\n${p}^x · ${c2}^${a} = ${c3}^${b}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(xVal), dap_an_hien_thi: `x = ${xVal}`,
          goi_y_1: `Đưa cả ${c2} và ${c3} về cùng cơ số ${p}: ${c2} = ${p}² và ${c3} = ${p}³.`,
          goi_y_2: `Phương trình trở thành ${p}^x · ${p}^${2 * a} = ${p}^${3 * b} ⇒ ${p}^(x + ${2 * a}) = ${p}^${3 * b}. Cho hai số mũ bằng nhau!`,
          loi_giai: `Đổi về cùng cơ số ${p}: ${c2}^${a} = (${p}²)^${a} = ${p}^${2 * a} và ${c3}^${b} = (${p}³)^${b} = ${p}^${3 * b}.\nPhương trình thành: ${p}^(x + ${2 * a}) = ${p}^${3 * b}\n⇒ x + ${2 * a} = ${3 * b} ⇒ x = ${3 * b} − ${2 * a} = ${xVal}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'sht_tt_thuc_te_3_tang', do_kho: 'thu_thach',
      sinh(rng) {
        if (rng() < 0.5) {
          const bo = chon(rng, [
            { gia: 1000, p1: 20, p2: 10, vat: 10 },
            { gia: 1500, p1: 20, p2: 25, vat: 10 },
            { gia: 2000, p1: 25, p2: 20, vat: 10 },
            { gia: 2500, p1: 20, p2: 15, vat: 10 },
            { gia: 1200, p1: 25, p2: 20, vat: 10 },
            { gia: 800, p1: 25, p2: 20, vat: 10 },
          ]);
          const sau1 = (bo.gia * (100 - bo.p1)) / 100;
          const sau2 = (sau1 * (100 - bo.p2)) / 100;
          const cuoi = (sau2 * (100 + bo.vat)) / 100;
          return {
            de_bai: `Một chiếc ba lô học sinh có giá niêm yết ${bo.gia} nghìn đồng. Cửa hàng giảm giá ${bo.p1}% nhân dịp khai giảng, khách có thẻ thành viên được giảm tiếp ${bo.p2}% trên giá đã giảm, nhưng khi thanh toán phải cộng thêm ${bo.vat}% thuế VAT trên giá sau hai lần giảm. Hỏi số tiền thực tế phải trả là bao nhiêu nghìn đồng?`,
            svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
            dap_an: String(cuoi), dap_an_hien_thi: `${cuoi} nghìn đồng`,
            goi_y_1: `Tính từng tầng một: giảm ${bo.p1}% (nhân ${100 - bo.p1}%) → giảm tiếp ${bo.p2}% (nhân ${100 - bo.p2}%) → cộng thuế VAT ${bo.vat}% (nhân ${100 + bo.vat}%).`,
            goi_y_2: `Sau giảm 1: ${sau1} nghìn; sau giảm 2: ${sau2} nghìn. Cộng thêm ${bo.vat}% của ${sau2} nghìn đồng.`,
            loi_giai: `Giá sau giảm lần 1: ${bo.gia} · (100% − ${bo.p1}%) = ${sau1} (nghìn đồng).\nGiá sau giảm lần 2: ${sau1} · (100% − ${bo.p2}%) = ${sau2} (nghìn đồng).\nSố tiền phải trả sau khi cộng ${bo.vat}% VAT: ${sau2} · (100% + ${bo.vat}%) = ${cuoi} (nghìn đồng).`,
            bai_loi_van: true,
            du_kien_ai: { so_bat_buoc: [String(bo.gia), `${bo.p1}%`, `${bo.p2}%`, `${bo.vat}%`], tom_tat: `giá gốc ${bo.gia} nghìn, giảm ${bo.p1}%, giảm tiếp ${bo.p2}%, cộng ${bo.vat}% VAT, tính số tiền cuối cùng (nghìn đồng)` },
          };
        }
        const bo = chon(rng, [
          { a: 3, p: 2, q: 5, k: 8 },
          { a: 4, p: 3, q: 5, k: 7 },
          { a: 3, p: 3, q: 4, k: 9 },
          { a: 5, p: 3, q: 8, k: 6 },
          { a: 4, p: 2, q: 3, k: 10 },
          { a: 5, p: 1, q: 2, k: 12 },
        ]);
        const N = bo.k * bo.a * bo.q;
        const con1 = N - N / bo.a;
        const ngay2 = (con1 * bo.p) / bo.q;
        const R = con1 - ngay2;
        const phanConLai = ps((bo.a - 1) * (bo.q - bo.p), bo.a * bo.q);
        return {
          de_bai: `Bạn Minh đọc một cuốn sách trong 3 ngày. Ngày thứ nhất đọc 1/${bo.a} tổng số trang; ngày thứ hai đọc ${bo.p}/${bo.q} số trang CÒN LẠI sau ngày thứ nhất; ngày thứ ba đọc nốt ${R} trang cuối cùng thì hết sách. Hỏi cuốn sách có tất cả bao nhiêu trang?`,
          svg: '', don_vi: 'trang', kieu_dap_an: 'so',
          dap_an: String(N), dap_an_hien_thi: `${N} trang`,
          goi_y_1: `Tìm phân số chỉ số trang còn lại sau ngày 1 (${bo.a - 1}/${bo.a} cuốn sách), rồi tính tiếp phân số chỉ số trang còn lại sau ngày 2 (tức ${bo.q - bo.p}/${bo.q} của phần còn lại sau ngày 1).`,
          goi_y_2: `Ngày 3 (${R} trang) ứng với (${bo.a - 1}/${bo.a}) · (${bo.q - bo.p}/${bo.q}) = ${fmtPS(phanConLai)} tổng số trang. Lấy ${R} chia cho ${fmtPS(phanConLai)}.`,
          loi_giai: `Sau ngày 1 còn lại: 1 − 1/${bo.a} = ${bo.a - 1}/${bo.a} (cuốn sách).\nNgày 3 ứng với: (${bo.a - 1}/${bo.a}) · (1 − ${bo.p}/${bo.q}) = (${bo.a - 1}/${bo.a}) · (${bo.q - bo.p}/${bo.q}) = ${fmtPS(phanConLai)} (cuốn sách).\nTổng số trang cuốn sách: ${R} : (${fmtPS(phanConLai)}) = ${N} (trang).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [`1/${bo.a}`, `${bo.p}/${bo.q}`, String(R)], tom_tat: `ngày 1 đọc 1/${bo.a} sách, ngày 2 đọc ${bo.p}/${bo.q} phần còn lại, ngày 3 đọc nốt ${R} trang, tìm tổng số trang` },
        };
      },
    },
  ],

  so_thuc: [
    {
      id: 'st_can_bac_hai', do_kho: 'co_ban',
      sinh(rng) {
        const r1v = chon(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        const r2v = chon(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== r1v));
        const a = randInt(rng, 2, 4);
        const b = randInt(rng, 1, 3);
        const laCong = rng() < 0.5;
        const kq = laCong ? a * r1v + b * r2v : a * r1v - b * r2v;
        const dau = laCong ? '+' : '−';
        return {
          de_bai: `Tính giá trị biểu thức:\n${a}·√${r1v * r1v} ${dau} ${b === 1 ? '' : b + '·'}√${r2v * r2v}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: `Tìm căn bậc hai số học của ${r1v * r1v} và ${r2v * r2v} trước (số không âm có bình phương bằng số trong căn).`,
          goi_y_2: `Vì √${r1v * r1v} = ${r1v} và √${r2v * r2v} = ${r2v}, biểu thức trở thành ${a} · ${r1v} ${dau} ${b} · ${r2v}.`,
          loi_giai: `Ta có √${r1v * r1v} = ${r1v} và √${r2v * r2v} = ${r2v}.\nDo đó: ${a}·${r1v} ${dau} ${b}·${r2v} = ${a * r1v} ${dau} ${b * r2v} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_abs_cb', do_kho: 'co_ban',
      sinh(rng) {
        const laPs = rng() < 0.4;
        const a = laPs ? ps(chon(rng, [1, 3, 5, 7]), chon(rng, [2, 4, 5])) : ps(randInt(rng, 2, 15), 1);
        const am = ps(-a.n, a.d);
        return {
          de_bai: `Tìm tất cả các giá trị của x biết:\n|x| = ${fmtPS(a)}\n(Nhập cả 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${fmtPS(am)};${fmtPS(a)}`, dap_an_hien_thi: `x = ${fmtPS(am)} hoặc x = ${fmtPS(a)}`,
          goi_y_1: 'Với a > 0, phương trình |x| = a luôn có HAI nghiệm đối nhau (một số dương và một số âm).',
          goi_y_2: `Hai số có khoảng cách đến điểm 0 bằng ${fmtPS(a)} là số dương ${fmtPS(a)} và số đối của nó. Nhớ nhập cả hai nghiệm cách nhau bởi dấu ";".`,
          loi_giai: `Vì ${fmtPS(a)} > 0 nên |x| = ${fmtPS(a)} ⇒ x = ${fmtPS(a)} hoặc x = ${fmtPS(am)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_lam_tron', do_kho: 'co_ban',
      sinh(rng) {
        const phanNguyen = randInt(rng, 1, 25);
        const d1 = randInt(rng, 0, 8);
        const d2 = randInt(rng, 0, 8);
        const d3 = chon(rng, [1, 2, 3, 4, 6, 7, 8, 9]);
        const hang = rng() < 0.5 ? 1 : 2; // 1 = phan muoi, 2 = phan tram
        const goc = `${phanNguyen},${d1}${d2}${d3}`;
        const val = Number(`${phanNguyen}.${d1}${d2}${d3}`);
        const pow = hang === 1 ? 10 : 100;
        const kqNum = Math.round(val * pow) / pow;
        const tenHang = hang === 1 ? 'hàng phần mười (1 chữ số thập phân)' : 'hàng phần trăm (2 chữ số thập phân)';
        const chuSoKe = hang === 1 ? d2 : d3;
        return {
          de_bai: `Làm tròn số thập phân ${goc} đến ${tenHang}.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kqNum), dap_an_hien_thi: fmtVN(kqNum),
          goi_y_1: `Xác định chữ số ở ${tenHang}, rồi nhìn chữ số ngay bên phải nó: nếu < 5 thì giữ nguyên, nếu ≥ 5 thì cộng thêm 1.`,
          goi_y_2: `Chữ số ngay bên phải hàng cần làm tròn là ${chuSoKe} (${chuSoKe >= 5 ? '≥ 5 nên cộng thêm 1 vào hàng làm tròn' : '< 5 nên giữ nguyên chữ số hàng làm tròn'}).`,
          loi_giai: `Số ${goc} có chữ số sau ${tenHang} là ${chuSoKe} ${chuSoKe >= 5 ? '≥ 5' : '< 5'}, nên làm tròn được ${fmtVN(kqNum)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_abs_vd', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [1, 2, 3]);
        const r1v = randInt(rng, 1, 6);
        const k = randInt(rng, 1, 5);
        // Chon b, c sao cho ax + b = ±c co 2 nghiem nguyen: x1 = r1v, x2 = r1v - 2*k => c = a*k, b = -a*(r1v - k)
        const x1 = r1v;
        const x2 = r1v - 2 * k;
        const c = a * k;
        const b = -a * (r1v - k);
        const axStr = a === 1 ? 'x' : `${a}x`;
        const bStr = b === 0 ? '' : (b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`);
        const nho = Math.min(x1, x2), lon = Math.max(x1, x2);
        return {
          de_bai: `Tìm tất cả các giá trị của x biết:\n|${axStr}${bStr}| = ${c}\n(Nhập 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${nho};${lon}`, dap_an_hien_thi: `x = ${nho} hoặc x = ${lon}`,
          goi_y_1: `Chia làm 2 trường hợp: (${axStr}${bStr}) = ${c} hoặc (${axStr}${bStr}) = -${c}.`,
          goi_y_2: `TH1: ${axStr} = ${c - b}. TH2: ${axStr} = ${-c - b}. Giải từng trường hợp để tìm đủ 2 nghiệm x.`,
          loi_giai: `Ta xét 2 trường hợp:\n• TH1: ${axStr}${bStr} = ${c} ⇒ ${axStr} = ${c - b} ⇒ x = ${x1}.\n• TH2: ${axStr}${bStr} = -${c} ⇒ ${axStr} = ${-c - b} ⇒ x = ${x2}.\nVậy x ∈ {${nho}; ${lon}}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_bieu_thuc_can_abs', do_kho: 'van_dung',
      sinh(rng) {
        const r1v = chon(rng, [4, 5, 6, 7, 8, 9, 10, 11, 12]);
        const r2v = chon(rng, [2, 3, 4, 5, 6, 7]);
        const am = -randInt(rng, 3, 15);
        const kq = r1v + Math.abs(am) - r2v;
        return {
          de_bai: `Tính giá trị biểu thức:\n√${r1v * r1v} + |${am}| − √${r2v * r2v}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: 'Tính riêng từng căn bậc hai số học và giá trị tuyệt đối (|số âm| luôn là số dương).',
          goi_y_2: `Ta có √${r1v * r1v} = ${r1v}, |${am}| = ${Math.abs(am)}, √${r2v * r2v} = ${r2v}. Bây giờ tính ${r1v} + ${Math.abs(am)} − ${r2v}.`,
          loi_giai: `√${r1v * r1v} + |${am}| − √${r2v * r2v} = ${r1v} + ${Math.abs(am)} − ${r2v} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_loi_van_can', do_kho: 'van_dung',
      sinh(rng) {
        const canh = chon(rng, [6, 7, 8, 9, 10, 12, 13, 14, 15]);
        const dienTich = canh * canh;
        const chuVi = 4 * canh;
        return {
          de_bai: `Một mảnh vườn hình vuông có diện tích là ${dienTich} m². Người ta muốn làm hàng rào bao quanh cả bốn cạnh của mảnh vườn đó. Hỏi chiều dài hàng rào cần làm là bao nhiêu mét?`,
          svg: '', don_vi: 'm', kieu_dap_an: 'so',
          dap_an: String(chuVi), dap_an_hien_thi: `${chuVi} m`,
          goi_y_1: 'Diện tích hình vuông bằng bình phương độ dài cạnh (S = a²). Dùng căn bậc hai số học để tìm cạnh trước, rồi tính chu vi.',
          goi_y_2: `Độ dài một cạnh mảnh vườn là a = √${dienTich} = ${canh} (m). Hàng rào bao quanh 4 cạnh có độ dài bằng 4 · ${canh}.`,
          loi_giai: `Độ dài cạnh hình vuông: a = √${dienTich} = ${canh} (m).\nChu vi mảnh vườn (chiều dài hàng rào): 4 · ${canh} = ${chuVi} (m).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(dienTich)], tom_tat: `mảnh đất/sân hình vuông diện tích ${dienTich} m², tính chu vi hàng rào bao quanh (đơn vị m)` },
        };
      },
    },
    {
      id: 'st_nc_abs_hai_buoc', do_kho: 'nang_cao',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4]);
        const b = chon(rng, [2, 3, 4]);
        const u = chon(rng, [3, 5, 7]);
        const c = chon(rng, [-7, -5, -3, -1, 1, 3, 5, 7].filter((v) => Math.abs(v) !== u));
        const d = chon(rng, [-11, -9, -7, -5, 4, 6, 8, 10]);
        const laTru = rng() < 0.4;
        const e = laTru ? d + a * u : a * u + d;
        const x1 = ps(u - c, b);
        const x2 = ps(-u - c, b);
        const cStr = c > 0 ? `+ ${c}` : `− ${Math.abs(c)}`;
        const dStr = d > 0 ? `+ ${d}` : `− ${Math.abs(d)}`;
        const pt = laTru
          ? `${e} − ${a}·|${b}x ${cStr}| = ${d}`
          : `${a}·|${b}x ${cStr}| ${dStr} = ${e}`;
        return {
          de_bai: `Tìm tất cả các giá trị của x (dạng số nguyên hoặc phân số tối giản) biết:\n${pt}\n(Nhập 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${fmtPS(x2)};${fmtPS(x1)}`, dap_an_hien_thi: `x = ${fmtPS(x2)} hoặc x = ${fmtPS(x1)}`,
          goi_y_1: `Bước 1: Chuyển vế và chia cho ${a} để tìm giá trị của |${b}x ${cStr}| trước, rồi mới tách làm 2 trường hợp.`,
          goi_y_2: `Ta rút được |${b}x ${cStr}| = ${u}. Xét 2 TH: ${b}x ${cStr} = ${u} và ${b}x ${cStr} = -${u}.`,
          loi_giai: `Từ phương trình suy ra ${a}·|${b}x ${cStr}| = ${a * u} ⇒ |${b}x ${cStr}| = ${u}.\n• TH1: ${b}x ${cStr} = ${u} ⇒ ${b}x = ${u - c} ⇒ x = ${fmtPS(x1)}.\n• TH2: ${b}x ${cStr} = -${u} ⇒ ${b}x = ${-u - c} ⇒ x = ${fmtPS(x2)}.\nVậy x ∈ {${fmtPS(x2)}; ${fmtPS(x1)}}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_nc_bieu_thuc_can_luy_thua', do_kho: 'nang_cao',
      sinh(rng) {
        const [p1, q1] = chon(rng, [[3, 2], [5, 2], [5, 3], [4, 3], [7, 4], [5, 4]]);
        const coSo = chon(rng, [-2, -3, 2]);
        const mu = chon(rng, [2, 3]);
        const ltVal = Math.pow(coSo, mu);
        const fCan = ps(p1, q1);
        const fAbs = ps(chon(rng, [1, 3, 5]), chon(rng, [2, 3, 4]));
        const r = chon(rng, [3, 4, 5, 6, 7, 8]);
        const kq = congPS(truPS(nhanPS(fCan, ps(ltVal, 1)), fAbs), ps(r, 1));
        const csStr = coSo < 0 ? `(${coSo})` : String(coSo);
        return {
          de_bai: `Tính giá trị biểu thức (rút gọn về số nguyên hoặc phân số tối giản):\n√(${p1 * p1}/${q1 * q1}) · ${csStr}^${mu} − |−${fmtPS(fAbs)}| + √${r * r}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Tính từng thành phần theo thứ tự: căn bậc hai số học √(${p1 * p1}/${q1 * q1}) = ${p1}/${q1}, lũy thừa ${csStr}^${mu}, giá trị tuyệt đối |−${fmtPS(fAbs)}| = ${fmtPS(fAbs)}, và √${r * r}.`,
          goi_y_2: `Thay vào ta có: (${p1}/${q1}) · ${fmtSoAm(ltVal)} − ${fmtPS(fAbs)} + ${r} = ${fmtPS(nhanPS(fCan, ps(ltVal, 1)))} − ${fmtPS(fAbs)} + ${r}.`,
          loi_giai: `Ta có √(${p1 * p1}/${q1 * q1}) = ${p1}/${q1}; ${csStr}^${mu} = ${ltVal}; |−${fmtPS(fAbs)}| = ${fmtPS(fAbs)}; √${r * r} = ${r}.\nBiểu thức = (${p1}/${q1}) · ${fmtSoAm(ltVal)} − ${fmtPS(fAbs)} + ${r} = ${fmtPS(nhanPS(fCan, ps(ltVal, 1)))} − ${fmtPS(fAbs)} + ${r} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_nc_dem_so_nguyen_can', do_kho: 'nang_cao',
      sinh(rng) {
        const A = chon(rng, [10, 12, 15, 18, 20, 27, 30, 38, 45, 52]);
        const B = chon(rng, [20, 28, 35, 42, 50, 60, 75, 88, 105, 118]);
        const ds = [];
        for (let x = -15; x <= 15; x++) {
          const lonHonTrai = x >= 0 ? true : x * x < A;
          const nhoHonPhai = x <= 0 ? true : x * x < B;
          if (lonHonTrai && nhoHonPhai) ds.push(x);
        }
        const lo = ds[0], hi = ds[ds.length - 1];
        const kq = ds.length;
        return {
          de_bai: `Có bao nhiêu số nguyên x thỏa mãn bất đẳng thức:\n−√${A} < x < √${B} ?`,
          svg: '', don_vi: 'số nguyên', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} số nguyên`,
          goi_y_1: `Ước lượng hai số chính phương gần nhất kẹp lấy ${A} và ${B} để tìm phần nguyên của √${A} và √${B} (không quên số 0 và các số nguyên âm!).`,
          goi_y_2: `Vì ${Math.abs(lo)}² = ${lo * lo} < ${A} < ${(Math.abs(lo) + 1) ** 2} và ${hi}² = ${hi * hi} < ${B} < ${(hi + 1) ** 2}, nên x chạy từ ${lo} đến ${hi}. Công thức đếm: (${hi} − (${lo})) + 1.`,
          loi_giai: `Ta có ${Math.abs(lo)} < √${A} < ${Math.abs(lo) + 1} ⇒ ${lo - 1} < −√${A} < ${lo}.\nVà ${hi} < √${B} < ${hi + 1}.\nDo x là số nguyên nên x ∈ {${lo}, ${lo + 1}, …, ${hi}}.\nSố lượng số nguyên x là: ${hi} − (${lo}) + 1 = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'st_tt_abs_hai_ve', do_kho: 'thu_thach',
      sinh(rng) {
        const cap = chon(rng, [
          { a: 3, c: 1 },
          { a: 5, c: 1 },
          { a: 5, c: 3 },
          { a: 4, c: 2 },
        ]);
        const x1 = chon(rng, [2, 3, 4, 5, 6]);
        const x2 = chon(rng, [-5, -4, -3, -2, -1].filter((v) => v !== -x1));
        const b = -((cap.a - cap.c) * x1 + (cap.a + cap.c) * x2) / 2;
        const d = ((cap.a - cap.c) * x1 - (cap.a + cap.c) * x2) / 2;
        const fmtLin = (hs, h) => {
          const s1 = hs === 1 ? 'x' : `${hs}x`;
          if (h === 0) return s1;
          return h > 0 ? `${s1} + ${h}` : `${s1} − ${Math.abs(h)}`;
        };
        const hoiTong = rng() < 0.5;
        const tong = x1 + x2;
        const [lo, hi] = x1 < x2 ? [x1, x2] : [x2, x1];
        if (hoiTong) {
          return {
            de_bai: `Tính TỔNG tất cả các nghiệm x thỏa mãn phương trình:\n|${fmtLin(cap.a, b)}| = |${fmtLin(cap.c, d)}|`,
            svg: '', don_vi: '', kieu_dap_an: 'so',
            dap_an: String(tong), dap_an_hien_thi: String(tong),
            goi_y_1: 'Dùng tính chất |A| = |B| ⇔ A = B HOẶC A = −B. Giải đủ hai trường hợp rồi cộng hai nghiệm lại.',
            goi_y_2: `TH1: ${fmtLin(cap.a, b)} = ${fmtLin(cap.c, d)} ⇒ x₁ = ${x1}. TH2: ${fmtLin(cap.a, b)} = −(${fmtLin(cap.c, d)}) ⇒ x₂ = ${x2}. Tính x₁ + x₂.`,
            loi_giai: `Ta có |${fmtLin(cap.a, b)}| = |${fmtLin(cap.c, d)}| chia làm 2 trường hợp:\n• TH1: ${fmtLin(cap.a, b)} = ${fmtLin(cap.c, d)} ⇒ ${cap.a - cap.c}x = ${d - b} ⇒ x₁ = ${x1}.\n• TH2: ${fmtLin(cap.a, b)} = −(${fmtLin(cap.c, d)}) ⇒ ${cap.a + cap.c}x = ${-d - b} ⇒ x₂ = ${x2}.\nTổng các nghiệm: ${x1} + (${x2}) = ${tong}.`,
            bai_loi_van: false,
          };
        }
        return {
          de_bai: `Tìm tất cả các giá trị của x biết:\n|${fmtLin(cap.a, b)}| = |${fmtLin(cap.c, d)}|\n(Nhập 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${lo};${hi}`, dap_an_hien_thi: `x = ${lo} hoặc x = ${hi}`,
          goi_y_1: 'Dùng tính chất |A| = |B| ⇔ A = B HOẶC A = −B. Nhớ đổi dấu toàn bộ vế phải khi bỏ ngoặc ở trường hợp 2!',
          goi_y_2: `TH1: ${cap.a - cap.c}x = ${d - b} ⇒ x = ${x1}. TH2: ${cap.a + cap.c}x = ${-d - b} ⇒ x = ${x2}.`,
          loi_giai: `Xét 2 trường hợp:\n• TH1: ${fmtLin(cap.a, b)} = ${fmtLin(cap.c, d)} ⇒ ${cap.a - cap.c}x = ${d - b} ⇒ x = ${x1}.\n• TH2: ${fmtLin(cap.a, b)} = −(${fmtLin(cap.c, d)}) ⇒ ${cap.a + cap.c}x = ${-d - b} ⇒ x = ${x2}.\nVậy x ∈ {${lo}; ${hi}}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_tt_gtln_gtnn', do_kho: 'thu_thach',
      sinh(rng) {
        const laMin = rng() < 0.5;
        const r1v = chon(rng, [4, 5, 6, 7, 8, 9]);
        const r2v = chon(rng, [2, 3, 4, 5, 6].filter((v) => v !== r1v));
        const k = randInt(rng, 2, 5);
        const a = randInt(rng, 2, 4);
        const b = randInt(rng, 1, 9);
        if (laMin) {
          const val = r1v - r2v;
          return {
            de_bai: `Tìm GIÁ TRỊ NHỎ NHẤT (GTNN) của biểu thức:\nA = (√${r1v * r1v} − √${r2v * r2v}) + ${k}·|${a}x − ${b}|`,
            svg: '', don_vi: '', kieu_dap_an: 'so',
            dap_an: String(val), dap_an_hien_thi: String(val),
            goi_y_1: `Bước 1: Rút gọn phần căn số học (√${r1v * r1v} − √${r2v * r2v}). Bước 2: Dùng tính chất |${a}x − ${b}| ≥ 0 với mọi x.`,
            goi_y_2: `Ta có √${r1v * r1v} − √${r2v * r2v} = ${r1v} − ${r2v}. Vì ${k}·|${a}x − ${b}| ≥ 0 nên A nhỏ nhất khi phần trị tuyệt đối bằng 0, lúc đó A chỉ còn lại phần căn.`,
            loi_giai: `Rút gọn: √${r1v * r1v} − √${r2v * r2v} = ${r1v} − ${r2v} = ${val}.\nVì |${a}x − ${b}| ≥ 0 với mọi x ∈ ℝ nên ${k}·|${a}x − ${b}| ≥ 0.\nSuy ra A = ${val} + ${k}·|${a}x − ${b}| ≥ ${val}.\nDấu "=" xảy ra khi ${a}x − ${b} = 0 ⇔ x = ${fmtPS(ps(b, a))}. Vậy GTNN của A là ${val}.`,
            bai_loi_van: false,
          };
        }
        const val = r1v + r2v;
        return {
          de_bai: `Tìm GIÁ TRỊ LỚN NHẤT (GTLN) của biểu thức:\nB = (√${r1v * r1v} + √${r2v * r2v}) − ${k}·(x − ${b})²`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(val), dap_an_hien_thi: String(val),
          goi_y_1: `Bước 1: Rút gọn √${r1v * r1v} + √${r2v * r2v}. Bước 2: Vì (x − ${b})² ≥ 0 nên −${k}·(x − ${b})² ≤ 0 với mọi x.`,
          goi_y_2: `Ta có √${r1v * r1v} + √${r2v * r2v} = ${r1v} + ${r2v}. Phần bị trừ đi luôn ≥ 0 nên B lớn nhất khi phần đó bằng 0, lúc đó B chỉ còn lại phần căn.`,
          loi_giai: `Rút gọn: √${r1v * r1v} + √${r2v * r2v} = ${r1v} + ${r2v} = ${val}.\nVì (x − ${b})² ≥ 0 với mọi x nên −${k}·(x − ${b})² ≤ 0.\nSuy ra B = ${val} − ${k}·(x − ${b})² ≤ ${val}.\nDấu "=" xảy ra khi x = ${b}. Vậy GTLN của B là ${val}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'st_tt_bieu_thuc_phuc_hop', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { p: 3, q: 4, r1: 4, a: 1, b: 2, c: 5, d: 4, r2: 2 },
          { p: 2, q: 3, r1: 6, a: 2, b: 3, c: 1, d: 9, r2: 3 },
          { p: 5, q: 6, r1: 3, a: 1, b: 2, c: 3, d: 4, r2: 2 },
          { p: 3, q: 5, r1: 5, a: 1, b: 2, c: 7, d: 4, r2: 2 },
          { p: 4, q: 3, r1: 3, a: 3, b: 2, c: 1, d: 4, r2: 6 },
        ]);
        const t1 = nhanPS(ps(bo.p, bo.q), ps(bo.r1, 1));
        const t2 = ps(bo.a * bo.a, bo.b * bo.b);
        const t3 = nhanPS(ps(bo.c, bo.d), ps(bo.r2, 1));
        const kq = congPS(truPS(t1, t2), t3);
        return {
          de_bai: `Tính giá trị biểu thức sau (dạng phân số tối giản hoặc số nguyên):\nA = (${bo.p}/${bo.q})·√${bo.r1 * bo.r1} − (−${bo.a}/${bo.b})² + |−${bo.c}/${bo.d}|·√${bo.r2 * bo.r2}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Tính lần lượt từng thành phần: khai căn số học (luôn dương), tính bình phương số âm (ra số dương, rồi trừ đi!), và bỏ dấu giá trị tuyệt đối.',
          goi_y_2: `Ta có (${bo.p}/${bo.q})·${bo.r1} = ${fmtPS(t1)}; (−${bo.a}/${bo.b})² = ${fmtPS(t2)}; |−${bo.c}/${bo.d}|·${bo.r2} = ${fmtPS(t3)}. Tính ${fmtPS(t1)} − ${fmtPS(t2)} + ${fmtPS(t3)}.`,
          loi_giai: `√${bo.r1 * bo.r1} = ${bo.r1}; (−${bo.a}/${bo.b})² = ${fmtPS(t2)}; |−${bo.c}/${bo.d}| = ${bo.c}/${bo.d}; √${bo.r2 * bo.r2} = ${bo.r2}.\nA = ${fmtPS(t1)} − ${fmtPS(t2)} + ${fmtPS(t3)} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  goc_song_song: [
    {
      id: 'gss_ke_bu', do_kho: 'co_ban',
      sinh(rng) {
        const g1 = randInt(rng, 25, 150);
        const g2 = 180 - g1;
        const hoiTrai = rng() < 0.5;
        return {
          de_bai: `Cho hai góc kề bù ∠xOz và ∠zOy như hình vẽ. Biết một góc bằng ${hoiTrai ? g2 : g1}°. Tính số đo góc còn lại (?).`,
          svg: svgGocKeBu(g1, hoiTrai), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(hoiTrai ? g1 : g2), dap_an_hien_thi: `${hoiTrai ? g1 : g2}°`,
          goi_y_1: 'Hai góc kề bù có tổng số đo luôn bằng 180°.',
          goi_y_2: `Lấy 180° trừ đi góc đã biết (${hoiTrai ? g2 : g1}°) để tìm góc còn lại.`,
          loi_giai: `Vì ∠xOz và ∠zOy là hai góc kề bù nên ∠xOz + ∠zOy = 180°.\nSuy ra góc cần tìm = 180° − ${hoiTrai ? g2 : g1}° = ${hoiTrai ? g1 : g2}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_doi_dinh', do_kho: 'co_ban',
      sinh(rng) {
        const g = randInt(rng, 30, 80);
        const laKeBu = rng() < 0.45;
        const kq = laKeBu ? 180 - g : g;
        return {
          de_bai: `Hai đường thẳng xx' và yy' cắt nhau tại O (như hình vẽ), biết ∠xOy = ${g}°. Tính số đo góc ${laKeBu ? "∠x'Oy" : "∠x'Oy'"} (dấu ?).`,
          svg: svgGocDoiDinh(g, laKeBu), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: laKeBu
            ? "Quan sát hình: ∠xOy và ∠x'Oy là hai góc kề bù (tổng bằng 180°)."
            : "Quan sát hình: ∠xOy và ∠x'Oy' là hai góc đối đỉnh.",
          goi_y_2: laKeBu
            ? `Vì ∠xOy + ∠x'Oy = 180°, chỉ cần tính 180° − ${g}°.`
            : `Hai góc đối đỉnh thì luôn có số đo bằng nhau (cùng bằng ∠xOy).`,
          loi_giai: laKeBu
            ? `Vì ∠xOy và ∠x'Oy kề bù nên ∠x'Oy = 180° − ∠xOy = 180° − ${g}° = ${kq}°.`
            : `Vì ∠x'Oy' và ∠xOy là hai góc đối đỉnh nên ∠x'Oy' = ∠xOy = ${kq}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_phan_giac', do_kho: 'co_ban',
      sinh(rng) {
        const nua = randInt(rng, 18, 65);
        const tong = nua * 2;
        const bietCon = rng() < 0.5;
        const kq = bietCon ? tong : nua;
        return {
          de_bai: bietCon
            ? `Cho tia Oz là tia phân giác của góc ∠xOy (hình vẽ). Biết ∠xOz = ${nua}°, tính số đo ∠xOy.`
            : `Cho tia Oz là tia phân giác của góc ∠xOy (hình vẽ). Biết ∠xOy = ${tong}°, tính số đo ∠xOz.`,
          svg: svgTiaPhanGiac(tong, bietCon), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Tia phân giác chia một góc thành hai góc bằng nhau (mỗi góc bằng một nửa góc lớn).',
          goi_y_2: bietCon
            ? `Vì Oz là tia phân giác nên ∠xOy = 2 · ∠xOz = 2 · ${nua}°.`
            : `Vì Oz là tia phân giác nên ∠xOz = ∠xOy : 2 = ${tong}° : 2.`,
          loi_giai: bietCon
            ? `Vì Oz là tia phân giác của ∠xOy nên ∠xOy = 2 · ∠xOz = 2 · ${nua}° = ${tong}°.`
            : `Vì Oz là tia phân giác của ∠xOy nên ∠xOz = ∠xOy : 2 = ${tong}° : 2 = ${nua}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_song_song_slt_dv', do_kho: 'van_dung',
      sinh(rng) {
        const gocBiet = randInt(rng, 42, 138);
        const kieu = chon(rng, ['so_le_trong', 'dong_vi', 'trong_cung_phia']);
        const kq = kieu === 'trong_cung_phia' ? 180 - gocBiet : gocBiet;
        const tenKieu = kieu === 'so_le_trong' ? 'so le trong' : (kieu === 'dong_vi' ? 'đồng vị' : 'trong cùng phía');
        return {
          de_bai: `Cho hai đường thẳng song song a // b bị cắt bởi đường thẳng c (như hình vẽ). Góc đánh dấu bằng ${gocBiet}°. Tính số đo góc (?) ở vị trí ${tenKieu} với góc đã biết.`,
          svg: svgHaiDuongSongSong(gocBiet, kieu), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: kieu === 'trong_cung_phia'
            ? 'Khi a // b, hai góc trong cùng phía bù nhau (tổng bằng 180°).'
            : `Khi a // b, hai góc ${tenKieu} luôn bằng nhau.`,
          goi_y_2: kieu === 'trong_cung_phia'
            ? `Ta có góc cần tìm + ${gocBiet}° = 180°. Lấy 180° trừ ${gocBiet}°.`
            : `Vì hai góc ở vị trí ${tenKieu} và a // b nên số đo góc (?) đúng bằng góc đã cho.`,
          loi_giai: kieu === 'trong_cung_phia'
            ? `Vì a // b nên hai góc trong cùng phía bù nhau:\nGóc (?) = 180° − ${gocBiet}° = ${kq}°.`
            : `Vì a // b nên hai góc ${tenKieu} bằng nhau:\nGóc (?) = ${kq}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_song_song_phan_giac', do_kho: 'van_dung',
      sinh(rng) {
        const nua = randInt(rng, 22, 68);
        const gocB = nua * 2;
        const gocA = 180 - gocB;
        return {
          de_bai: `Cho hai đường thẳng song song a // b bị cắt bởi đường thẳng c tại A và B (hình minh hoạ). Biết góc trong tại A bằng ${gocA}°, còn tia Bt là tia phân giác của góc trong cùng phía tại B. Tính số đo một nửa góc tại B do tia phân giác Bt tạo ra.`,
          svg: svgHaiDuongSongSong(gocA, 'phan_giac'), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(nua), dap_an_hien_thi: `${nua}°`,
          goi_y_1: 'Bước 1: Dùng tính chất hai góc trong cùng phía khi a // b (tổng 180°) để tính góc tại B. Bước 2: Chia đôi theo tia phân giác.',
          goi_y_2: `Góc trong cùng phía tại B bằng 180° − ${gocA}° = ${gocB}°. Tia phân giác Bt chia góc này làm đôi: ${gocB}° : 2.`,
          loi_giai: `Vì a // b nên góc trong cùng phía tại B là: 180° − ${gocA}° = ${gocB}°.\nVì Bt là tia phân giác nên mỗi nửa góc bằng: ${gocB}° : 2 = ${nua}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_nc_duong_gay_khuc', do_kho: 'nang_cao',
      sinh(rng) {
        const alpha = randInt(rng, 28, 62);
        const beta = randInt(rng, 26, 60);
        const gocM = alpha + beta;
        const gocTuA = 180 - alpha;
        const kieu = rng() < 0.5 ? 'tim_m' : 'tim_b';
        if (kieu === 'tim_m') {
          return {
            de_bai: `Cho hai đường thẳng song song a // b và đường gãy khúc A − M − B nằm giữa a và b (hình vẽ). Biết góc tạo bởi AM với tia bên phải của a là ${alpha}° và góc tạo bởi BM với tia bên phải của b là ${beta}°. Tính số đo góc ∠AMB.`,
            svg: svgDuongGayKhuc({ lblA: `${alpha}°`, lblM: '?', lblB: `${beta}°` }),
            don_vi: '°', kieu_dap_an: 'goc',
            dap_an: String(gocM), dap_an_hien_thi: `${gocM}°`,
            goi_y_1: 'Kẻ đường thẳng phụ c đi qua M sao cho c // a (suy ra c // b). Đường thẳng c chia ∠AMB thành 2 góc nhỏ.',
            goi_y_2: `Nhờ cặp góc so le trong với c // a và c // b, hai góc nhỏ tại M lần lượt bằng ${alpha}° và ${beta}°. Cộng hai góc đó lại!`,
            loi_giai: `Kẻ tia Mt // a (⇒ Mt // b), chia ∠AMB thành ∠AMt và ∠BMt.\nVì Mt // a nên ∠AMt = ${alpha}° (so le trong).\nVì Mt // b nên ∠BMt = ${beta}° (so le trong).\nVậy ∠AMB = ${alpha}° + ${beta}° = ${gocM}°.`,
            bai_loi_van: false,
          };
        }
        return {
          de_bai: `Cho a // b và đường gãy khúc A − M − B như hình vẽ. Biết góc kề bù (phía bên trái) tại A là ${gocTuA}° và góc ∠AMB = ${gocM}°. Tính số đo góc nhọn tạo bởi BM với đường thẳng b (dấu ?).`,
          svg: svgDuongGayKhuc({ lblA: `180°−${gocTuA}°`, lblM: `${gocM}°`, lblB: '?' }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(beta), dap_an_hien_thi: `${beta}°`,
          goi_y_1: `Bước 1: Tìm góc nhọn phía bên phải tại A bằng tính chất hai góc kề bù (180° − ${gocTuA}°). Bước 2: Kẻ đường phụ qua M song song với a và b.`,
          goi_y_2: `Góc nhọn tại A là 180° − ${gocTuA}° = ${alpha}°. Khi kẻ tia phụ qua M song song với a, ta có ∠AMB = ${alpha}° + góc (?). Lấy ${gocM}° − ${alpha}°.`,
          loi_giai: `Góc nhọn bên phải tại A (kề bù với ${gocTuA}°): 180° − ${gocTuA}° = ${alpha}°.\nKẻ tia Mt // a // b ⇒ ∠AMt = ${alpha}° (so le trong).\nSuy ra ∠BMt = ∠AMB − ∠AMt = ${gocM}° − ${alpha}° = ${beta}°.\nGóc cần tìm tại B bằng ∠BMt = ${beta}° (so le trong).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_nc_bieu_thuc_x', do_kho: 'nang_cao',
      sinh(rng) {
        const xVal = randInt(rng, 14, 30);
        const m = chon(rng, [2, 3, 4]);
        const n = chon(rng, [2, 3, 5]);
        const g0 = randInt(rng, 52, 127);
        const g1 = g0 >= 90 ? g0 + 1 : g0; // bo 90° de hai goc luon khac nhau
        const g2 = 180 - g1;
        const p = g1 - m * xVal;
        const q = g2 - n * xVal;
        const fmtExpr = (hs, h) => h === 0 ? `${hs}x` : (h > 0 ? `${hs}x + ${h}` : `${hs}x − ${Math.abs(h)}`);
        const e1 = `(${fmtExpr(m, p)})°`;
        const e2 = `(${fmtExpr(n, q)})°`;
        const hoiGoc = rng() < 0.5;
        const gocLon = Math.max(g1, g2);
        const kq = hoiGoc ? gocLon : xVal;
        return {
          de_bai: hoiGoc
            ? `Cho hai đường thẳng song song a // b bị cắt bởi cát tuyến c (hình vẽ). Hai góc trong cùng phía có số đo lần lượt là ${e1} và ${e2}. Tính số đo của góc LỚN HƠN trong hai góc đó.`
            : `Cho hai đường thẳng song song a // b bị cắt bởi cát tuyến c (hình vẽ). Hai góc trong cùng phía có số đo lần lượt là ${e1} và ${e2}. Tìm giá trị của x.`,
          svg: svgSongSongDaiSo(e1, e2, 'trong cùng phía'),
          don_vi: hoiGoc ? '°' : '', kieu_dap_an: hoiGoc ? 'goc' : 'so',
          dap_an: String(kq), dap_an_hien_thi: hoiGoc ? `${kq}°` : String(kq),
          goi_y_1: 'Khi a // b, tổng hai góc trong cùng phía luôn bằng 180°. Lập phương trình tổng hai biểu thức bằng 180 để tìm x trước.',
          goi_y_2: `Ta có (${fmtExpr(m, p)}) + (${fmtExpr(n, q)}) = 180 ⇒ ${m + n}x ${p + q >= 0 ? '+ ' + (p + q) : '− ' + Math.abs(p + q)} = 180. Chuyển vế rồi chia cho ${m + n} để tìm x.${hoiGoc ? ' Có x rồi thì thay vào hai biểu thức và so sánh hai góc.' : ''}`,
          loi_giai: `Vì a // b nên hai góc trong cùng phía bù nhau:\n(${fmtExpr(m, p)}) + (${fmtExpr(n, q)}) = 180\n⇒ ${m + n}x = ${180 - (p + q)} ⇒ x = ${xVal}.\nHai góc lần lượt là ${g1}° và ${g2}°.${hoiGoc ? `\nVậy góc lớn hơn là ${gocLon}°.` : ''}`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_nc_ti_so_phan_giac', do_kho: 'nang_cao',
      sinh(rng) {
        const [p, q] = chon(rng, [[2, 3], [4, 5], [1, 4], [2, 7], [3, 7], [5, 7]]);
        const donVi = 180 / (p + q);
        const gocA = p * donVi;
        const gocB = q * donVi;
        // Chon goc chan de chia doi dep
        const gocChia = gocB % 2 === 0 ? gocB : gocA;
        const tenDinh = gocB % 2 === 0 ? 'B' : 'A';
        const kq = gocChia / 2;
        return {
          de_bai: `Cho hai đường thẳng song song a // b bị cắt bởi đường thẳng c tại A và B (hình vẽ). Hai góc trong cùng phía tại A và B có tỉ số ∠A : ∠B = ${p} : ${q}. Kẻ tia phân giác của góc trong tại đỉnh ${tenDinh}. Tính số đo mỗi nửa góc tạo bởi tia phân giác đó.`,
          svg: svgSongSongDaiSo(`∠A (${p} phần)`, `∠B (${q} phần)`, 'trong cùng phía'),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${fmtVN(kq)}°`,
          goi_y_1: `Vì a // b nên ∠A + ∠B = 180°. Chia 180° thành ${p} + ${q} = ${p + q} phần bằng nhau để tìm ∠${tenDinh}, sau đó chia đôi theo tia phân giác.`,
          goi_y_2: `Mỗi phần ứng với 180° : ${p + q} = ${donVi}°. Suy ra ∠${tenDinh} = ${gocChia}°. Chia đôi ${gocChia}° cho 2.`,
          loi_giai: `Vì a // b nên hai góc trong cùng phía bù nhau: ∠A + ∠B = 180°.\nTổng số phần bằng nhau: ${p} + ${q} = ${p + q} (phần), mỗi phần là 180° : ${p + q} = ${donVi}°.\nSuy ra ∠A = ${gocA}°, ∠B = ${gocB}°.\nTia phân giác tại ${tenDinh} chia góc ${gocChia}° thành hai nửa bằng nhau: ${gocChia}° : 2 = ${fmtVN(kq)}°.`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'gss_tt_hai_dinh_gay_khuc', do_kho: 'thu_thach',
      sinh(rng) {
        const gA = randInt(rng, 28, 56);
        const gB = randInt(rng, 26, 54);
        const gM = randInt(rng, Math.max(42, gA + 10), Math.min(84, gA + 48));
        const gN = gM + gB - gA;
        const hoiN = rng() < 0.6;
        const kq = hoiN ? gN : gM;
        return {
          de_bai: hoiN
            ? `Cho hai đường thẳng song song a // b và đường gãy khúc A − M − N − B có 2 đỉnh M, N nằm giữa a và b (hình vẽ). Biết góc nhọn tại A bằng ${gA}°, góc ∠AMN = ${gM}°, góc nhọn tại B bằng ${gB}°. Tính số đo góc ∠MNB (?).`
            : `Cho hai đường thẳng song song a // b và đường gãy khúc A − M − N − B có 2 đỉnh M, N nằm giữa a và b (hình vẽ). Biết góc nhọn tại A bằng ${gA}°, góc ∠MNB = ${gN}°, góc nhọn tại B bằng ${gB}°. Tính số đo góc ∠AMN (?).`,
          svg: svgDuongGayKhuc2Dinh({
            lblA: `${gA}°`,
            lblM: hoiN ? `${gM}°` : '?',
            lblN: hoiN ? '?' : `${gN}°`,
            lblB: `${gB}°`,
          }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Kẻ HAI đường thẳng phụ song song với a và b: một đường đi qua M, một đường đi qua N để tách thành các cặp góc so le trong (tổng góc mở sang trái = tổng góc mở sang phải).',
          goi_y_2: `Ta có quy tắc zíc-zắc: ∠A + ∠MNB = ∠AMN + ∠B, tức ${gA}° + ${hoiN ? '?' : gN + '°'} = ${hoiN ? gM + '°' : '?'} + ${gB}°.`,
          loi_giai: `Kẻ Mx // a // b và Ny // a // b.\n• Qua M: góc trên của ∠AMN bằng ${gA}° (so le trong với góc tại A) ⇒ góc dưới của ∠AMN là ${gM}° − ${gA}° = ${gM - gA}°.\n• Qua N: góc trên của ∠MNB bằng ${gM - gA}° (so le trong), góc dưới của ∠MNB bằng ${gB}° (so le trong với góc tại B).\nDo đó ∠A + ∠MNB = ∠AMN + ∠B ⇒ ${hoiN ? `∠MNB = ${gM}° + ${gB}° − ${gA}° = ${gN}°` : `∠AMN = ${gA}° + ${gN}° − ${gB}° = ${gM}°`}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_tt_dai_so_phan_giac', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { m: 3, p: 12, n: 2, q: 18, x: 30 },
          { m: 4, p: -8, n: 2, q: 20, x: 28 },
          { m: 3, p: 6, n: 5, q: -10, x: 23 },
          { m: 5, p: -16, n: 3, q: 4, x: 24 },
          { m: 2, p: 24, n: 4, q: 12, x: 24 },
          { m: 3, p: -6, n: 3, q: 18, x: 28 },
        ]);
        const gA = bo.m * bo.x + bo.p;
        const gB = bo.n * bo.x + bo.q;
        const kq = gB / 2;
        const fmtE = (hs, h) => h === 0 ? `${hs}x` : (h > 0 ? `${hs}x + ${h}` : `${hs}x − ${Math.abs(h)}`);
        return {
          de_bai: `Cho a // b bị cắt bởi cát tuyến tại A và B (hình vẽ). Hai góc trong cùng phía có số đo ∠A = (${fmtE(bo.m, bo.p)})° và ∠B = (${fmtE(bo.n, bo.q)})°. Kẻ tia Bt là tia phân giác của góc trong tại B. Tính số đo góc tạo bởi tia phân giác Bt và đường thẳng b.`,
          svg: svgSongSongDaiSoPhanGiac({ exprA: `(${fmtE(bo.m, bo.p)})°`, exprB: `(${fmtE(bo.n, bo.q)})°`, askLbl: '?' }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${fmtVN(kq)}°`,
          goi_y_1: 'Bước 1: Vì a // b nên hai góc trong cùng phía có tổng 180°, lập phương trình tìm x. Bước 2: Thay x tính ∠B rồi chia đôi theo tia phân giác Bt.',
          goi_y_2: `(${fmtE(bo.m, bo.p)}) + (${fmtE(bo.n, bo.q)}) = 180 ⇒ ${bo.m + bo.n}x = ${180 - bo.p - bo.q} ⇒ x = ${bo.x}. Suy ra ∠B = ${gB}°, chia 2.`,
          loi_giai: `Vì a // b nên ∠A + ∠B = 180°:\n(${fmtE(bo.m, bo.p)}) + (${fmtE(bo.n, bo.q)}) = 180\n⇒ ${bo.m + bo.n}x = ${180 - bo.p - bo.q} ⇒ x = ${bo.x}.\nThay x = ${bo.x} vào ∠B: ∠B = ${bo.n}·${bo.x} ${bo.q >= 0 ? '+ ' + bo.q : '− ' + Math.abs(bo.q)} = ${gB}°.\nVì Bt là tia phân giác của ∠B nên góc cần tìm là: ${gB}° : 2 = ${fmtVN(kq)}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'gss_tt_hai_phan_giac_song_song', do_kho: 'thu_thach',
      sinh(rng) {
        const k = chon(rng, [10, 14, 18, 22, 26, 30, 34, 38]);
        const gA = 90 + k;
        const gB = 90 - k;
        const hoiB = rng() < 0.5;
        const kq = hoiB ? gB / 2 : gA / 2;
        return {
          de_bai: `Cho a // b bị cắt bởi cát tuyến tại A và B (hình vẽ). Hai góc trong cùng phía thỏa mãn ∠A − ∠B = ${2 * k}°. Kẻ hai tia phân giác AI của ∠A và BI của ∠B cắt nhau tại I. Tính số đo góc ${hoiB ? '∠IBA' : '∠IAB'}.`,
          svg: svgHaiPhanGiacSongSong({ lblDiff: `∠A − ∠B = ${2 * k}°`, askLbl: `${hoiB ? '∠IBA' : '∠IAB'} = ?` }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: `Kết hợp ∠A + ∠B = 180° (trong cùng phía) và ∠A − ∠B = ${2 * k}° theo bài toán tổng – hiệu để tìm ∠A và ∠B, rồi chia đôi theo tia phân giác.`,
          goi_y_2: `∠A = (180° + ${2 * k}°) : 2 = ${gA}° và ∠B = 180° − ${gA}° = ${gB}°. Chia đôi góc ${hoiB ? '∠B' : '∠A'}.`,
          loi_giai: `Vì a // b nên ∠A + ∠B = 180°. Kết hợp ∠A − ∠B = ${2 * k}°:\n∠A = (180° + ${2 * k}°) : 2 = ${gA}°; ∠B = ${gA}° − ${2 * k}° = ${gB}°.\nVì ${hoiB ? 'BI là phân giác ∠B nên ∠IBA = ' + gB + '° : 2' : 'AI là phân giác ∠A nên ∠IAB = ' + gA + '° : 2'} = ${kq}°.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  tam_giac: [
    {
      id: 'tg_tong_ba_goc', do_kho: 'co_ban',
      sinh(rng) {
        const gA = randInt(rng, 35, 85);
        const gB = randInt(rng, 35, 130 - gA);
        const gC = 180 - gA - gB;
        return {
          de_bai: `Cho tam giác ABC (như hình vẽ) có ∠A = ${gA}° và ∠B = ${gB}°. Tính số đo góc C.`,
          svg: svgTamGiac({ lblA: `${gA}°`, lblB: `${gB}°`, lblC: '?' }), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Tổng số đo ba góc trong một tam giác luôn bằng 180°.',
          goi_y_2: `Ta có ∠C = 180° − (∠A + ∠B) = 180° − (${gA}° + ${gB}°) = 180° − ${gA + gB}°.`,
          loi_giai: `Áp dụng định lý tổng ba góc của tam giác ABC:\n∠A + ∠B + ∠C = 180°\n⇒ ∠C = 180° − ${gA}° − ${gB}° = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_vuong', do_kho: 'co_ban',
      sinh(rng) {
        const gA = randInt(rng, 20, 72);
        const gC = 90 - gA;
        return {
          de_bai: `Cho tam giác ABC vuông tại B (như hình vẽ), biết góc nhọn ∠A = ${gA}°. Tính số đo góc nhọn còn lại ∠C.`,
          svg: svgTamGiac({ lblA: `${gA}°`, lblB: '90°', lblC: '?', vuongA: true }), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Trong một tam giác vuông, hai góc nhọn phụ nhau (tổng số đo bằng 90°).',
          goi_y_2: `Vì ∠B = 90° nên ∠A + ∠C = 90°. Hãy tính 90° − ${gA}°.`,
          loi_giai: `Trong tam giác ABC vuông tại B:\n∠A + ∠C = 90° ⇒ ∠C = 90° − ${gA}° = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_can_cb', do_kho: 'co_ban',
      sinh(rng) {
        const day = randInt(rng, 32, 76);
        const dinh = 180 - 2 * day;
        const hoiDay = rng() < 0.5;
        const kq = hoiDay ? day : dinh;
        return {
          de_bai: hoiDay
            ? `Cho tam giác ABC cân tại A (AB = AC, như hình vẽ), biết góc ở đỉnh ∠A = ${dinh}°. Tính số đo góc ở đáy ∠C.`
            : `Cho tam giác ABC cân tại A (AB = AC, như hình vẽ), biết góc ở đáy ∠B = ${day}°. Tính số đo góc ở đỉnh ∠A.`,
          svg: svgTamGiac({ lblA: hoiDay ? `${dinh}°` : '?', lblB: hoiDay ? '' : `${day}°`, lblC: hoiDay ? '?' : '', canA: true }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Trong tam giác cân tại A, hai góc ở đáy bằng nhau (∠B = ∠C) và tổng ba góc là 180°.',
          goi_y_2: hoiDay
            ? `Tổng hai góc ở đáy là 180° − ${dinh}° = ${180 - dinh}°. Vì ∠B = ∠C nên chia đôi số này.`
            : `Vì ∠C = ∠B = ${day}° nên tổng hai góc đáy là 2 · ${day}° = ${2 * day}°. Lấy 180° trừ đi ${2 * day}°.`,
          loi_giai: hoiDay
            ? `Vì ΔABC cân tại A nên ∠B = ∠C = (180° − ∠A) / 2 = (180° − ${dinh}°) / 2 = ${day}°.`
            : `Vì ΔABC cân tại A nên ∠C = ∠B = ${day}°.\nSuy ra ∠A = 180° − 2 · ${day}° = ${dinh}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_goc_ngoai', do_kho: 'van_dung',
      sinh(rng) {
        const gA = randInt(rng, 32, 78);
        const gB = randInt(rng, 32, 75);
        const ngoai = gA + gB;
        const hoiNgoai = rng() < 0.5;
        const kq = hoiNgoai ? ngoai : gA;
        return {
          de_bai: hoiNgoai
            ? `Cho tam giác ABC có ∠A = ${gA}°, ∠B = ${gB}°. Tính số đo góc ngoài ∠ACx tại đỉnh C (như hình vẽ).`
            : `Cho tam giác ABC có góc ngoài tại đỉnh C là ∠ACx = ${ngoai}° và góc trong ∠B = ${gB}° (như hình vẽ). Tính số đo góc ∠A.`,
          svg: svgTamGiac({ lblA: hoiNgoai ? `${gA}°` : '?', lblB: `${gB}°`, lblC: '', gocNgoaiC: hoiNgoai ? '?' : `${ngoai}°` }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Định lý góc ngoài tam giác: mỗi góc ngoài của tam giác bằng tổng hai góc trong không kề với nó (∠ACx = ∠A + ∠B).',
          goi_y_2: hoiNgoai
            ? `Thay số vào công thức: ∠ACx = ${gA}° + ${gB}°.`
            : `Từ ∠ACx = ∠A + ∠B suy ra ∠A = ∠ACx − ∠B = ${ngoai}° − ${gB}°.`,
          loi_giai: hoiNgoai
            ? `Theo tính chất góc ngoài tam giác: ∠ACx = ∠A + ∠B = ${gA}° + ${gB}° = ${ngoai}°.`
            : `Theo tính chất góc ngoài tam giác: ∠ACx = ∠A + ∠B ⇒ ∠A = ${ngoai}° − ${gB}° = ${gA}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_bang_nhau', do_kho: 'van_dung',
      sinh(rng) {
        const gA = randInt(rng, 40, 80);
        const gB = randInt(rng, 35, 125 - gA);
        const gC = 180 - gA - gB;
        return {
          de_bai: `Cho hai tam giác bằng nhau ΔABC = ΔDEF (như hình vẽ). Biết ∠A = ${gA}° và ∠B = ${gB}°. Tính số đo góc ∠F.`,
          svg: svgHaiTamGiac(gA, gB, '?'), don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Hai tam giác bằng nhau ΔABC = ΔDEF có các góc tương ứng bằng nhau: ∠F tương ứng với ∠C.',
          goi_y_2: `Tính ∠C trong ΔABC bằng tổng ba góc: ∠C = 180° − (${gA}° + ${gB}°). Sau đó suy ra ∠F = ∠C.`,
          loi_giai: `Trong ΔABC: ∠C = 180° − ∠A − ∠B = 180° − ${gA}° − ${gB}° = ${gC}°.\nVì ΔABC = ΔDEF nên hai góc tương ứng bằng nhau: ∠F = ∠C = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_nc_phan_giac_goc_i', do_kho: 'nang_cao',
      sinh(rng) {
        const gA = chon(rng, [40, 48, 56, 64, 72, 80, 88, 96]);
        const gB = chon(rng, [36, 44, 52, 60, 68].filter((v) => gA + v <= 152));
        const gC = 180 - gA - gB;
        const gocI = 90 + gA / 2;
        const hoiI = rng() < 0.55;
        const kq = hoiI ? gocI : gA;
        return {
          de_bai: hoiI
            ? `Cho tam giác ABC có ∠A = ${gA}° (hình vẽ). Hai tia phân giác trong của góc ∠B và góc ∠C cắt nhau tại điểm I. Tính số đo góc ∠BIC.`
            : `Cho tam giác ABC có hai tia phân giác trong của góc ∠B và góc ∠C cắt nhau tại I (hình vẽ). Biết ∠BIC = ${gocI}°. Tính số đo góc ∠A.`,
          svg: svgTamGiacPhanGiacI({ lblA: hoiI ? `${gA}°` : '?', lblB: 'B/2', lblC: 'C/2', lblI: hoiI ? '?' : `${gocI}°` }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Tính tổng ∠B + ∠C = 180° − ∠A, sau đó suy ra tổng hai nửa góc (∠IBC + ∠ICB) = (∠B + ∠C)/2, rồi áp dụng tổng 3 góc trong ΔBIC.',
          goi_y_2: hoiI
            ? `Trong ΔABC: ∠B + ∠C = 180° − ${gA}° = ${180 - gA}°. Suy ra ∠IBC + ∠ICB = ${180 - gA}° : 2 = ${(180 - gA) / 2}°. Từ đó ∠BIC = 180° − ${(180 - gA) / 2}°.`
            : `Trong ΔBIC: ∠IBC + ∠ICB = 180° − ${gocI}° = ${180 - gocI}°. Suy ra ∠B + ∠C = 2 · ${180 - gocI}° = ${2 * (180 - gocI)}°. Từ đó ∠A = 180° − (∠B + ∠C).`,
          loi_giai: hoiI
            ? `Trong ΔABC: ∠B + ∠C = 180° − ∠A = 180° − ${gA}° = ${180 - gA}°.\nVì BI, CI là các tia phân giác nên ∠IBC + ∠ICB = (∠B + ∠C)/2 = ${(180 - gA) / 2}°.\nTrong ΔBIC: ∠BIC = 180° − ${(180 - gA) / 2}° = ${gocI}°.`
            : `Trong ΔBIC: ∠IBC + ∠ICB = 180° − ${gocI}° = ${180 - gocI}°.\nDo BI, CI là các tia phân giác nên ∠B + ∠C = 2 · ${180 - gocI}° = ${2 * (180 - gocI)}°.\nTrong ΔABC: ∠A = 180° − ${2 * (180 - gocI)}° = ${gA}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_nc_can_goc_ngoai_phan_giac', do_kho: 'nang_cao',
      sinh(rng) {
        const day = chon(rng, [44, 48, 52, 56, 60, 64, 68, 72]);
        const extC = 180 - day;
        const nuaB = day / 2;
        const gocBDC = 180 - nuaB - day;
        const gocADB = nuaB + day;
        const hoiBDC = rng() < 0.5;
        const kq = hoiBDC ? gocBDC : gocADB;
        const tenGoc = hoiBDC ? '∠BDC' : '∠ADB';
        return {
          de_bai: `Cho tam giác ABC cân tại A (AB = AC, hình vẽ). Biết góc ngoài tại đỉnh C là ∠ACx = ${extC}°. Tia phân giác của góc ∠B cắt cạnh AC tại D. Tính số đo góc ${tenGoc}.`,
          svg: svgTamGiacCanPhanGiac({ extC, askLbl: `${tenGoc} = ?` }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: `Bước 1: Dùng hai góc kề bù tại C để tìm góc đáy ∠ACB (cũng bằng ∠ABC vì ΔABC cân tại A). Bước 2: Chia đôi ∠ABC để tìm ∠CBD, rồi xét ΔBDC.`,
          goi_y_2: `∠ACB = 180° − ${extC}° = ${day}° ⇒ ∠ABC = ${day}° ⇒ ∠CBD = ${day}° : 2 = ${nuaB}°. ${hoiBDC ? `Trong ΔBDC: ∠BDC = 180° − ${nuaB}° − ${day}°.` : `∠ADB là góc ngoài tại D của ΔBDC nên ∠ADB = ∠CBD + ∠C = ${nuaB}° + ${day}°.`}`,
          loi_giai: `Vì ∠ACB và ∠ACx kề bù nên ∠ACB = 180° − ${extC}° = ${day}°.\nVì ΔABC cân tại A nên ∠ABC = ∠ACB = ${day}°.\nTia BD là phân giác ∠ABC nên ∠CBD = ${day}° : 2 = ${nuaB}°.\n${hoiBDC ? `Trong ΔBDC: ∠BDC = 180° − ${nuaB}° − ${day}° = ${gocBDC}°.` : `∠ADB là góc ngoài của ΔBDC nên ∠ADB = ∠CBD + ∠ACB = ${nuaB}° + ${day}° = ${gocADB}°.`}`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_nc_hai_tg_dai_so', do_kho: 'nang_cao',
      sinh(rng) {
        const gA = chon(rng, [40, 45, 50, 55, 60, 65, 70]);
        const conLai = 180 - gA;
        const xVal = randInt(rng, 10, 22);
        const m = chon(rng, [2, 3]);
        const n = chon(rng, [2, 3, 4]);
        const gB = randInt(rng, 35, conLai - 35);
        const gC = conLai - gB;
        const p = gB - m * xVal;
        const q = gC - n * xVal;
        const fmtE = (hs, h) => h === 0 ? `${hs}x` : (h > 0 ? `${hs}x + ${h}` : `${hs}x − ${Math.abs(h)}`);
        return {
          de_bai: `Cho hai tam giác bằng nhau ΔABC = ΔDEF (hình vẽ). Biết ∠A = ${gA}°, ∠E = (${fmtE(m, p)})° và ∠F = (${fmtE(n, q)})°. Tính số đo góc ∠C.`,
          svg: svgHaiTamGiac(gA, '?', `(${fmtE(n, q)})°`),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gC), dap_an_hien_thi: `${gC}°`,
          goi_y_1: 'Vì ΔABC = ΔDEF nên ∠B = ∠E và ∠C = ∠F. Thay vào định lý tổng ba góc của ΔABC = 180° để lập phương trình tìm x trước.',
          goi_y_2: `Ta có ${gA} + (${fmtE(m, p)}) + (${fmtE(n, q)}) = 180 ⇒ ${m + n}x = ${180 - gA - p - q} ⇒ x = ${xVal}. Thay x = ${xVal} vào ∠F = (${fmtE(n, q)})° để ra ∠C.`,
          loi_giai: `Vì ΔABC = ΔDEF nên ∠B = ∠E = (${fmtE(m, p)})° và ∠C = ∠F = (${fmtE(n, q)})°.\nTổng 3 góc ΔABC = 180°:\n${gA} + (${fmtE(m, p)}) + (${fmtE(n, q)}) = 180\n⇒ ${m + n}x = ${180 - gA - p - q} ⇒ x = ${xVal}.\nVậy ∠C = ∠F = ${n}·${xVal} ${q >= 0 ? '+ ' + q : '− ' + Math.abs(q)} = ${gC}°.`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'tg_tt_can_duong_cao_phan_giac', do_kho: 'thu_thach',
      sinh(rng) {
        const gA = chon(rng, [28, 32, 36, 40, 44, 48, 52]);
        const gC = (180 - gA) / 2;
        const gHBC = 90 - gC;
        const gDBC = gC / 2;
        const kq = gDBC - gHBC;
        return {
          de_bai: `Cho tam giác ABC cân tại A có góc ở đỉnh ∠A = ${gA}° (hình vẽ). Kẻ đường cao BH vuông góc với AC (H ∈ AC) và tia phân giác BD của góc ∠ABC (D ∈ AC). Tính số đo góc ∠HBD.`,
          svg: svgTamGiacCanDuongCaoPhanGiac({ gocA: gA }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(kq), dap_an_hien_thi: `${kq}°`,
          goi_y_1: 'Bước 1: Tính hai góc ở đáy ∠B = ∠C = (180° − ∠A)/2. Bước 2: Tính ∠DBC (phân giác) và ∠HBC (trong tam giác vuông BHC), rồi trừ hai góc cho nhau.',
          goi_y_2: `∠B = ∠C = ${gC}°. Suy ra ∠DBC = ${gC}°/2 = ${gDBC}° và trong ΔBHC vuông tại H có ∠HBC = 90° − ${gC}° = ${gHBC}°. Tính ∠HBD = ∠DBC − ∠HBC.`,
          loi_giai: `Vì ΔABC cân tại A nên ∠ABC = ∠C = (180° − ${gA}°) : 2 = ${gC}°.\nVì BD là tia phân giác ∠ABC nên ∠DBC = ${gC}° : 2 = ${gDBC}°.\nTrong ΔBHC vuông tại H: ∠HBC = 90° − ∠C = 90° − ${gC}° = ${gHBC}°.\nVì ${gHBC}° < ${gDBC}° nên tia BH nằm giữa BC và BD:\n∠HBD = ∠DBC − ∠HBC = ${gDBC}° − ${gHBC}° = ${kq}°.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_tt_hai_tg_chung_canh', do_kho: 'thu_thach',
      sinh(rng) {
        if (rng() < 0.5) {
          const alpha = randInt(rng, 26, 48);
          const gB = randInt(rng, 78, 112);
          const gACB = 180 - alpha - gB;
          const gBCD = 2 * gACB;
          return {
            de_bai: `Cho tứ giác ABCD ghép từ hai tam giác chung cạnh AC (hình vẽ), biết AB = AD và CB = CD. Cho ∠BAD = ${2 * alpha}° và ∠ABC = ${gB}°. Tính số đo góc ∠BCD.`,
            svg: svgHaiTamGiacChungCanh({ mode: 'canh_dieu', lblTop: `∠BAD = ${2 * alpha}°`, lblMid: `∠B = ${gB}°`, lblAsk: '∠BCD = ?' }),
            don_vi: '°', kieu_dap_an: 'goc',
            dap_an: String(gBCD), dap_an_hien_thi: `${gBCD}°`,
            goi_y_1: 'Chứng minh ΔABC = ΔADC theo trường hợp cạnh – cạnh – cạnh (c.c.c) để suy ra AC là tia phân giác của cả ∠BAD và ∠BCD.',
            goi_y_2: `Từ ΔABC = ΔADC ⇒ ∠BAC = ∠BAD : 2 = ${alpha}°. Trong ΔABC tính ∠ACB = 180° − ${alpha}° − ${gB}° = ${gACB}°, rồi nhân đôi để ra ∠BCD.`,
            loi_giai: `Xét ΔABC và ΔADC có AB = AD, CB = CD, AC chung ⇒ ΔABC = ΔADC (c.c.c).\nSuy ra ∠BAC = ∠DAC = ∠BAD : 2 = ${alpha}° và ∠ACB = ∠ACD.\nTrong ΔABC: ∠ACB = 180° − ${alpha}° − ${gB}° = ${gACB}°.\nVậy ∠BCD = 2 · ∠ACB = 2 · ${gACB}° = ${gBCD}°.`,
            bai_loi_van: false,
          };
        }
        const xVal = randInt(rng, 4, 9);
        const p = randInt(rng, 1, 5);
        const q = p + xVal;
        const r = randInt(rng, 1, xVal - 1);
        const ac = 2 * xVal + p;
        const bc = 3 * xVal - r;
        const ab = Math.max(Math.abs(bc - ac) + 3, Math.min(ac + bc - 3, randInt(rng, 10, 18)));
        const chuVi = ab + ac + bc;
        return {
          de_bai: `Cho hai tam giác ΔABC và ΔBAD ghép chung cạnh AB = ${ab} cm (hình vẽ), biết AC = BD và ∠CAB = ∠DBA. Cho độ dài AC = 2x + ${p} (cm), BD = x + ${q} (cm) và BC = 3x − ${r} (cm). Tính chu vi của tam giác ΔABD (cm).`,
          svg: svgHaiTamGiacChungCanh({ mode: 'chung_day', lblTop: `AC = 2x+${p}`, lblMid: `AB = ${ab} cm`, lblAsk: `BD = x+${q}` }),
          don_vi: 'cm', kieu_dap_an: 'so',
          dap_an: String(chuVi), dap_an_hien_thi: `${chuVi} cm`,
          goi_y_1: 'Bước 1: Cho AC = BD để tìm x. Bước 2: Chứng minh ΔABC = ΔBAD (c.g.c) để suy ra AD = BC, rồi cộng 3 cạnh của ΔABD.',
          goi_y_2: `Từ 2x + ${p} = x + ${q} ⇒ x = ${xVal} ⇒ BD = ${ac} cm và AD = BC = 3·${xVal} − ${r} = ${bc} cm. Cộng AB + BD + AD.`,
          loi_giai: `Vì AC = BD nên 2x + ${p} = x + ${q} ⇒ x = ${xVal}.\nSuy ra AC = BD = ${ac} cm và BC = 3·${xVal} − ${r} = ${bc} cm.\nXét ΔABC và ΔBAD có AB chung, ∠CAB = ∠DBA, AC = BD ⇒ ΔABC = ΔBAD (c.g.c) ⇒ AD = BC = ${bc} cm.\nChu vi ΔABD = AB + BD + AD = ${ab} + ${ac} + ${bc} = ${chuVi} (cm).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tg_tt_can_kep', do_kho: 'thu_thach',
      sinh(rng) {
        const k = chon(rng, [12, 14, 16, 18, 20, 22, 24, 26]);
        const gA = 2 * k;
        const gC = 90 - k;
        const gDBC = 180 - 2 * gC;
        const gABD = gC - gDBC;
        return {
          de_bai: `Cho tam giác ABC cân tại A có góc ở đỉnh ∠A = ${gA}° (hình vẽ). Lấy điểm D trên cạnh AC sao cho BD = BC. Tính số đo góc ∠ABD.`,
          svg: svgTamGiacCanKep({ gocA: gA }),
          don_vi: '°', kieu_dap_an: 'goc',
          dap_an: String(gABD), dap_an_hien_thi: `${gABD}°`,
          goi_y_1: 'Bài toán có HAI tam giác cân nối tiếp nhau: ΔABC cân tại A (tính được ∠ABC và ∠C) và ΔBDC cân tại B (tính được ∠BDC rồi ∠DBC).',
          goi_y_2: `∠ABC = ∠C = (180° − ${gA}°)/2 = ${gC}°. Vì BD = BC nên ∠BDC = ∠C = ${gC}° ⇒ ∠DBC = 180° − 2·${gC}° = ${gDBC}°. Lấy ∠ABC − ∠DBC.`,
          loi_giai: `Vì ΔABC cân tại A nên ∠ABC = ∠C = (180° − ${gA}°) : 2 = ${gC}°.\nVì BD = BC nên ΔBDC cân tại B ⇒ ∠BDC = ∠C = ${gC}°.\nTrong ΔBDC: ∠DBC = 180° − 2 · ${gC}° = ${gDBC}°.\nVậy ∠ABD = ∠ABC − ∠DBC = ${gC}° − ${gDBC}° = ${gABD}°.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  thong_ke: [
    {
      id: 'tk_quat_tron_cb', do_kho: 'co_ban',
      sinh(rng) {
        const p1 = chon(rng, [20, 25, 30, 35]);
        const p2 = chon(rng, [15, 20, 25, 30]);
        const p3 = chon(rng, [10, 15, 20]);
        const p4 = 100 - p1 - p2 - p3;
        const hoiPct = rng() < 0.5;
        const tong = chon(rng, [40, 60, 80, 100, 120, 200]);
        const muc = [
          { ten: 'Bóng đá', pct: p1, an: false },
          { ten: 'Bơi lội', pct: p2, an: false },
          { ten: 'Cầu lông', pct: p3, an: false },
          { ten: 'Cờ vua', pct: p4, an: hoiPct },
        ];
        if (hoiPct) {
          return {
            de_bai: `Biểu đồ hình quạt tròn biểu diễn tỉ lệ học sinh yêu thích các môn thể thao của khối 7. Hỏi môn Cờ vua chiếm bao nhiêu phần trăm?`,
            svg: svgBieuDoQuatTron(muc), don_vi: '%', kieu_dap_an: 'phan_tram',
            dap_an: String(p4), dap_an_hien_thi: `${p4}%`,
            goi_y_1: 'Tổng tỉ lệ phần trăm của tất cả các hình quạt trong một hình tròn luôn bằng 100%.',
            goi_y_2: `Tổng 3 môn đã biết là ${p1}% + ${p2}% + ${p3}% = ${p1 + p2 + p3}%. Lấy 100% trừ đi tổng này.`,
            loi_giai: `Tỉ lệ môn Cờ vua là: 100% − (${p1}% + ${p2}% + ${p3}%) = 100% − ${p1 + p2 + p3}% = ${p4}%.`,
            bai_loi_van: false,
          };
        }
        const soHs = (tong * p1) / 100;
        return {
          de_bai: `Biểu đồ hình quạt tròn biểu diễn sở thích thể thao của ${tong} học sinh khối 7. Hỏi có bao nhiêu học sinh thích môn Bóng đá?`,
          svg: svgBieuDoQuatTron(muc), don_vi: 'học sinh', kieu_dap_an: 'so',
          dap_an: String(soHs), dap_an_hien_thi: `${soHs} học sinh`,
          goi_y_1: `Đọc tỉ lệ phần trăm của môn Bóng đá trên biểu đồ (${p1}%), rồi nhân với tổng số ${tong} học sinh.`,
          goi_y_2: `Số học sinh thích Bóng đá = ${tong} · ${p1}/100.`,
          loi_giai: `Theo biểu đồ, Bóng đá chiếm ${p1}%.\nSố học sinh thích Bóng đá: ${tong} · ${p1}% = ${soHs} (học sinh).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_cot_cb', do_kho: 'co_ban',
      sinh(rng) {
        const v1 = randInt(rng, 12, 28);
        const v2 = randInt(rng, 18, 36);
        const v3 = randInt(rng, 10, 26);
        const v4 = randInt(rng, 15, 34);
        const muc = [
          { ten: '7A', gt: v1 },
          { ten: '7B', gt: v2 },
          { ten: '7C', gt: v3 },
          { ten: '7D', gt: v4 },
        ];
        const maxV = Math.max(v1, v2, v3, v4);
        const minV = Math.min(v1, v2, v3, v4);
        const laTong = rng() < 0.5;
        const kq = laTong ? v1 + v2 + v3 + v4 : maxV - minV;
        return {
          de_bai: laTong
            ? `Biểu đồ cột thống kê số quyển sách quyên góp của 4 lớp khối 7. Tính tổng số quyển sách cả 4 lớp đã quyên góp.`
            : `Biểu đồ cột thống kê số quyển sách quyên góp của 4 lớp khối 7. Hỏi lớp quyên góp nhiều nhất hơn lớp quyên góp ít nhất bao nhiêu quyển?`,
          svg: svgBieuDoCot(muc, 'quyển'), don_vi: 'quyển', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} quyển`,
          goi_y_1: laTong ? 'Cộng số liệu ghi trên đỉnh cả 4 cột.' : 'Tìm cột cao nhất (lớn nhất) và cột thấp nhất (nhỏ nhất), sau đó lấy hiệu.',
          goi_y_2: laTong ? `Tính tổng ${v1} + ${v2} + ${v3} + ${v4}.` : `Cột cao nhất là ${maxV}, cột thấp nhất là ${minV}. Tính ${maxV} − ${minV}.`,
          loi_giai: laTong
            ? `Tổng số quyển sách: ${v1} + ${v2} + ${v3} + ${v4} = ${kq} (quyển).`
            : `Lớp nhiều nhất: ${maxV} quyển; lớp ít nhất: ${minV} quyển.\nChênh lệch: ${maxV} − ${minV} = ${kq} (quyển).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_quat_tron_vd', do_kho: 'van_dung',
      sinh(rng) {
        const p1 = chon(rng, [35, 40, 45]);
        const p2 = chon(rng, [20, 25]);
        const p3 = chon(rng, [15, 20]);
        const p4 = 100 - p1 - p2 - p3;
        const tong = chon(rng, [80, 100, 120, 160, 200]);
        const muc = [
          { ten: 'Toán', pct: p1, an: false },
          { ten: 'Anh', pct: p2, an: false },
          { ten: 'Văn', pct: p3, an: false },
          { ten: 'Khoa học', pct: p4, an: false },
        ];
        const hieu = (tong * (p1 - p3)) / 100;
        return {
          de_bai: `Biểu đồ hình quạt tròn cho biết tỉ lệ chọn câu lạc bộ của ${tong} học sinh. Hỏi số học sinh chọn CLB Toán nhiều hơn số học sinh chọn CLB Văn bao nhiêu em?`,
          svg: svgBieuDoQuatTron(muc), don_vi: 'học sinh', kieu_dap_an: 'so',
          dap_an: String(hieu), dap_an_hien_thi: `${hieu} học sinh`,
          goi_y_1: `Có thể tính hiệu tỉ lệ phần trăm giữa Toán (${p1}%) và Văn (${p3}%) trước, rồi nhân với tổng ${tong} học sinh.`,
          goi_y_2: `Toán hơn Văn là ${p1}% − ${p3}% = ${p1 - p3}%. Lấy ${tong} · ${p1 - p3}/100.`,
          loi_giai: `Tỉ lệ CLB Toán nhiều hơn CLB Văn: ${p1}% − ${p3}% = ${p1 - p3}%.\nSố học sinh chênh lệch: ${tong} · ${p1 - p3}% = ${hieu} (học sinh).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_cot_phan_tram', do_kho: 'van_dung',
      sinh(rng) {
        const bo = chon(rng, [
          [10, 15, 15, 10], // tong 50
          [12, 18, 20, 30], // tong 80 -> 20/80 = 25%
          [15, 25, 35, 25], // tong 100
          [20, 10, 30, 20], // tong 80 -> 20/80 = 25%
        ]);
        const tong = bo.reduce((a, b) => a + b, 0);
        const muc = [
          { ten: 'Tốt', gt: bo[0] },
          { ten: 'Khá', gt: bo[1] },
          { ten: 'Đạt', gt: bo[2] },
          { ten: 'Chưa đạt', gt: bo[3] },
        ];
        const pct = (bo[0] * 100) / tong;
        return {
          de_bai: `Biểu đồ cột biểu diễn kết quả xếp loại học lực của một khối lớp. Tính tỉ số phần trăm số học sinh xếp loại Tốt so với tổng số học sinh của khối.`,
          svg: svgBieuDoCot(muc, 'học sinh'), don_vi: '%', kieu_dap_an: 'phan_tram',
          dap_an: String(pct), dap_an_hien_thi: `${pct}%`,
          goi_y_1: 'Bước 1: Cộng cả 4 cột để tìm tổng số học sinh. Bước 2: Lấy số học sinh loại Tốt chia cho tổng rồi nhân 100%.',
          goi_y_2: `Tổng số học sinh là ${bo.join(' + ')} = ${tong}. Tính (${bo[0]} / ${tong}) · 100%.`,
          loi_giai: `Tổng số học sinh: ${bo.join(' + ')} = ${tong}.\nTỉ lệ loại Tốt: (${bo[0]} : ${tong}) · 100% = ${pct}%.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_nc_quat_tron_nguoc', do_kho: 'nang_cao',
      sinh(rng) {
        const bo = chon(rng, [
          { p1: 40, p2: 25, p3: 20, p4: 15, tong: 120 },
          { p1: 45, p2: 25, p3: 15, p4: 15, tong: 160 },
          { p1: 35, p2: 20, p3: 25, p4: 20, tong: 200 },
          { p1: 40, p2: 20, p3: 15, p4: 25, tong: 140 },
          { p1: 35, p2: 15, p3: 30, p4: 20, tong: 180 },
        ]);
        const hieu = (bo.tong * (bo.p1 - bo.p2)) / 100;
        const soNhom4 = (bo.tong * bo.p4) / 100;
        const muc = [
          { ten: 'Toán', pct: bo.p1, an: false },
          { ten: 'Anh', pct: bo.p2, an: false },
          { ten: 'Văn', pct: bo.p3, an: false },
          { ten: 'Tin học', pct: bo.p4, an: true },
        ];
        return {
          de_bai: `Biểu đồ hình quạt tròn cho biết tỉ lệ học sinh đăng ký 4 câu lạc bộ (chưa biết tổng số học sinh và tỉ lệ CLB Tin học đang bị ẩn). Biết số học sinh đăng ký CLB Toán nhiều hơn CLB Anh đúng ${hieu} học sinh. Hỏi có bao nhiêu học sinh đăng ký CLB Tin học?`,
          svg: svgBieuDoQuatTron(muc), don_vi: 'học sinh', kieu_dap_an: 'so',
          dap_an: String(soNhom4), dap_an_hien_thi: `${soNhom4} học sinh`,
          goi_y_1: `Bước 1: Tìm hiệu phần trăm giữa Toán (${bo.p1}%) và Anh (${bo.p2}%), từ đó tính tổng số học sinh. Bước 2: Tìm tỉ lệ % của Tin học (100% trừ 3 môn kia). Bước 3: Tính số học sinh Tin học.`,
          goi_y_2: `Toán hơn Anh ${bo.p1 - bo.p2}% ứng với ${hieu} em ⇒ Tổng số học sinh = ${hieu} : ${bo.p1 - bo.p2}% = ${bo.tong} em. Tin học chiếm 100% − ${bo.p1 + bo.p2 + bo.p3}% = ${bo.p4}%.`,
          loi_giai: `Hiệu tỉ lệ Toán và Anh: ${bo.p1}% − ${bo.p2}% = ${bo.p1 - bo.p2}%.\nTổng số học sinh cả khối: ${hieu} : ${bo.p1 - bo.p2}% = ${bo.tong} (học sinh).\nTỉ lệ CLB Tin học: 100% − (${bo.p1}% + ${bo.p2}% + ${bo.p3}%) = ${bo.p4}%.\nSố học sinh CLB Tin học: ${bo.tong} · ${bo.p4}% = ${soNhom4} (học sinh).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_nc_cot_thay_doi_ti_le', do_kho: 'nang_cao',
      sinh(rng) {
        // Nhom 2, 3, 4 khong doi (tong = other), can them x ban vao nhom 1 de nhom 1 dat dung target% tong so moi!
        const bo = chon(rng, [
          { v1: 12, v2: 18, v3: 15, v4: 15, target: 40 }, // other=48 = 60% => T_new=80, v1_new=32 => x=20
          { v1: 14, v2: 20, v3: 16, v4: 14, target: 50 }, // other=50 = 50% => T_new=100, v1_new=50 => x=36
          { v1: 10, v2: 12, v3: 14, v4: 10, target: 40 }, // other=36 = 60% => T_new=60, v1_new=24 => x=14
          { v1: 15, v2: 12, v3: 10, v4: 14, target: 50 }, // other=36 = 50% => T_new=72, v1_new=36 => x=21
          { v1: 16, v2: 15, v3: 12, v4: 15, target: 40 }, // other=42 = 60% => T_new=70, v1_new=28 => x=12
        ]);
        const other = bo.v2 + bo.v3 + bo.v4;
        const tongMoi = (other * 100) / (100 - bo.target);
        const v1Moi = tongMoi - other;
        const canThem = v1Moi - bo.v1;
        const muc = [
          { ten: 'Cờ vua', gt: bo.v1 },
          { ten: 'Bơi lội', gt: bo.v2 },
          { ten: 'Bóng đá', gt: bo.v3 },
          { ten: 'Cầu lông', gt: bo.v4 },
        ];
        return {
          de_bai: `Biểu đồ cột thống kê số học sinh tham gia 4 CLB thể thao. Hỏi cần tuyển thêm bao nhiêu học sinh mới vào riêng CLB Cờ vua (3 CLB kia giữ nguyên) để số học sinh CLB Cờ vua chiếm đúng ${bo.target}% tổng số học sinh của cả 4 CLB lúc đó?`,
          svg: svgBieuDoCot(muc, 'học sinh'), don_vi: 'học sinh', kieu_dap_an: 'so',
          dap_an: String(canThem), dap_an_hien_thi: `${canThem} học sinh`,
          goi_y_1: `Chú ý đại lượng KHÔNG ĐỔI: tổng số học sinh của 3 CLB còn lại (${bo.v2} + ${bo.v3} + ${bo.v4} = ${other} em) ứng với (100% − ${bo.target}%) = ${100 - bo.target}% tổng số mới!`,
          goi_y_2: `Tổng số học sinh mới của cả 4 CLB là ${other} : ${100 - bo.target}% = ${tongMoi} học sinh. Khi đó Cờ vua cần có ${tongMoi} − ${other} = ${v1Moi} học sinh. Lấy ${v1Moi} − ${bo.v1}.`,
          loi_giai: `Tổng số học sinh 3 CLB không đổi: ${bo.v2} + ${bo.v3} + ${bo.v4} = ${other} (học sinh), chiếm 100% − ${bo.target}% = ${100 - bo.target}% tổng mới.\nTổng số học sinh mới của cả 4 CLB: ${other} : ${100 - bo.target}% = ${tongMoi} (học sinh).\nSố học sinh CLB Cờ vua lúc sau: ${tongMoi} − ${other} = ${v1Moi} (học sinh).\nSố học sinh cần tuyển thêm: ${v1Moi} − ${bo.v1} = ${canThem} (học sinh).`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'tk_tt_quat_tron_hieu_them', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { p1: 35, p2: 25, p3: 25, p4: 15, N: 160, add: 40 },
          { p1: 40, p2: 25, p3: 20, p4: 15, N: 200, add: 50 },
          { p1: 30, p2: 15, p3: 35, p4: 20, N: 120, add: 30 },
          { p1: 45, p2: 25, p3: 20, p4: 10, N: 200, add: 50 },
          { p1: 35, p2: 20, p3: 30, p4: 15, N: 200, add: 50 },
          { p1: 25, p2: 15, p3: 40, p4: 20, N: 160, add: 40 },
        ]);
        const hieuPct = bo.p1 - bo.p2;
        const D = (bo.N * hieuPct) / 100;
        const n1 = (bo.N * bo.p1) / 100;
        const n1Moi = n1 + bo.add;
        const nTongMoi = bo.N + bo.add;
        const pctMoi = (n1Moi * 100) / nTongMoi;
        const muc = [
          { ten: 'Toán', pct: bo.p1 },
          { ten: 'Tin học', pct: bo.p2 },
          { ten: 'Tiếng Anh', pct: bo.p3 },
          { ten: 'Khoa học', pct: bo.p4 },
        ];
        return {
          de_bai: `Biểu đồ hình quạt tròn cho biết tỉ lệ học sinh đăng ký 4 câu lạc bộ. Biết số học sinh đăng ký CLB Toán nhiều hơn CLB Tin học là ${D} học sinh. Sau đó có thêm ${bo.add} học sinh mới đăng ký vào riêng CLB Toán (các CLB khác giữ nguyên). Hỏi lúc sau CLB Toán chiếm bao nhiêu phần trăm (%) tổng số học sinh của cả 4 CLB?`,
          svg: svgBieuDoQuatTron(muc), don_vi: '%', kieu_dap_an: 'phan_tram',
          dap_an: String(pctMoi), dap_an_hien_thi: `${pctMoi}%`,
          goi_y_1: `Bước 1: Dùng hiệu tỉ lệ (${bo.p1}% − ${bo.p2}% = ${hieuPct}%) ứng với ${D} học sinh để tìm tổng số học sinh ban đầu N và số bạn ở CLB Toán. Bước 2: Cộng thêm ${bo.add} vào CẢ CLB Toán lẫn tổng số học sinh!`,
          goi_y_2: `Tổng ban đầu N = ${D} : ${hieuPct}% = ${bo.N} bạn ⇒ Toán có ${n1} bạn. Lúc sau Toán có ${n1Moi} bạn trên tổng ${nTongMoi} bạn. Tính (${n1Moi} / ${nTongMoi}) × 100%.`,
          loi_giai: `Hiệu tỉ lệ giữa Toán và Tin học: ${bo.p1}% − ${bo.p2}% = ${hieuPct}% (ứng với ${D} học sinh).\nTổng số học sinh ban đầu: ${D} : ${hieuPct}% = ${bo.N} (học sinh).\nSố học sinh CLB Toán ban đầu: ${bo.N} · ${bo.p1}% = ${n1} (học sinh).\nSau khi thêm ${bo.add} bạn vào CLB Toán: Toán có ${n1} + ${bo.add} = ${n1Moi} (bạn), tổng 4 CLB là ${bo.N} + ${bo.add} = ${nTongMoi} (bạn).\nTỉ lệ mới của CLB Toán: (${n1Moi} : ${nTongMoi}) · 100% = ${pctMoi}%.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tk_tt_cot_an_trung_binh', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { v1: 40, v2: 55, v3: 45, tb: 50 }, // v4 = 60, tang 50% so voi Q1
          { v1: 50, v2: 65, v3: 55, tb: 60 }, // v4 = 70, tang 40%
          { v1: 80, v2: 95, v3: 85, tb: 90 }, // v4 = 100, tang 25%
          { v1: 60, v2: 70, v3: 80, tb: 75 }, // v4 = 90, tang 50%
          { v1: 50, v2: 40, v3: 70, tb: 60 }, // v4 = 80, tang 60%
          { v1: 40, v2: 60, v3: 52, tb: 56 }, // v4 = 72, tang 80%
        ]);
        const v4 = 4 * bo.tb - bo.v1 - bo.v2 - bo.v3;
        const pctTang = ((v4 - bo.v1) * 100) / bo.v1;
        const muc = [
          { ten: 'Quý 1', gt: bo.v1 },
          { ten: 'Quý 2', gt: bo.v2 },
          { ten: 'Quý 3', gt: bo.v3 },
          { ten: 'Quý 4', gt: v4, an: true },
        ];
        return {
          de_bai: `Biểu đồ cột thống kê số sản phẩm bán được trong 4 quý (Quý 4 đang bị che "?"). Biết trung bình cộng số sản phẩm của cả 4 quý là ${bo.tb} sản phẩm. Hỏi số sản phẩm bán được ở Quý 4 tăng bao nhiêu phần trăm (%) so với Quý 1?`,
          svg: svgBieuDoCotAn(muc, 'sản phẩm'), don_vi: '%', kieu_dap_an: 'phan_tram',
          dap_an: String(pctTang), dap_an_hien_thi: `${pctTang}%`,
          goi_y_1: `Bước 1: Tổng cả 4 quý = 4 × ${bo.tb}, từ đó trừ 3 quý đầu để tìm Quý 4. Bước 2: Tính % tăng so với Quý 1 bằng công thức ((Quý 4 − Quý 1) / Quý 1) × 100%.`,
          goi_y_2: `Tổng 4 quý = ${4 * bo.tb} ⇒ Quý 4 = ${4 * bo.tb} − (${bo.v1} + ${bo.v2} + ${bo.v3}) = ${v4}. Tính ((${v4} − ${bo.v1}) / ${bo.v1}) × 100%.`,
          loi_giai: `Tổng số sản phẩm cả 4 quý: 4 · ${bo.tb} = ${4 * bo.tb}.\nSố sản phẩm Quý 4: ${4 * bo.tb} − (${bo.v1} + ${bo.v2} + ${bo.v3}) = ${v4}.\nTỉ lệ tăng của Quý 4 so với Quý 1: ((${v4} − ${bo.v1}) / ${bo.v1}) · 100% = (${v4 - bo.v1} / ${bo.v1}) · 100% = ${pctTang}%.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  ti_le: [
    {
      id: 'tl_ti_le_thuc', do_kho: 'co_ban',
      sinh(rng) {
        const k = chon(rng, [-4, -3, -2, 2, 3, 4, 5]);
        const a = chon(rng, [2, 3, 4, 5, 7]);
        const b = chon(rng, [3, 4, 5, 6, 8].filter((x) => x !== a));
        // Ve phai la phan so toi gian tu/mau; mau ve trai gap |k| lan nen x = tu · |k|
        const g = gcdNum(a, b);
        const tu = (k < 0 ? -a : a) / g;
        const mau = b / g;
        const mauTrai = mau * Math.abs(k);
        const xVal = tu * Math.abs(k);
        return {
          de_bai: `Tìm x trong tỉ lệ thức:\nx / ${mauTrai} = ${tu} / ${mau}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(xVal), dap_an_hien_thi: String(xVal),
          goi_y_1: 'Trong tỉ lệ thức a/b = c/d, tích chéo bằng nhau: a · d = b · c.',
          goi_y_2: `Nhân chéo để rút x = (${mauTrai} · ${fmtSoAm(tu)}) : ${mau}.`,
          loi_giai: `Từ tỉ lệ thức ta có: x = (${mauTrai} · ${fmtSoAm(tu)}) : ${mau} = ${xVal}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tl_thuan_cb', do_kho: 'co_ban',
      sinh(rng) {
        const donGia = chon(rng, [8, 12, 15, 18, 25]);
        const n1 = randInt(rng, 3, 6);
        const n2 = randInt(rng, 7, 12);
        const t1 = donGia * n1;
        const t2 = donGia * n2;
        return {
          de_bai: `Mua ${n1} quyển vở cùng loại hết ${t1} nghìn đồng. Hỏi mua ${n2} quyển vở như thế hết bao nhiêu nghìn đồng?`,
          svg: '', don_vi: 'nghìn đồng', kieu_dap_an: 'so',
          dap_an: String(t2), dap_an_hien_thi: `${t2} nghìn đồng`,
          goi_y_1: 'Số tiền và số quyển vở là hai đại lượng tỉ lệ thuận. Tìm giá 1 quyển vở trước.',
          goi_y_2: `Giá 1 quyển vở là ${t1} : ${n1} = ${donGia} nghìn đồng. Lấy ${donGia} nhân với ${n2}.`,
          loi_giai: `Giá tiền 1 quyển vở: ${t1} : ${n1} = ${donGia} (nghìn đồng).\nMua ${n2} quyển hết: ${donGia} · ${n2} = ${t2} (nghìn đồng).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(n1), String(t1), String(n2)], tom_tat: `${n1} món giá ${t1} nghìn đồng, hỏi ${n2} món cùng loại giá bao nhiêu nghìn đồng` },
        };
      },
    },
    {
      id: 'tl_day_ti_so', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4, 5]);
        const b = chon(rng, [3, 5, 7].filter((v) => v !== a));
        const k = randInt(rng, 2, 8);
        const x = a * k, y = b * k;
        const tong = x + y;
        return {
          de_bai: `Tìm số x biết hai số x, y thỏa mãn:\nx/${a} = y/${b} và x + y = ${tong}`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(x), dap_an_hien_thi: String(x),
          goi_y_1: 'Áp dụng tính chất của dãy tỉ số bằng nhau: x/a = y/b = (x + y) / (a + b).',
          goi_y_2: `Ta có x/${a} = (x + y) / (${a} + ${b}) = ${tong} / ${a + b} = ${k}. Suy ra x = ${a} · ${k}.`,
          loi_giai: `Áp dụng tính chất dãy tỉ số bằng nhau:\nx/${a} = y/${b} = (x + y)/(${a} + ${b}) = ${tong}/${a + b} = ${k}.\nSuy ra x = ${a} · ${k} = ${x} (và y = ${y}).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tl_nghich_vd', do_kho: 'van_dung',
      sinh(rng) {
        const bo = chon(rng, [[4, 15, 6, 10], [6, 12, 9, 8], [5, 12, 6, 10], [8, 9, 12, 6], [3, 20, 5, 12]]);
        const [ng1, ngay1, ng2, ngay2] = bo;
        return {
          de_bai: `Để hoàn thành một công việc, ${ng1} công nhân (năng suất như nhau) làm trong ${ngay1} ngày. Hỏi nếu có ${ng2} công nhân cùng năng suất đó thì hoàn thành công việc trong bao nhiêu ngày?`,
          svg: '', don_vi: 'ngày', kieu_dap_an: 'so',
          dap_an: String(ngay2), dap_an_hien_thi: `${ngay2} ngày`,
          goi_y_1: 'Số công nhân và số ngày hoàn thành là hai đại lượng tỉ lệ NGHỊCH (tích số công nhân × số ngày không đổi).',
          goi_y_2: `Ta có ${ng1} · ${ngay1} = ${ng2} · x. Tính tích ${ng1 * ngay1} rồi chia cho ${ng2}.`,
          loi_giai: `Vì số công nhân và số ngày tỉ lệ nghịch nên:\n${ng1} · ${ngay1} = ${ng2} · x ⇒ x = ${ng1 * ngay1} : ${ng2} = ${ngay2} (ngày).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(ng1), String(ngay1), String(ng2)], tom_tat: `${ng1} người/máy xong trong ${ngay1} ngày, hỏi ${ng2} người/máy xong trong bao nhiêu ngày` },
        };
      },
    },
    {
      id: 'tl_nc_day_ba_ti_so', do_kho: 'nang_cao',
      sinh(rng) {
        const [a, b, c] = chon(rng, [[2, 3, 5], [3, 4, 5], [2, 5, 7], [3, 5, 8], [4, 5, 7]]);
        const m = chon(rng, [2, 3]);
        const n = chon(rng, [1, 2]);
        const p = 1;
        const k = chon(rng, [-4, -3, -2, 2, 3, 4, 5, 6]);
        const mau = m * a + n * b - p * c;
        const S = k * mau;
        const x = a * k, y = b * k, z = c * k;
        const tong = x + y + z;
        const nStr = n === 1 ? 'y' : `${n}y`;
        return {
          de_bai: `Cho ba số x, y, z thỏa mãn dãy tỉ số bằng nhau:\nx/${a} = y/${b} = z/${c} và ${m}x + ${nStr} − z = ${S}.\nTính tổng x + y + z.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(tong), dap_an_hien_thi: String(tong),
          goi_y_1: `Biến đổi dãy tỉ số thành (${m}x)/${m * a} = (${nStr})/${n * b} = z/${c}, rồi áp dụng tính chất dãy tỉ số bằng nhau cho biểu thức ${m}x + ${nStr} − z.`,
          goi_y_2: `Ta có tỉ số chung k = (${m}x + ${nStr} − z) / (${m * a} + ${n * b} − ${c}) = ${S} / ${mau} = ${k}. Suy ra x + y + z = (${a} + ${b} + ${c}) · ${k}.`,
          loi_giai: `Áp dụng tính chất dãy tỉ số bằng nhau:\nx/${a} = y/${b} = z/${c} = (${m}x + ${nStr} − z)/(${m * a} + ${n * b} − ${c}) = ${S}/${mau} = ${k}.\nSuy ra x = ${x}, y = ${y}, z = ${z}.\nVậy x + y + z = ${x} + ${y} + ${z} = ${tong}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tl_nc_chia_ti_le_nghich', do_kho: 'nang_cao',
      sinh(rng) {
        const [a, b, c] = chon(rng, [[2, 3, 4], [2, 3, 6], [3, 4, 6], [2, 4, 5], [2, 5, 10]]);
        const bcnn = (a * b / gcdNum(a, b));
        const L = (bcnn * c) / gcdNum(bcnn, c);
        const w1 = L / a, w2 = L / b, w3 = L / c;
        const k = randInt(rng, 3, 10);
        const p1 = w1 * k, p2 = w2 * k, p3 = w3 * k;
        const S = p1 + p2 + p3;
        const lonNhat = Math.max(p1, p2, p3);
        const nhoNhat = Math.min(p1, p2, p3);
        const hoiHieu = rng() < 0.5;
        const kq = hoiHieu ? lonNhat - nhoNhat : lonNhat;
        return {
          de_bai: hoiHieu
            ? `Chia số ${S} thành ba phần tỉ lệ NGHỊCH với ${a}; ${b}; ${c}. Tính hiệu giữa phần lớn nhất và phần nhỏ nhất.`
            : `Chia số ${S} thành ba phần tỉ lệ NGHỊCH với ${a}; ${b}; ${c}. Tìm giá trị của phần lớn nhất.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: `Ba phần x, y, z tỉ lệ nghịch với ${a}, ${b}, ${c} nghĩa là ${a}x = ${b}y = ${c}z. Chia cả ba tích cho BCNN(${a}, ${b}, ${c}) = ${L} để đưa về dãy tỉ số bằng nhau.`,
          goi_y_2: `Ta được x/${w1} = y/${w2} = z/${w3} = ${S} / (${w1} + ${w2} + ${w3}) = ${S}/${w1 + w2 + w3} = ${k}. Suy ra 3 phần là ${p1}, ${p2}, ${p3}.`,
          loi_giai: `Gọi 3 phần là x, y, z ⇒ ${a}x = ${b}y = ${c}z. Chia cho ${L}:\nx/${w1} = y/${w2} = z/${w3} = (x + y + z)/(${w1} + ${w2} + ${w3}) = ${S}/${w1 + w2 + w3} = ${k}.\nBa phần lần lượt là ${p1}; ${p2}; ${p3}.\n${hoiHieu ? `Hiệu phần lớn nhất và nhỏ nhất: ${lonNhat} − ${nhoNhat} = ${kq}.` : `Phần lớn nhất là ${lonNhat}.`}`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'tl_tt_bac_cau_ba_ti_so', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { a: 2, b: 3, c: 4, d: 5, p: 2, q: 1, r: 1 },
          { a: 3, b: 4, c: 6, d: 5, p: 1, q: 2, r: 1 },
          { a: 2, b: 5, c: 2, d: 3, p: 3, q: 1, r: 1 },
          { a: 3, b: 2, c: 3, d: 4, p: 2, q: 1, r: 1 },
          { a: 5, b: 4, c: 2, d: 3, p: 1, q: 2, r: 1 },
        ]);
        const L = (bo.b * bo.c) / gcdNum(bo.b, bo.c);
        const a1 = bo.a * (L / bo.b);
        const b1 = L;
        const c1 = bo.d * (L / bo.c);
        const k = randInt(rng, 2, 5);
        const xVal = a1 * k, yVal = b1 * k, zVal = c1 * k;
        const mau = bo.p * a1 + bo.q * b1 - bo.r * c1;
        const K = mau * k;
        const tong = xVal + yVal + zVal;
        const pTxt = bo.p === 1 ? 'x' : `${bo.p}x`;
        const qTxt = bo.q === 1 ? 'y' : `${bo.q}y`;
        const rTxt = bo.r === 1 ? 'z' : `${bo.r}z`;
        return {
          de_bai: `Tìm tổng x + y + z biết:\nx/${bo.a} = y/${bo.b}, y/${bo.c} = z/${bo.d} và ${pTxt} + ${qTxt} − ${rTxt} = ${K}.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(tong), dap_an_hien_thi: String(tong),
          goi_y_1: `Bước 1: Quy đổi bắc cầu để gộp hai tỉ lệ thức về cùng một mẫu số của y (dùng BCNN(${bo.b}, ${bo.c}) = ${L}). Bước 2: Áp dụng tính chất dãy tỉ số bằng nhau.`,
          goi_y_2: `Ta có x/${a1} = y/${b1} = z/${c1} = (${pTxt} + ${qTxt} − ${rTxt}) / (${bo.p}·${a1} + ${bo.q}·${b1} − ${bo.r}·${c1}) = ${K}/${mau} = ${k}. Suy ra x + y + z = (${a1} + ${b1} + ${c1})·${k}.`,
          loi_giai: `Quy đổi về chung mẫu của y (BCNN(${bo.b}, ${bo.c}) = ${L}):\nx/${bo.a} = y/${bo.b} ⇒ x/${a1} = y/${b1}; và y/${bo.c} = z/${bo.d} ⇒ y/${b1} = z/${c1}.\nÁp dụng tính chất dãy tỉ số bằng nhau:\nx/${a1} = y/${b1} = z/${c1} = (${pTxt} + ${qTxt} − ${rTxt})/(${bo.p}·${a1} + ${bo.q}·${b1} − ${bo.r}·${c1}) = ${K}/${mau} = ${k}.\nSuy ra x = ${xVal}, y = ${yVal}, z = ${zVal} ⇒ x + y + z = ${tong}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'tl_tt_ba_doi_nghich_hieu', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { t1: 2, t2: 3, t3: 6 },
          { t1: 3, t2: 4, t3: 6 },
          { t1: 2, t2: 4, t3: 5 },
          { t1: 3, t2: 5, t3: 6 },
          { t1: 4, t2: 6, t3: 8 },
        ]);
        const l12 = (bo.t1 * bo.t2) / gcdNum(bo.t1, bo.t2);
        const L = (l12 * bo.t3) / gcdNum(l12, bo.t3);
        const w1 = L / bo.t1, w2 = L / bo.t2, w3 = L / bo.t3;
        const k = randInt(rng, 2, 5);
        const D = (w1 + w2 - w3) * k;
        const tong = (w1 + w2 + w3) * k;
        return {
          de_bai: `Ba đội máy cày (các máy có cùng năng suất) cày ba cánh đồng cùng diện tích. Đội 1 hoàn thành trong ${bo.t1} ngày, đội 2 trong ${bo.t2} ngày, đội 3 trong ${bo.t3} ngày. Biết tổng số máy của đội 1 và đội 2 nhiều hơn số máy của đội 3 là ${D} máy. Tính tổng số máy của cả 3 đội.`,
          svg: '', don_vi: 'máy', kieu_dap_an: 'so',
          dap_an: String(tong), dap_an_hien_thi: `${tong} máy`,
          goi_y_1: `Số máy và số ngày hoàn thành là hai đại lượng tỉ lệ NGHỊCH: ${bo.t1}x = ${bo.t2}y = ${bo.t3}z. Chia cho BCNN(${bo.t1}, ${bo.t2}, ${bo.t3}) = ${L} để lập dãy tỉ số bằng nhau.`,
          goi_y_2: `Ta có x/${w1} = y/${w2} = z/${w3} = (x + y − z)/(${w1} + ${w2} − ${w3}) = ${D}/${w1 + w2 - w3} = ${k}. Tính tổng (x + y + z) = (${w1} + ${w2} + ${w3})·${k}.`,
          loi_giai: `Gọi số máy 3 đội là x, y, z. Do tỉ lệ nghịch với thời gian:\n${bo.t1}x = ${bo.t2}y = ${bo.t3}z ⇒ x/${w1} = y/${w2} = z/${w3}.\nÁp dụng dãy tỉ số bằng nhau:\nx/${w1} = y/${w2} = z/${w3} = (x + y − z)/(${w1} + ${w2} − ${w3}) = ${D}/${w1 + w2 - w3} = ${k}.\nTổng số máy cả 3 đội: (${w1} + ${w2} + ${w3}) · ${k} = ${tong} (máy).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(bo.t1), String(bo.t2), String(bo.t3), String(D)], tom_tat: `3 đội máy cày làm xong trong ${bo.t1}, ${bo.t2}, ${bo.t3} ngày (tỉ lệ nghịch), đội 1+2 nhiều hơn đội 3 là ${D} máy, tính tổng số máy 3 đội` },
        };
      },
    },
  ],

  da_thuc: [
    {
      id: 'dt_gia_tri', do_kho: 'co_ban',
      sinh(rng) {
        const a = chon(rng, [-2, 1, 2, 3]);
        const b = chon(rng, [-5, -3, -2, 2, 3, 4]);
        const c = randInt(rng, -7, 9);
        const x = chon(rng, [-3, -2, -1, 2, 3]);
        const kq = a * x * x + b * x + c;
        const aStr = a === 1 ? 'x²' : `${a}x²`;
        const bStr = b > 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
        const cStr = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
        return {
          de_bai: `Tính giá trị của đa thức P(x) = ${aStr} ${bStr}${cStr} tại x = ${x}.`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: `Thay x = ${x} vào từng hạng tử của P(x), chú ý (${x})² luôn là số không âm.`,
          goi_y_2: `P(${x}) = ${a}·(${x})² + ${fmtSoAm(b)}·(${x}) + ${fmtSoAm(c)} = ${a * x * x} + ${fmtSoAm(b * x)} + ${fmtSoAm(c)}.`,
          loi_giai: `Thay x = ${x}:\nP(${x}) = ${a}·${x * x} + ${fmtSoAm(b * x)} + ${fmtSoAm(c)} = ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_bac_he_so', do_kho: 'co_ban',
      sinh(rng) {
        const bac = chon(rng, [3, 4, 5]);
        const hsCao = chon(rng, [-7, -5, -3, 2, 4, 6, 8]);
        const hsGiua = chon(rng, [-4, 3, 5, 9]);
        const hsTuDo = chon(rng, [-9, -6, -2, 3, 7, 11]);
        const hoi = chon(rng, ['bac', 'cao_nhat', 'tu_do']);
        const kq = hoi === 'bac' ? bac : (hoi === 'cao_nhat' ? hsCao : hsTuDo);
        const cauHoi = hoi === 'bac' ? 'bậc' : (hoi === 'cao_nhat' ? 'hệ số cao nhất' : 'hệ số tự do');
        return {
          de_bai: `Cho đa thức một biến Q(x) = ${hsGiua}x² ${hsCao > 0 ? '+ ' + hsCao : '− ' + Math.abs(hsCao)}x^${bac} ${hsTuDo > 0 ? '+ ' + hsTuDo : '− ' + Math.abs(hsTuDo)}.\nTìm ${cauHoi} của Q(x).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: 'Sắp xếp Q(x) theo số mũ giảm dần của x trước khi xác định bậc, hệ số cao nhất và hệ số tự do.',
          goi_y_2: `Hạng tử có số mũ lớn nhất là ${hsCao}x^${bac} (chú ý cả dấu đứng trước hệ số). Hạng tử không chứa x là ${hsTuDo}.`,
          loi_giai: `Sắp xếp giảm dần: Q(x) = ${hsCao}x^${bac} ${hsGiua > 0 ? '+ ' + hsGiua : '− ' + Math.abs(hsGiua)}x² ${hsTuDo > 0 ? '+ ' + hsTuDo : '− ' + Math.abs(hsTuDo)}.\nVậy ${cauHoi} của Q(x) là ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_thu_gon_bac', do_kho: 'van_dung',
      sinh(rng) {
        const k = randInt(rng, 2, 6);
        const b = chon(rng, [-5, -3, 2, 4, 7]);
        const c = randInt(rng, -8, 9) || 3;
        // k x^3 + b x^2 - k x^3 + c => thu gon con b x^2 + c (bac 2, he so cao nhat b)
        const hoiBac = rng() < 0.5;
        const kq = hoiBac ? 2 : b;
        return {
          de_bai: `Thu gọn đa thức A(x) = ${k}x³ ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)}x² − ${k}x³ ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)}, rồi tìm ${hoiBac ? 'bậc' : 'hệ số cao nhất'} của A(x).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: 'PHẢI thu gọn các hạng tử đồng dạng trước! Kiểm tra xem hạng tử bậc 3 có triệt tiêu nhau không.',
          goi_y_2: `Ta có ${k}x³ − ${k}x³ = 0, nên A(x) chỉ còn ${b}x² ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)}.`,
          loi_giai: `Thu gọn: A(x) = (${k} − ${k})x³ ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)}x² ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)} = ${b}x² ${c > 0 ? '+ ' + c : '− ' + Math.abs(c)}.\nVậy ${hoiBac ? 'bậc' : 'hệ số cao nhất'} của A(x) là ${kq}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_nghiem_bac_nhat', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [2, 3, 4, 5, -2, -3]);
        const b = chon(rng, [-10, -8, -6, -4, -3, 3, 4, 6, 8, 9, 10]);
        const nghiem = ps(-b, a);
        return {
          de_bai: `Tìm nghiệm của đa thức bậc nhất F(x) = ${a}x ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)} (dạng số nguyên hoặc phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(nghiem), dap_an_hien_thi: fmtPS(nghiem),
          goi_y_1: 'Nghiệm của đa thức F(x) là giá trị của x sao cho F(x) = 0.',
          goi_y_2: `Giải phương trình ${a}x ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)} = 0 ⇒ ${a}x = ${-b}. Chia hai vế cho ${a} và rút gọn.`,
          loi_giai: `Cho F(x) = 0 ⇒ ${a}x ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)} = 0 ⇒ ${a}x = ${-b} ⇒ x = ${fmtPS(nghiem)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_nc_tim_he_so_m', do_kho: 'nang_cao',
      sinh(rng) {
        const a = chon(rng, [-3, -2, 2, 3]);
        const x0 = chon(rng, [-3, -2, 2, 3]);
        const m = chon(rng, [-7, -5, -4, -3, 2, 3, 5, 6, 7]);
        const c = -(a * x0 * x0 + m * x0);
        const x1 = chon(rng, [-2, -1, 1, 2].filter((v) => v !== x0));
        const valX1 = a * x1 * x1 + m * x1 + c;
        const hoiGiaTri = rng() < 0.5;
        const kq = hoiGiaTri ? valX1 : m;
        const cStr = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
        return {
          de_bai: hoiGiaTri
            ? `Cho đa thức P(x) = ${a}x² + m·x${cStr}. Biết x = ${x0} là một nghiệm của P(x). Hãy tìm m rồi tính giá trị P(${x1}).`
            : `Cho đa thức P(x) = ${a}x² + m·x${cStr}. Tìm hệ số m biết x = ${x0} là một nghiệm của đa thức P(x).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: String(kq),
          goi_y_1: `Vì x = ${x0} là nghiệm của P(x) nên P(${x0}) = 0. Thay x = ${x0} vào đa thức để lập phương trình tìm m.`,
          goi_y_2: `P(${x0}) = ${a}·(${x0})² + m·(${x0})${cStr} = 0 ⇒ ${a * x0 * x0 + c} + (${x0})m = 0. Con giải tiếp để tìm m.${hoiGiaTri ? ` Có m rồi thì thay m và x = ${x1} vào P(x).` : ''}`,
          loi_giai: `Vì x = ${x0} là nghiệm nên P(${x0}) = 0:\n${a}·${x0 * x0} + ${x0}·m${cStr} = 0 ⇒ ${x0}·m = ${-(a * x0 * x0 + c)} ⇒ m = ${m}.${hoiGiaTri ? `\nKhi đó P(${x1}) = ${a}·(${x1})² + ${fmtSoAm(m)}·(${x1})${cStr} = ${valX1}.` : ''}`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_nc_nghiem_bac_hai_rut_gon', do_kho: 'nang_cao',
      sinh(rng) {
        const r = chon(rng, [2, 3, 4, 5]);
        const k = chon(rng, [2, 3, 4]);
        const d = chon(rng, [1, 2, 3]);
        const b = chon(rng, [-5, -3, 2, 4, 7]);
        const e = randInt(rng, -6, 8);
        const a = d + k;
        const c = e - k * r * r;
        const fmtPoly = (hs2, hs1, hs0) => {
          const s2 = hs2 === 1 ? 'x²' : `${hs2}x²`;
          const s1 = hs1 > 0 ? `+ ${hs1}x` : `− ${Math.abs(hs1)}x`;
          const s0 = hs0 === 0 ? '' : (hs0 > 0 ? ` + ${hs0}` : ` − ${Math.abs(hs0)}`);
          return `${s2} ${s1}${s0}`;
        };
        return {
          de_bai: `Cho hai đa thức P(x) = ${fmtPoly(a, b, c)} và Q(x) = ${fmtPoly(d, b, e)}.\nTìm tất cả các nghiệm của đa thức H(x) = P(x) − Q(x).\n(Nhập 2 nghiệm cách nhau bằng dấu ";")`,
          svg: '', don_vi: '', kieu_dap_an: 'tap_so',
          dap_an: `${-r};${r}`, dap_an_hien_thi: `x = -${r} hoặc x = ${r}`,
          goi_y_1: 'Bước 1: Thu gọn H(x) = P(x) − Q(x) bằng cách trừ từng hạng tử cùng bậc (chú ý hạng tử bậc nhất bị triệt tiêu!). Bước 2: Giải H(x) = 0.',
          goi_y_2: `Ta được H(x) = ${k}x² − ${k * r * r}. Cho H(x) = 0 ⇒ x² = ${r * r}. Nhớ phương trình x² = a² có HAI nghiệm đối nhau!`,
          loi_giai: `Thu gọn H(x) = P(x) − Q(x) = (${a} − ${d})x² + (${b} − ${b})x + (${c} − ${fmtSoAm(e)}) = ${k}x² − ${k * r * r}.\nCho H(x) = 0 ⇒ ${k}x² = ${k * r * r} ⇒ x² = ${r * r} ⇒ x = ${r} hoặc x = -${r}.`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'dt_tt_tim_m_tinh_pt', do_kho: 'thu_thach',
      sinh(rng) {
        const a = chon(rng, [-2, -1, 1, 2]);
        const mVal = chon(rng, [-4, -3, -2, 2, 3, 4]);
        const b = chon(rng, [-3, -2, 2, 3]);
        const r = chon(rng, [-2, -1, 1, 2]);
        const t = chon(rng, [-3, -2, 2, 3].filter((v) => v !== r));
        const c = -(a * r * r * r + mVal * r * r + b * r);
        const pt = a * t * t * t + mVal * t * t + b * t + c;
        const s3 = a === 1 ? 'x³' : (a === -1 ? '−x³' : `${a}x³`);
        const s1 = b > 0 ? `+ ${b}x` : `− ${Math.abs(b)}x`;
        const s0 = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
        return {
          de_bai: `Cho đa thức P(x) = ${s3} + mx² ${s1}${s0} (với m là tham số). Biết đa thức P(x) nhận x = ${r} là một nghiệm. Hãy tìm m rồi tính giá trị P(${t}).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(pt), dap_an_hien_thi: `P(${t}) = ${pt}`,
          goi_y_1: `Bước 1: Vì x = ${r} là nghiệm nên P(${r}) = 0 ⇒ giải phương trình tìm tham số m. Bước 2: Thay m và x = ${t} vào P(x) để tính P(${t}).`,
          goi_y_2: `P(${r}) = ${a}·(${r})³ + m·(${r})² + (${b})·(${r}) ${s0} = 0 ⇒ ${r * r}m = ${mVal * r * r} ⇒ m = ${mVal}. Thay m = ${mVal} để tính P(${t}).`,
          loi_giai: `Vì x = ${r} là nghiệm của P(x) nên P(${r}) = 0:\n${a}·(${r})³ + m·(${r})² + (${b})·(${r}) ${s0} = 0\n⇒ ${r * r}m = ${mVal * r * r} ⇒ m = ${mVal}.\nVậy P(x) = ${s3} ${mVal > 0 ? '+ ' + mVal : '− ' + Math.abs(mVal)}x² ${s1}${s0}.\nTính P(${t}) = ${a}·(${t})³ + (${mVal})·(${t})² + (${b})·(${t}) ${s0} = ${pt}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'dt_tt_hieu_bac_ba_tim_nghiem', do_kho: 'thu_thach',
      sinh(rng) {
        const a3 = chon(rng, [1, 2, 3]);
        const a2 = chon(rng, [-3, -2, 2, 3]);
        const b1 = chon(rng, [-4, -3, 2, 3]);
        const k = chon(rng, [2, 3, 4, 5]);
        const a1 = 2 * b1 + k;
        const r = chon(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
        const b0 = randInt(rng, -5, 5);
        const a0 = 2 * b0 - k * r;
        const fmtP = (c3, c2, c1, c0) => {
          const p3 = c3 === 1 ? 'x³' : `${c3}x³`;
          const p2 = c2 > 0 ? `+ ${c2}x²` : `− ${Math.abs(c2)}x²`;
          const p1 = c1 === 0 ? '' : (c1 > 0 ? ` + ${c1}x` : ` − ${Math.abs(c1)}x`);
          const p0 = c0 === 0 ? '' : (c0 > 0 ? ` + ${c0}` : ` − ${Math.abs(c0)}`);
          return `${p3} ${p2}${p1}${p0}`;
        };
        return {
          de_bai: `Cho hai đa thức:\nA(x) = ${fmtP(2 * a3, 2 * a2, a1, a0)}\nB(x) = ${fmtP(a3, a2, b1, b0)}\nTìm nghiệm của đa thức H(x) = A(x) − 2·B(x).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: String(r), dap_an_hien_thi: `x = ${r}`,
          goi_y_1: 'Bước 1: Nhân từng hạng tử của B(x) với 2 rồi tính H(x) = A(x) − 2·B(x) (cả bậc 3 và bậc 2 sẽ triệt tiêu!). Bước 2: Giải H(x) = 0.',
          goi_y_2: `Sau khi thu gọn, H(x) = ${k}x ${-k * r >= 0 ? '+ ' + (-k * r) : '− ' + Math.abs(k * r)}. Cho H(x) = 0 để tìm x.`,
          loi_giai: `2·B(x) = ${fmtP(2 * a3, 2 * a2, 2 * b1, 2 * b0)}.\nH(x) = A(x) − 2·B(x) = (${2 * a3} − ${2 * a3})x³ + (${2 * a2} − ${2 * a2})x² + (${a1} − ${2 * b1})x + (${a0} − ${fmtSoAm(2 * b0)}) = ${k}x ${-k * r >= 0 ? '+ ' + (-k * r) : '− ' + Math.abs(k * r)}.\nCho H(x) = 0 ⇒ ${k}x = ${k * r} ⇒ x = ${r}.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  xac_suat: [
    {
      id: 'xs_xuc_xac', do_kho: 'co_ban',
      sinh(rng) {
        const ca = chon(rng, [
          { ten: 'số chấm là số chẵn', tap: [2, 4, 6] },
          { ten: 'số chấm chia hết cho 3', tap: [3, 6] },
          { ten: 'số chấm lớn hơn 4', tap: [5, 6] },
          { ten: 'số chấm nhỏ hơn 6', tap: [1, 2, 3, 4, 5] },
          { ten: 'số chấm là số nguyên tố', tap: [2, 3, 5] },
          { ten: 'số chấm bằng 5', tap: [5] },
        ]);
        const kq = ps(ca.tap.length, 6);
        return {
          de_bai: `Gieo ngẫu nhiên một con xúc xắc cân đối 6 mặt (1 đến 6). Tính xác suất của biến cố: "Mặt xuất hiện có ${ca.ten}" (viết dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Xác suất = (số kết quả thuận lợi) / (tổng số kết quả có thể là 6). Liệt kê các mặt thỏa mãn điều kiện.',
          goi_y_2: `Các kết quả thuận lợi là {${ca.tap.join(', ')}} gồm ${ca.tap.length} trường hợp trên tổng số 6 trường hợp. Hãy lập phân số và rút gọn.`,
          loi_giai: `Tổng số kết quả đồng khả năng: 6.\nKết quả thuận lợi: {${ca.tap.join(', ')}} (${ca.tap.length} kết quả).\nXác suất cần tìm: ${ca.tap.length}/6 = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_bi_mau', do_kho: 'co_ban',
      sinh(rng) {
        const doBi = randInt(rng, 2, 6);
        const xanhBi = randInt(rng, 2, 6);
        const vangBi = randInt(rng, 2, 6);
        const tong = doBi + xanhBi + vangBi;
        const kq = ps(doBi, tong);
        return {
          de_bai: `Trong hộp có ${doBi} viên bi đỏ, ${xanhBi} viên bi xanh và ${vangBi} viên bi vàng có cùng kích thước. Lấy ngẫu nhiên 1 viên bi. Tính xác suất lấy được viên bi đỏ (dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Tính tổng số viên bi trong hộp trước, rồi lấy số bi đỏ chia cho tổng số bi.',
          goi_y_2: `Tổng số bi trong hộp là ${doBi} + ${xanhBi} + ${vangBi} = ${tong}. Lập phân số ${doBi}/${tong} rồi rút gọn.`,
          loi_giai: `Tổng số viên bi: ${doBi} + ${xanhBi} + ${vangBi} = ${tong}.\nXác suất lấy được bi đỏ: ${doBi}/${tong} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_rut_the', do_kho: 'van_dung',
      sinh(rng) {
        const n = chon(rng, [12, 15, 16, 20]);
        const k = chon(rng, [3, 4, 5]);
        const thuan = [];
        for (let i = 1; i <= n; i++) if (i % k === 0) thuan.push(i);
        const kq = ps(thuan.length, n);
        return {
          de_bai: `Một hộp đựng ${n} tấm thẻ giống nhau đánh số từ 1 đến ${n}. Rút ngẫu nhiên 1 thẻ. Tính xác suất rút được thẻ ghi số chia hết cho ${k} (phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Đếm xem từ 1 đến ${n} có bao nhiêu số là bội của ${k}, sau đó chia cho ${n}.`,
          goi_y_2: `Các số chia hết cho ${k} từ 1 đến ${n} là {${thuan.join(', ')}} — có ${thuan.length} số. Rút gọn phân số ${thuan.length}/${n}.`,
          loi_giai: `Số kết quả có thể: ${n}.\nCác số chia hết cho ${k}: {${thuan.join(', ')}} (${thuan.length} thẻ).\nXác suất: ${thuan.length}/${n} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_bien_co_doi', do_kho: 'van_dung',
      sinh(rng) {
        const doBi = randInt(rng, 2, 5);
        const xanhBi = randInt(rng, 3, 6);
        const vangBi = randInt(rng, 2, 5);
        const tong = doBi + xanhBi + vangBi;
        const khongDo = xanhBi + vangBi;
        const kq = ps(khongDo, tong);
        return {
          de_bai: `Một túi có ${doBi} viên bi đỏ, ${xanhBi} viên bi xanh và ${vangBi} viên bi vàng cùng kích thước. Lấy ngẫu nhiên 1 viên. Tính xác suất lấy được viên bi KHÔNG phải màu đỏ (phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Số viên bi không phải màu đỏ bằng tổng số bi xanh và bi vàng (hoặc lấy tổng số bi trừ đi số bi đỏ).',
          goi_y_2: `Tổng số bi là ${tong}; số bi không phải màu đỏ là ${xanhBi} + ${vangBi} = ${khongDo}. Rút gọn ${khongDo}/${tong}.`,
          loi_giai: `Tổng số bi: ${tong}. Số bi không phải đỏ: ${xanhBi} + ${vangBi} = ${khongDo}.\nXác suất: ${khongDo}/${tong} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_nc_hai_xuc_xac', do_kho: 'nang_cao',
      sinh(rng) {
        const ca = chon(rng, [
          { ten: 'tổng số chấm trên hai mặt bằng 7', kt: (i, j) => i + j === 7 },
          { ten: 'tổng số chấm trên hai mặt bằng 8', kt: (i, j) => i + j === 8 },
          { ten: 'tổng số chấm trên hai mặt lớn hơn hoặc bằng 10', kt: (i, j) => i + j >= 10 },
          { ten: 'tổng số chấm trên hai mặt nhỏ hơn hoặc bằng 5', kt: (i, j) => i + j <= 5 },
          { ten: 'số chấm trên hai mặt bằng nhau', kt: (i, j) => i === j },
          { ten: 'tích số chấm trên hai mặt là số lẻ', kt: (i, j) => (i * j) % 2 === 1 },
        ]);
        const thuan = [];
        for (let i = 1; i <= 6; i++) {
          for (let j = 1; j <= 6; j++) {
            if (ca.kt(i, j)) thuan.push(`(${i};${j})`);
          }
        }
        const kq = ps(thuan.length, 36);
        return {
          de_bai: `Gieo đồng thời hai con xúc xắc cân đối 6 mặt (tổng 36 cặp kết quả đồng khả năng). Tính xác suất của biến cố: "${ca.ten}" (viết dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: 'Liệt kê có thứ tự các cặp (mặt 1; mặt 2) thỏa mãn điều kiện (chú ý cặp (2;5) và (5;2) là hai kết quả khác nhau), rồi chia cho 36.',
          goi_y_2: `Các kết quả thuận lợi gồm ${thuan.length} cặp: ${thuan.slice(0, 6).join(', ')}${thuan.length > 6 ? ', …' : ''}. Rút gọn phân số ${thuan.length}/36.`,
          loi_giai: `Không gian mẫu gồm 6 · 6 = 36 kết quả đồng khả năng.\nCó ${thuan.length} kết quả thuận lợi: ${thuan.join(', ')}.\nXác suất cần tìm: ${thuan.length}/36 = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_nc_to_hop_the', do_kho: 'nang_cao',
      sinh(rng) {
        const n = chon(rng, [24, 30, 36, 40]);
        const [a, b] = chon(rng, [[3, 4], [3, 5], [4, 5], [4, 6], [2, 5]]);
        const thuan = [];
        let demA = 0, demB = 0, demAB = 0;
        for (let i = 1; i <= n; i++) {
          const da = i % a === 0, db = i % b === 0;
          if (da) demA++;
          if (db) demB++;
          if (da && db) demAB++;
          if (da || db) thuan.push(i);
        }
        const kq = ps(thuan.length, n);
        return {
          de_bai: `Một hộp có ${n} tấm thẻ giống nhau đánh số từ 1 đến ${n}. Rút ngẫu nhiên 1 thẻ. Tính xác suất rút được thẻ ghi số chia hết cho ${a} HOẶC chia hết cho ${b} (dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: `Đếm số chia hết cho ${a}, số chia hết cho ${b}, và NHỚ TRỪ ĐI các số chia hết cho cả ${a} lẫn ${b} để không bị đếm trùng hai lần!`,
          goi_y_2: `Từ 1 đến ${n}: có ${demA} số chia hết cho ${a}, ${demB} số chia hết cho ${b}, và ${demAB} số chia hết cho cả hai. Tổng số thẻ thuận lợi là ${demA} + ${demB} − ${demAB} = ${thuan.length}. Rút gọn ${thuan.length}/${n}.`,
          loi_giai: `Số chia hết cho ${a}: ${demA} số; chia hết cho ${b}: ${demB} số; chia hết cho cả ${a} và ${b}: ${demAB} số.\nSố kết quả thuận lợi: ${demA} + ${demB} − ${demAB} = ${thuan.length}.\nXác suất: ${thuan.length}/${n} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'xs_tt_rut_khong_hoan_lai', do_kho: 'thu_thach',
      sinh(rng) {
        const r = randInt(rng, 3, 6);
        const b = randInt(rng, 3, 6);
        const n = r + b;
        const khacMau = rng() < 0.5;
        const tu = khacMau ? 2 * r * b : r * (r - 1);
        const mau = n * (n - 1);
        const kq = ps(tu, mau);
        return {
          de_bai: khacMau
            ? `Một hộp có ${r} viên bi đỏ và ${b} viên bi xanh cùng kích thước. Rút ngẫu nhiên liên tiếp 2 viên bi KHÔNG hoàn lại. Tính xác suất để 2 viên bi rút ra KHÁC MÀU (dạng phân số tối giản).`
            : `Một hộp có ${r} viên bi đỏ và ${b} viên bi xanh cùng kích thước. Rút ngẫu nhiên liên tiếp 2 viên bi KHÔNG hoàn lại. Tính xác suất để CẢ 2 viên bi rút ra đều màu ĐỎ (dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: khacMau
            ? `Tổng số cách rút có thứ tự 2 viên không hoàn lại là ${n}·${n - 1} = ${mau}. Để khác màu có 2 trường hợp: (Đỏ trước, Xanh sau) HOẶC (Xanh trước, Đỏ sau)!`
            : `Lần 1 có ${n} viên (${r} đỏ); sau khi rút 1 đỏ không trả lại, lần 2 chỉ còn ${n - 1} viên (${r - 1} đỏ)!`,
          goi_y_2: khacMau
            ? `Số cặp khác màu có thứ tự: ${r}·${b} + ${b}·${r} = ${tu}. Rút gọn ${tu}/${mau}.`
            : `Số cặp 2 bi đỏ có thứ tự: ${r}·${r - 1} = ${tu} trên tổng ${n}·${n - 1} = ${mau}. Rút gọn ${tu}/${mau}.`,
          loi_giai: khacMau
            ? `Tổng số cách rút có thứ tự 2 viên bi từ ${n} viên (không hoàn lại): ${n} · ${n - 1} = ${mau}.\nSố cách rút 2 viên khác màu: (${r} · ${b}) + (${b} · ${r}) = ${tu}.\nXác suất cần tìm: ${tu}/${mau} = ${fmtPS(kq)}.`
            : `Tổng số cách rút có thứ tự 2 viên bi từ ${n} viên (không hoàn lại): ${n} · ${n - 1} = ${mau}.\nSố cách rút cả 2 viên màu đỏ: ${r} · ${r - 1} = ${tu}.\nXác suất cần tìm: ${tu}/${mau} = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'xs_tt_hai_xuc_xac_dieu_kien', do_kho: 'thu_thach',
      sinh(rng) {
        const primes = new Set([2, 3, 5, 7, 11]);
        const ca = chon(rng, [
          {
            ten: 'tích số chấm ở hai lần gieo chia hết cho 6',
            kiem: (i, j) => (i * j) % 6 === 0,
            meo: 'Tích a·b chia hết cho 6 khi và chỉ khi tích đó vừa chia hết cho 2 (ít nhất một số chẵn) vừa chia hết cho 3 (ít nhất một số là 3 hoặc 6).',
          },
          {
            ten: 'tổng số chấm ở hai lần gieo là một SỐ NGUYÊN TỐ',
            kiem: (i, j) => primes.has(i + j),
            meo: 'Tổng hai xúc xắc nằm từ 2 đến 12 nên các tổng là số nguyên tố gồm: 2, 3, 5, 7, 11.',
          },
          {
            ten: 'hiệu tuyệt đối |a − b| giữa hai lần gieo lớn hơn hoặc bằng 3',
            kiem: (i, j) => Math.abs(i - j) >= 3,
            meo: 'Liệt kê các cặp (a, b) có hiệu bằng 3, 4 hoặc 5 (nhớ tính cả hai chiều (1,4) và (4,1)!).',
          },
          {
            ten: 'tích số chấm ở hai lần gieo lớn hơn 12 và là số chẵn',
            kiem: (i, j) => i * j > 12 && (i * j) % 2 === 0,
            meo: 'Kiểm tra từng giá trị a = 1..6 rồi đếm các giá trị b sao cho a·b > 12 và a·b chẵn.',
          },
        ]);
        const ds = [];
        for (let i = 1; i <= 6; i++) {
          for (let j = 1; j <= 6; j++) {
            if (ca.kiem(i, j)) ds.push(`(${i},${j})`);
          }
        }
        const kq = ps(ds.length, 36);
        return {
          de_bai: `Gieo đồng thời 2 con xúc xắc cân đối và đồng chất (36 kết quả đồng khả năng). Tính xác suất của biến cố "${ca.ten}" (dạng phân số tối giản).`,
          svg: '', don_vi: '', kieu_dap_an: 'so',
          dap_an: fmtPS(kq), dap_an_hien_thi: fmtPS(kq),
          goi_y_1: ca.meo,
          goi_y_2: `Đếm cẩn thận trên bảng 6 × 6 = 36 cặp có thứ tự (a, b): có đúng ${ds.length} cặp thỏa mãn. Rút gọn phân số ${ds.length}/36.`,
          loi_giai: `Không gian mẫu có 6 × 6 = 36 cặp (a, b) đồng khả năng.\nCác cặp thỏa mãn (${ds.length} cặp): ${ds.join(', ')}.\nXác suất cần tìm: ${ds.length}/36 = ${fmtPS(kq)}.`,
          bai_loi_van: false,
        };
      },
    },
  ],

  hinh_khoi: [
    {
      id: 'hk_hcn_the_tich', do_kho: 'co_ban',
      sinh(rng) {
        const a = randInt(rng, 5, 12);
        const b = randInt(rng, 3, 8);
        const c = randInt(rng, 4, 9);
        const hoiV = rng() < 0.5;
        const kq = hoiV ? a * b * c : 2 * (a + b) * c;
        return {
          de_bai: hoiV
            ? `Cho hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm (như hình vẽ). Tính thể tích của hình hộp.`
            : `Cho hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm (như hình vẽ). Tính diện tích xung quanh của hình hộp.`,
          svg: svgHinhHop(a, b, c), don_vi: hoiV ? 'cm³' : 'cm²', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} ${hoiV ? 'cm³' : 'cm²'}`,
          goi_y_1: hoiV ? 'Thể tích hình hộp chữ nhật: V = dài × rộng × cao (V = a · b · c).' : 'Diện tích xung quanh: S_xq = chu vi đáy × chiều cao = 2 · (a + b) · c.',
          goi_y_2: hoiV ? `Tính ${a} · ${b} · ${c}.` : `Chu vi đáy là 2 · (${a} + ${b}) = ${2 * (a + b)} cm. Nhân với chiều cao ${c} cm.`,
          loi_giai: hoiV
            ? `Thể tích hình hộp chữ nhật: V = ${a} · ${b} · ${c} = ${kq} (cm³).`
            : `Diện tích xung quanh: S_xq = 2 · (${a} + ${b}) · ${c} = ${2 * (a + b)} · ${c} = ${kq} (cm²).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'hk_lap_phuong', do_kho: 'co_ban',
      sinh(rng) {
        const a = randInt(rng, 3, 9);
        const hoiV = rng() < 0.5;
        const kq = hoiV ? a * a * a : 6 * a * a;
        return {
          de_bai: hoiV
            ? `Tính thể tích của hình lập phương có cạnh bằng ${a} cm.`
            : `Tính diện tích toàn phần (6 mặt) của hình lập phương có cạnh bằng ${a} cm.`,
          svg: svgHinhHop(a, a, a), don_vi: hoiV ? 'cm³' : 'cm²', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} ${hoiV ? 'cm³' : 'cm²'}`,
          goi_y_1: hoiV ? 'Thể tích hình lập phương: V = a³ = a · a · a.' : 'Hình lập phương có 6 mặt vuông bằng nhau, mỗi mặt có diện tích a².',
          goi_y_2: hoiV ? `Tính ${a} · ${a} · ${a}.` : `Diện tích một mặt là ${a}² = ${a * a} cm². Nhân với 6 mặt.`,
          loi_giai: hoiV
            ? `Thể tích hình lập phương: V = ${a}³ = ${kq} (cm³).`
            : `Diện tích toàn phần: S_tp = 6 · ${a}² = 6 · ${a * a} = ${kq} (cm²).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'hk_lang_tru_tam_giac', do_kho: 'van_dung',
      sinh(rng) {
        const [a, b, c] = chon(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
        const h = randInt(rng, 6, 15);
        const hoiV = rng() < 0.5;
        const sDay = (a * b) / 2;
        const cDay = a + b + c;
        const kq = hoiV ? sDay * h : cDay * h;
        return {
          de_bai: hoiV
            ? `Cho hình lăng trụ đứng tam giác có đáy là tam giác vuông với hai cạnh góc vuông ${a} cm, ${b} cm (cạnh huyền ${c} cm) và chiều cao h = ${h} cm. Tính thể tích hình lăng trụ.`
            : `Cho hình lăng trụ đứng tam giác có đáy là tam giác vuông cạnh ${a} cm, ${b} cm, ${c} cm và chiều cao h = ${h} cm. Tính diện tích xung quanh hình lăng trụ.`,
          svg: svgLangTruTamGiac(a, b, c, h), don_vi: hoiV ? 'cm³' : 'cm²', kieu_dap_an: 'so',
          dap_an: String(kq), dap_an_hien_thi: `${kq} ${hoiV ? 'cm³' : 'cm²'}`,
          goi_y_1: hoiV ? 'Thể tích lăng trụ đứng: V = S_đáy · h. Diện tích đáy tam giác vuông bằng (tích 2 cạnh góc vuông) / 2.' : 'Diện tích xung quanh lăng trụ đứng: S_xq = chu vi đáy · chiều cao.',
          goi_y_2: hoiV ? `Diện tích đáy S_đáy = (${a} · ${b}) / 2 = ${sDay} cm². Nhân với h = ${h} cm.` : `Chu vi đáy C = ${a} + ${b} + ${c} = ${cDay} cm. Nhân với h = ${h} cm.`,
          loi_giai: hoiV
            ? `Diện tích đáy: S_đáy = (${a} · ${b}) / 2 = ${sDay} (cm²).\nThể tích: V = ${sDay} · ${h} = ${kq} (cm³).`
            : `Chu vi đáy: C = ${a} + ${b} + ${c} = ${cDay} (cm).\nDiện tích xung quanh: S_xq = ${cDay} · ${h} = ${kq} (cm²).`,
          bai_loi_van: false,
        };
      },
    },
    {
      id: 'hk_thuc_te_be_nuoc', do_kho: 'van_dung',
      sinh(rng) {
        const a = chon(rng, [8, 10, 12]);
        const b = chon(rng, [5, 6, 8]);
        const c = chon(rng, [4, 8]);
        const vDay = a * b * c;
        const vNuoc = (vDay * 3) / 4;
        return {
          de_bai: `Một bể cá kính hình hộp chữ nhật có kích thước trong lòng: dài ${a} dm, rộng ${b} dm, cao ${c} dm. Người ta đổ nước vào đầy 3/4 chiều cao của bể. Hỏi trong bể có bao nhiêu lít nước? (Biết 1 dm³ = 1 lít)`,
          svg: svgHinhHop(a, b, c, 'dm'), don_vi: 'lít', kieu_dap_an: 'so',
          dap_an: String(vNuoc), dap_an_hien_thi: `${vNuoc} lít`,
          goi_y_1: 'Tính thể tích toàn bộ bể (dm³) rồi nhân với 3/4, hoặc tính chiều cao mực nước trước rồi nhân dài × rộng.',
          goi_y_2: `Thể tích cả bể là ${a} · ${b} · ${c} = ${vDay} dm³. Lượng nước bằng ${vDay} · 3/4.`,
          loi_giai: `Thể tích toàn bộ bể: ${a} · ${b} · ${c} = ${vDay} (dm³ = lít).\nLượng nước trong bể: ${vDay} · 3/4 = ${vNuoc} (lít).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(a), String(b), String(c), '3/4'], tom_tat: `bể hình hộp chữ nhật ${a} dm × ${b} dm × ${c} dm, chứa 3/4 bể nước, hỏi bao nhiêu lít` },
        };
      },
    },
    {
      id: 'hk_nc_do_nuoc_ngap', do_kho: 'nang_cao',
      sinh(rng) {
        const a = chon(rng, [20, 25, 30, 40]);
        const b = chon(rng, [10, 15, 20]);
        const h1 = randInt(rng, 8, 14);
        const dh = chon(rng, [2, 3, 4, 5]);
        const c = h1 + dh + randInt(rng, 4, 8);
        const vCm3 = a * b * dh;
        const vLit = ps(vCm3, 1000);
        const hMoi = h1 + dh;
        const litStr = vLit.d === 1 ? `${vLit.n} lít` : `${fmtVN(vCm3 / 1000)} lít`;
        return {
          de_bai: `Một bể kính hình hộp chữ nhật có kích thước trong lòng: dài ${a} cm, rộng ${b} cm, cao ${c} cm, đang chứa nước ở độ cao ${h1} cm. Người ta đổ thêm vào bể ${litStr} nước (biết 1 lít = 1000 cm³). Hỏi mực nước mới trong bể cao bao nhiêu cm?`,
          svg: svgHinhHop(a, b, c), don_vi: 'cm', kieu_dap_an: 'so',
          dap_an: String(hMoi), dap_an_hien_thi: `${hMoi} cm`,
          goi_y_1: `Đổi ${litStr} ra cm³ (nhân 1000), sau đó chia cho diện tích đáy bể (${a} · ${b} cm²) để tìm chiều cao mực nước dâng thêm, rồi cộng với ${h1} cm.`,
          goi_y_2: `Lượng nước đổ thêm là ${vCm3} cm³. Diện tích đáy bể là ${a * b} cm² ⇒ nước dâng thêm ${vCm3} : ${a * b} = ${dh} cm. Cộng vào mực nước ban đầu ${h1} cm.`,
          loi_giai: `Đổi ${litStr} = ${vCm3} cm³.\nDiện tích đáy bể: ${a} · ${b} = ${a * b} (cm²).\nMực nước dâng thêm: ${vCm3} : ${a * b} = ${dh} (cm).\nChiều cao mực nước mới: ${h1} + ${dh} = ${hMoi} (cm).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(a), String(b), String(c), String(h1), litStr], tom_tat: `bể hình hộp chữ nhật ${a}×${b}×${c} cm đang có nước cao ${h1} cm, đổ thêm ${litStr} nước, hỏi mực nước mới cao bao nhiêu cm` },
        };
      },
    },
    {
      id: 'hk_nc_son_mat_ngoai_lang_tru', do_kho: 'nang_cao',
      sinh(rng) {
        const laLangTru = rng() < 0.5;
        if (laLangTru) {
          const [a, b, c] = chon(rng, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
          const h = randInt(rng, 8, 16);
          const sXq = (a + b + c) * h;
          const s2Day = a * b; // 2 * (a*b/2)
          const sTp = sXq + s2Day;
          return {
            de_bai: `Một khối gỗ hình lăng trụ đứng tam giác có đáy là tam giác vuông với các cạnh ${a} cm, ${b} cm, ${c} cm (hai cạnh góc vuông là ${a} cm và ${b} cm), chiều cao h = ${h} cm. Người ta sơn kín TOÀN BỘ mặt ngoài (cả 3 mặt bên và 2 mặt đáy). Tính tổng diện tích cần sơn.`,
            svg: svgLangTruTamGiac(a, b, c, h), don_vi: 'cm²', kieu_dap_an: 'so',
            dap_an: String(sTp), dap_an_hien_thi: `${sTp} cm²`,
            goi_y_1: 'Diện tích toàn phần lăng trụ đứng = diện tích xung quanh (chu vi đáy × chiều cao) + diện tích HAI mặt đáy tam giác vuông.',
            goi_y_2: `S_xq = (${a} + ${b} + ${c}) · ${h} = ${sXq} cm². Hai mặt đáy có tổng diện tích = 2 · (${a} · ${b} / 2) = ${s2Day} cm². Cộng hai kết quả lại.`,
            loi_giai: `Diện tích xung quanh: S_xq = (${a} + ${b} + ${c}) · ${h} = ${sXq} (cm²).\nDiện tích 2 mặt đáy: 2 · (${a} · ${b} / 2) = ${s2Day} (cm²).\nTổng diện tích cần sơn: ${sXq} + ${s2Day} = ${sTp} (cm²).`,
            bai_loi_van: false,
          };
        }
        const a = randInt(rng, 6, 12);
        const b = randInt(rng, 4, 8);
        const c = randInt(rng, 4, 7);
        const gia = chon(rng, [5, 8, 10, 12]);
        const sXq = 2 * (a + b) * c;
        const sDay = a * b;
        const sSon = sXq + sDay; // khong nap = 5 mat!
        const tien = sSon * gia;
        return {
          de_bai: `Người ta làm một chiếc thùng gỗ hình hộp chữ nhật KHÔNG CÓ NẮP dài ${a} dm, rộng ${b} dm, cao ${c} dm rồi sơn toàn bộ mặt ngoài (5 mặt). Biết chi phí sơn mỗi dm² là ${gia} nghìn đồng. Hỏi tổng chi phí sơn chiếc thùng là bao nhiêu nghìn đồng?`,
          svg: svgHinhHop(a, b, c, 'dm'), don_vi: 'nghìn đồng', kieu_dap_an: 'so',
          dap_an: String(tien), dap_an_hien_thi: `${tien} nghìn đồng`,
          goi_y_1: 'Chú ý thùng KHÔNG CÓ NẮP nên chỉ gồm diện tích xung quanh + 1 mặt đáy dưới (tổng 5 mặt), sau đó nhân với đơn giá sơn.',
          goi_y_2: `S_xq = 2·(${a} + ${b})·${c} = ${sXq} dm²; S_đáy = ${a}·${b} = ${sDay} dm² ⇒ S_cần_sơn = ${sSon} dm². Nhân với ${gia} nghìn đồng/dm².`,
          loi_giai: `Diện tích xung quanh: 2 · (${a} + ${b}) · ${c} = ${sXq} (dm²).\nDiện tích mặt đáy dưới: ${a} · ${b} = ${sDay} (dm²).\nTổng diện tích sơn (5 mặt): ${sXq} + ${sDay} = ${sSon} (dm²).\nChi phí sơn: ${sSon} · ${gia} = ${tien} (nghìn đồng).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(a), String(b), String(c), String(gia)], tom_tat: `thùng gỗ không nắp ${a}×${b}×${c} dm sơn mặt ngoài, giá ${gia} nghìn đồng/dm², tính tổng tiền sơn (nghìn đồng)` },
        };
      },
    },
    // THU THACH (HSG lop 7)
    {
      id: 'hk_tt_tha_khoi_nuoc_dang', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { a: 25, b: 16, h0: 12, c: 10, k: 1 }, // V=1000, S=400, dh=2.5 -> 14.5
          { a: 24, b: 15, h0: 10, c: 6, k: 5 },  // V=1080, S=360, dh=3 -> 13
          { a: 24, b: 18, h0: 12, c: 6, k: 4 },  // V=864, S=432, dh=2 -> 14
          { a: 25, b: 20, h0: 14, c: 10, k: 2 }, // V=2000, S=500, dh=4 -> 18
          { a: 30, b: 20, h0: 16, c: 10, k: 3 }, // V=3000, S=600, dh=5 -> 21
          { a: 32, b: 20, h0: 15, c: 8, k: 5 },  // V=2560, S=640, dh=4 -> 19
        ]);
        const sDay = bo.a * bo.b;
        const vVat = bo.k * bo.c * bo.c * bo.c;
        const dh = vVat / sDay;
        const hMoi = bo.h0 + dh;
        return {
          de_bai: `Một bể cá hình hộp chữ nhật có đáy dài ${bo.a} cm, rộng ${bo.b} cm, đang chứa nước cao ${bo.h0} cm (hình vẽ). Người ta thả chìm hoàn toàn ${bo.k} khối kim loại hình lập phương cạnh ${bo.c} cm vào bể (nước không bị tràn ra ngoài). Hỏi chiều cao mực nước MỚI trong bể là bao nhiêu cm?`,
          svg: svgBeNuocThaKhoi(bo.a, bo.b, bo.h0, bo.c, bo.k),
          don_vi: 'cm', kieu_dap_an: 'so',
          dap_an: String(hMoi), dap_an_hien_thi: `${fmtVN(hMoi)} cm`,
          goi_y_1: 'Thể tích phần nước dâng thêm bằng đúng tổng thể tích các khối lập phương thả chìm! Tính V_vật rồi chia cho diện tích đáy bể để ra độ dâng Δh, sau đó cộng vào mực nước cũ.',
          goi_y_2: `V_vật = ${bo.k}·${bo.c}³ = ${vVat} cm³; S_đáy = ${bo.a}·${bo.b} = ${sDay} cm² ⇒ nước dâng thêm Δh = ${vVat} : ${sDay} = ${fmtVN(dh)} cm. Cộng thêm ${bo.h0} cm.`,
          loi_giai: `Tổng thể tích ${bo.k} khối lập phương: V = ${bo.k} · ${bo.c}³ = ${vVat} (cm³).\nDiện tích đáy bể: S = ${bo.a} · ${bo.b} = ${sDay} (cm²).\nMực nước dâng thêm: Δh = ${vVat} : ${sDay} = ${fmtVN(dh)} (cm).\nChiều cao mực nước mới: ${bo.h0} + ${fmtVN(dh)} = ${fmtVN(hMoi)} (cm).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(bo.a), String(bo.b), String(bo.h0), String(bo.k), String(bo.c)], tom_tat: `bể đáy ${bo.a}×${bo.b} cm nước cao ${bo.h0} cm, thả chìm ${bo.k} khối lập phương cạnh ${bo.c} cm, tính mực nước mới (cm)` },
        };
      },
    },
    {
      id: 'hk_tt_be_vach_day_the_tich', do_kho: 'thu_thach',
      sinh(rng) {
        const bo = chon(rng, [
          { A: 54, B: 44, C: 32, t: 2 }, // 50x40x30 = 60 lit
          { A: 62, B: 42, C: 26, t: 1 }, // 60x40x25 = 60 lit
          { A: 44, B: 29, C: 22, t: 2 }, // 40x25x20 = 20 lit
          { A: 52, B: 32, C: 41, t: 1 }, // 50x30x40 = 60 lit
          { A: 84, B: 54, C: 42, t: 2 }, // 80x50x40 = 160 lit
          { A: 46, B: 36, C: 28, t: 3 }, // 40x30x25 = 30 lit
        ]);
        const inA = bo.A - 2 * bo.t;
        const inB = bo.B - 2 * bo.t;
        const inC = bo.C - bo.t;
        const vCm3 = inA * inB * inC;
        const lit = vCm3 / 1000;
        return {
          de_bai: `Một bể nước KHÔNG NẮP hình hộp chữ nhật có kích thước đo BÊN NGOÀI là dài ${bo.A} cm, rộng ${bo.B} cm, cao ${bo.C} cm (hình vẽ). Biết thành bể xung quanh và đáy bể đều dày ${bo.t} cm. Hỏi bể chứa được tối đa bao nhiêu LÍT nước? (1 lít = 1000 cm³)`,
          svg: svgHinhHop(bo.A, bo.B, bo.C),
          don_vi: 'lít', kieu_dap_an: 'so',
          dap_an: String(lit), dap_an_hien_thi: `${lit} lít`,
          goi_y_1: `Cẩn thận kích thước LÒNG BỂ! Chiều dài và chiều rộng mỗi chiều bị trừ 2 lần độ dày thành bể (2·${bo.t} cm), còn chiều cao bể KHÔNG NẮP chỉ bị trừ 1 lần độ dày đáy (${bo.t} cm)!`,
          goi_y_2: `Kích thước lòng bể: dài ${inA} cm, rộng ${inB} cm, cao ${inC} cm. Tính thể tích theo cm³ rồi chia cho 1000 để đổi ra lít.`,
          loi_giai: `Kích thước trong lòng bể:\n• Chiều dài: ${bo.A} − 2·${bo.t} = ${inA} (cm).\n• Chiều rộng: ${bo.B} − 2·${bo.t} = ${inB} (cm).\n• Chiều cao (bể không nắp): ${bo.C} − ${bo.t} = ${inC} (cm).\nThể tích tối đa: ${inA} · ${inB} · ${inC} = ${vCm3} (cm³) = ${lit} (lít).`,
          bai_loi_van: true,
          du_kien_ai: { so_bat_buoc: [String(bo.A), String(bo.B), String(bo.C), String(bo.t)], tom_tat: `bể không nắp kích thước ngoài ${bo.A}×${bo.B}×${bo.C} cm, vách và đáy dày ${bo.t} cm, tính thể tích chứa tối đa (lít)` },
        };
      },
    },
  ],
};

// ---------- Ham sinh bai chinh ----------
// "4/5 + -1/2" -> "4/5 + (-1/2)": so am dung sau dau phep tinh phai co ngoac.
const ngoacSoAm = (t) => String(t ?? '').replace(/( [+·:×−-] )-(\d+(?:\/\d+)?)/g, '$1(-$2)');

export function sinhBaiToan7({ chuyen_de, do_kho = 'hon_hop', dang_bai = '', seed } = {}) {
  const rng = seed !== undefined && seed !== null ? taoRng(seed) : ngauNhienMacDinh;
  const cdMa = MA_CHUYEN_DE_HOP_LE.has(chuyen_de) ? chuyen_de : chon(rng, CHUYEN_DE_MAC_DINH);
  const cdInfo = CHUYEN_DE_TOAN7.find((c) => c.ma === cdMa);
  const tatCaMau = MAU_BAI[cdMa];

  let ungVien = tatCaMau;
  if (dang_bai) {
    const khop = tatCaMau.filter((m) => m.id === dang_bai);
    if (khop.length) ungVien = khop;
  } else if (SAN_DO_KHO_HOP_LE.includes(do_kho)) {
    const loc = tatCaMau.filter((m) => m.do_kho === do_kho);
    if (loc.length) ungVien = loc;
  }

  const mau = chon(rng, ungVien);
  const b = mau.sinh(rng);
  return {
    mon: 'toan',
    ten_mon: 'Toán 7',
    kieu: 'nhap',
    chuyen_de: cdMa,
    ten_chuyen_de: cdInfo.ten,
    hoc_ky: cdInfo.hoc_ky,
    do_kho: mau.do_kho,
    dang_bai: mau.id,
    de_bai: ngoacSoAm(b.de_bai),
    svg: b.svg || '',
    don_vi: b.don_vi || '',
    kieu_dap_an: b.kieu_dap_an || 'so',
    dap_an: String(b.dap_an),
    dap_an_hien_thi: String(b.dap_an_hien_thi ?? b.dap_an),
    goi_y_1: ngoacSoAm(b.goi_y_1),
    goi_y_2: ngoacSoAm(b.goi_y_2),
    loi_giai: ngoacSoAm(b.loi_giai),
    tai_lieu: TAI_LIEU_TOAN7[cdMa],
    bai_loi_van: !!b.bai_loi_van,
    du_kien_ai: b.du_kien_ai || null,
  };
}

// ---------- Giai thich loi sai bang code (fallback 100%, KHONG lo dap an) ----------
export function giaiThichLoiSaiCode(bai, traLoiCon) {
  const kieu = bai.kieu_dap_an || 'so';
  const kq = chamDapAn(traLoiCon, bai.dap_an, kieu);
  if (!kq.hop_le) {
    return kq.ly_do || 'Định dạng đáp số chưa đúng — con kiểm tra lại cách viết nhé!';
  }

  if (kieu === 'tap_so') {
    const mucTieu = String(bai.dap_an).split(';').map(parseSoDon).filter(Boolean);
    const con = Array.isArray(kq.gia_tri) ? kq.gia_tri : [];
    if (con.length < mucTieu.length) {
      return 'Bài giá trị tuyệt đối thường có 2 trường hợp (dương và âm). Con đang nhập thiếu nghiệm — hãy xét đủ cả hai trường hợp và cách nhau bằng dấu ";" nhé!';
    }
    return 'Một trong các nghiệm chưa chính xác. Con thử thay từng giá trị vừa tìm được ngược lại vào vế trái để kiểm tra xem hai vế có bằng nhau không nhé!';
  }

  const valCon = kq.gia_tri;
  const valDung = parseSoDon(boDonVi(String(bai.dap_an), kieu));
  if (valCon && valDung) {
    // Nguoc dau
    if (valCon.n === -valDung.n && valCon.d === valDung.d) {
      return 'Gần đúng rồi! Con kiểm tra lại dấu âm/dương (nhớ đổi dấu khi chuyển vế hoặc quy tắc nhân chia hai số cùng/trái dấu) nhé!';
    }
    // Nhap nghich dao phan so
    if (valCon.n === valDung.d && valCon.d === valDung.n && valDung.d !== 1n) {
      return 'Con kiểm tra xem có bị ngược tử số và mẫu số không nhé (khi chia phân số cần nhân với phân số nghịch đảo)!';
    }
    // Nhầm góc kề bù (180°) và góc phụ nhau (90°)
    if (kieu === 'goc' && valCon.d === 1n && valDung.d === 1n) {
      const diff = valCon.n > valDung.n ? valCon.n - valDung.n : valDung.n - valCon.n;
      if (diff === 90n) {
        return 'Cẩn thận nhầm giữa hai góc phụ nhau (tổng 90°) và hai góc kề bù / tổng ba góc tam giác (tổng 180°) nhé!';
      }
      if (valCon.n + valDung.n === 180n) {
        return 'Con kiểm tra lại xem hai góc trong hình bằng nhau hay bù nhau (tổng 180°) nhé!';
      }
    }
  }

  const loiKhuyenTheoCd = {
    so_huu_ti: 'Con kiểm tra lại thứ tự phép tính, quy đồng mẫu chung và dấu khi chuyển vế nhé!',
    so_thuc: 'Con kiểm tra lại căn bậc hai số học (luôn không âm) hoặc quy tắc làm tròn nhé!',
    goc_song_song: 'Con nhìn kỹ vị trí các góc trên hình vẽ (kề bù = 180°, đối đỉnh / so le trong / đồng vị thì bằng nhau) nhé!',
    tam_giac: 'Con nhớ tổng 3 góc trong tam giác là 180°, góc ngoài bằng tổng 2 góc trong không kề với nó nhé!',
    thong_ke: 'Con đọc kỹ lại số liệu trên biểu đồ và kiểm tra phép tính phần trăm (tổng quạt tròn là 100%) nhé!',
    ti_le: 'Con kiểm tra xem hai đại lượng là tỉ lệ thuận hay tỉ lệ nghịch, và thử tính lại tích chéo nhé!',
    da_thuc: 'Con nhớ thu gọn các hạng tử đồng dạng và chú ý dấu đứng trước mỗi hệ số nhé!',
    xac_suat: 'Con đếm lại số kết quả thuận lợi và tổng số kết quả có thể, rồi rút gọn phân số nhé!',
    hinh_khoi: 'Con kiểm tra lại công thức diện tích xung quanh / thể tích và đơn vị đo nhé!',
  };
  return loiKhuyenTheoCd[bai.chuyen_de] || 'Chưa chính xác rồi — con đọc kỹ lại đề bài và kiểm tra từng bước tính nhé!';
}
