// Tranh boc lai cau trac nghiem con moi lam gan day.
// Mau NHAP SO doi so lieu moi lan nen khong loai; chi loai mau trac nghiem (noi dung co dinh).

export const TOI_DA_TN_GAN_DAY = 40; // moi chuyen de

// loaiTru: ma mau, hoac danh sach ma mau, cau vua lam dung dau.
// Con cau chua lam => bo het cau da lam. Da lam het => chi giu nua lam lau nhat.
export function locCauGanDay(ungVien, loaiTru, layMa, laTracNghiem) {
  const ganDay = (Array.isArray(loaiTru) ? loaiTru : [loaiTru]).filter(Boolean);
  if (!ganDay.length || ungVien.length <= 1) return ungVien;
  const tn = ungVien.filter(laTracNghiem);
  const chuaLam = tn.filter((m) => !ganDay.includes(layMa(m)));
  let giuLai = chuaLam;
  if (!chuaLam.length && tn.length > 1) {
    const lauNhatTruoc = [...tn].sort((a, b) => ganDay.indexOf(layMa(b)) - ganDay.indexOf(layMa(a)));
    giuLai = lauNhatTruoc.slice(0, Math.ceil(tn.length / 2));
  }
  const kq = ungVien.filter((m) => !laTracNghiem(m) || giuLai.includes(m));
  return kq.length ? kq : ungVien;
}

// Ghi nhan mot cau trac nghiem vua dua cho con: dua len dau danh sach cua chuyen de.
export function themTnGanDay(so, chuyenDe, ma) {
  const goc = so && typeof so === 'object' && !Array.isArray(so) ? so : {};
  const cu = Array.isArray(goc[chuyenDe]) ? goc[chuyenDe] : [];
  return { ...goc, [chuyenDe]: [ma, ...cu.filter((x) => x !== ma)].slice(0, TOI_DA_TN_GAN_DAY) };
}
