// Game ren toc do go phim (Typing Arcade "Bao ve Tram Vu tru"):
// - Thuong vong thuong (+2p/+3p) chung tran 20 phut/ngay (1200s).
// - Thuong lap ky luc ca nhan WPM (+5 phut = +300s) nam NGOAI tran 20 phut/ngay.
// Tinh WPM, do chinh xac va chong gian lan 100% phia server (khong tin so lieu WPM cua client).

import { KHO_TU_O_CHU } from './o_chu_anh.js';

export const THOI_GIAN_VAN_GIAY = 90;
export const THOI_GIAN_VAN_MS = THOI_GIAN_VAN_GIAY * 1000;
export const THUONG_KY_LUC_GIAY = 300; // +5 phut
export const NGUONG_KY_LUC_DAU_WPM = 25;
export const BUOC_VUOT_KY_LUC_WPM = 2;
export const CHINH_XAC_TOI_THIEU_KY_LUC = 92;
export const TOI_THIEU_MUC_KY_LUC = 15;
export const TOI_THIEU_KY_TU_KY_LUC = 80;
export const TOI_THIEU_THOI_GIAN_KY_LUC_GIAY = 20;
export const WPM_TOI_DA_HOP_LE = 160;
export const MS_MUC_QUA_NHANH = 120;
export const SO_MUC_QUA_NHANH_LIEN_TIEP = 3;
export const TOI_DA_LICH_SU_GO_PHIM = 20;

export const GO_PHIM_CAU_HINH = {
  chuan: {
    loai: 'chuan',
    ten: 'Mức Chuẩn (Từ vựng rơi)',
    ten_ngan: 'Chuẩn',
    thoi_gian_giay: THOI_GIAN_VAN_GIAY,
    so_muc: 65,
    muc_tieu_wpm: 30,
    muc_tieu_chinh_xac: 92,
    thuong_muc_giay: 120, // +2 phut
    mo_ta: '65 từ vựng Tiếng Anh A2–B2 rơi · Đạt ≥30 WPM & ≥92% chính xác → +2 phút',
  },
  toc_do: {
    loai: 'toc_do',
    ten: 'Mức Tốc độ cao (Câu học thuật)',
    ten_ngan: 'Tốc độ cao',
    thoi_gian_giay: THOI_GIAN_VAN_GIAY,
    so_muc: 24,
    muc_tieu_wpm: 45,
    muc_tieu_chinh_xac: 95,
    thuong_muc_giay: 180, // +3 phut
    mo_ta: '24 câu Tiếng Anh học thuật ngắn · Đạt ≥45 WPM & ≥95% chính xác → +3 phút',
  },
};

export const LOAI_GO_PHIM_HOP_LE = new Set(['chuan', 'toc_do']);

// Huong dan go 10 ngon mien phi (0% giam thuong)
export const TAI_LIEU_GO_PHIM = {
  tieu_de: 'Hướng dẫn gõ 10 ngón chuẩn (miễn phí — 0% giảm thưởng)',
  tom_tat: 'Đặt đúng 8 ngón trên hàng phím cơ sở A S D F – J K L ;, giữ cổ tay thẳng và luôn ưu tiên độ chính xác trước tốc độ.',
  diem_chinh: [
    'Hàng phím cơ sở (Home Row): Tay trái đặt 4 ngón lên A (út), S (áp út), D (giữa), F (trỏ). Tay phải đặt 4 ngón lên J (trỏ), K (giữa), L (áp út), ; (út). Hai ngón cái đặt nhẹ trên phím cách (Space).',
    'Tìm phím không cần nhìn: Hai phím F và J luôn có gờ nổi nhỏ ở đáy phím — mỗi khi rời tay, chỉ cần đưa 2 ngón trỏ chạm lại đúng gờ nổi F và J là toàn bộ 8 ngón về đúng vị trí.',
    'Giữ cổ tay đúng tư thế: Ngồi thẳng lưng, khuỷu tay tạo góc khoảng 90 độ, giữ cổ tay thẳng và hơi nâng nhẹ song song với mặt bàn phím (tránh gập cổ tay hoặc tì đè cứng lên cạnh bàn để không bị mỏi).',
    'Nguyên tắc vàng — Chính xác trước, Tốc độ sau: Gõ đều tay và đạt ≥92%–95% chính xác luôn nhanh hơn gõ vội rồi phải sửa sai. Vượt kỷ lục cá nhân từ +2 WPM trở lên (đạt ≥92% chính xác) nhận thưởng nóng +5 phút (thưởng ngoài trần 20p/ngày)!',
  ],
  vi_du: 'Mẹo thực chiến 90 giây: Đặt sẵn ngón trỏ lên F và J trước khi bấm Bắt đầu. Khoá mắt vào thiên thạch đang rơi, đọc trước cụm từ tiếp theo và gõ mượt từng nhịp!',
};

