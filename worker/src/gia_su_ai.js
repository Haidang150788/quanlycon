// Gia su AI Gemini Flash cho he thong luyen tap Toan 7.
// Tuan thu quy tac thiet ke AI:
//   - AI KHONG cham diem, KHONG tinh dap so, KHONG nam moc thuong/tran ngay (code quyet 100%).
//   - Cong gioi han luot goi (60 luot/ngay/gia dinh theo +07:00) nam o CODE, khong giao AI tu dung.
//   - Thieu GEMINI_API_KEY, vuot nguong, timeout, loi mang, hay AI lo dap so => fallback 100% ve code.

import { ngayVN } from './luat.js';
import { khoaCaiDat } from './giadinh.js';
import { giaiThichLoiSaiCode } from './toan7.js';

// Ly do chon model (bat buoc ghi canh khai bao model):
// (1) Sai thi ai tra gia: AI khong cham diem va khong tinh dap so (code tinh & cham 100%); AI chi
//     giai thich loi sai (2-3 cau) hoac bien tau ngu canh toan loi van. Neu AI sai/lech khuon/lo dap so,
//     code tu chan va fallback ngay ve cau giai thich/de mau viet san, khong ai thiet hai.
// (2) Code kiem duoc dau ra khong: CO — kiem JSON schema, kiem do dai, kiem giu nguyen 100% du kien so
//     cua de goc, loc chan lo dap an (coLoDapAn), va timeout 4 giay.
// (3) Uoc tien/thang: cong code gioi han toi da 60 luot/ngay/gia dinh (~1.800 luot/thang) x ~500 token/luot
//     = ~0,9M token/thang x gia Gemini Flash (~0,15-0,60 USD/1M token) => < 0,3 USD/thang (~7.000d/thang).
export const GEMINI_MODEL_MAC_DINH = 'gemini-2.5-flash';
export const TOI_DA_AI_NGAY = 60;
const TIMEOUT_AI_MS = 4000;

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function bienTheDapAn(tok) {
  const s = String(tok || '').trim();
  if (!s) return [];
  const out = new Set([s]);
  if (s.includes('.')) out.add(s.replace('.', ','));
  if (s.includes(',')) out.add(s.replace(',', '.'));
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
      const dec = a / b;
      const decStr = String(Number(dec.toFixed(4)));
      if (Math.abs(dec - Number(decStr)) < 1e-9) {
        out.add(decStr);
        out.add(decStr.replace('.', ','));
      }
    }
  }
  return [...out];
}

function chuaSoDocLap(vanBan, tok) {
  const re = new RegExp(`(?<![\\d.,/\\-])${escapeRegex(tok)}(?![\\d.,/])`, 'i');
  return re.test(vanBan);
}

// Loc chan AI lo mieng nhac dap an cuoi trong loi giai thich / goi y.
export function coLoDapAn(vanBan, bai) {
  const txt = String(vanBan || '').replace(/[\u2212\u2013\u2014]/g, '-');
  if (!txt || !bai || !bai.dap_an) return false;
  const de = String(bai.de_bai || '').replace(/[\u2212\u2013\u2014]/g, '-');
  const tokens = String(bai.dap_an).split(';').map((x) => x.trim()).filter(Boolean);

  for (const tok of tokens) {
    for (const v of bienTheDapAn(tok)) {
      // 1) Chan tuyet doi cac cum "dap an la X", "ket qua la X", "= X", "ra X"
      const reLo = new RegExp(`(?:đáp\\s*(?:án|số)|kết\\s*quả|bằng|ra\\s*là|ra\\s*kết\\s*quả|x\\s*=|=)\\s*[:=]?\\s*${escapeRegex(v)}(?![\\d.,/])`, 'i');
      if (reLo.test(txt)) return true;

      // 2) Neu dap so KHONG nam san trong de bai => bat ky su xuat hien doc lap nao cung coi la lo
      if (!chuaSoDocLap(de, v) && chuaSoDocLap(txt, v)) return true;
    }
  }
  return false;
}

export function kiemTraBienTau(deMoi, bai) {
  const s = String(deMoi || '').trim();
  if (s.length < 25 || s.length > 650) return false;
  const batBuoc = bai && bai.du_kien_ai && Array.isArray(bai.du_kien_ai.so_bat_buoc)
    ? bai.du_kien_ai.so_bat_buoc
    : [];
  for (const so of batBuoc) {
    if (!s.includes(String(so))) return false;
  }
  if (coLoDapAn(s, bai)) return false;
  return true;
}

// Doc va tang bo dem luot AI trong ngay (+07:00) o bang KV cai_dat.
export async function docLuotAIHomNay(env, gd, nowMs = Date.now()) {
  const homNay = ngayVN(nowMs);
  if (!env || !env.DB) return { ngay: homNay, dem: 0 };
  const r = await env.DB.prepare('SELECT v FROM cai_dat WHERE k=?').bind(khoaCaiDat(gd, 'hoc_ai_luot')).first();
  if (!r) return { ngay: homNay, dem: 0 };
  try {
    const o = JSON.parse(r.v);
    if (o && o.ngay === homNay) return { ngay: homNay, dem: Math.max(0, Math.trunc(Number(o.dem) || 0)) };
  } catch {}
  return { ngay: homNay, dem: 0 };
}

