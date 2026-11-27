-- Nhieu gia dinh dung chung mot server. Gia dinh 1 = nha chu server (dung PIN + AGENT_TOKEN cu trong secret).
-- Gia dinh khac vao bang ma moi (chu server tao tren web), ghep dien thoai bang QR hien luc cai.
CREATE TABLE IF NOT EXISTS gia_dinh (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ma TEXT NOT NULL UNIQUE,          -- ma gia dinh (ngau nhien), go cung PIN khi dang nhap tren dien thoai moi
  ten TEXT,
  tao_luc INTEGER NOT NULL,
  pin_bam TEXT, pin_muoi TEXT,      -- PBKDF2; gia dinh 1 de trong => dung secret PIN
  la_chu INTEGER NOT NULL DEFAULT 0, -- 1 = duoc tao ma moi
  cho_chup INTEGER NOT NULL DEFAULT 1, -- 1 = chup man hinh; 0 = chu server tat rieng nha nay (anh khong len server)
  ma_moi TEXT
);
INSERT OR IGNORE INTO gia_dinh(id, ma, ten, tao_luc, la_chu, cho_chup) VALUES (1, lower(hex(randomblob(5))), 'Nhà chủ', 0, 1, 1);

-- Ma moi: 7 ngay, toi da 2 may (moi lan cai mot may tru mot luot). Lan dung dau tao gia dinh.
CREATE TABLE IF NOT EXISTS ma_moi (
  ma TEXT PRIMARY KEY, ten TEXT, tao_luc INTEGER NOT NULL, het_han INTEGER NOT NULL,
  toi_da INTEGER NOT NULL DEFAULT 2, da_dung INTEGER NOT NULL DEFAULT 0, gd INTEGER, thu_hoi INTEGER NOT NULL DEFAULT 0
);
-- Khoa may (sha256 cua token). Gia dinh 1 van dung secret AGENT_TOKEN.
CREATE TABLE IF NOT EXISTS khoa_may (bam TEXT PRIMARY KEY, gd INTEGER NOT NULL, may TEXT NOT NULL, tao_luc INTEGER NOT NULL);
-- Phien dang nhap dien thoai (sha256 cua cookie).
CREATE TABLE IF NOT EXISTS phien (bam TEXT PRIMARY KEY, gd INTEGER NOT NULL, tao_luc INTEGER NOT NULL);
-- Ma ghep dien thoai (QR): dung 1 lan, song 15 phut.
CREATE TABLE IF NOT EXISTS ma_ghep (bam TEXT PRIMARY KEY, gd INTEGER NOT NULL, het_han INTEGER NOT NULL, da_dung INTEGER NOT NULL DEFAULT 0);

ALTER TABLE may ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
ALTER TABLE nhat_ky ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
ALTER TABLE yeu_cau ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
ALTER TABLE quy_tac ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
ALTER TABLE push_sub ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
ALTER TABLE anh ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
ALTER TABLE hoat_dong ADD COLUMN gd INTEGER NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS idx_nhat_ky_gd ON nhat_ky(gd, id);
CREATE INDEX IF NOT EXISTS idx_yeu_cau_gd ON yeu_cau(gd, trang_thai);
CREATE INDEX IF NOT EXISTS idx_hoat_dong_gd ON hoat_dong(gd, ts);
CREATE INDEX IF NOT EXISTS idx_anh_gd ON anh(gd, ts);
-- Quy tac duyet phan mem: duy nhat theo tung gia dinh.
DROP INDEX IF EXISTS idx_quy_tac;
CREATE UNIQUE INDEX IF NOT EXISTS idx_quy_tac_gd ON quy_tac(gd, loai, gia_tri);

-- Kenh YouTube: hai nha cung chon mot kenh => khoa chinh (gd, id).
CREATE TABLE kenh_yt_moi (gd INTEGER NOT NULL DEFAULT 1, id TEXT NOT NULL, ten TEXT, handle TEXT, ts INTEGER NOT NULL, PRIMARY KEY (gd, id));
INSERT INTO kenh_yt_moi(gd, id, ten, handle, ts) SELECT 1, id, ten, handle, ts FROM kenh_yt;
DROP TABLE kenh_yt;
ALTER TABLE kenh_yt_moi RENAME TO kenh_yt;