function c(en, vi, chu_de) {
  return { en, vi, chu_de };
}

// Kho 50 cau tieng Anh ngan hoan chinh (5 chu de: Khoa hoc, Lich su, Dia ly, Cong nghe, Doi song).
// 100% ASCII tu nhien, gon muot de go phim nhanh, khong chua ten rieng.
export const KHO_CAU_GO_PHIM = [
  // 1. Khoa hoc (10 cau)
  c('Earth orbits the Sun once every year.', 'Trái Đất quay quanh Mặt Trời một vòng mỗi năm.', 'science'),
  c('Solar panels turn sunlight into clean energy.', 'Tấm pin mặt trời biến ánh nắng thành năng lượng sạch.', 'science'),
  c('Water freezes into solid ice at zero degrees.', 'Nước đóng băng thành đá rắn ở không độ.', 'science'),
  c('Green plants make food through photosynthesis.', 'Thực vật xanh tạo thức ăn nhờ quang hợp.', 'science'),
  c('Gravity keeps the Moon moving around Earth.', 'Trọng lực giữ Mặt Trăng chuyển động quanh Trái Đất.', 'science'),
  c('Sound waves travel faster in water than in air.', 'Sóng âm truyền trong nước nhanh hơn trong không khí.', 'science'),
  c('A magnet attracts objects made of iron or steel.', 'Nam châm hút các vật làm bằng sắt hoặc thép.', 'science'),
  c('Every living organism is built from tiny cells.', 'Mọi sinh vật sống đều được cấu tạo từ các tế bào nhỏ bé.', 'science'),
  c('Light travels much faster than any rocket today.', 'Ánh sáng truyền nhanh hơn rất nhiều so với mọi tên lửa ngày nay.', 'science'),
  c('The ozone layer shields Earth from harsh rays.', 'Tầng ô-zôn che chắn Trái Đất khỏi các tia có hại.', 'science'),

  // 2. Lich su (10 cau)
  c('Ancient sailors used stars to cross wide oceans.', 'Các thuỷ thủ cổ đại dùng các vì sao để vượt đại dương rộng lớn.', 'history'),
  c('The printing press helped books reach everyone.', 'Máy in giúp sách vở đến được với mọi người.', 'history'),
  c('The Silk Road linked traders across two continents.', 'Con đường Tơ lụa kết nối thương nhân khắp hai châu lục.', 'history'),
  c('Steam engines powered factories and early trains.', 'Động cơ hơi nước vận hành nhà máy và các đoàn tàu sơ khai.', 'history'),
  c('Ancient pyramids still stand strong in the desert.', 'Các kim tự tháp cổ đại vẫn đứng vững giữa sa mạc.', 'history'),
  c('The compass changed sea voyages around the world.', 'La bàn đã thay đổi các chuyến hải trình trên toàn thế giới.', 'history'),
  c('Paper was first made from plant fibers long ago.', 'Giấy ban đầu được làm từ sợi thực vật từ rất lâu trước đây.', 'history'),
  c('Museums preserve stories and tools from the past.', 'Bảo tàng lưu giữ những câu chuyện và công cụ từ quá khứ.', 'history'),
  c('Early farmers built towns beside fertile rivers.', 'Những nông dân sơ khai xây thị trấn bên các dòng sông màu mỡ.', 'history'),
  c('Renaissance artists studied nature and geometry.', 'Các nghệ sĩ thời Phục hưng nghiên cứu tự nhiên và hình học.', 'history'),

  // 3. Dia ly (10 cau)
  c('The Pacific Ocean is the largest ocean on Earth.', 'Thái Bình Dương là đại dương lớn nhất trên Trái Đất.', 'geography'),
  c('Rainforests provide oxygen and shelter wildlife.', 'Rừng mưa nhiệt đới cung cấp ô-xy và che chở động vật hoang dã.', 'geography'),
  c('High mountains are much colder near their peaks.', 'Những ngọn núi cao lạnh hơn rất nhiều ở gần đỉnh.', 'geography'),
  c('Rivers carry rich soil down to coastal deltas.', 'Các dòng sông mang phù sa màu mỡ xuống vùng châu thổ ven biển.', 'geography'),
  c('The equator divides the globe into two halves.', 'Đường xích đạo chia địa cầu thành hai bán cầu.', 'geography'),
  c('Volcanoes release hot lava from deep underground.', 'Núi lửa phun trào dung nham nóng từ sâu dưới lòng đất.', 'geography'),
  c('Time zones shift as you travel east or west.', 'Múi giờ thay đổi khi bạn di chuyển về phía đông hoặc phía tây.', 'geography'),
  c('Glaciers slowly carve deep valleys through rock.', 'Sông băng từ từ đẽo nên những thung lũng sâu xuyên qua đá.', 'geography'),
  c('Coral reefs protect shorelines from strong waves.', 'Rạn san hô bảo vệ đường bờ biển khỏi những con sóng mạnh.', 'geography'),
  c('Deserts receive very little rainfall each year.', 'Các sa mạc nhận được rất ít lượng mưa mỗi năm.', 'geography'),

  // 4. Cong nghe (10 cau)
  c('Strong passwords protect your online accounts.', 'Mật khẩu mạnh bảo vệ các tài khoản trực tuyến của bạn.', 'tech_school'),
  c('Computers follow clear steps called algorithms.', 'Máy tính làm theo các bước rõ ràng gọi là thuật toán.', 'tech_school'),
  c('Satellites send weather maps down to stations.', 'Vệ tinh gửi bản đồ thời tiết xuống các trạm mặt đất.', 'tech_school'),
  c('Robots help engineers build cars with precision.', 'Rô-bốt giúp kỹ sư lắp ráp ô tô với độ chính xác cao.', 'tech_school'),
  c('Touch typing saves time on every school report.', 'Gõ 10 ngón giúp tiết kiệm thời gian cho mọi báo cáo học tập.', 'tech_school'),
  c('Fiber cables carry data across oceans at light speed.', 'Cáp quang truyền dữ liệu xuyên đại dương với tốc độ ánh sáng.', 'tech_school'),
  c('Clean code is easier to test and improve later.', 'Mã nguồn sạch dễ kiểm thử và cải tiến hơn về sau.', 'tech_school'),
  c('Sensors allow smart cars to detect obstacles early.', 'Cảm biến giúp xe thông minh phát hiện vật cản từ sớm.', 'tech_school'),
  c('Backups keep important files safe from sudden loss.', 'Bản sao lưu giữ các tệp quan trọng an toàn khỏi mất mát bất ngờ.', 'tech_school'),
  c('Space probes explore distant planets for science.', 'Tàu thăm dò vũ trụ khám phá các hành tinh xa xôi cho khoa học.', 'tech_school'),

  // 5. Doi song (10 cau)
  c('Daily reading expands vocabulary and imagination.', 'Đọc sách mỗi ngày mở rộng vốn từ vựng và trí tưởng tượng.', 'life_finance'),
  c('Saving part of your allowance builds good habits.', 'Tiết kiệm một phần tiền tiêu vặt rèn thói quen tốt.', 'life_finance'),
  c('Good sleep helps your brain remember new lessons.', 'Giấc ngủ tốt giúp bộ não ghi nhớ các bài học mới.', 'life_finance'),
  c('Drinking enough water keeps your body energized.', 'Uống đủ nước giúp cơ thể bạn luôn tràn đầy năng lượng.', 'life_finance'),
  c('Short breaks keep your eyes healthy while studying.', 'Những quãng nghỉ ngắn giúp đôi mắt khoẻ mạnh khi học bài.', 'life_finance'),
  c('Teamwork turns hard challenges into shared wins.', 'Làm việc nhóm biến thử thách khó thành chiến thắng chung.', 'life_finance'),
  c('Steady practice beats rushing every single time.', 'Luyện tập đều đặn luôn thắng sự vội vàng trong mọi lần.', 'life_finance'),
  c('Clear goals help you measure your real progress.', 'Mục tiêu rõ ràng giúp bạn đo lường tiến bộ thực sự của mình.', 'life_finance'),
  c('Fresh fruit and vegetables fuel active students.', 'Trái cây và rau củ tươi tiếp năng lượng cho học sinh năng động.', 'life_finance'),
  c('Accuracy first will unlock faster typing speeds.', 'Chính xác trước sẽ mở khoá tốc độ gõ phím nhanh hơn.', 'life_finance'),
];