async function tangLuotAI(env, gd, homNay, demMoi) {
  if (!env || !env.DB) return;
  await env.DB.prepare('INSERT INTO cai_dat(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v')
    .bind(khoaCaiDat(gd, 'hoc_ai_luot'), JSON.stringify({ ngay: homNay, dem: demMoi })).run();
}

async function goiGeminiFlash(env, prompt, { fetchImpl = fetch, jsonMode = false, timeoutMs = TIMEOUT_AI_MS } = {}) {
  const key = String((env && env.GEMINI_API_KEY) || '').trim();
  if (!key) return null;
  const model = String((env && env.GEMINI_MODEL) || GEMINI_MODEL_MAC_DINH).trim() || GEMINI_MODEL_MAC_DINH;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 220,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    };
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify(body),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });
    if (!res || !res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
    return text || null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Chuc nang 1: Giai thich loi sai ca nhan hoa khi con nop sai (cam lo dap an).
export async function giaiThichLoiSaiAI(env, gd, bai, traLoiCon, nowMs = Date.now(), opts = {}) {
  const fallback = giaiThichLoiSaiCode(bai, traLoiCon);
  const key = String((env && env.GEMINI_API_KEY) || '').trim();
  if (!key) return { text: fallback, nguon: 'code' };

  const luot = await docLuotAIHomNay(env, gd, nowMs);
  if (luot.dem >= TOI_DA_AI_NGAY) {
    return { text: fallback, nguon: 'code' };
  }

  const prompt = [
    'Bạn là gia sư Toán lớp 7 thân thiện tại Việt Nam.',
    'Học sinh vừa nộp đáp số chưa đúng. Hãy viết 2 đến 3 câu ngắn gọn bằng tiếng Việt chỉ ra lỗi dễ mắc dựa trên câu trả lời của học sinh và gợi ý cách tự sửa.',
    'QUY TẮC BẮT BUỘC: TUYỆT ĐỐI KHÔNG nêu đáp số cuối cùng, không tính ra kết quả cuối, không mắng học sinh.',
    `Chuyên đề: ${bai.ten_chuyen_de || bai.chuyen_de}`,
    `Đề bài: ${bai.de_bai}`,
    `Đáp án đúng (chỉ để bạn đối chiếu lỗi sai, CẤM viết ra): ${bai.dap_an}`,
    `Câu trả lời học sinh vừa nhập: ${String(traLoiCon || '').slice(0, 60)}`,
  ].join('\n');

  await tangLuotAI(env, gd, luot.ngay, luot.dem + 1);
  const raw = await goiGeminiFlash(env, prompt, opts);
  if (!raw) return { text: fallback, nguon: 'code' };

  const sach = raw.replace(/\s+/g, ' ').trim().slice(0, 360);
  if (sach.length < 15 || coLoDapAn(sach, bai)) {
    return { text: fallback, nguon: 'code' };
  }
  return { text: sach, nguon: 'ai' };
}

// Chuc nang 2: Bien tau ngu canh toan loi van (giu nguyen 100% du kien so & dap an do code sinh).
export async function bienTauLoiVanAI(env, gd, bai, nowMs = Date.now(), opts = {}) {
  if (!bai || !bai.bai_loi_van || !bai.du_kien_ai) {
    return { de_bai: bai ? bai.de_bai : '', nguon: 'code' };
  }
  const key = String((env && env.GEMINI_API_KEY) || '').trim();
  if (!key) return { de_bai: bai.de_bai, nguon: 'code' };

  const luot = await docLuotAIHomNay(env, gd, nowMs);
  if (luot.dem >= TOI_DA_AI_NGAY) {
    return { de_bai: bai.de_bai, nguon: 'code' };
  }

  const prompt = [
    'Viết lại đề bài toán lời văn lớp 7 sau theo một bối cảnh thực tế gần gũi với học sinh (thể thao, mua sắm, du lịch, khoa học, thiên nhiên).',
    'QUY TẮC BẮT BUỘC:',
    `1. Giữ NGUYÊN CHÍNH XÁC mọi con số sau: ${bai.du_kien_ai.so_bat_buoc.join(', ')}.`,
    '2. Giữ nguyên quan hệ toán học, câu hỏi và đơn vị hỏi để đáp số không đổi.',
    '3. Không nêu tên trường hay tên riêng cụ thể. Không nêu đáp số.',
    '4. Trả về đúng JSON dạng {"de_bai": "..."} (2-3 câu ngắn gọn tiếng Việt).',
    `Đề gốc: ${bai.de_bai}`,
  ].join('\n');

  await tangLuotAI(env, gd, luot.ngay, luot.dem + 1);
  const raw = await goiGeminiFlash(env, prompt, { ...opts, jsonMode: true });
  if (!raw) return { de_bai: bai.de_bai, nguon: 'code' };

  try {
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.de_bai === 'string' && kiemTraBienTau(parsed.de_bai, bai)) {
      return { de_bai: parsed.de_bai.trim(), nguon: 'ai' };
    }
  } catch {}
  return { de_bai: bai.de_bai, nguon: 'code' };
}