function xaoTron(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Sinh danh sach muc go cho 1 van (chuan: 65 tu A2-B2 chu thuong; toc_do: 24 cau ngan).
export function taoVanGoPhim(loai) {
  if (!LOAI_GO_PHIM_HOP_LE.has(loai)) {
    throw new Error('Mức độ gõ phím không hợp lệ (chỉ nhận chuan hoặc toc_do)');
  }
  const ch = GO_PHIM_CAU_HINH[loai];
  let danh_sach = [];

  if (loai === 'chuan') {
    const pool = xaoTron(KHO_TU_O_CHU);
    danh_sach = pool.slice(0, ch.so_muc).map((w, idx) => ({
      idx,
      text: w.tu.toLowerCase(),
      vi: w.goi_y_vi,
      chu_de: w.chu_de,
    }));
  } else {
    const pool = xaoTron(KHO_CAU_GO_PHIM);
    danh_sach = pool.slice(0, ch.so_muc).map((item, idx) => ({
      idx,
      text: item.en,
      vi: item.vi,
      chu_de: item.chu_de,
    }));
  }

  return {
    loai: ch.loai,
    ten_loai: ch.ten,
    ten_ngan: ch.ten_ngan,
    thoi_gian_giay: ch.thoi_gian_giay,
    muc_tieu_wpm: ch.muc_tieu_wpm,
    muc_tieu_chinh_xac: ch.muc_tieu_chinh_xac,
    thuong_muc_giay: ch.thuong_muc_giay,
    danh_sach,
  };
}

// Cham van go phim 100% tren server (tinh WPM theo thoi gian server, chong paste/script, xet ky luc +5p).
export function chamVanGoPhim(van, { da_go = [], phim_sai = 0 } = {}, kyLucCu = 0, nowMs = Date.now()) {
  const ch = GO_PHIM_CAU_HINH[van.loai] || GO_PHIM_CAU_HINH.chuan;
  const ds = Array.isArray(van.danh_sach) ? van.danh_sach : [];
  const batDauLuc = Number(van.bat_dau_luc) || nowMs;
  const rawThoiGianS = Math.max(1, (nowMs - batDauLuc) / 1000);
  // Hien thi thoi gian van kep [1..95s], nhung tinh WPM dung thoi gian that >= rawThoiGianS de khong the nen/keo gian!
  const thoi_gian_s = Math.max(1, Math.min(95, rawThoiGianS));
  const thoiGianTinhWpmS = Math.max(thoi_gian_s, rawThoiGianS);

  const seenIdx = new Set();
  let so_tu_dung = 0;
  let ky_tu_dung = 0;
  let lienTiepNhanh = 0;
  let maxLienTiepNhanh = 0;

  if (Array.isArray(da_go)) {
    for (const item of da_go) {
      if (!item || typeof item !== 'object') continue;
      const idx = Number(item.idx);
      if (!Number.isInteger(idx) || idx < 0 || idx >= ds.length || seenIdx.has(idx)) continue;
      const mucGoc = ds[idx];
      if (!mucGoc || typeof item.text !== 'string') continue;
      if (item.text !== mucGoc.text) continue;

      seenIdx.add(idx);
      so_tu_dung += 1;
      ky_tu_dung += mucGoc.text.length;

      if (item.ms !== undefined && item.ms !== null) {
        const msNum = Number(item.ms);
        if (Number.isFinite(msNum) && msNum < MS_MUC_QUA_NHANH) {
          lienTiepNhanh += 1;
          if (lienTiepNhanh > maxLienTiepNhanh) maxLienTiepNhanh = lienTiepNhanh;
        } else {
          lienTiepNhanh = 0;
        }
      } else {
        lienTiepNhanh = 0;
      }
    }
  }

  const phimSaiHopLe = Math.max(0, Math.floor(Number(phim_sai) || 0));
  const wpm = ky_tu_dung > 0 ? Math.round((ky_tu_dung / 5) / (thoiGianTinhWpmS / 60)) : 0;
  const chinh_xac = ky_tu_dung > 0
    ? Math.round((100 * ky_tu_dung) / Math.max(1, ky_tu_dung + phimSaiHopLe))
    : 0;

  const lyDoGianLan = [];
  if (wpm > WPM_TOI_DA_HOP_LE) {
    lyDoGianLan.push(`tốc độ bất thường (${wpm} WPM > ${WPM_TOI_DA_HOP_LE} WPM)`);
  }
  if (maxLienTiepNhanh >= SO_MUC_QUA_NHANH_LIEN_TIEP) {
    lyDoGianLan.push(`${maxLienTiepNhanh} mục liên tiếp dưới ${MS_MUC_QUA_NHANH}ms`);
  }
  const nghi_gian_lan = lyDoGianLan.length > 0;

  // Du luong go toi thieu (>= 15 muc hoac >= 80 ky tu dung) va thoi gian choi that >= 20s
  const duLuongToiThieu = (so_tu_dung >= TOI_THIEU_MUC_KY_LUC || ky_tu_dung >= TOI_THIEU_KY_TU_KY_LUC)
    && rawThoiGianS >= TOI_THIEU_THOI_GIAN_KY_LUC_GIAY;

  const dat_muc_tieu = !nghi_gian_lan
    && duLuongToiThieu
    && wpm >= ch.muc_tieu_wpm
    && chinh_xac >= ch.muc_tieu_chinh_xac;

  const kyLucCuSo = Math.max(0, Math.floor(Number(kyLucCu) || 0));
  const vuotNguongKyLuc = kyLucCuSo === 0
    ? wpm >= NGUONG_KY_LUC_DAU_WPM
    : wpm >= kyLucCuSo + BUOC_VUOT_KY_LUC_WPM;

  const lap_ky_luc = !nghi_gian_lan
    && duLuongToiThieu
    && chinh_xac >= CHINH_XAC_TOI_THIEU_KY_LUC
    && wpm >= NGUONG_KY_LUC_DAU_WPM
    && vuotNguongKyLuc;

  const ky_luc_moi = lap_ky_luc ? wpm : kyLucCuSo;
  const thuong_muc_giay = dat_muc_tieu ? ch.thuong_muc_giay : 0;
  const thuong_ky_luc_giay = lap_ky_luc ? THUONG_KY_LUC_GIAY : 0;
  const thuong_van_giay = nghi_gian_lan ? 0 : (thuong_muc_giay + thuong_ky_luc_giay);

  return {
    loai: ch.loai,
    ten_loai: ch.ten,
    thoi_gian_s: Math.round(thoi_gian_s),
    thoi_gian_thuc_s: Math.round(rawThoiGianS),
    so_tu_dung,
    ky_tu_dung,
    phim_sai: phimSaiHopLe,
    wpm,
    chinh_xac,
    muc_tieu_wpm: ch.muc_tieu_wpm,
    muc_tieu_chinh_xac: ch.muc_tieu_chinh_xac,
    du_luong_toi_thieu: duLuongToiThieu,
    dat_muc_tieu,
    lap_ky_luc,
    ky_luc_cu: kyLucCuSo,
    ky_luc_moi,
    thuong_muc_giay,
    thuong_ky_luc_giay,
    thuong_van_giay,
    nghi_gian_lan,
    ly_do_gian_lan: lyDoGianLan.join('; '),
  };
}

export function thongKeGoPhim(tienDo) {
  const td = tienDo && typeof tienDo === 'object' ? tienDo : {};
  const ls = Array.isArray(td.lich_su_go_phim) ? td.lich_su_go_phim : [];
  const hopLe = ls.filter((v) => v && !v.nghi_gian_lan && (Number(v.ky_tu_dung) || 0) > 0);
  const tb_wpm = hopLe.length
    ? Math.round(hopLe.reduce((s, v) => s + (Number(v.wpm) || 0), 0) / hopLe.length)
    : null;
  const tb_chinh_xac = hopLe.length
    ? Math.round(hopLe.reduce((s, v) => s + (Number(v.chinh_xac) || 0), 0) / hopLe.length)
    : null;
  return {
    ky_luc_wpm: Math.max(0, Math.floor(Number(td.ky_luc_wpm) || 0)),
    ky_luc_luc: Number(td.ky_luc_luc) || 0,
    so_van_go_phim: ls.length,
    tb_wpm,
    tb_chinh_xac,
    lich_su_go_phim: ls.slice(0, TOI_DA_LICH_SU_GO_PHIM),
  };
}
