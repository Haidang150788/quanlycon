// Môn / nhóm chuyên đề "Bản lĩnh tuổi mới lớn" (tuoi_moi_lon):
//   1) tml_day_thi      — Khoa học cơ thể & Dậy thì
//   2) tml_an_toan_mang — An toàn mạng, Ranh giới cá nhân & Tự bảo vệ
//   3) tml_tam_ly_nao   — Não bộ tuổi teen, Dopamine & Ổn định tâm lý
// Chuẩn y khoa, tôn trọng, thẳng thắn, không lên lớp đạo đức, không dọa dẫm.
// Thuần JS, zero external deps, hỗ trợ seed xác định cho test.

import { taoRng } from './toan7.js';

export const MON_TUOI_MOI_LON = {
  ma: 'tuoi_moi_lon',
  ten: 'Bản lĩnh tuổi mới lớn',
  ten_ngan: 'Tuổi mới lớn',
  bieu_tuong: '🧭',
  mau: '#0d9488',
};

export const CHUYEN_DE_TUOI_MOI_LON = [
  {
    ma: 'tml_day_thi',
    mon: 'tuoi_moi_lon',
    ten_mon: 'Bản lĩnh tuổi mới lớn',
    bieu_tuong: '🧭',
    ten: 'Khoa học cơ thể & Dậy thì',
    mo_ta: 'Trục nội tiết, hormone dậy thì, mụn, giấc ngủ sâu, vệ sinh cá nhân & tôn trọng thay đổi sinh lý',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'tml_an_toan_mang',
    mon: 'tuoi_moi_lon',
    ten_mon: 'Bản lĩnh tuổi mới lớn',
    bieu_tuong: '🧭',
    ten: 'An toàn mạng, Ranh giới cá nhân & Tự bảo vệ',
    mo_ta: 'Ranh giới cơ thể, đồng thuận, nhận diện grooming, xử lý nội dung 18+/bạo lực & dấu chân số',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'tml_tam_ly_nao',
    mon: 'tuoi_moi_lon',
    ten_mon: 'Bản lĩnh tuổi mới lớn',
    bieu_tuong: '🧭',
    ten: 'Não bộ tuổi teen, Dopamine & Ổn định tâm lý',
    mo_ta: 'Hệ viền vs vỏ não trước trán, dopamine rẻ vs bền, cảm nắng lành mạnh, áp lực học & chống bắt nạt',
    hoc_ky: 0,
    mac_dinh: true,
  },
];

export const MA_CHUYEN_DE_TUOI_MOI_LON = new Set(CHUYEN_DE_TUOI_MOI_LON.map((c) => c.ma));
export const CHUYEN_DE_TUOI_MOI_LON_MAC_DINH = CHUYEN_DE_TUOI_MOI_LON.map((c) => c.ma);

// ---------- Bài học tham khảo chuẩn y khoa (MIỄN PHÍ, 0% giảm thưởng) ----------
export const TAI_LIEU_TUOI_MOI_LON = {
  tml_day_thi: {
    tieu_de: 'Khoa học cơ thể & Dậy thì: Hiểu đúng để chủ động chăm sóc bản thân',
    tom_tat: 'Dậy thì là một chương trình sinh học hoàn toàn tự nhiên do não bộ khởi động, giúp cơ thể phát triển chiều cao, sức mạnh và trưởng thành về mặt thể chất lẫn sinh lý.',
    diem_chinh: [
      'Cơ chế nội tiết (trục Hạ đồi – Tuyến yên – Sinh dục): vùng hạ đồi ở não phát tín hiệu GnRH kích thích tuyến yên tiết LH và FSH, từ đó thúc đẩy cơ quan sinh dục tăng tiết Testosterone (chủ yếu ở nam) và Estrogen/Progesterone (chủ yếu ở nữ). Mỗi người có đồng hồ sinh học riêng — dậy thì sớm hay muộn hơn bạn bè 1–2 năm thường vẫn hoàn toàn bình thường.',
      'Thay đổi sinh lý hoàn toàn bình thường: tăng chiều cao vọt (giai đoạn "growth spurt"), thanh quản phát triển khiến giọng nói bị vỡ tạm thời rồi trầm hơn, tuyến bã nhờn hoạt động mạnh dễ gây mụn trứng cá, mồ hôi nhiều hơn do tuyến mồ hôi vùng nách phát triển, và hiện tượng mộng tinh (xuất tinh khi ngủ ở nam) là cơ chế sinh lý hoàn toàn lành mạnh, KHÔNG phải bệnh.',
      'Tôn trọng thay đổi sinh lý của bạn nữ: chu kỳ kinh nguyệt là quá trình sinh lý hoàn toàn tự nhiên của cơ thể nữ giới, đôi khi đi kèm đau bụng hoặc mệt mỏi. Ứng xử văn minh là tuyệt đối không trêu chọc, không bình luận cơ thể người khác; nếu thấy bạn gặp sự cố trang phục hãy tế nhị báo nhỏ với bạn hoặc cô giáo.',
      'Chăm sóc da mụn & vệ sinh cá nhân đúng khoa học: rửa mặt dịu nhẹ 2 lần/ngày (không chà xát mạnh), KHÔNG tự nặn mụn bằng tay bẩn (dễ nhiễm trùng và để lại sẹo rỗ vĩnh viễn) và TUYỆT ĐỐI không dùng kem trộn không rõ nguồn gốc (thường chứa corticoid làm bào mòn da). Tắm hằng ngày sau vận động, vệ sinh vùng kín sạch sẽ bằng nước sạch/dung dịch dịu nhẹ rồi lau khô, thay đồ lót mỗi ngày và dùng lăn khử mùi an toàn nếu cần.',
      'Giấc ngủ sâu 8–9 giờ/đêm là "vũ khí" tăng chiều cao số 1: hormone tăng trưởng (GH) tiết ra mạnh nhất trong các chu kỳ ngủ sâu ban đêm (đặc biệt khung 22h–2h). Thiếu ngủ mãn tính hoặc thức khuya xem màn hình ánh sáng xanh sẽ làm giảm melatonin và cản trở chiều cao lẫn trí nhớ.',
      'Dinh dưỡng & vận động: ưu tiên đạm chất lượng (thịt, cá, trứng, sữa, đậu), canxi và vitamin D (ánh nắng sớm, thực phẩm giàu canxi), rau xanh, uống đủ nước; hạn chế nước ngọt có đường và đồ chiên rán quá nhiều. Vận động thể chất đều đặn 45–60 phút/ngày (bơi, bóng rổ, chạy bộ, xà đơn) giúp xương chắc khoẻ và tinh thần phấn chấn.',
    ],
    vi_du: 'Ví dụ thực tế: Khi thức dậy thấy mộng tinh hoặc nổi mụn tuổi dậy thì, thái độ khoa học nhất là bình tĩnh hiểu đây là dấu hiệu hormone đang hoạt động bình thường — vệ sinh sạch sẽ, ngủ đủ 8–9 tiếng, không tự nặn mụn và trao đổi với bố mẹ/bác sĩ nếu mụn viêm nặng kéo dài.',
  },
  tml_an_toan_mang: {
    tieu_de: 'An toàn mạng, Ranh giới cá nhân & Tự bảo vệ bản thân',
    tom_tat: 'Biết đặt ranh giới rõ ràng cả ngoài đời lẫn trên Internet giúp bạn tự bảo vệ mình trước các bẫy thao túng tinh vi và giữ gìn tương lai lâu dài.',
    diem_chinh: [
      'Quy tắc ranh giới cơ thể & sự đồng thuận (Consent): các vùng riêng tư (vùng đồ lót che chắn) thuộc quyền kiểm soát tuyệt đối của bạn — không ai (kể cả người quen) được phép chạm vào hoặc yêu cầu chụp ảnh trừ trường hợp khám bệnh có bố mẹ chứng kiến. Đồng thời, bạn cũng tôn trọng tuyệt đối ranh giới và chữ "Không" của người khác.',
      'Nhận diện bẫy thao túng trực tuyến ("Grooming"): kẻ xấu thường tạo tài khoản giả làm bạn cùng tuổi, khen ngợi quá mức, tặng quà/skin/item game miễn phí hoặc giả vờ đồng cảm để tạo lòng tin, sau đó dần yêu cầu giữ bí mật với bố mẹ, xin ảnh riêng tư, địa chỉ nhà, tên trường hoặc mật khẩu tài khoản. Nguyên tắc vàng: KHÔNG gặp riêng người quen qua mạng, KHÔNG gửi ảnh cá nhân hay thông tin định vị.',
      'Dấu chân số (Digital Footprint): mọi bức ảnh, video hay tin nhắn gửi qua mạng — kể cả trên ứng dụng "tự huỷ" — đều có thể bị chụp màn hình, lưu vĩnh viễn và dùng để tống tiền (sextortion) hoặc phát tán sau này. Trước khi bấm gửi, luôn tự hỏi: "Nếu ảnh/tin này bị công khai trước cả lớp hoặc sau 5 năm nữa, mình có ổn không?"',
      'Xử lý bình tĩnh & lành mạnh khi vô tình gặp nội dung 18+ hoặc bạo lực: nội dung người lớn trên mạng được dàn dựng phi thực tế; tiếp xúc thường xuyên khi não đang phát triển sẽ làm lệch nhận thức về tình cảm, sự tôn trọng và dễ gây lệ thuộc kích thích mạnh. Nếu vô tình bật phải: đóng tab/thoát ngay, KHÔNG chia sẻ lại cho bạn bè, KHÔNG tự dằn vặt hay xấu hổ thái quá — nếu có thắc mắc tò mò, hãy tìm nguồn y khoa tin cậy hoặc hỏi người lớn đáng tin.',
      'Bảo vệ tài khoản & dữ liệu: dùng mật khẩu mạnh và khác nhau giữa các dịch vụ, bật xác thực 2 bước (2FA), tuyệt đối không chia sẻ mã OTP hoặc bấm link lạ hứa tặng vật phẩm game. Không đăng ảnh thẻ học sinh, đồng phục có tên trường, biển số xe hay lịch trình nhà vắng người lên mạng công khai.',
      'Khi có dấu hiệu đe doạ, tống tiền hoặc ép buộc: KHÔNG làm theo yêu cầu của kẻ xấu (gửi thêm ảnh hoặc chuyển tiền chỉ khiến chúng ép nặng hơn). Hãy dừng trả lời, chụp màn hình làm bằng chứng, chặn tài khoản đó và báo NGAY cho bố mẹ, thầy cô tin cậy hoặc Tổng đài Bảo vệ Trẻ em 111 (miễn phí 24/7).',
    ],
    vi_du: 'Ví dụ xử lý bẫy grooming: Một người mới quen trong game đề nghị nạp gói vật phẩm giá trị và xin gửi ảnh riêng tư kèm lời dặn "đừng nói với bố mẹ". Cách xử trí bản lĩnh là từ chối dứt khoát, không gửi bất kỳ ảnh/thông tin nào, chụp màn hình đoạn chat, chặn tài khoản và báo ngay cho bố mẹ.',
  },
  tml_tam_ly_nao: {
    tieu_de: 'Não bộ tuổi teen, Dopamine & Kỹ năng ổn định tâm lý',
    tom_tat: 'Hiểu cách bộ não tuổi 12–15 vận hành giúp bạn làm chủ cảm xúc, không bị thuật toán mạng xã hội dẫn dắt và vượt qua áp lực học đường một cách vững vàng.',
    diem_chinh: [
      'Cấu trúc não bộ tuổi 12–15: Hệ viền (limbic system — trung tâm cảm xúc, hưng phấn và tìm kiếm phần thưởng) phát triển rất mạnh trong giai đoạn dậy thì, trong khi Vỏ não trước trán (prefrontal cortex — trung tâm phanh hãm, lập kế hoạch và đánh giá hậu quả) vẫn đang hoàn thiện cho tới khoảng 25 tuổi. Điều này giải thích vì sao tuổi teen dễ nóng nảy, bốc đồng hoặc khó tự dứt khỏi màn hình — đó là đặc điểm sinh học, không phải bạn "hư", nhưng bạn hoàn toàn rèn được "cơ bắp tự chủ".',
      'Kỹ thuật tự điều tiết cảm xúc tức thì: khi cơn giận hoặc căng thẳng dâng lên, hệ viền có thể lấn át lý trí trong vài chục giây. Hãy dùng bộ 3 kỹ thuật: (1) Tạm dừng 10 giây trước khi nói/nhắn; (2) Hít thở hộp 4–4–4 (hít vào 4 giây – giữ 4 giây – thở ra 4 giây, lặp 3–4 vòng) để kích hoạt hệ thần kinh phó giao cảm hạ nhịp tim; (3) Gọi tên chính xác cảm xúc ("Mình đang thấy bực/lo/xấu hổ") giúp vỏ não trước trán lấy lại quyền kiểm soát.',
      'Cơ chế Dopamine — Dopamine rẻ vs. Dopamine bền: Dopamine là chất dẫn truyền thần kinh tạo động lực và kỳ vọng phần thưởng. Các kích thích nhanh như clip ngắn cuộn vô tận, phần thưởng ngẫu nhiên (loot box/gacha) tạo đỉnh dopamine rất cao trong thời gian ngắn rồi tụt sâu xuống dưới mức nền, khiến bạn thấy trống rỗng, mất tập trung và chán việc học. Ngược lại, dopamine bền đến từ nỗ lực thật (chơi thể thao, giải xong bài khó, đọc sách, tự làm sản phẩm) giữ năng lượng ổn định và tăng tự tin lâu dài.',
      'Cảm nắng tuổi học trò lành mạnh: rung động trước một bạn khác ở tuổi dậy thì là cảm xúc tự nhiên. Tình cảm học trò lành mạnh dựa trên sự tôn trọng, bình đẳng, giữ ranh giới an toàn và cùng nhau học tốt — không kiểm soát điện thoại của nhau, không bỏ bê học tập hay đánh đổi sự an toàn của bản thân để "chứng minh tình cảm".',
      'Xử lý áp lực điểm số & so sánh bản thân: một bài kiểm tra điểm kém phản ánh phương pháp học hoặc lỗ hổng kiến thức ở thời điểm đó, KHÔNG định nghĩa giá trị con người bạn. Chuyển từ tư duy cố định ("Mình dốt môn này") sang tư duy phát triển ("Mình chưa nắm chắc phần này và có thể luyện lại").',
      'Ứng phó bị trêu chọc, bắt nạt học đường & bắt nạt mạng (Cyberbullying): không phải lỗi của người bị bắt nạt. Nguyên tắc 4 bước: (1) Không đôi co qua lại trong cơn giận trên mạng; (2) Lưu toàn bộ bằng chứng (ảnh chụp màn hình, tin nhắn, thời gian); (3) Chặn/báo cáo tài khoản quấy rối; (4) Không chịu đựng một mình — chia sẻ ngay với bố mẹ, thầy cô tin cậy hoặc chuyên viên tâm lý học đường.',
    ],
    vi_du: 'Ví dụ làm chủ dopamine & cảm xúc: Sau 1 giờ lướt video ngắn liên tục, bạn thấy rất ngại mở sách học bài vì não đang quen mức kích thích nhanh. Thay vì ép bản thân tức giận, hãy tắt màn hình, uống một cốc nước, đứng dậy vươn vai 2 phút rồi bắt đầu bằng mục tiêu nhỏ 10 phút đầu tiên để não quay lại nhịp dopamine bền.',
  },
};

// ---------- Ngân hàng 72 câu hỏi tình huống & khoa học (24 câu / chuyên đề) ----------
// Mỗi chuyên đề: 3 co_ban + 7 van_dung + 7 nang_cao + 7 thu_thach = 24 câu (21 câu từ van_dung trở lên).
// Đáp án đúng là chỉ số 0..3 trong lua_chon (sẽ được xáo trộn ngẫu nhiên A/B/C/D phía server).

const NGAN_HANG_TUOI_MOI_LON = {
  tml_day_thi: [
    // --- co_ban (3) ---
    {
      dang_bai: 'tml_dt_truc_noi_tiet_cb',
      do_kho: 'co_ban',
      de_bai: 'Quá trình dậy thì ở tuổi thiếu niên được khởi động bởi hệ thống cơ quan nào sau đây?',
      lua_chon: [
        'Trục Hạ đồi – Tuyến yên – Tuyến sinh dục tiết ra hormone dậy thì',
        'Hệ tiêu hoá đột ngột hấp thụ nhiều đường hơn bình thường',
        'Tim đập nhanh hơn vào buổi tối nên làm xương dài ra',
        'Lá phổi giãn nở đột biến làm thay đổi giọng nói ngay lập tức',
      ],
      dap_an: 0,
      goi_y_1: 'Hãy nhớ vai trò của não bộ (vùng hạ đồi và tuyến yên) trong việc phát tín hiệu khởi động dậy thì.',
      goi_y_2: 'Trong y học, chuỗi cơ quan khởi phát hormone dậy thì gọi là trục Hạ đồi – Tuyến yên – Sinh dục.',
      loi_giai: 'Dậy thì bắt đầu khi vùng hạ đồi ở não gửi tín hiệu tới tuyến yên để tiết LH/FSH, kích thích tuyến sinh dục tăng tiết Testosterone hoặc Estrogen.',
    },
    {
      dang_bai: 'tml_dt_giac_ngu_gh_cb',
      do_kho: 'co_ban',
      de_bai: 'Ở tuổi dậy thì (12–15 tuổi), ngủ đủ 8–9 tiếng mỗi đêm rất quan trọng cho chiều cao vì lý do khoa học nào?',
      lua_chon: [
        'Hormone tăng trưởng (GH) tiết ra mạnh nhất trong các chu kỳ ngủ sâu ban đêm',
        'Khi nằm ngang trên giường, trọng lực kéo giãn xương dài thêm vài centimet mỗi đêm',
        'Ngủ càng khuya thì cơ thể càng tiết nhiều hormone tăng trưởng hơn',
        'Giấc ngủ chỉ giúp mắt nghỉ ngơi chứ không liên quan tới chiều cao',
      ],
      dap_an: 0,
      goi_y_1: 'Liên hệ giữa giấc ngủ sâu ban đêm và loại hormone chịu trách nhiệm phát triển chiều cao.',
      goi_y_2: 'Tuyến yên tiết hormone tăng trưởng (GH) đạt đỉnh cao nhất khi bạn đang ngủ sâu vào ban đêm.',
      loi_giai: 'Hormone tăng trưởng (GH) được tuyến yên tiết mạnh nhất trong giai đoạn ngủ sâu ban đêm, giúp sụn tăng trưởng ở đầu xương dài ra hiệu quả.',
    },
    {
      dang_bai: 'tml_dt_vo_giong_cb',
      do_kho: 'co_ban',
      de_bai: 'Một bạn nam lớp 7 thấy giọng nói gần đây lúc trầm lúc khàn ("vỡ giọng"). Cách hiểu khoa học đúng nhất là gì?',
      lua_chon: [
        'Hoàn toàn bình thường do hormone làm thanh quản và dây thanh âm phát triển nhanh',
        'Dấu hiệu viêm dây thanh âm nặng, cần ngừng nói chuyện suốt nhiều tháng',
        'Do uống quá nhiều nước lọc lạnh làm hỏng thanh quản vĩnh viễn',
        'Chỉ xảy ra ở những bạn hát sai tông, người khác không bao giờ bị',
      ],
      dap_an: 0,
      goi_y_1: 'Xem lại ảnh hưởng của Testosterone lên thanh quản và dây thanh âm trong Bài học tham khảo.',
      goi_y_2: 'Khi dây thanh âm dài và dày lên nhanh chóng, giọng có thể hơi lạc tạm thời rồi ổn định thành giọng trầm.',
      loi_giai: 'Testosterone làm sụn thanh quản lớn hơn và dây thanh âm dài, dày hơn. Trong lúc cơ thể thích nghi, giọng có thể hơi khàn hoặc lạc tông tạm thời rồi sẽ ổn định.',
    },
    // --- van_dung (7) ---
    {
      dang_bai: 'tml_dt_mong_tinh_vd',
      do_kho: 'van_dung',
      de_bai: 'Buổi sáng ngủ dậy, một bạn nam tuổi dậy thì lần đầu gặp hiện tượng mộng tinh và thấy khá lo lắng. Thái độ và cách xử lý khoa học nhất là gì?',
      lua_chon: [
        'Hiểu đây là hiện tượng sinh lý hoàn toàn bình thường tuổi dậy thì, bình tĩnh vệ sinh sạch sẽ và thay quần áo/ga giường',
        'Lo sợ mình mắc bệnh nặng và nhịn uống nước cả ngày để cơ thể không xảy ra nữa',
        'Tin rằng mình đã làm điều gì sai trái nên tự trách bản thân suốt tuần',
        'Lên mạng tìm mua thuốc không rõ nguồn gốc để uống cho hết ngay lập tức',
      ],
      dap_an: 0,
      goi_y_1: 'Mộng tinh có phải là bệnh lý hay là cơ chế giải phóng sinh lý tự nhiên khi cơ thể bắt đầu sản sinh tinh trùng?',
      goi_y_2: 'Đây là dấu hiệu sinh lý hoàn toàn khoẻ mạnh ở tuổi dậy thì — chỉ cần giữ vệ sinh sạch sẽ và bình tĩnh.',
      loi_giai: 'Mộng tinh là cơ chế sinh lý tự nhiên và hoàn toàn bình thường ở nam giới tuổi dậy thì, không phải bệnh và không gây hại sức khoẻ.',
    },
    {
      dang_bai: 'tml_dt_cham_soc_mun_vd',
      do_kho: 'van_dung',
      de_bai: 'Gần đây trên trán và mũi bạn nổi nhiều mụn trứng cá đầu trắng. Cách chăm sóc da nào an toàn và đúng chuẩn y khoa nhất?',
      lua_chon: [
        'Rửa mặt dịu nhẹ 2 lần/ngày, không dùng tay nặn mụn, ngủ đủ giấc và hỏi bác sĩ/bố mẹ nếu mụn viêm nhiều',
        'Dùng tay nặn sạch hết nhân mụn mỗi tối để da phẳng nhanh trong 1 ngày',
        'Mua kem trộn trắng da quảng cáo "hết mụn sau 3 ngày" không rõ thành phần để bôi dày',
        'Rửa mặt bằng xà phòng giặt đồ 6 lần/ngày cho hết sạch dầu nhờn',
      ],
      dap_an: 0,
      goi_y_1: 'Nhớ tác hại của việc tự nặn mụn bằng tay bẩn và nguy cơ corticoid trong kem trộn.',
      goi_y_2: 'Chăm sóc da mụn chuẩn y khoa là làm sạch dịu nhẹ, không tự nặn và tránh hoàn toàn mỹ phẩm không rõ nguồn gốc.',
      loi_giai: 'Tự nặn mụn dễ đẩy vi khuẩn sâu hơn gây viêm nặng và sẹo rỗ; kem trộn thường chứa corticoid gây teo da. Rửa mặt dịu nhẹ 2 lần/ngày và khám da liễu khi cần là lựa chọn an toàn nhất.',
    },
    {
      dang_bai: 'tml_dt_ton_trong_kinh_nguyet_vd',
      do_kho: 'van_dung',
      de_bai: 'Trong giờ ra chơi, một bạn nữ bị ố nhẹ phía sau váy do đến chu kỳ kinh nguyệt, vài bạn khác bắt đầu cười đùa chỉ trỏ. Cách ứng xử văn minh và bản lĩnh nhất là gì?',
      lua_chon: [
        'Không trêu chọc, nhắc nhỏ các bạn dừng lại và tế nhị nhờ một bạn nữ thân (hoặc cô giáo) báo riêng để bạn ấy xử lý',
        'Cười theo cho vui vì nghĩ tuổi học trò trêu nhau là chuyện bình thường',
        'Nói thật to trước cả lớp để bạn ấy biết ngay tại chỗ',
        'Chụp ảnh gửi vào nhóm chat lớp để nhắc bạn lần sau cẩn thận hơn',
      ],
      dap_an: 0,
      goi_y_1: 'Chu kỳ kinh nguyệt là quá trình sinh lý hoàn toàn tự nhiên của nữ giới — người bản lĩnh sẽ bảo vệ sự riêng tư của bạn.',
      goi_y_2: 'Giúp bạn xử lý kín đáo, tế nhị và ngăn việc trêu chọc thể hiện sự trưởng thành và tôn trọng.',
      loi_giai: 'Kinh nguyệt là hiện tượng sinh lý tự nhiên. Không trêu chọc và tế nhị nhờ bạn nữ thân hoặc cô giáo báo riêng giúp bạn giữ được sự tự tin và riêng tư.',
    },
    {
      dang_bai: 'tml_dt_mui_co_the_vd',
      do_kho: 'van_dung',
      de_bai: 'Sau giờ thể dục, bạn nhận thấy cơ thể mình có mùi mồ hôi rõ hơn hẳn so với năm lớp 5. Nguyên nhân và cách xử lý đúng là gì?',
      lua_chon: [
        'Tuyến mồ hôi phát triển mạnh ở tuổi dậy thì gặp vi khuẩn trên da tạo mùi — cần tắm rửa sạch, thay áo thoáng và dùng lăn khử mùi dịu nhẹ nếu cần',
        'Chỉ cần xịt thật nhiều nước hoa đè lên áo đang ướt mồ hôi mà không cần tắm',
        'Do cơ thể bị nhiễm độc gan nên phải ngừng tập thể dục hoàn toàn',
        'Mặc thêm áo khoác thật dày suốt ngày để giữ mùi ở bên trong',
      ],
      dap_an: 0,
      goi_y_1: 'Mồ hôi vốn gần như không mùi; mùi xuất hiện khi mồ hôi từ tuyến apocrine gặp vi khuẩn trên da.',
      goi_y_2: 'Làm sạch mồ hôi và vi khuẩn bằng tắm rửa hằng ngày, áo sạch thoáng mới giải quyết tận gốc.',
      loi_giai: 'Tuổi dậy thì kích hoạt mạnh tuyến mồ hôi vùng nách. Vi khuẩn phân huỷ mồ hôi tạo mùi, vì vậy tắm sạch sau vận động, mặc quần áo sạch thoáng và dùng khử mùi phù hợp là cách xử lý khoa học.',
    },
    {
      dang_bai: 'tml_dt_dong_ho_sinh_hoc_vd',
      do_kho: 'van_dung',
      de_bai: 'Hai bạn nam cùng sinh một tháng nhưng bạn A đã cao vọt thêm 10 cm và vỡ giọng, còn bạn B vẫn chưa thay đổi nhiều. Nhận định nào đúng về mặt y khoa?',
      lua_chon: [
        'Mỗi người có tốc độ và mốc khởi phát dậy thì khác nhau, chênh nhau 1–2 năm là hoàn toàn bình thường',
        'Bạn B chắc chắn bị suy dinh dưỡng nặng và sẽ không thể cao thêm nữa',
        'Bạn A chắc chắn bị rối loạn bệnh lý vì phát triển trước bạn B',
        'Cả hai bạn phải có chiều cao giống hệt nhau nếu cùng độ tuổi',
      ],
      dap_an: 0,
      goi_y_1: 'Mốc khởi phát dậy thì phụ thuộc vào di truyền và nhịp sinh học riêng của từng cá nhân.',
      goi_y_2: 'Nam giới thường bắt đầu dậy thì trong khoảng rộng từ 9–14 tuổi nên sự chênh lệch giữa bạn bè cùng lớp rất phổ biến.',
      loi_giai: 'Mốc bắt đầu dậy thì ở mỗi người khác nhau (ở nam thường từ 9–14 tuổi, ở nữ 8–13 tuổi). Chênh lệch 1–2 năm giữa các bạn cùng tuổi là hoàn toàn bình thường.',
    },
    {
      dang_bai: 'tml_dt_ve_sinh_vung_kin_vd',
      do_kho: 'van_dung',
      de_bai: 'Về việc vệ sinh vùng kín hằng ngày ở tuổi dậy thì, thói quen nào sau đây đúng khoa học?',
      lua_chon: [
        'Rửa sạch nhẹ nhàng hằng ngày bằng nước sạch (hoặc sản phẩm dịu nhẹ phù hợp), lau khô và thay đồ lót sạch thoáng mỗi ngày',
        'Dùng xà phòng sát khuẩn thật mạnh chà xát thật lâu để diệt hết mọi vi sinh vật',
        'Mặc quần lót ẩm hoặc dùng lại 2–3 ngày liên tiếp nếu thấy bên ngoài không bẩn',
        'Không bao giờ cần rửa khu vực này vì cơ thể tự làm sạch 100%',
      ],
      dap_an: 0,
      goi_y_1: 'Vùng kín tuổi dậy thì tăng tiết mồ hôi và chất nhờn nên cần giữ sạch, khô thoáng và tránh hoá chất kích ứng.',
      goi_y_2: 'Nước sạch/dung dịch dịu nhẹ, lau khô và thay đồ lót thoáng khí hằng ngày giúp phòng viêm nhiễm hiệu quả.',
      loi_giai: 'Vệ sinh nhẹ nhàng bằng nước sạch, lau khô và thay đồ lót cotton sạch mỗi ngày giúp ngăn tích tụ mồ hôi, vi khuẩn mà không gây kích ứng da nhạy cảm.',
    },
    {
      dang_bai: 'tml_dt_dinh_duong_van_dong_vd',
      do_kho: 'van_dung',
      de_bai: 'Để tối ưu phát triển chiều cao và thể lực trong giai đoạn tăng tốc tuổi dậy thì, lựa chọn sinh hoạt nào hiệu quả nhất?',
      lua_chon: [
        'Ăn đủ đạm, canxi, vitamin D, rau xanh kết hợp vận động thể thao đều 45–60 phút/ngày và ngủ đủ 8–9 giờ',
        'Bỏ bữa sáng để giảm cân rồi uống 3 lon nước tăng lực mỗi ngày để lấy sức',
        'Ngồi học và chơi máy liên tục 14 tiếng/ngày, chỉ uống thật nhiều sữa có đường thay cơm',
        'Uống các viên "tăng 10 cm trong 1 tháng" quảng cáo trên mạng xã hội thay cho ăn uống',
      ],
      dap_an: 0,
      goi_y_1: 'Chiều cao tối ưu cần bộ 3 nền tảng: dinh dưỡng cân bằng + vận động kích thích xương + ngủ sâu đủ giấc.',
      goi_y_2: 'Không có viên thuốc thần kỳ nào thay thế được đạm/canxi/vitamin D, thể thao và giấc ngủ 8–9 giờ.',
      loi_giai: 'Phát triển chiều cao tối ưu dựa vào dinh dưỡng cân bằng (đạm, canxi, vitamin D, kẽm), vận động đều đặn kích thích tạo xương và ngủ đủ 8–9 giờ để tiết GH.',
    },
    // --- nang_cao (7) ---
    {
      dang_bai: 'tml_dt_anh_sang_xanh_nc',
      do_kho: 'nang_cao',
      de_bai: 'Bạn có thói quen xem điện thoại trên giường từ 22h30 đến 0h30 rồi mới ngủ. Chuỗi tác động sinh học nào xảy ra và ảnh hưởng trực tiếp tới tuổi dậy thì?',
      lua_chon: [
        'Ánh sáng xanh ức chế hormone melatonin làm chậm vào giấc ngủ sâu, từ đó giảm đỉnh tiết hormone tăng trưởng GH và giảm khả năng ghi nhớ bài học',
        'Ánh sáng xanh kích thích tuyến yên tiết thêm nhiều GH nên giúp cao nhanh hơn',
        'Màn hình chỉ làm mỏi mắt nhẹ chứ hoàn toàn không tác động tới nội tiết hay trí nhớ',
        'Thức khuya xem màn hình chỉ cần ngủ bù 30 phút buổi trưa là phục hồi 100% chu kỳ GH ban đêm',
      ],
      dap_an: 0,
      goi_y_1: 'Ánh sáng xanh từ màn hình đánh lừa não bộ rằng trời vẫn còn sáng, ảnh hưởng tới một hormone điều khiển giấc ngủ.',
      goi_y_2: 'Melatonin bị ức chế → khó vào giấc ngủ sâu → ảnh hưởng trực tiếp tới nhịp tiết GH và củng cố trí nhớ.',
      loi_giai: 'Ánh sáng xanh ức chế tuyến tùng tiết melatonin, làm trễ pha ngủ và rút ngắn giấc ngủ sâu — thời điểm hormone tăng trưởng GH và quá trình củng cố trí nhớ diễn ra mạnh nhất.',
    },
    {
      dang_bai: 'tml_dt_kem_tron_corticoid_nc',
      do_kho: 'nang_cao',
      de_bai: 'Vì sao các loại "kem trộn trị mụn cấp tốc" thường làm da sáng mịn rất nhanh trong 1–2 tuần đầu nhưng sau đó lại gây mụn bùng phát dữ dội và da mỏng đỏ?',
      lua_chon: [
        'Do chứa corticoid mạnh ức chế viêm giả tạo ngắn hạn, làm teo da, giãn mao mạch và phá vỡ hàng rào bảo vệ da khi dùng kéo dài hoặc ngừng đột ngột',
        'Do kem quá nhiều vitamin tự nhiên khiến lỗ chân lông hoạt động quá khoẻ',
        'Do người dùng rửa mặt quá sạch nên kem không bám được vào da',
        'Do da tuổi dậy thì không hợp bất kỳ loại thuốc bôi y khoa nào',
      ],
      dap_an: 0,
      goi_y_1: 'Thành phần nguy hiểm hay bị trộn lén vào kem trị mụn cấp tốc là một chất kháng viêm rất mạnh gây "nghiện da".',
      goi_y_2: 'Corticoid bôi tuỳ tiện che lấp triệu chứng viêm tạm thời nhưng bào mòn hàng rào da và gây phản ứng bùng phát nặng khi ngưng.',
      loi_giai: 'Kem trộn thường chứa corticoid liều cao không kiểm soát: ban đầu làm dịu viêm và trắng giả tạo, nhưng nhanh chóng gây mỏng da, giãn mạch, lệ thuộc và bùng phát mụn viêm nặng.',
    },
    {
      dang_bai: 'tml_dt_ca_hai_hormone_nc',
      do_kho: 'nang_cao',
      de_bai: 'Nhận định khoa học nào chính xác về Testosterone và Estrogen trong cơ thể nam và nữ ở tuổi dậy thì?',
      lua_chon: [
        'Cả nam và nữ đều có cả hai hormone này, nhưng tỉ lệ khác nhau: nam vượt trội Testosterone còn nữ vượt trội Estrogen',
        'Cơ thể nam chỉ có 100% Testosterone, hoàn toàn không có Estrogen',
        'Cơ thể nữ chỉ có Estrogen, hoàn toàn không sản sinh chút Testosterone nào',
        'Hai hormone này chỉ xuất hiện sau tuổi 25, không có ở học sinh THCS',
      ],
      dap_an: 0,
      goi_y_1: 'Cả hai giới đều cần cả hai hormone với nồng độ khác nhau cho xương, cơ và sức khoẻ sinh sản.',
      goi_y_2: 'Điểm khác biệt nằm ở tỉ lệ trội hơn hẳn của Testosterone ở nam và Estrogen ở nữ.',
      loi_giai: 'Cơ thể cả nam và nữ đều sản sinh Testosterone và Estrogen, nhưng ở nam Testosterone chiếm ưu thế vượt trội còn ở nữ Estrogen/Progesterone chiếm ưu thế.',
    },
    {
      dang_bai: 'tml_dt_body_shaming_nc',
      do_kho: 'nang_cao',
      de_bai: 'Một nhóm bạn trong lớp đặt biệt danh chê ngoại hình một bạn đang tăng cân và mọc nhiều mụn ở tuổi dậy thì. Nếu chứng kiến cảnh đó, cách hiểu và hành động đúng nhất là gì?',
      lua_chon: [
        'Biết rằng cơ thể tuổi dậy thì biến đổi không đồng đều nên không hùa theo trêu chọc, chủ động lên tiếng ngăn nhẹ hoặc chuyển chủ đề và động viên bạn bị trêu',
        'Hùa theo đặt biệt danh để tạo động lực cho bạn ấy giảm cân và hết mụn',
        'Giữ im lặng cười trừ vì nghĩ chỉ là đùa vui không ảnh hưởng đến tâm lý ai',
        'Chê ngược lại ngoại hình của nhóm bạn kia để "hoà nhau"',
      ],
      dap_an: 0,
      goi_y_1: 'Chê bai ngoại hình (body shaming) có thể gây mặc cảm nặng và rối loạn ăn uống ở tuổi dậy thì.',
      goi_y_2: 'Không tiếp tay cho lời chê bai và thể hiện sự tôn trọng là dấu hiệu của người có bản lĩnh.',
      loi_giai: 'Cơ thể tuổi dậy thì thay đổi nhanh và không đồng đều. Miệt thị ngoại hình gây tổn thương tâm lý sâu sắc; không hùa theo, lên tiếng văn minh và động viên bạn là cách ứng xử đúng đắn.',
    },
    {
      dang_bai: 'tml_dt_che_do_an_mun_nc',
      do_kho: 'nang_cao',
      de_bai: 'Ngoài vệ sinh da, yếu tố lối sống nào sau đây có bằng chứng khoa học rõ rệt giúp giảm nguy cơ mụn trứng cá bùng phát ở tuổi dậy thì?',
      lua_chon: [
        'Giảm đồ uống nhiều đường/thức ăn chỉ số đường huyết cao, ngủ đủ giấc, giảm căng thẳng kéo dài và thay vỏ gối thường xuyên',
        'Nhịn ăn hoàn toàn chất béo tốt và chất đạm trong suốt 3 tháng',
        'Đắp trực tiếp kem đánh răng lên toàn bộ khuôn mặt trước khi đi ngủ',
        'Tránh uống nước lọc để tuyến bã nhờn ngừng tiết dầu',
      ],
      dap_an: 0,
      goi_y_1: 'Đường huyết tăng vọt làm tăng insulin và IGF-1, kích thích tuyến bã nhờn hoạt động mạnh hơn.',
      goi_y_2: 'Kết hợp giảm đường tinh luyện, ngủ đủ, quản lý stress và giữ vỏ gối sạch giúp giảm viêm mụn rõ rệt.',
      loi_giai: 'Thực phẩm nhiều đường/chỉ số đường huyết cao kích thích insulin/IGF-1 làm tăng tiết bã nhờn; thiếu ngủ và stress làm tăng cortisol thúc đẩy viêm mụn. Giữ vỏ gối sạch cũng hạn chế vi khuẩn tiếp xúc da mặt.',
    },
    {
      dang_bai: 'tml_dt_tap_luyen_dung_nc',
      do_kho: 'nang_cao',
      de_bai: 'Một bạn 13 tuổi muốn cơ thể săn chắc nhanh nên định tự nâng tạ cực nặng sai kỹ thuật và uống bột tăng cơ của người lớn mà không hỏi ai. Phân tích khoa học nào đúng nhất?',
      lua_chon: [
        'Giai đoạn sụn tăng trưởng đang phát triển rất cần vận động đúng kỹ thuật (bơi, bóng rổ, hít đất, xà đơn, tập lực vừa sức); nâng tạ quá tải sai tư thế dễ chấn thương cột sống/khớp và thực phẩm bổ sung người lớn không phù hợp tuổi 13',
        'Càng nâng tạ nặng vượt sức càng giúp xương dài ra gấp đôi trong 1 học kỳ',
        'Tuổi 13 không nên vận động bất kỳ môn thể thao nào vì sẽ làm mệt tim',
        'Chỉ cần uống bột tăng cơ mà không cần ăn cơm hay tập luyện vẫn săn chắc an toàn',
      ],
      dap_an: 0,
      goi_y_1: 'Hãy phân biệt vận động phù hợp lứa tuổi (đúng kỹ thuật, tải vừa sức) với việc nâng quá tải sai tư thế và dùng sản phẩm người lớn.',
      goi_y_2: 'Sụn tăng trưởng và cột sống tuổi 13 dễ tổn thương nếu chịu tải quá nặng sai kỹ thuật; dinh dưỡng tự nhiên luôn là ưu tiên số 1.',
      loi_giai: 'Thể thao đều đặn và tập thể lực đúng kỹ thuật rất tốt cho tuổi dậy thì, nhưng tự ý nâng tạ quá nặng sai tư thế dễ gây chấn thương sụn tăng trưởng/cột sống, còn bột bổ sung của người lớn có thể thừa chất hoặc gây áp lực lên gan thận.',
    },
    {
      dang_bai: 'tml_dt_thong_tin_y_khoa_nc',
      do_kho: 'nang_cao',
      de_bai: 'Bạn có một thắc mắc thầm kín về thay đổi cơ thể tuổi dậy thì nhưng ngại hỏi trực tiếp giữa chỗ đông người. Kênh tìm hiểu nào đáng tin cậy và an toàn nhất?',
      lua_chon: [
        'Hỏi riêng bố mẹ, bác sĩ/nhân viên y tế, sách giáo dục giới tính chuẩn y khoa hoặc nguồn tổ chức y tế uy tín (WHO, Bộ Y tế)',
        'Hỏi trong nhóm chat game toàn người lạ không rõ danh tính',
        'Tin ngay các clip ngắn giật gân câu view không dẫn nguồn khoa học',
        'Tự đoán rồi âm thầm áp dụng các mẹo truyền miệng chưa kiểm chứng',
      ],
      dap_an: 0,
      goi_y_1: 'Nguồn thông tin về cơ thể cần bảo đảm 2 tiêu chí: chính xác về mặt y khoa và an toàn về quyền riêng tư.',
      goi_y_2: 'Bố mẹ, bác sĩ và tài liệu từ tổ chức y tế uy tín luôn là nơi kiểm chứng tốt nhất.',
      loi_giai: 'Trao đổi riêng với bố mẹ, bác sĩ hoặc đọc tài liệu chuẩn y khoa vừa bảo đảm kiến thức chính xác, vừa tránh bị lừa đảo hoặc nhận lời khuyên phản khoa học từ mạng xã hội.',
    },
    // --- thu_thach (7) ---
    {
      dang_bai: 'tml_dt_tang_truong_bat_can_tt',
      do_kho: 'thu_thach',
      de_bai: 'Trong giai đoạn tăng chiều cao vọt tuổi dậy thì, nhiều bạn thấy tay chân hơi dài ra trước thân mình, dễ vấp ngã hoặc mỏi nhẹ ống chân vào buổi tối ("đau tăng trưởng"). Lời giải thích khoa học chính xác nhất là gì?',
      lua_chon: [
        'Xương dài ở tay chân phát triển nhanh hơn tốc độ thích nghi tức thì của cơ, gân và bản đồ vận động trong não — thường tự cân đối dần, nhưng nếu đau dữ dội, sưng đỏ hoặc đau một điểm cố định cần đi khám bác sĩ',
        'Đây chắc chắn là dấu hiệu gãy xương âm thầm nên phải bó bột ngay cả khi không sưng đau',
        'Chứng tỏ cơ thể bị thiếu đường nghiêm trọng, cần ăn nhiều kẹo ngọt trước khi ngủ',
        'Tất cả các cơn đau chân ở tuổi dậy thì đều tự khỏi, không bao giờ cần đi khám dù có sưng sốt',
      ],
      dap_an: 0,
      goi_y_1: 'Cần vừa hiểu cơ chế sinh lý phát triển không đồng tốc, vừa biết nhận diện dấu hiệu cảnh báo cần đi khám y tế.',
      goi_y_2: 'Cảm giác lóng ngóng tạm thời là bình thường, nhưng triệu chứng sưng, đỏ, sốt hoặc đau khu trú kéo dài luôn phải khám bác sĩ.',
      loi_giai: 'Xương chi dài ra nhanh khiến não cần thời gian cập nhật phối hợp vận động. Đau mỏi nhẹ hai bên buổi tối có thể do tăng trưởng/vận động, nhưng nếu sưng, đỏ, sốt hay đau kéo dài một chỗ thì phải đi khám để loại trừ chấn thương/bệnh lý.',
    },
    {
      dang_bai: 'tml_dt_hormone_nguoc_feedback_tt',
      do_kho: 'thu_thach',
      de_bai: 'Trong cơ thể người, trục Hạ đồi – Tuyến yên – Tuyến sinh dục không tiết hormone tăng mãi vô hạn mà duy trì ổn định nhờ cơ chế sinh học nào?',
      lua_chon: [
        'Cơ chế điều hoà ngược âm tính: khi nồng độ hormone sinh dục đủ mức, nó báo ngược về hạ đồi và tuyến yên để giảm tiết tín hiệu kích thích',
        'Cơ chế cạn kho: tuyến yên hết sạch hormone sau 1 năm rồi ngừng hoạt động vĩnh viễn',
        'Cơ chế phụ thuộc thời tiết: chỉ tiết hormone vào mùa hè và ngừng hẳn vào mùa đông',
        'Cơ chế theo ý muốn: người đó chỉ cần nhắm mắt tập trung là tắt được hormone hoàn toàn',
      ],
      dap_an: 0,
      goi_y_1: 'Giống bộ ổn nhiệt máy lạnh: khi phòng đủ lạnh thì cảm biến báo máy giảm công suất.',
      goi_y_2: 'Sinh học gọi cơ chế tự cân bằng nồng độ hormone này là điều hoà ngược âm tính (negative feedback).',
      loi_giai: 'Hệ nội tiết vận hành theo cơ chế điều hoà ngược âm tính: nồng độ Testosterone/Estrogen trong máu tăng đến ngưỡng sẽ ức chế ngược vùng hạ đồi và tuyến yên, giữ nội tiết ở trạng thái cân bằng.',
    },
    {
      dang_bai: 'tml_dt_phan_biet_canh_bao_y_te_tt',
      do_kho: 'thu_thach',
      de_bai: 'Đâu là ranh giới đúng giữa thay đổi dậy thì bình thường và dấu hiệu cần báo bố mẹ đi khám bác sĩ sớm?',
      lua_chon: [
        'Mộng tinh, mụn nhẹ, vỡ giọng là bình thường; còn đau đột ngột/sưng vùng kín, tiểu buốt, mụn viêm nang nặng kéo dài hoặc mệt mỏi sụt cân bất thường cần đi khám sớm',
        'Mọi thay đổi ở vùng kín đều bình thường nên không bao giờ cần nói với bố mẹ hay bác sĩ',
        'Chỉ cần có 2–3 nốt mụn nhỏ trên mũi là phải uống kháng sinh mạnh ngay lập tức',
        'Vỡ giọng kéo dài 2 tháng là dấu hiệu cấp cứu nguy hiểm đến tính mạng',
      ],
      dap_an: 0,
      goi_y_1: 'Phân biệt rõ hiện tượng sinh lý tự nhiên không đau/không nhiễm trùng với các dấu hiệu đau đột ngột, sưng, tiểu buốt hoặc viêm nặng.',
      goi_y_2: 'Biết lúc nào bình tĩnh tự chăm sóc và lúc nào cần đi khám kịp thời là kỹ năng sức khoẻ quan trọng nhất.',
      loi_giai: 'Nhận biết dấu hiệu bất thường (đau đột ngột vùng kín, sưng, tiểu buốt, mụn viêm nang nặng, sụt cân/mệt bất thường) và báo bố mẹ đi khám sớm giúp bảo vệ sức khoẻ an toàn.',
    },
    {
      dang_bai: 'tml_dt_nhip_sinh_hoc_teen_tt',
      do_kho: 'thu_thach',
      de_bai: 'Nghiên cứu khoa học chỉ ra ở tuổi dậy thì, nhịp sinh học melatonin có xu hướng dịch muộn hơn khoảng 1–2 giờ so với trẻ nhỏ (khiến tối khó buồn ngủ sớm hơn). Chiến lược thực tế nào giúp vẫn ngủ đủ 8–9 giờ để đi học sáng?',
      lua_chon: [
        'Giảm đèn và tắt màn hình 45–60 phút trước giờ ngủ, giữ giờ đi ngủ – thức dậy cố định cả cuối tuần và đón ánh sáng tự nhiên buổi sáng để neo lại đồng hồ sinh học',
        'Thức đến 2 giờ sáng cả tuần rồi Chủ nhật ngủ liền 16 tiếng cho bù đủ tổng số giờ',
        'Uống cà phê hoặc trà đặc lúc 20h để học thật khuya rồi ngủ 4 tiếng mỗi đêm',
        'Bật đèn trắng thật chói trong phòng ngủ để mắt mỏi nhanh và ngủ sớm hơn',
      ],
      dap_an: 0,
      goi_y_1: 'Ánh sáng tự nhiên buổi sáng và bóng tối/không màn hình buổi tối là hai tín hiệu mạnh nhất để đặt lại đồng hồ sinh học.',
      goi_y_2: 'Ngủ bù lệch giờ cuối tuần gây "lệch múi giờ xã hội"; giữ nhịp cố định + tắt màn hình sớm mới bền vững.',
      loi_giai: 'Đón ánh sáng trời sớm vào buổi sáng, tránh ánh sáng xanh 45–60 phút trước ngủ và giữ khung giờ đều đặn giúp kéo nhịp melatonin về sớm hơn, bảo đảm đủ 8–9 giờ ngủ sâu.',
    },
    {
      dang_bai: 'tml_dt_giai_ma_hieu_lam_chieu_cao_tt',
      do_kho: 'thu_thach',
      de_bai: 'Nhiều bạn tin rằng "bố mẹ không quá cao thì mình cố ăn ngủ, chơi thể thao cũng vô ích vì chiều cao 100% do gen quyết định". Nhận định khoa học nào bác bỏ hiểu lầm này chính xác nhất?',
      lua_chon: [
        'Di truyền chỉ quyết định khoảng 60–80% tiềm năng; 20–40% còn lại phụ thuộc rất lớn vào dinh dưỡng, giấc ngủ sâu 8–9 giờ, vận động và sức khoẻ giai đoạn dậy thì — có thể tạo chênh lệch tới hàng chục centimet',
        'Di truyền không có vai trò gì cả, 100% chiều cao chỉ phụ thuộc vào việc uống sữa',
        'Chiều cao ngừng tăng hoàn toàn từ năm 11 tuổi nên lớp 7 không thể cải thiện thêm',
        'Ngủ ít đi để có thêm thời gian chạy bộ sẽ giúp tăng chiều cao tốt hơn ngủ đủ giấc',
      ],
      dap_an: 0,
      goi_y_1: 'Di truyền đặt ra "khung tiềm năng", còn dinh dưỡng – giấc ngủ – vận động quyết định bạn chạm trần hay chạm đáy khung đó.',
      goi_y_2: 'Các nghiên cứu nhân trắc học cho thấy lối sống và dinh dưỡng chiếm khoảng 20–40% ảnh hưởng tới chiều cao trưởng thành.',
      loi_giai: 'Di truyền quyết định phần lớn tiềm năng (~60–80%), nhưng dinh dưỡng, giấc ngủ sâu tiết GH và vận động tuổi dậy thì chiếm 20–40% — quyết định bạn đạt tối đa hay bỏ lỡ tiềm năng chiều cao của chính mình.',
    },
    {
      dang_bai: 'tml_dt_tu_kiem_chung_quang_cao_tt',
      do_kho: 'thu_thach',
      de_bai: 'Một tài khoản mạng xã hội đăng bài quảng cáo "Viên uống thảo dược gia truyền tăng 7 cm trong 30 ngày + sạch mụn tuyệt đối, hàng nghìn học sinh đã dùng". Góc nhìn tư duy phản biện y khoa đúng nhất là gì?',
      lua_chon: [
        'Không tin vào lời hứa phi sinh lý ("7 cm/30 ngày"), kiểm tra bằng chứng khoa học độc lập và tuyệt đối không tự mua thực phẩm chức năng khi chưa có chỉ định của bác sĩ và bố mẹ',
        'Đặt mua ngay 1 hộp dùng thử vì thấy có nhiều bình luận khen ngợi phía dưới',
        'Rủ thêm bạn cùng lớp mua chung để được giảm giá vì là "thảo dược" nên chắc chắn vô hại',
        'Chỉ cần người quảng cáo mặc áo blouse trắng trên video là đủ chứng minh sản phẩm an toàn',
      ],
      dap_an: 0,
      goi_y_1: 'Tốc độ tăng chiều cao sinh lý tối đa của tuổi dậy thì khoảng 8–12 cm/năm, không bao giờ có chuyện 7 cm/tháng.',
      goi_y_2: '"Thảo dược" không rõ kiểm định vẫn có thể trộn chất cấm; bình luận và áo blouse trên mạng đều dễ dàng dàn dựng.',
      loi_giai: 'Tốc độ phát triển xương sinh lý không thể đạt 7 cm/30 ngày. Quảng cáo phóng đại, bình luận ảo và hình ảnh mặc áo blouse không thay thế được kiểm định y tế và tư vấn của bác sĩ.',
    },
    {
      dang_bai: 'tml_dt_ung_xu_khac_biet_co_the_tt',
      do_kho: 'thu_thach',
      de_bai: 'Trong phòng thay đồ thể dục hoặc trên mạng xã hội, bạn thấy nhiều hình ảnh cơ thể "6 múi, da không tì vết" của người mẫu/KOL và bắt đầu tự ti về cơ thể đang lớn của mình. Phân tích khoa học nào giúp giữ cái nhìn lành mạnh nhất?',
      lua_chon: [
        'Phần lớn hình ảnh trên mạng đã qua góc ánh sáng, chỉnh sửa/filter hoặc là cơ thể người trưởng thành tập chuyên nghiệp nhiều năm; so sánh cơ thể tuổi 12–15 đang hoàn thiện với ảnh đã chỉnh sửa là phi thực tế — hãy tập trung vào sức khoẻ, độ bền và sự tiến bộ của chính mình',
        'Cố nhịn ăn khắc nghiệt để cơ thể giống hệt ảnh trên mạng trong vòng 2 tuần',
        'Chấp nhận rằng mình kém cỏi hơn người khác và ngừng tham gia các hoạt động thể thao tập thể',
        'Chỉ có ngoại hình giống người mẫu mới được bạn bè tôn trọng ở trường',
      ],
      dap_an: 0,
      goi_y_1: 'So sánh "hậu trường thật" của một cơ thể 12–15 tuổi đang lớn với "ảnh đã chỉnh sửa" của người trưởng thành luôn tạo ra méo mó nhận thức.',
      goi_y_2: 'Mục tiêu bền vững ở tuổi dậy thì là cơ thể khoẻ mạnh, năng động và tinh thần tự tin chứ không phải hình mẫu chỉnh sửa ảo.',
      loi_giai: 'Ảnh mạng thường chọn góc chiếu sáng, chỉnh sửa và là cơ thể người trưởng thành. Đánh giá bản thân qua sức khoẻ, thể lực và thói quen tốt giúp bạn trưởng thành tự tin, tránh rối loạn hình thể.',
    },
  ],

  tml_an_toan_mang: [
    // --- co_ban (3) ---
    {
      dang_bai: 'tml_atm_ranh_gioi_co_the_cb',
      do_kho: 'co_ban',
      de_bai: 'Theo quy tắc ranh giới cơ thể an toàn, ai là người có quyền quyết định đối với các vùng riêng tư (vùng đồ lót che chắn) của bạn?',
      lua_chon: [
        'Chính bạn — không ai được tự ý chạm vào hay yêu cầu chụp ảnh (trừ khám chữa bệnh có bố mẹ chứng kiến)',
        'Bất kỳ người lớn nào lớn tuổi hơn bạn hoặc là người quen của gia đình',
        'Bạn bè thân thiết trên mạng xã hội nếu họ hứa giữ bí mật',
        'Người tặng quà hoặc cho bạn mượn đồ chơi đắt tiền',
      ],
      dap_an: 0,
      goi_y_1: 'Cơ thể của bạn thuộc về bạn — quy tắc vùng đồ lót áp dụng với cả người lạ lẫn người quen.',
      goi_y_2: 'Trường hợp ngoại lệ duy nhất là khám y tế cần thiết khi có sự đồng ý và chứng kiến của bố mẹ.',
      loi_giai: 'Quy tắc ranh giới cơ thể khẳng định vùng riêng tư thuộc quyền kiểm soát tuyệt đối của bạn; không ai có quyền chạm vào hay chụp ảnh nếu không có lý do y tế cùng sự chứng kiến của bố mẹ.',
    },
    {
      dang_bai: 'tml_atm_dau_chan_so_cb',
      do_kho: 'co_ban',
      de_bai: '"Dấu chân số" (Digital Footprint) nhắc chúng ta điều quan trọng nào trước khi gửi ảnh hoặc nhắn tin trên Internet?',
      lua_chon: [
        'Ảnh, video và tin nhắn đã gửi qua mạng có thể bị chụp màn hình, lưu trữ vĩnh viễn và lan truyền ngoài tầm kiểm soát của bạn',
        'Mọi tin nhắn gửi trên chế độ "xem 1 lần" đều biến mất hoàn toàn và không ai lưu lại được',
        'Chỉ cần bấm "Thu hồi tin nhắn" sau 10 phút là chắc chắn không còn bản sao nào trên thế giới',
        'Dấu chân số chỉ áp dụng cho người nổi tiếng, tài khoản học sinh thì không bị lưu',
      ],
      dap_an: 0,
      goi_y_1: 'Một người nhận luôn có thể chụp màn hình hoặc dùng điện thoại khác chụp lại nội dung trước khi bạn thu hồi.',
      goi_y_2: 'Hãy xem mọi thứ gửi lên mạng đều có khả năng tồn tại rất lâu dài.',
      loi_giai: 'Dấu chân số là mọi dữ liệu bạn để lại trên mạng. Ngay cả tin nhắn "tự huỷ" vẫn có thể bị chụp màn hình hoặc ghi lại, nên tuyệt đối không gửi nội dung nhạy cảm hay thông tin riêng tư.',
    },
    {
      dang_bai: 'tml_atm_thong_tin_ca_nhan_cb',
      do_kho: 'co_ban',
      de_bai: 'Khi chơi game hoặc bình luận trên mạng, thông tin nào sau đây bạn TUYỆT ĐỐI không nên chia sẻ cho người quen qua mạng?',
      lua_chon: [
        'Địa chỉ nhà, tên trường, lịch đi học/ở nhà một mình, số điện thoại gia đình và mật khẩu tài khoản',
        'Tên nhân vật hư cấu trong bộ truyện tranh bạn thích đọc',
        'Tên môn thể thao bạn thích xem trên TV',
        'Màu sắc yêu thích dùng làm hình nền máy tính',
      ],
      dap_an: 0,
      goi_y_1: 'Hãy phân biệt sở thích chung chung với dữ liệu giúp người lạ tìm ra bạn ngoài đời hoặc chiếm tài khoản.',
      goi_y_2: 'Địa chỉ, trường học, lịch trình và mật khẩu là dữ liệu định vị/bảo mật cần giữ kín tuyệt đối.',
      loi_giai: 'Tiết lộ địa chỉ nhà, tên trường, lịch sinh hoạt hoặc mật khẩu giúp kẻ xấu lần ra nơi ở thực tế, giả danh người thân hoặc chiếm đoạt tài khoản của bạn.',
    },
    // --- van_dung (7) ---
    {
      dang_bai: 'tml_atm_grooming_qua_game_vd',
      do_kho: 'van_dung',
      de_bai: 'Một tài khoản tự xưng là học sinh cùng tuổi mới kết bạn trong game hứa tặng bạn gói vật phẩm rất hiếm, nhưng yêu cầu bạn chụp ảnh riêng tư gửi qua tin nhắn và dặn "bí mật giữa hai đứa, đừng nói bố mẹ". Bạn nên làm gì?',
      lua_chon: [
        'Nhận ra đây là dấu hiệu điển hình của bẫy grooming — từ chối ngay, không gửi ảnh, chụp màn hình bằng chứng, chặn tài khoản và báo bố mẹ',
        'Gửi thử một tấm ảnh mờ để nhận vật phẩm xong rồi mới chặn',
        'Giữ bí mật theo lời bạn ấy vì sợ mất món quà hiếm trong game',
        'Gửi địa chỉ nhà để bạn ấy gửi thẻ quà tặng qua bưu điện cho tiện',
      ],
      dap_an: 0,
      goi_y_1: 'Ba dấu hiệu đỏ của grooming trong tình huống này: tặng quà giá trị + đòi ảnh riêng tư + ép giữ bí mật với bố mẹ.',
      goi_y_2: 'Không trao đổi ảnh hay thông tin cá nhân lấy bất kỳ phần thưởng nào, đồng thời báo ngay cho người lớn tin cậy.',
      loi_giai: 'Tặng quà game, giả bạn cùng tuổi, yêu cầu ảnh riêng tư và dặn giấu bố mẹ là kịch bản grooming rất phổ biến. Từ chối dứt khoát, lưu bằng chứng, chặn và báo bố mẹ là cách tự bảo vệ chuẩn nhất.',
    },
    {
      dang_bai: 'tml_atm_vo_tinh_18_plus_vd',
      do_kho: 'van_dung',
      de_bai: 'Đang tìm tài liệu hoặc xem video bình thường, một quảng cáo pop-up bật ra hình ảnh 18+ hoặc bạo lực ghê rợn. Cách xử lý bình tĩnh và lành mạnh nhất là gì?',
      lua_chon: [
        'Đóng ngay tab/cửa sổ đó, không bấm tiếp hay chia sẻ cho bạn bè, không tự dằn vặt bản thân và có thể báo bố mẹ bật/kiểm tra bộ lọc quảng cáo',
        'Chia sẻ link đó vào nhóm bạn thân để xem cùng cho đỡ sợ',
        'Tự thấy mình rất tội lỗi, giấu kín trong lo âu rồi tò mò bấm thêm nhiều link tương tự',
        'Tải file quảng cáo đó về máy để kiểm tra xem nó là gì',
      ],
      dap_an: 0,
      goi_y_1: 'Vô tình thấy nội dung xấu không phải lỗi của bạn — quan trọng là phản xạ tiếp theo của bạn.',
      goi_y_2: 'Thoát ngay, không lan truyền, không tự trách mình và nhờ bố mẹ hỗ trợ chặn nguồn quảng cáo độc hại.',
      loi_giai: 'Vô tình gặp pop-up độc hại có thể xảy ra trên Internet. Thoát ngay, không phát tán thêm, giữ tâm lý bình tĩnh và báo bố mẹ kiểm tra bộ lọc là cách xử trí khoa học và lành mạnh.',
    },
    {
      dang_bai: 'tml_atm_dong_thuan_consent_vd',
      do_kho: 'van_dung',
      de_bai: 'Sự đồng thuận (consent) trong ứng xử hằng ngày với bạn bè có nghĩa là gì?',
      lua_chon: [
        'Tôn trọng quyền tự quyết của người khác: chỉ thực hiện khi họ thoải mái đồng ý rõ ràng, và dừng lại ngay lập tức khi họ nói "Không" hoặc tỏ ra không thoải mái',
        'Chỉ cần là bạn thân thì có thể tự ý lục cặp, ôm ghì hoặc đăng ảnh dìm hàng họ lên mạng không cần hỏi',
        'Nếu họ đã đồng ý một lần hôm qua thì hôm nay bắt buộc phải đồng ý tiếp',
        'Nếu họ im lặng vì ngại thì coi như chắc chắn đã đồng ý',
      ],
      dap_an: 0,
      goi_y_1: 'Đồng thuận phải có đủ tính tự nguyện, rõ ràng và có thể rút lại bất cứ lúc nào.',
      goi_y_2: 'Im lặng vì sợ/ngại KHÔNG phải là đồng ý; tôn trọng chữ "Không" của bạn bè thể hiện sự tử tế.',
      loi_giai: 'Đồng thuận là sự đồng ý tự nguyện và rõ ràng. Tôn trọng ranh giới, không đăng ảnh hay đụng chạm khi bạn không thoải mái và dừng ngay khi bạn nói "Không" là nền tảng của mọi mối quan hệ lành mạnh.',
    },
    {
      dang_bai: 'tml_atm_gap_mat_nguoi_quen_mang_vd',
      do_kho: 'van_dung',
      de_bai: 'Một người quen qua nhóm học tập/game trên mạng nói chuyện rất hợp suốt 2 tháng và rủ bạn cuối tuần ra quán trà sữa gặp riêng một mình "cho vui". Cách xử trí an toàn nhất là gì?',
      lua_chon: [
        'Tuyệt đối không tự ý đi gặp riêng người chỉ quen qua mạng; nếu thực sự là hoạt động giao lưu chính đáng thì phải có bố mẹ biết, đồng ý và đi cùng',
        'Đi gặp một mình ở góc quán vắng miễn là mang theo điện thoại',
        'Rủ thêm một bạn cùng tuổi đi cùng mà vẫn giữ bí mật với bố mẹ',
        'Đồng ý gặp vì đã gọi video 1 lần thấy mặt giống học sinh nên chắc chắn 100% an toàn',
      ],
      dap_an: 0,
      goi_y_1: 'Kẻ xấu có thể dùng ảnh/video đánh cắp, bộ lọc AI hoặc nhờ người đóng giả để tạo cảm giác thân quen trong nhiều tháng.',
      goi_y_2: 'Nguyên tắc an toàn cốt lõi: không bao giờ gặp riêng người quen qua mạng khi chưa có bố mẹ xác minh và đi cùng.',
      loi_giai: 'Thời gian trò chuyện dài hay cuộc gọi video đều không bảo đảm danh tính thật ngoài đời. Không tự ý gặp riêng người quen qua mạng và luôn thông qua bố mẹ là ranh giới an toàn tuyệt đối.',
    },
    {
      dang_bai: 'tml_atm_link_lua_dao_game_vd',
      do_kho: 'van_dung',
      de_bai: 'Trong hộp chat game, một người gửi đường link "nhận 10.000 xu miễn phí — đăng nhập bằng tài khoản game hoặc Google của bạn ngay trong 5 phút". Hành động an toàn nhất là gì?',
      lua_chon: [
        'Không bấm vào link, không nhập mật khẩu hay mã OTP vì đây là bẫy phishing đánh cắp tài khoản — đóng thông báo và báo cáo tài khoản gửi link',
        'Bấm vào thử xem giao diện có giống trang thật không rồi mới quyết định',
        'Đăng nhập thử bằng mật khẩu phụ của mình xem có nhận được xu không',
        'Chuyển tiếp link cho bạn thân thử trước xem có bị mất tài khoản không',
      ],
      dap_an: 0,
      goi_y_1: 'Nhận diện dấu hiệu kinh điển của lừa đảo phishing: quà quá hời + tạo áp lực thời gian ("trong 5 phút") + đòi đăng nhập ở link lạ.',
      goi_y_2: 'Không bấm link lạ và không bao giờ nhập mật khẩu/OTP ngoài trang chính thức.',
      loi_giai: 'Quà tặng bất thường kèm thúc giục gấp qua link ngoài luôn là dấu hiệu phishing chiếm đoạt tài khoản. Không bấm link, không chia sẻ lại và báo cáo ngay là cách bảo vệ đúng.',
    },
    {
      dang_bai: 'tml_atm_dang_anh_cong_khai_vd',
      do_kho: 'van_dung',
      de_bai: 'Trước khi đăng một bức ảnh chụp ở trước cổng nhà/trường lên mạng xã hội công khai, bạn cần kiểm tra chi tiết bảo mật nào?',
      lua_chon: [
        'Không để lộ số nhà, tên đường, bảng tên trường/phù hiệu áo, biển số xe, lịch nhà đi vắng và chỉ đăng ảnh có mặt bạn bè khi họ đồng ý',
        'Chỉ cần chọn bộ lọc màu thật đẹp là đủ, nền phía sau không quan trọng',
        'Gắn luôn định vị GPS chính xác địa chỉ nhà để bài đăng có nhiều lượt thích hơn',
        'Đăng công khai ảnh thẻ học sinh để chứng minh tài khoản là người thật',
      ],
      dap_an: 0,
      goi_y_1: 'Nhiều người vô tình tiết lộ địa chỉ nhà và trường học chỉ qua bảng hiệu, phù hiệu áo hoặc biển số xe ở nền ảnh.',
      goi_y_2: 'Bảo vệ quyền riêng tư bao gồm cả dữ liệu định vị của bản thân và sự đồng ý của bạn bè trong ảnh.',
      loi_giai: 'Các chi tiết nền như số nhà, phù hiệu trường, biển số xe hay tag vị trí giúp người lạ xác định nơi ở và thói quen đi lại của bạn. Đồng thời luôn hỏi ý kiến bạn bè trước khi đăng ảnh có mặt họ.',
    },
    {
      dang_bai: 'tml_atm_bi_mat_khong_an_toan_vd',
      do_kho: 'van_dung',
      de_bai: 'Đâu là sự khác biệt quan trọng giữa "bí mật bất ngờ lành mạnh" và "bí mật không an toàn" cần báo ngay cho người lớn tin cậy?',
      lua_chon: [
        'Bí mật lành mạnh làm mọi người vui và sẽ được bật mí (như quà sinh nhật); bí mật không an toàn khiến bạn lo sợ, khó chịu hoặc bị ép giấu bố mẹ mãi mãi (về đụng chạm cơ thể, ảnh riêng tư, đe doạ)',
        'Mọi bí mật đã hứa với ai thì dù sợ đến mấy cũng tuyệt đối không được kể cho bố mẹ',
        'Chỉ bí mật liên quan đến tiền bạc mới là không an toàn, còn ảnh cá nhân thì không sao',
        'Không cần phân biệt vì người quen sẽ không bao giờ yêu cầu giữ bí mật xấu',
      ],
      dap_an: 0,
      goi_y_1: 'Một nguyên tắc vàng về an toàn trẻ em: không ai có quyền bắt bạn giữ bí mật khiến bạn thấy sợ hãi, bối rối hoặc giấu bố mẹ.',
      goi_y_2: 'Bất kỳ lời dặn "đừng bao giờ nói với bố mẹ" nào gắn với cơ thể, ảnh nhạy cảm hay quà từ người lạ đều là tín hiệu cảnh báo đỏ.',
      loi_giai: 'Bí mật lành mạnh luôn mang lại niềm vui và có thời điểm bật mí. Ngược lại, mọi bí mật gây lo âu, liên quan tới ranh giới cơ thể, ảnh riêng tư hay bị ép giấu bố mẹ đều là bí mật không an toàn và PHẢI nói ngay với người lớn tin cậy.',
    },
    // --- nang_cao (7) ---
    {
      dang_bai: 'tml_atm_tac_hai_18_plus_nao_nc',
      do_kho: 'nang_cao',
      de_bai: 'Dưới góc nhìn khoa học thần kinh và tâm lý học, vì sao việc xem nội dung 18+ ở tuổi 12–15 có thể gây hại cho nhận thức và cảm xúc?',
      lua_chon: [
        'Nội dung 18+ được dàn dựng phi thực tế, thiếu sự tôn trọng và đồng thuận; tiếp xúc khi não đang phát triển dễ tạo kích thích dopamine quá ngưỡng, gây lệ thuộc và làm lệch chuẩn về tình cảm lành mạnh',
        'Vì màn hình máy tính sẽ tự động bị hỏng phần cứng khi mở trang đó',
        'Vì xem 1 lần duy nhất do vô tình bấm nhầm sẽ làm mất trí nhớ ngay lập tức',
        'Nội dung 18+ phản ánh hoàn toàn chính xác đời sống tình cảm thực tế nên không ảnh hưởng gì',
      ],
      dap_an: 0,
      goi_y_1: 'Tập trung vào 2 khía cạnh khoa học: cơ chế kích thích quá ngưỡng ở não đang phát triển và sự sai lệch về tôn trọng/đồng thuận.',
      goi_y_2: 'Nội dung dàn dựng phóng đại không phải giáo dục giới tính — nó dễ làm lệch nhận thức và giảm hứng thú với các hoạt động lành mạnh.',
      loi_giai: 'Nội dung người lớn trên mạng không phải giáo dục giới tính: nó thường bỏ qua sự đồng thuận, phóng đại phi thực tế và tạo kích thích mạnh dễ gây lệ thuộc ở bộ não vị thành niên đang hình thành.',
    },
    {
      dang_bai: 'tml_atm_tong_tien_anh_nc',
      do_kho: 'nang_cao',
      de_bai: 'Giả sử một học sinh lỡ gửi ảnh riêng tư cho người lạ trên mạng và nay bị kẻ đó đe doạ: "Nếu không gửi thêm 5 ảnh nữa hoặc chuyển tiền thì sẽ gửi cho cả trường". Cách xử lý khôn ngoan và duy nhất đúng là gì?',
      lua_chon: [
        'KHÔNG gửi thêm ảnh hay chuyển tiền, dừng nhắn tin với kẻ xấu, lưu toàn bộ bằng chứng (ảnh chụp màn hình/ID tài khoản) và báo NGAY cho bố mẹ hoặc Tổng đài 111 để được hỗ trợ pháp lý & kỹ thuật',
        'Gửi thêm 5 ảnh theo yêu cầu để kẻ đó giữ lời hứa xoá ảnh cũ',
        'Lén lấy tiền tiết kiệm chuyển cho kẻ xấu để giải quyết êm xuôi một mình',
        'Xoá sạch mọi tin nhắn bằng chứng rồi tắt máy chịu đựng trong im lặng',
      ],
      dap_an: 0,
      goi_y_1: 'Kẻ tống tiền (sextortion) KHÔNG BAO GIỜ dừng lại khi nạn nhân nhượng bộ — mỗi lần gửi thêm chỉ khiến chúng có thêm đòn bẩy.',
      goi_y_2: 'Giữ bằng chứng + cắt liên lạc + báo ngay bố mẹ / cơ quan chức năng là cách duy nhất cắt đứt vòng xoáy tống tiền.',
      loi_giai: 'Nhượng bộ kẻ tống tiền luôn làm tình hình tệ hơn vì chúng sẽ tiếp tục đòi hỏi. Dừng đáp ứng, giữ nguyên bằng chứng (không xoá log), chặn và báo ngay bố mẹ / công an / tổng đài 111 là giải pháp an toàn nhất.',
    },
    {
      dang_bai: 'tml_atm_hinh_anh_ai_deepfake_nc',
      do_kho: 'nang_cao',
      de_bai: 'Một kẻ xấu trên mạng có thể ghép mặt từ ảnh chân dung công khai bằng AI hoặc giả giọng nói người thân để lừa đảo. Biện pháp phòng vệ chủ động nào hiệu quả nhất?',
      lua_chon: [
        'Đặt chế độ riêng tư cho tài khoản, hạn chế đăng nhiều ảnh cận mặt/giọng nói công khai và luôn gọi xác minh trực tiếp qua số điện thoại quen thuộc của bố mẹ khi có yêu cầu bất thường',
        'Chấp nhận không thể phòng tránh nên cứ tin mọi cuộc gọi video thấy đúng khuôn mặt',
        'Chỉ cần không dùng tên thật trên tài khoản là AI không thể ghép ảnh được',
        'Chuyển mã OTP ngay nếu nghe giọng nói qua điện thoại nghe rất giống bố mẹ',
      ],
      dap_an: 0,
      goi_y_1: 'Kết hợp 2 lớp: giảm dữ liệu ảnh/giọng công khai + quy tắc xác minh kênh độc lập khi có yêu cầu lạ.',
      goi_y_2: 'Giọng nói và video ngắn ngày nay có thể bị giả mạo bằng AI, nên xác minh lại qua kênh quen thuộc là tối quan trọng.',
      loi_giai: 'Giữ tài khoản riêng tư giúp giảm nguy cơ bị lấy ảnh/giọng để tạo deepfake; đồng thời luôn xác minh trực tiếp với bố mẹ qua kênh quen thuộc khi gặp yêu cầu tiền bạc, mã OTP hoặc gặp mặt bất thường.',
    },
    {
      dang_bai: 'tml_atm_quyen_rieng_tu_2fa_nc',
      do_kho: 'nang_cao',
      de_bai: 'Bạn đặt mật khẩu rất dài cho tài khoản email học tập, nhưng kẻ gian vẫn đánh cắp được mật khẩu qua một trang web giả mạo. Lớp bảo vệ nào ngăn kẻ gian đăng nhập thành công ngay cả khi chúng đã có mật khẩu?',
      lua_chon: [
        'Xác thực 2 bước (2FA) bằng ứng dụng xác thực hoặc khoá bảo mật — kết hợp nguyên tắc không bao giờ đọc mã OTP cho ai',
        'Đổi ảnh đại diện tài khoản mỗi tuần một lần',
        'Xoá lịch sử duyệt web trên máy tính sau mỗi buổi tối',
        'Dùng chung một mật khẩu dài đó cho tất cả 10 trang web khác nhau',
      ],
      dap_an: 0,
      goi_y_1: 'Ngoài thứ "bạn biết" (mật khẩu), cần thêm thứ "bạn đang giữ" (thiết bị tạo mã xác thực).',
      goi_y_2: 'Xác thực 2 bước (2FA) chặn hầu hết các vụ chiếm đoạt tài khoản do lộ mật khẩu.',
      loi_giai: 'Xác thực 2 bước (2FA) yêu cầu mã xác minh thứ hai từ thiết bị của chủ tài khoản, giúp chặn kẻ gian kể cả khi mật khẩu đã bị lộ — miễn là bạn tuyệt đối không chia sẻ mã OTP.',
    },
    {
      dang_bai: 'tml_atm_nguoi_quen_vuot_ranh_gioi_nc',
      do_kho: 'nang_cao',
      de_bai: 'Không chỉ người lạ, đôi khi một người quen lớn tuổi hơn lại có cử chỉ đụng chạm hoặc lời nói khiến bạn cảm thấy rất khó chịu và bất an, rồi nói "chú/anh chỉ đùa thân thiết thôi, đừng kể ai kẻo làm quá". Bạn cần làm gì?',
      lua_chon: [
        'Tin vào cảm giác bất an của bản thân, rời khỏi không gian riêng với người đó ngay, nói rõ "Cháu/em không thích như vậy" và kể lại toàn bộ sự việc cho bố mẹ',
        'Im lặng chịu đựng vì sợ làm mất lòng người quen của gia đình',
        'Nghĩ chắc tại mình nhạy cảm quá nên cố ở lại một mình với họ thêm lần nữa',
        'Chỉ báo bố mẹ nếu người đó là người hoàn toàn xa lạ ngoài đường',
      ],
      dap_an: 0,
      goi_y_1: 'Thống kê an toàn trẻ em cho thấy phần lớn hành vi xâm phạm ranh giới lại đến từ người quen biết, không chỉ người lạ.',
      goi_y_2: 'Quyền bảo vệ ranh giới cơ thể của bạn luôn quan trọng hơn chuyện "sợ mất lòng".',
      loi_giai: 'Cảm giác khó chịu, bất an là tín hiệu cảnh báo quý giá. Bạn luôn có quyền rời đi, nói "Không" và kể ngay cho bố mẹ bất kể người đó là ai.',
    },
    {
      dang_bai: 'tml_atm_nhom_chat_xau_nc',
      do_kho: 'nang_cao',
      de_bai: 'Một bạn cùng khối bất ngờ thêm bạn vào một nhóm chat chia sẻ ảnh chế phản cảm, link 18+ hoặc nói xấu bạn học khác. Phản ứng bản lĩnh nhất là gì?',
      lua_chon: [
        'Không tương tác, không chia sẻ hay tải về; nếu có nội dung bắt nạt/xâm hại nghiêm trọng thì chụp bằng chứng báo người lớn tin cậy rồi rời nhóm và chặn lời mời tự động',
        'Ở lại xem cho biết chuyện để không bị tụt hậu so với các bạn',
        'Thả biểu tượng cười để các bạn thấy mình hoà đồng rồi mới rời sau vài tuần',
        'Tải ảnh trong nhóm về máy để làm kỷ niệm',
      ],
      dap_an: 0,
      goi_y_1: 'Ở lại và tương tác trong nhóm phát tán nội dung độc hại vừa gây hại tâm lý vừa có thể khiến bạn bị liên đới trách nhiệm.',
      goi_y_2: 'Rời nhóm dứt khoát, không lan truyền và báo người lớn khi thấy dấu hiệu bắt nạt/xâm hại là lựa chọn trưởng thành.',
      loi_giai: 'Không tương tác, không lưu giữ hay phát tán nội dung độc hại, rời nhóm ngay và báo người lớn nếu có hành vi bắt nạt hoặc xâm hại giúp bảo vệ chính bạn và người bị hại.',
    },
    {
      dang_bai: 'tml_atm_ap_luc_gui_anh_ban_be_nc',
      do_kho: 'nang_cao',
      de_bai: 'Trong một mối quan hệ bạn bè/cảm nắng tuổi học trò, đối phương nhắn: "Nếu cậu thật sự tin tớ thì gửi ảnh riêng tư cho tớ xem, tớ hứa không cho ai thấy đâu". Cách nhìn nhận đúng nhất là gì?',
      lua_chon: [
        'Người thật sự tôn trọng bạn sẽ KHÔNG BAO GIỜ ép bạn đánh đổi sự an toàn và ranh giới cơ thể để chứng minh tình cảm — cần từ chối dứt khoát',
        'Gửi một lần để chứng tỏ sự tin tưởng vì hai người đang rất thân nhau',
        'Gửi ảnh nhưng che mặt đi thì chắc chắn không thể bị nhận ra hay lộ ra ngoài',
        'Nếu không gửi thì chứng tỏ mình không đủ tốt bụng',
      ],
      dap_an: 0,
      goi_y_1: 'Dùng "sự tin tưởng" để ép người khác vượt ranh giới an toàn là một dạng thao túng cảm xúc.',
      goi_y_2: 'Tình cảm lành mạnh luôn đặt sự an toàn và tôn trọng của cả hai lên trên hết.',
      loi_giai: 'Ép buộc gửi ảnh riêng tư để "chứng minh tình cảm" là hành vi thiếu tôn trọng và tiềm ẩn rủi ro lộ lọt vĩnh viễn (mất điện thoại, bị hack, hoặc mâu thuẫn sau này). Từ chối dứt khoát là lựa chọn đúng đắn.',
    },
    // --- thu_thach (7) ---
    {
      dang_bai: 'tml_atm_giai_doan_grooming_tt',
      do_kho: 'thu_thach',
      de_bai: 'Kẻ thao túng trực tuyến (grooming) hiếm khi đòi ảnh nhạy cảm ngay câu đầu tiên. Vì sao chúng thường trải qua chuỗi bước: kết bạn đồng cảm → tặng quà/khen ngợi → cô lập ("bố mẹ không hiểu em đâu") → thử vượt ranh giới nhẹ rồi mới ép buộc?',
      lua_chon: [
        'Để xây dựng lòng tin giả tạo, tách nạn nhân khỏi vòng bảo vệ của gia đình và tạo cảm giác mắc nợ/sợ hãi khiến nạn nhân khó từ chối hoặc ngại báo bố mẹ',
        'Vì chúng thực sự muốn làm bạn tốt trong 2 tháng đầu rồi mới bất ngờ đổi ý',
        'Vì hệ thống mạng bắt buộc phải nhắn đủ 500 tin mới mở được tính năng gửi ảnh',
        'Vì chỉ những bạn không biết dùng máy tính mới gặp quy trình này',
      ],
      dap_an: 0,
      goi_y_1: 'Mục tiêu cốt lõi của giai đoạn "cô lập khỏi bố mẹ" và "tặng quà" là làm suy yếu hàng rào bảo vệ tâm lý.',
      goi_y_2: 'Nhận diện sớm ngay từ bước "khen quá đà + đòi giữ bí mật với bố mẹ" giúp bạn chặn đứng trước khi kẻ xấu kịp gây hại.',
      loi_giai: 'Grooming là quá trình thao túng có chủ đích: tạo tin tưởng, tạo cảm giác mang ơn và chia rẽ bạn với bố mẹ. Nhận diện sớm dấu hiệu cô lập và yêu cầu giữ bí mật giúp bạn tự bảo vệ ngay từ đầu.',
    },
    {
      dang_bai: 'tml_atm_phan_tich_du_lieu_ghep_tt',
      do_kho: 'thu_thach',
      de_bai: 'Một học sinh không bao giờ ghi thẳng địa chỉ nhà lên mạng, nhưng bài 1 đăng ảnh đồng phục có phù hiệu trường, bài 2 đăng ảnh ban công thấy rõ tên toà nhà đối diện, bài 3 bình luận "tối nay nhà đi chơi hết, mình ở nhà một mình". Rủi ro bảo mật ở đây là gì?',
      lua_chon: [
        'Rủi ro ghép mảnh dữ liệu (OSINT/doxxing): người lạ dễ dàng ghép 3 chi tiết tưởng như vô hại để xác định chính xác trường học, nơi ở và thời điểm bạn ở nhà một mình',
        'Không có rủi ro nào vì cả 3 bài đăng đều không viết rõ số nhà hay số điện thoại',
        'Chỉ có cảnh sát mới đọc được các bài đăng công khai trên mạng xã hội',
        'Chỉ cần xoá bài 3 sau 2 ngày là thông tin hoàn toàn biến mất khỏi trí nhớ người xem',
      ],
      dap_an: 0,
      goi_y_1: 'Kẻ xấu có thể lắp ghép nhiều mảnh thông tin rời rạc từ nhiều bài đăng khác nhau giống trò chơi xếp hình.',
      goi_y_2: 'Đây gọi là rủi ro ghép mảnh thông tin mở (OSINT) — đặc biệt nguy hiểm khi kết hợp với việc báo "đang ở nhà một mình".',
      loi_giai: 'Kẻ xấu dễ dàng ghép mảnh từ nhiều bài đăng rời rạc (phù hiệu trường + cảnh quan ban công + lịch ở nhà một mình) để tìm ra vị trí thật và thời điểm bạn không có người lớn bên cạnh.',
    },
    {
      dang_bai: 'tml_atm_hieu_ung_ban_be_phat_tan_tt',
      do_kho: 'thu_thach',
      de_bai: 'Một bức ảnh riêng tư hoặc ảnh chế bôi nhọ một bạn học khác bị lan truyền trong nhóm lớp. Nếu một người không phải kẻ chụp đầu tiên nhưng lại bấm "Chuyển tiếp" sang nhóm khác, nhận định nào đúng về mặt đạo đức và pháp lý?',
      lua_chon: [
        'Hành vi phát tán tiếp nối vẫn gây tổn thương nghiêm trọng cho nạn nhân và có thể vi phạm pháp luật về bảo vệ danh dự, dữ liệu cá nhân/trẻ em — cần tuyệt đối không chuyển tiếp và báo thầy cô/bố mẹ gỡ bỏ',
        'Người chuyển tiếp không có trách nhiệm gì vì chỉ có người chụp ban đầu mới sai',
        'Chuyển tiếp cho 2–3 người thân xem riêng thì không được tính là phát tán',
        'Bấm thả biểu tượng cười dưới bài bôi nhọ sẽ giúp giảm bớt căng thẳng cho nạn nhân',
      ],
      dap_an: 0,
      goi_y_1: 'Mỗi lượt chuyển tiếp đều nhân rộng vết thương tâm lý và chính là hành vi phát tán dữ liệu trái phép.',
      goi_y_2: 'Chặn đứng chuỗi lan truyền từ chính mình và báo người lớn xử lý là hành động có trách nhiệm nhất.',
      loi_giai: 'Chuyển tiếp hình ảnh riêng tư hoặc bôi nhọ người khác vừa kéo dài nỗi đau cho nạn nhân vừa có thể vi phạm pháp luật. Tuyệt đối không lưu, không chia sẻ tiếp và báo ngay thầy cô/bố mẹ.',
    },
    {
      dang_bai: 'tml_atm_tong_dai_111_va_kenh_cuu_ho_tt',
      do_kho: 'thu_thach',
      de_bai: 'Tại Việt Nam, nếu bản thân hoặc một bạn nhỏ gặp nguy cơ bị xâm hại, bạo lực hoặc bóc lột trên mạng mà cần hỗ trợ khẩn cấp bên cạnh bố mẹ và thầy cô, đường dây nóng quốc gia miễn phí 24/7 nào luôn sẵn sàng tiếp nhận?',
      lua_chon: [
        'Tổng đài Quốc gia Bảo vệ Trẻ em 111 (gọi miễn phí 24/7, không cần mã vùng)',
        'Số điện thoại tổng đài đặt vé xem phim toàn quốc',
        'Các trang fanpage tự phát thu phí tư vấn trên mạng xã hội',
        'Chỉ có thể viết thư tay gửi qua bưu điện và chờ sau 1 tháng',
      ],
      dap_an: 0,
      goi_y_1: 'Đường dây nóng bảo vệ trẻ em quốc gia tại Việt Nam có 3 chữ số giống hệt nhau.',
      goi_y_2: 'Tổng đài 111 hoạt động 24/7 và hoàn toàn miễn phí cước gọi trên toàn quốc.',
      loi_giai: 'Tổng đài Quốc gia Bảo vệ Trẻ em 111 hoạt động 24/7 miễn phí, tiếp nhận thông tin, tư vấn tâm lý và kết nối can thiệp khẩn cấp khi trẻ em gặp nguy cơ xâm hại, bạo lực hoặc bắt nạt nghiêm trọng.',
    },
    {
      dang_bai: 'tml_atm_giup_ban_bi_du_do_tt',
      do_kho: 'thu_thach',
      de_bai: 'Bạn thân của bạn tâm sự nhỏ rằng bạn ấy vừa lỡ gửi ảnh riêng tư cho một người quen qua game và đang bị đe doạ, đồng thời van xin bạn: "Cậu hứa đừng nói với ai nhé, tớ sợ bố mẹ mắng lắm". Quyết định bản lĩnh và đúng nhất để cứu bạn là gì?',
      lua_chon: [
        'Giải thích nhẹ nhàng rằng đây là tình huống nguy hiểm vượt quá sức tự xử lý của học sinh, khuyên bạn cùng mình báo ngay cho bố mẹ/thầy cô tin cậy (và nếu bạn vẫn quá sợ, mình vẫn phải báo người lớn đáng tin để bảo vệ an toàn cho bạn)',
        'Giữ kín 100% lời hứa và để bạn ấy tự xoay xở với kẻ tống tiền một mình',
        'Cùng bạn ấy góp tiền tiêu vặt gửi cho kẻ xấu để mua lại bức ảnh',
        'Lập tài khoản ảo đi chửi lại kẻ xấu cho hả giận rồi thôi',
      ],
      dap_an: 0,
      goi_y_1: 'Khi sự an toàn của một người đang bị đe doạ thật sự, bảo vệ bạn quan trọng hơn việc giữ một bí mật nguy hiểm.',
      goi_y_2: 'Đồng hành cùng bạn gặp người lớn tin cậy (bố mẹ, thầy cô, chuyên viên tâm lý) là cách cứu bạn an toàn nhất.',
      loi_giai: 'Trong tình huống có nguy cơ xâm hại hoặc tống tiền, giữ bí mật sẽ đặt bạn vào nguy hiểm lớn hơn. Trấn an bạn và kết nối ngay với bố mẹ, thầy cô tin cậy hoặc Tổng đài 111 là lựa chọn đúng đắn.',
    },
    {
      dang_bai: 'tml_atm_quyen_truy_cap_app_tt',
      do_kho: 'thu_thach',
      de_bai: 'Bạn cài một ứng dụng giải trí/chỉnh ảnh miễn phí trên mạng, nhưng khi mở lên nó yêu cầu cấp toàn bộ quyền: Camera nền, Micro, Danh bạ, Vị trí chính xác và Đọc tin nhắn SMS. Phân tích an toàn số nào đúng nhất?',
      lua_chon: [
        'Từ chối cấp các quyền vô lý vượt quá chức năng ứng dụng (đặc biệt SMS có chứa mã OTP, vị trí, camera/micro nền) và gỡ bỏ ứng dụng không đáng tin cậy',
        'Bấm "Cho phép tất cả" thật nhanh để vào dùng cho tiện, không cần đọc',
        'Cấp hết quyền rồi tắt mạng Wi-Fi 5 phút là ứng dụng không lấy được dữ liệu nữa',
        'Ứng dụng miễn phí nào cũng bắt buộc phải đọc tin nhắn SMS mới hoạt động được',
      ],
      dap_an: 0,
      goi_y_1: 'Áp dụng nguyên tắc "đặc quyền tối thiểu": một ứng dụng chỉ nên có đúng quyền cần thiết cho tính năng chính của nó.',
      goi_y_2: 'Quyền đọc SMS có thể đánh cắp mã OTP ngân hàng/tài khoản, còn camera/micro nền xâm phạm nghiêm trọng quyền riêng tư.',
      loi_giai: 'Ứng dụng chỉnh ảnh/giải trí không cần quyền đọc SMS (chứa OTP), danh bạ hay vị trí chính xác. Cấp quyền bừa bãi dễ dẫn đến lộ dữ liệu cá nhân và bị chiếm tài khoản.',
    },
    {
      dang_bai: 'tml_atm_to_mo_khoa_hoc_vs_18_plus_tt',
      do_kho: 'thu_thach',
      de_bai: 'Ở tuổi dậy thì, sự tò mò về cơ thể và giới tính là hoàn toàn tự nhiên. Khác biệt cốt lõi giữa việc tìm hiểu qua nguồn giáo dục giới tính chuẩn y khoa với việc tìm xem trang 18+ là gì?',
      lua_chon: [
        'Nguồn y khoa cung cấp kiến thức chính xác về giải phẫu, sức khoẻ, ranh giới và sự tôn trọng; còn trang 18+ dàn dựng phi thực tế, nhiều rủi ro mã độc/lừa đảo và dễ gây lệch lạc nhận thức cùng lệ thuộc kích thích mạnh',
        'Hai nguồn này cung cấp kiến thức giống hệt nhau, chỉ khác nhau về màu sắc giao diện',
        'Học sinh tuổi dậy thì không nên có bất kỳ thắc mắc nào về cơ thể mình',
        'Trang 18+ luôn được các bác sĩ nhi khoa kiểm duyệt nội dung trước khi đăng tải',
      ],
      dap_an: 0,
      goi_y_1: 'Đừng nhầm lẫn giữa "tò mò sinh học tự nhiên" (rất đáng được giải đáp đúng) với "nội dung thương mại gây sốc/lệch chuẩn".',
      goi_y_2: 'Chọn đúng nguồn khoa học giúp bạn hiểu rõ cơ thể mà vẫn bảo vệ não bộ và an toàn thiết bị.',
      loi_giai: 'Tò mò về cơ thể tuổi dậy thì là bình thường và nên được giải đáp bằng kiến thức y khoa chuẩn xác, tôn trọng. Trang 18+ là sản phẩm thương mại dàn dựng phi thực tế, tiềm ẩn mã độc và ảnh hưởng xấu đến nhận thức tuổi teen.',
    },
  ],

  tml_tam_ly_nao: [
    // --- co_ban (3) ---
    {
      dang_bai: 'tml_tln_hai_vung_nao_cb',
      do_kho: 'co_ban',
      de_bai: 'Trong não bộ tuổi 12–15, hai vùng não nào có tốc độ phát triển chênh lệch nhau khiến tuổi teen dễ bốc đồng hoặc khó tự dứt màn hình hơn người lớn?',
      lua_chon: [
        'Hệ viền (cảm xúc, hưng phấn) phát triển nhanh hơn Vỏ não trước trán (kiểm soát, lập kế hoạch)',
        'Vỏ não trước trán phát triển xong từ năm 5 tuổi, còn hệ viền chưa hoạt động',
        'Tiểu não ngừng hoạt động vào tuổi dậy thì nên không kiểm soát được cảm xúc',
        'Não bộ tuổi 12–15 đã hoàn thiện 100% giống hệt người 30 tuổi',
      ],
      dap_an: 0,
      goi_y_1: 'Hãy nhớ hình ảnh "chân ga" (cảm xúc/hưng phấn) mạnh lên trước khi "bộ phanh" (vỏ não trước trán) hoàn thiện hết.',
      goi_y_2: 'Hệ viền bùng nổ ở tuổi dậy thì trong khi vỏ não trước trán còn tiếp tục hoàn thiện tới khoảng 25 tuổi.',
      loi_giai: 'Ở tuổi 12–15, hệ viền (trung tâm cảm xúc và phần thưởng) rất nhạy bén, còn vỏ não trước trán (phanh hãm và lập kế hoạch) đang hoàn thiện dần — hiểu điều này giúp bạn chủ động rèn kỹ năng tự điều tiết.',
    },
    {
      dang_bai: 'tml_tln_hit_tho_444_cb',
      do_kho: 'co_ban',
      de_bai: 'Khi đang rất nóng giận hoặc căng thẳng, kỹ thuật hít thở 4–4–4 (hít vào 4 giây – giữ 4 giây – thở ra 4 giây) giúp ích như thế nào về mặt sinh học?',
      lua_chon: [
        'Kích hoạt hệ thần kinh phó giao cảm giúp hạ nhịp tim và giúp lý trí lấy lại quyền kiểm soát trước khi phản ứng',
        'Làm não ngừng suy nghĩ hoàn toàn trong suốt 2 tiếng tiếp theo',
        'Tăng huyết áp thật cao để bạn tranh cãi thắng người đối diện',
        'Chỉ có tác dụng tưởng tượng chứ không ảnh hưởng tới nhịp tim hay thần kinh',
      ],
      dap_an: 0,
      goi_y_1: 'Nhịp thở chậm và đều gửi tín hiệu an toàn trực tiếp lên thân não để làm dịu phản ứng "chiến hay chạy".',
      goi_y_2: 'Hệ thần kinh phó giao cảm hoạt động giúp hạ nhịp tim, giảm bốc đồng để vỏ não trước trán hoạt động trở lại.',
      loi_giai: 'Hít thở chậm có kiểm soát như nhịp 4–4–4 kích hoạt hệ thần kinh phó giao cảm, làm chậm nhịp tim và tạo khoảng nghỉ để vỏ não trước trán điều khiển lời nói, hành động.',
    },
    {
      dang_bai: 'tml_tln_dopamine_la_gi_cb',
      do_kho: 'co_ban',
      de_bai: 'Chất dẫn truyền thần kinh Dopamine đóng vai trò chính là gì trong bộ não?',
      lua_chon: [
        'Tạo cảm giác kỳ vọng, động lực tìm kiếm phần thưởng và thúc đẩy hành động lặp lại',
        'Làm xương cánh tay và chân dài thêm trực tiếp trong lúc tập thể dục',
        'Vận chuyển khí oxy từ phổi tới các cơ bắp thay cho hồng cầu',
        'Chỉ được sinh ra khi con người chơi trò chơi điện tử',
      ],
      dap_an: 0,
      goi_y_1: 'Dopamine thường được gọi là chất dẫn truyền của "động lực và kỳ vọng phần thưởng".',
      goi_y_2: 'Nó giúp não ghi nhớ hành vi nào mang lại phần thưởng để thúc đẩy bạn làm lại.',
      loi_giai: 'Dopamine là chất dẫn truyền thần kinh tạo động lực, sự tập trung và kỳ vọng phần thưởng — nó xuất hiện trong cả các thói quen bền vững lẫn kích thích nhanh từ màn hình.',
    },
    // --- van_dung (7) ---
    {
      dang_bai: 'tml_tln_dopamine_re_vs_ben_vd',
      do_kho: 'van_dung',
      de_bai: 'So sánh cặp hoạt động nào sau đây thể hiện đúng sự khác biệt giữa "Dopamine rẻ (đỉnh ngắn)" và "Dopamine bền"?',
      lua_chon: [
        'Lướt clip ngắn vô tận / mở hộp quà ngẫu nhiên trong game (dopamine rẻ) vs. chơi thể thao, giải xong bài khó, đọc sách, tự làm sản phẩm (dopamine bền)',
        'Đọc sách khoa học và chạy bộ (dopamine rẻ) vs. cuộn video ngắn 3 tiếng liền (dopamine bền)',
        'Ngủ đủ 8 tiếng (dopamine rẻ) vs. thức đêm cày game (dopamine bền)',
        'Cả hai loại đều giống hệt nhau, không có sự khác biệt nào về năng lượng sau khi làm',
      ],
      dap_an: 0,
      goi_y_1: 'Dopamine rẻ không đòi hỏi nỗ lực trước, lên đỉnh rất nhanh rồi tụt hẫng; dopamine bền đến sau quá trình cố gắng thật.',
      goi_y_2: 'Thể thao, học tập, đọc sách và sáng tạo mang lại năng lượng ổn định và cảm giác tự hào bền lâu.',
      loi_giai: 'Clip ngắn và cơ chế phần thưởng ngẫu nhiên tạo đỉnh dopamine tức thì rồi gây hụt năng lượng; trong khi thể thao, đọc sách và hoàn thành thử thách tạo dopamine bền vững.',
    },
    {
      dang_bai: 'tml_tln_tam_dung_10_giay_vd',
      do_kho: 'van_dung',
      de_bai: 'Trong giờ làm việc nhóm, một bạn vô tình làm hỏng phần bài bạn mất công chuẩn bị và bạn cảm thấy cơn bực bùng lên sắp quát mắng. Cách tự điều tiết khôn ngoan nhất ngay lúc đó là gì?',
      lua_chon: [
        'Tạm dừng 10 giây, hít thở sâu, gọi thầm tên cảm xúc ("Mình đang rất bực vì mất công") rồi nói rõ vấn đề một cách bình tĩnh để cùng sửa',
        'Quát thật to trước cả lớp để bạn ấy nhớ đời và không bao giờ phạm lỗi nữa',
        'Xé luôn toàn bộ bài của cả nhóm rồi bỏ về chỗ ngồi',
        'Nhắn tin nói xấu bạn ấy trong nhóm chat riêng ngay lập tức',
      ],
      dap_an: 0,
      goi_y_1: 'Áp dụng đúng bộ 3 kỹ thuật: Tạm dừng 10 giây + Hít thở + Gọi tên cảm xúc.',
      goi_y_2: 'Gọi tên cảm xúc giúp giảm hoạt động hạch hạnh nhân (hệ viền) và đưa vỏ não trước trán trở lại giải quyết vấn đề.',
      loi_giai: 'Tạm dừng 10 giây, hít thở và gọi tên cảm xúc giúp cắt cơn bốc đồng của hệ viền, giữ gìn tình bạn và giải quyết công việc hiệu quả hơn nhiều so với quát mắng.',
    },
    {
      dang_bai: 'tml_tln_cam_nang_lanh_manh_vd',
      do_kho: 'van_dung',
      de_bai: 'Một học sinh lớp 7 bắt đầu có cảm tình ("cảm nắng") với một bạn cùng khối. Biểu hiện nào sau đây cho thấy đây là cảm xúc tuổi học trò lành mạnh?',
      lua_chon: [
        'Tôn trọng ranh giới của nhau, cư xử lịch sự, giữ sự tập trung cho việc học và cùng khích lệ nhau tiến bộ',
        'Bỏ bê bài vở, kiểm soát mật khẩu điện thoại và cấm bạn ấy nói chuyện với người khác',
        'Lén đi theo bạn ấy về tận nhà mỗi ngày dù bạn ấy tỏ ra khó chịu',
        'Nghĩ rằng cảm nắng ở lớp 7 là chuyện xấu hổ cần tự ghét bản thân',
      ],
      dap_an: 0,
      goi_y_1: 'Cảm nắng là cảm xúc phát triển tự nhiên ở tuổi dậy thì — lành mạnh hay không nằm ở cách ứng xử.',
      goi_y_2: 'Tôn trọng, giữ ranh giới, không kiểm soát và cùng tiến bộ trong học tập là chuẩn mực lành mạnh.',
      loi_giai: 'Rung động tuổi học trò là điều tự nhiên. Khi hai bạn tôn trọng ranh giới, không kiểm soát nhau và lấy đó làm động lực học tốt hơn, đó là cảm xúc hoàn toàn lành mạnh.',
    },
    {
      dang_bai: 'tml_tln_ap_luc_diem_so_vd',
      do_kho: 'van_dung',
      de_bai: 'Bạn vừa nhận một bài kiểm tra điểm thấp hơn kỳ vọng và cảm thấy rất thất vọng, sợ bố mẹ buồn. Tư duy và bước hành động nào giúp bạn vững vàng nhất?',
      lua_chon: [
        'Tách điểm số khỏi giá trị bản thân: bình tĩnh rà lại chỗ sai để hiểu lỗ hổng kiến thức, lập kế hoạch ôn lại và chủ động trao đổi trung thực với bố mẹ/thầy cô',
        'Giấu bài kiểm tra đi và tự kết luận "Mình mãi mãi dốt môn này"',
        'Tức giận bỏ học toàn bộ các môn khác trong tuần để đỡ áp lực',
        'So sánh mình với bạn giỏi nhất lớp rồi thức trắng đêm tự trách mình',
      ],
      dap_an: 0,
      goi_y_1: 'Một điểm số thấp là dữ liệu phản hồi cho biết phần kiến thức nào cần vá, không phải "bản án" về trí thông minh.',
      goi_y_2: 'Trung thực + rà lỗi sai + lên kế hoạch sửa là tư duy phát triển (growth mindset).',
      loi_giai: 'Tư duy phát triển coi điểm thấp là tín hiệu chỉ ra phần cần luyện thêm chứ không định nghĩa giá trị con người. Rà lỗi sai và trao đổi thẳng thắn với bố mẹ/thầy cô giúp tiến bộ rất nhanh.',
    },
    {
      dang_bai: 'tml_tln_cyberbullying_buoc_dau_vd',
      do_kho: 'van_dung',
      de_bai: 'Bạn phát hiện một tài khoản ảo đăng bình luận chế giễu, công kích mình dưới một bài viết trên mạng. Bốn bước ứng phó đúng chuẩn an toàn tâm lý là gì?',
      lua_chon: [
        'Không đôi co trong cơn giận → Chụp màn hình lưu bằng chứng → Chặn và báo cáo tài khoản đó → Chia sẻ ngay với bố mẹ hoặc thầy cô tin cậy',
        'Gọi bạn bè vào chửi nhau qua lại suốt đêm để thắng trên mạng',
        'Xoá hết bằng chứng rồi tự chịu đựng một mình không nói với ai',
        'Tin hết lời chế giễu đó là sự thật rồi tự giam mình trong phòng',
      ],
      dap_an: 0,
      goi_y_1: 'Kẻ bắt nạt mạng tìm kiếm phản ứng giận dữ từ bạn; đôi co chỉ khiến sự việc lan rộng thêm.',
      goi_y_2: 'Nhớ quy tắc 4 bước: Không đôi co – Lưu bằng chứng – Chặn/Báo cáo – Báo người lớn tin cậy.',
      loi_giai: 'Với bắt nạt mạng (cyberbullying), không đôi co giúp cắt nguồn khích động, lưu bằng chứng giúp xử lý khi cần, chặn/báo cáo giúp bảo vệ không gian số, và nói với bố mẹ/thầy cô giúp bạn không đơn độc.',
    },
    {
      dang_bai: 'tml_tln_bat_nat_hoc_duong_vd',
      do_kho: 'van_dung',
      de_bai: 'Nếu bị một nhóm bạn lớn hơn ở trường liên tục trêu chọc quá trớn, giấu đồ dùng hoặc đe doạ không được mách thầy cô, cách xử lý đúng nhất là gì?',
      lua_chon: [
        'Báo ngay cho bố mẹ, thầy cô chủ nhiệm hoặc phòng tâm lý học đường — tìm sự hỗ trợ của người lớn khi bị bắt nạt là hành động dũng cảm bảo vệ mình, KHÔNG phải "mách lẻo"',
        'Im lặng chịu đựng suốt học kỳ vì sợ bị gọi là kẻ mách lẻo',
        'Đưa hết tiền ăn sáng cho nhóm đó để mua sự yên ổn',
        'Mang đồ nguy hiểm đi học để tự giải quyết bằng bạo lực',
      ],
      dap_an: 0,
      goi_y_1: 'Cần phân biệt rõ "mách lẻo chuyện vặt" với "báo cáo hành vi bắt nạt để bảo vệ sự an toàn".',
      goi_y_2: 'Im lặng hay dùng bạo lực đáp trả đều làm tình huống nguy hiểm hơn; người lớn có trách nhiệm bảo vệ học sinh.',
      loi_giai: 'Bắt nạt học đường không bao giờ là lỗi của nạn nhân. Báo với bố mẹ và thầy cô để can thiệp đúng cách là lựa chọn bản lĩnh, văn minh và an toàn nhất.',
    },
    {
      dang_bai: 'tml_tln_sau_luot_clip_ngan_vd',
      do_kho: 'van_dung',
      de_bai: 'Sau khi lướt video ngắn liên tục 1 tiếng, bạn mở vở Toán ra và thấy cực kỳ chán nản, không tài nào đọc nổi đề bài. Nguyên nhân khoa học hợp lý nhất là gì?',
      lua_chon: [
        'Não vừa nhận chuỗi đỉnh dopamine nhanh liên tiếp nên tạm thời giảm nhạy cảm với các hoạt động đòi hỏi tập trung chậm như học bài — cần nghỉ tách màn hình vài phút và bắt đầu từ bước nhỏ',
        'Video ngắn làm mất sạch kiến thức Toán cũ đã học trong năm ngoái',
        'Chứng tỏ bạn không có năng khiếu học tập nên nên quay lại lướt tiếp 2 tiếng nữa',
        'Do mắt bị hỏng vĩnh viễn chỉ sau 1 tiếng xem video',
      ],
      dap_an: 0,
      goi_y_1: 'Liên hệ với hiện tượng "tụt dopamine xuống dưới mức nền" sau các kích thích siêu nhanh.',
      goi_y_2: 'Khi não quen kích thích 15 giây/lần, việc học cần 5–10 phút để não hạ nhịp và lấy lại độ tập trung.',
      loi_giai: 'Chuỗi kích thích cực nhanh làm mức dopamine nền tạm tụt sâu, khiến việc học trông "nhạt" hơn bình thường. Tách màn hình 5 phút, vận động nhẹ và làm 1 bài nhỏ giúp não lấy lại nhịp dopamine bền.',
    },
    // --- nang_cao (7) ---
    {
      dang_bai: 'tml_tln_lootbox_phan_thuong_ngau_nhien_nc',
      do_kho: 'nang_cao',
      de_bai: 'Vì sao các cơ chế như "vòng quay may mắn", "mở rương ngẫu nhiên" (loot box/gacha) hoặc thông báo đỏ bất chợt trong game/app lại khiến người chơi rất khó dừng tay dù đã định chơi 10 phút?',
      lua_chon: [
        'Chúng khai thác cơ chế "phần thưởng biến thiên ngẫu nhiên": não tiết dopamine mạnh nhất vào cảm giác "biết đâu lần sau sẽ trúng món hiếm", kéo dài hành vi lặp lại giống máy đánh bạc',
        'Vì phần thưởng đó giúp tăng trí thông minh nhanh hơn mọi môn học ở trường',
        'Vì game bắt buộc phải quay đủ 100 lần mới cho phép tắt máy tính',
        'Vì màu sắc của rương đồ làm cơ tay không thể rời khỏi chuột',
      ],
      dap_an: 0,
      goi_y_1: 'Tâm lý học hành vi gọi đây là "củng cố tỉ lệ biến thiên" — sự không chắc chắn mới là thứ làm dopamine tăng vọt.',
      goi_y_2: 'Hiểu thủ thuật thiết kế này giúp bạn chủ động đặt giới hạn thay vì bị thuật toán dắt mũi.',
      loi_giai: 'Dopamine tăng mạnh nhất trước phần thưởng KHÔNG chắc chắn ("có thể lần này sẽ trúng"). Hiểu rằng game/mạng xã hội chủ động dùng cơ chế phần thưởng ngẫu nhiên giúp bạn tỉnh táo làm chủ thời gian chơi.',
    },
    {
      dang_bai: 'tml_tln_goi_ten_cam_xuc_nc',
      do_kho: 'nang_cao',
      de_bai: 'Trong khoa học thần kinh, kỹ thuật "Gọi tên cảm xúc để làm dịu nó" (Name it to tame it — ví dụ tự nhủ: "Mình đang cảm thấy lo lắng và tự ái") có cơ chế tác động nào?',
      lua_chon: [
        'Việc chuyển cảm xúc mơ hồ thành ngôn ngữ kích hoạt vỏ não trước trán và giảm cường độ kích động của hạch hạnh nhân (amygdala) trong hệ viền',
        'Làm bạn quên luôn sự việc vừa xảy ra trong vòng 2 giây',
        'Ép bản thân phải giả vờ lúc nào cũng vui vẻ và cấm không được buồn',
        'Khiến cơn giận tăng gấp đôi để xả hết ra ngoài',
      ],
      dap_an: 0,
      goi_y_1: 'Ngôn ngữ và tư duy phân tích thuộc quyền phụ trách của vùng não nào?',
      goi_y_2: 'Khi vỏ não trước trán tham gia đặt tên cho cảm xúc, nó đồng thời phanh nhẹ phản ứng quá đà của hệ viền.',
      loi_giai: 'Nghiên cứu chụp não (fMRI) cho thấy đặt tên chính xác cho cảm xúc kích hoạt vỏ não trước trán và làm dịu hạch hạnh nhân, giúp bạn xử lý tình huống sáng suốt hơn thay vì phản ứng bốc đồng.',
    },
    {
      dang_bai: 'tml_tln_fomo_mang_xa_hoi_nc',
      do_kho: 'nang_cao',
      de_bai: 'Mỗi tối lướt mạng thấy bạn bè khoe điểm cao, đi du lịch, đồ mới, bạn bỗng thấy mình "thua kém tất cả mọi người" (hội chứng FOMO & so sánh xã hội). Phân tích tỉnh táo nào giúp thoát khỏi cảm giác này?',
      lua_chon: [
        'Nhận ra mạng xã hội chỉ là "bản tổng hợp những khoảnh khắc đẹp nhất" (highlight reel) của nhiều người gộp lại, không phản ánh những lúc họ mệt mỏi hay vấp ngã — hãy giới hạn thời gian lướt và đo tiến bộ so với chính mình hôm qua',
        'Lướt thêm nhiều tài khoản nổi tiếng hơn nữa để tìm động lực',
        'Cố đăng những câu chuyện phóng đại không có thật để bằng bạn bằng bè',
        'Tự cô lập không chơi với bất kỳ bạn nào ngoài đời nữa',
      ],
      dap_an: 0,
      goi_y_1: 'Không ai đăng đủ 100% lúc họ mệt, chán hay làm bài sai lên mạng — bạn đang so sánh "bản đầy đủ" của mình với "bản chọn lọc" của hàng trăm người.',
      goi_y_2: 'So sánh dọc (mình hôm nay vs. mình tháng trước) luôn lành mạnh hơn so sánh ngang với ảnh trên mạng.',
      loi_giai: 'Mạng xã hội chỉ phô bày những khoảnh khắc chọn lọc đẹp nhất. Nhận ra hiệu ứng "highlight reel", giảm thời gian lướt thụ động và so sánh sự tiến bộ với chính mình giúp tâm lý vững vàng hơn nhiều.',
    },
    {
      dang_bai: 'tml_tln_ap_luc_dong_trang_lua_nc',
      do_kho: 'nang_cao',
      de_bai: 'Ở tuổi teen, não bộ đặc biệt nhạy cảm với sự công nhận của nhóm bạn. Nếu nhóm bạn rủ bạn làm một việc nguy hiểm hoặc sai luật (như hút thuốc lá điện tử, trốn học, trêu chọc người khác) và nói "không thử là nhát gan", cách từ chối bản lĩnh nhất là gì?',
      lua_chon: [
        'Giữ lập trường rõ ràng, bình tĩnh từ chối ("Mình không chơi trò này"), có thể đổi hướng sang hoạt động an toàn hoặc rời khỏi chỗ đó — bản lĩnh thật sự là dám làm điều đúng chứ không phải làm theo đám đông',
        'Thử một lần cho các bạn khỏi chê rồi thề trong lòng sẽ không làm lại',
        'Cười theo và quay video lại cảnh các bạn làm sai để đăng mạng',
        'Nhận lời ngay vì sợ mất nhóm bạn này thì không kết bạn mới được',
      ],
      dap_an: 0,
      goi_y_1: 'Chiều theo lời khích bác nguy hiểm để chứng minh "không nhát" thực chất lại là đang để người khác điều khiển mình.',
      goi_y_2: 'Người bạn thật sự sẽ tôn trọng lựa chọn an toàn của bạn; từ chối ngắn gọn, dứt khoát và rời đi là kỹ năng sống rất mạnh.',
      loi_giai: 'Vùng não tìm kiếm sự công nhận xã hội rất mạnh ở tuổi dậy thì, dễ khiến ta lung lay trước lời khích bác. Dám từ chối điều gây hại và chọn bạn tôn trọng ranh giới của mình mới là bản lĩnh thực thụ.',
    },
    {
      dang_bai: 'tml_tln_xung_dot_voi_bo_me_nc',
      do_kho: 'nang_cao',
      de_bai: 'Bạn thấy bố mẹ nhắc nhở chuyện học hơi nhiều nên rất bực và chỉ muốn đóng sầm cửa phòng không nói chuyện. Cách giao tiếp trưởng thành giúp cả hai bên hiểu nhau hơn là gì?',
      lua_chon: [
        'Chờ cơn bực lắng xuống rồi nói chuyện thẳng thắn, dùng câu bắt đầu bằng "Con cảm thấy..." (thay vì đổ lỗi) và chủ động đề xuất kế hoạch tự giác cụ thể để bố mẹ yên tâm',
        'Im lặng giận dỗi suốt nhiều tuần chờ bố mẹ tự đoán xem mình muốn gì',
        'Cãi lại thật lớn tiếng ngay lúc cả hai đang nóng giận để khẳng định mình đã lớn',
        'Giả vờ vâng lời trước mặt rồi lén làm ngược lại hoàn toàn sau lưng',
      ],
      dap_an: 0,
      goi_y_1: 'Giao tiếp bằng thông điệp "Tôi/Con" ("Con thấy hơi áp lực khi..., con muốn thử lịch học này...") ít gây phòng thủ hơn lời trách móc.',
      goi_y_2: 'Chứng minh sự tự giác bằng kế hoạch rõ ràng là cách nhanh nhất để nhận được thêm sự tin tưởng.',
      loi_giai: 'Đợi cảm xúc dịu lại, chia sẻ trung thực cảm nhận của bản thân bằng thái độ tôn trọng và đưa ra phương án tự giác cụ thể giúp bố mẹ hiểu bạn đang thực sự trưởng thành.',
    },
    {
      dang_bai: 'tml_tln_nguoi_chung_kien_bat_nat_nc',
      do_kho: 'nang_cao',
      de_bai: 'Bạn chứng kiến một bạn ít nói trong lớp bị hai bạn khác liên tục đẩy vai, lấy vở ném đi. Là người chứng kiến (bystander), hành động nào vừa an toàn cho bạn vừa giúp chấm dứt bắt nạt hiệu quả?',
      lua_chon: [
        'Không đứng cười quay clip cổ vũ; nếu không đủ an toàn để can thiệp trực tiếp thì lập tức báo thầy cô/bảo vệ gần nhất và sau đó đến hỏi thăm, đi cùng bạn bị bắt nạt để bạn không thấy cô độc',
        'Quay clip lại đăng mạng xã hội để cư dân mạng phán xét',
        'Đứng im xem như không thấy gì vì chuyện không liên quan tới mình',
        'Lao vào đánh nhau tay đôi với hai bạn kia ngay tại sân trường',
      ],
      dap_an: 0,
      goi_y_1: 'Kẻ bắt nạt thường dừng lại nhanh khi không có "khán giả cổ vũ" và khi có người lớn can thiệp kịp thời.',
      goi_y_2: 'Báo thầy cô ngay + đứng về phía nạn nhân bằng sự quan tâm là cách hỗ trợ an toàn nhất.',
      loi_giai: 'Người chứng kiến có sức mạnh rất lớn: không cổ vũ, không quay phát tán, báo ngay thầy cô và đồng hành cùng bạn bị bắt nạt giúp chấm dứt hành vi sai mà vẫn bảo đảm an toàn.',
    },
    {
      dang_bai: 'tml_tln_dau_hieu_qua_tai_tam_ly_nc',
      do_kho: 'nang_cao',
      de_bai: 'Nếu một bạn tuổi teen rơi vào trạng thái buồn chán nặng kéo dài hơn 2 tuần, mất ngủ liên tục, không còn hứng thú với cả những điều từng rất thích và chỉ muốn thu mình lại, cách nhìn nhận đúng nhất là gì?',
      lua_chon: [
        'Sức khoẻ tinh thần cũng giống sức khoẻ thể chất — cần chia sẻ sớm với bố mẹ, thầy cô hoặc chuyên gia tâm lý/bác sĩ để được lắng nghe và hỗ trợ kịp thời, tuyệt đối không phải dấu hiệu yếu đuối',
        'Chỉ cần tự ép mình cười nhiều lên là chắc chắn hết, không được nói với ai',
        'Đó là tính lười biếng nên chỉ cần bị phạt nặng là sẽ tự vui trở lại',
        'Chỉ người lớn đi làm mới bị căng thẳng tâm lý, học sinh thì không bao giờ bị',
      ],
      dap_an: 0,
      goi_y_1: 'Khi bị sốt cao kéo dài ta đi khám bác sĩ; khi tinh thần kiệt sức kéo dài cũng cần được chăm sóc chuyên môn tương tự.',
      goi_y_2: 'Chủ động tìm người giúp đỡ khi quá tải là hành động sáng suốt và dũng cảm.',
      loi_giai: 'Tâm lý cũng cần được chăm sóc như thể chất. Buồn bã, kiệt sức hay mất ngủ kéo dài trên 2 tuần là tín hiệu cần chia sẻ với bố mẹ và chuyên gia tâm lý/bác sĩ để được hỗ trợ sớm.',
    },
    // --- thu_thach (7) ---
    {
      dang_bai: 'tml_tln_thiet_ke_moi_truong_tu_chu_tt',
      do_kho: 'thu_thach',
      de_bai: 'Vì sao các nhà khoa học hành vi khuyên rằng để tránh bị xao nhãng khi học, "thiết kế môi trường" (để điện thoại ngoài phòng, tắt thông báo, dùng bàn học gọn gàng) hiệu quả hơn nhiều so với chỉ dựa vào "ý chí cố gắng không chạm vào máy"?',
      lua_chon: [
        'Mỗi lần thấy thông báo hoặc điện thoại ngay trước mắt, hệ viền lại kích hoạt xung muốn kiểm tra khiến vỏ não trước trán tốn rất nhiều năng lượng để kìm nén; giảm tín hiệu cám dỗ ngay từ môi trường giúp tự chủ dễ dàng và bền bỉ hơn',
        'Vì đặt điện thoại ngoài phòng làm sóng Wi-Fi mạnh lên gấp đôi giúp não thông minh hơn',
        'Vì học sinh lớp 7 hoàn toàn không có khả năng rèn luyện tính tự giác',
        'Vì tắt thông báo sẽ làm bài tập tự động trở nên dễ hơn',
      ],
      dap_an: 0,
      goi_y_1: 'Ý chí (vỏ não trước trán) giống như pin điện thoại: chống lại cám dỗ liên tục trước mắt sẽ làm cạn pin rất nhanh.',
      goi_y_2: 'Tạo ma sát cho thói quen xấu (để máy xa) và giảm ma sát cho thói quen tốt (mở sẵn sách) là chiến lược khoa học nhất.',
      loi_giai: 'Nghiên cứu cho thấy chỉ riêng việc để điện thoại trên bàn học đã làm giảm dung lượng chú ý. Thiết kế môi trường ít cám dỗ giúp tiết kiệm năng lượng tự chủ của vỏ não trước trán.',
    },
    {
      dang_bai: 'tml_tln_vong_xoay_tri_hoan_tt',
      do_kho: 'thu_thach',
      de_bai: 'Nhiều bạn trì hoãn bài tập khó không phải vì "lười", mà vì bài khó gây cảm giác khó chịu/sợ làm sai nên não chạy sang xem clip ngắn để trốn cảm xúc khó chịu đó. Kỹ thuật nào phá vỡ vòng xoáy trì hoãn này hiệu quả nhất?',
      lua_chon: [
        'Chia bài lớn thành bước đầu siêu nhỏ (quy tắc 5 phút: chỉ cam kết ngồi làm 5 phút đầu tiên không cầu toàn) để hạ rào cản cảm xúc, khi đã vào nhịp não sẽ tự tạo động lực làm tiếp',
        'Chờ đến khi nào tự nhiên có cảm hứng tràn trề 100% rồi mới mở vở ra làm',
        'Ngồi tự mắng bản thân là lười biếng suốt 1 tiếng để có động lực',
        'Mở song song 1 tab video giải trí và 1 tab bài tập để vừa xem vừa làm cho đỡ chán',
      ],
      dap_an: 0,
      goi_y_1: 'Trì hoãn thường bắt nguồn từ quản lý cảm xúc khó chịu trước việc khó, không chỉ là quản lý thời gian.',
      goi_y_2: 'Động lực thường xuất hiện SAU khi bạn bắt đầu hành động nhỏ, chứ hiếm khi xuất hiện trước.',
      loi_giai: 'Tâm lý học chỉ ra trì hoãn là cách não né tránh cảm giác khó chịu. Cam kết làm 5 phút đầu tiên với bước thật nhỏ giúp vượt qua sức ì ban đầu, kích hoạt đà tập trung tự nhiên.',
    },
    {
      dang_bai: 'tml_tln_da_nhiem_multitasking_tt',
      do_kho: 'thu_thach',
      de_bai: 'Một bạn khẳng định: "Mình vừa học bài vừa mở tin nhắn chat nhóm trả lời bạn bè vẫn rất nhanh và hiệu quả". Khoa học thần kinh nhận thức kết luận thế nào về việc "đa nhiệm" này?',
      lua_chon: [
        'Não không xử lý song song 2 việc cần chú ý sâu mà phải "chuyển mạch" liên tục (task-switching), mỗi lần chuyển mạch để lại "dư âm chú ý" làm tăng lỗi sai và mất thêm nhiều thời gian để tập trung sâu lại',
        'Não tuổi teen có thể chia làm hai nửa hoàn toàn độc lập để vừa giải Toán khó vừa nhắn tin mà không giảm chất lượng',
        'Vừa chat vừa học giúp ghi nhớ công thức lâu hơn gấp 2 lần',
        'Chỉ người lớn tuổi mới bị ảnh hưởng khi chuyển đổi giữa chat và học bài',
      ],
      dap_an: 0,
      goi_y_1: 'Thứ ta tưởng là "làm hai việc cùng lúc" thực chất là não bật/tắt chuyển qua chuyển lại rất nhanh với chi phí rất đắt.',
      goi_y_2: 'Khái niệm "dư âm chú ý" (attention residue) giải thích vì sao học tập trung 25 phút không chat hiệu quả hơn 1 tiếng vừa học vừa nhắn tin.',
      loi_giai: 'Bộ não không thể tập trung sâu đồng thời 2 nhiệm vụ ngôn ngữ/tư duy. Chuyển mạch liên tục tạo "dư âm chú ý", làm giảm khả năng ghi nhớ dài hạn và tăng sai sót; học đơn nhiệm theo phiên 25–30 phút rồi mới nghỉ hiệu quả hơn hẳn.',
    },
    {
      dang_bai: 'tml_tln_dinh_thien_kien_thuat_toan_tt',
      do_kho: 'thu_thach',
      de_bai: 'Bạn chỉ bấm xem 2 video có nội dung buồn bã hoặc tức giận, ngay hôm sau trang đề xuất ngập tràn hàng chục video tiêu cực tương tự khiến tâm trạng bạn đi xuống rõ rệt. Cơ chế gì đang diễn ra và cách tự bảo vệ là gì?',
      lua_chon: [
        'Thuật toán đề xuất tối ưu theo thời gian dừng xem (kể cả cảm xúc tiêu cực/tức giận giữ người xem lâu) tạo thành "buồng vang tiêu cực" — cần chủ động bấm "Không quan tâm", tìm kiếm chủ đề tích cực/khoa học và tạm nghỉ mạng xã hội',
        'Mạng xã hội tự đọc được tương lai của bạn nên gửi đúng những video đó để cảnh báo',
        'Càng xem hết các video buồn đó càng giúp bạn nhanh hết buồn hơn',
        'Mọi người trên thế giới đều nhìn thấy đúng cùng một danh sách video giống hệt nhau',
      ],
      dap_an: 0,
      goi_y_1: 'Thuật toán không đo xem bạn có hạnh phúc hay không — nó chỉ đo bạn dừng lại xem bao nhiêu giây.',
      goi_y_2: 'Bạn hoàn toàn có thể "huấn luyện lại" nguồn tin bằng cách bỏ qua nội dung tiêu cực và ưu tiên kênh bổ ích.',
      loi_giai: 'Thuật toán ưu tiên nội dung giữ chân lâu, mà cảm xúc mạnh (buồn, phẫn nộ, lo âu) lại dễ cuốn người xem vào vòng xoáy tiêu cực. Chủ động lọc bỏ, tắt đề xuất rác và rời màn hình giúp bảo vệ sức khoẻ tinh thần.',
    },
    {
      dang_bai: 'tml_tln_phan_biet_cang_thang_tot_xau_tt',
      do_kho: 'thu_thach',
      de_bai: 'So sánh đúng giữa "áp lực tích cực vừa đủ" (eustress) và "căng thẳng quá tải kéo dài" (distress) trong học tập của học sinh là gì?',
      lua_chon: [
        'Áp lực vừa đủ trước kỳ thi/thử thách giúp tăng sự tập trung và chuẩn bị kỹ hơn rồi lắng xuống khi xong việc; còn căng thẳng kéo dài gây mất ngủ, đau đầu, kiệt sức, sợ đi học và cần giảm tải cùng sự hỗ trợ của bố mẹ/thầy cô',
        'Mọi dạng căng thẳng đều xấu như nhau nên không nên đặt bất kỳ mục tiêu học tập nào',
        'Căng thẳng càng dữ dội kéo dài nhiều tháng thì kết quả học tập càng cao',
        'Học sinh giỏi không bao giờ cảm thấy hồi hộp trước kỳ thi',
      ],
      dap_an: 0,
      goi_y_1: 'Hơi hồi hộp trước trận đấu hay bài kiểm tra là phản ứng giúp cơ thể tỉnh táo; quá tải kéo dài mới bào mòn sức khoẻ.',
      goi_y_2: 'Quan sát giấc ngủ, cảm giác thèm ăn và khả năng phục hồi sau khi xong việc để phân biệt hai trạng thái này.',
      loi_giai: 'Một chút hồi hộp vừa đủ (eustress) giúp não tỉnh táo và nỗ lực hơn. Nhưng khi căng thẳng kéo dài gây mất ngủ, kiệt sức hay lo âu thường trực (distress), cần điều chỉnh nhịp học và trao đổi sớm với bố mẹ/thầy cô.',
    },
    {
      dang_bai: 'tml_tln_tu_chua_lanh_sau_sai_lam_tt',
      do_kho: 'thu_thach',
      de_bai: 'Sau khi lỡ nóng nảy nói một câu làm tổn thương bạn thân hoặc em nhỏ, nhiều người dễ rơi vào 2 thái cực sai: (1) chối lỗi đổ thừa hoặc (2) tự dằn vặt rồi tránh mặt luôn. Phản ứng trưởng thành về mặt tâm lý là gì?',
      lua_chon: [
        'Chịu trách nhiệm trực tiếp bằng lời xin lỗi chân thành (nói rõ mình sai ở đâu, không kèm chữ "nhưng tại cậu..."), hỏi cách bù đắp và rút kinh nghiệm cách hạ nhiệt cho lần sau',
        'Giả vờ như chưa có chuyện gì xảy ra và chờ đối phương tự quên sau vài tháng',
        'Nói xin lỗi cho có rồi lập tức liệt kê thêm 3 lỗi cũ của đối phương để chia đều trách nhiệm',
        'Tự cô lập không chơi với ai nữa vì nghĩ mình không bao giờ sửa được tính nóng nảy',
      ],
      dap_an: 0,
      goi_y_1: 'Một lời xin lỗi có sức mạnh chữa lành cần 3 phần: nhận đúng lỗi của mình + đồng cảm tác động tới người kia + hành động sửa đổi.',
      goi_y_2: 'Thêm câu "nhưng tại cậu..." biến lời xin lỗi thành lời đổ lỗi; xin lỗi thẳng thắn thể hiện bản lĩnh cao.',
      loi_giai: 'Nhận lỗi rõ ràng không đổ thừa, lắng nghe cảm xúc của người bị tổn thương và điều chỉnh hành vi lần sau là dấu hiệu rõ nét của trí tuệ cảm xúc (EQ) trưởng thành.',
    },
    {
      dang_bai: 'tml_tln_nhua_deo_than_kinh_tt',
      do_kho: 'thu_thach',
      de_bai: 'Tính "mềm dẻo thần kinh" (neuroplasticity) của bộ não tuổi 12–15 là một siêu năng lực sinh học rất lớn. Hiểu đúng về siêu năng lực này giúp ích gì cho bạn?',
      lua_chon: [
        'Não tuổi teen tạo mới và củng cố kết nối thần kinh cực nhanh theo những gì bạn lặp lại hằng ngày — luyện thói quen tốt (thể thao, đọc sách, tư duy, tự điều tiết) sẽ xây nền vững chắc suốt đời, còn lặp thói quen xấu cũng dễ ăn sâu hơn',
        'Não tuổi teen mềm dẻo nghĩa là không cần ôn bài vẫn tự động thuộc hết mọi môn',
        'Sau 15 tuổi bộ não cứng lại hoàn toàn và không thể học thêm bất kỳ kỹ năng mới nào',
        'Tính mềm dẻo thần kinh chỉ phát triển khi ngủ ít đi để thức chơi game',
      ],
      dap_an: 0,
      goi_y_1: 'Những đường mòn trong rừng càng đi nhiều càng rộng ra — các mạch thần kinh trong não tuổi teen cũng vậy.',
      goi_y_2: 'Chính vì não đang "điêu khắc" rất mạnh ở tuổi 12–15 nên mỗi thói quen lặp lại hằng ngày đều có giá trị nhân bội.',
      loi_giai: 'Tuổi dậy thì là giai đoạn vàng của tính mềm dẻo thần kinh: những kỹ năng và thói quen bạn lặp lại thường xuyên (tự chủ, thể thao, học sâu, giao tiếp tử tế) sẽ được não củng cố thành nền tảng bền vững cho cả tuổi trưởng thành.',
    },
  ],
};

const ngauNhienMacDinh = () => {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
};

const CHU_CAI = ['A', 'B', 'C', 'D'];

function xaoTronLuaChon(rng, luaChonGoc, dapAnGoc) {
  const ds = luaChonGoc.map((noi_dung, idx) => ({ noi_dung, la_dung: idx === dapAnGoc }));
  for (let i = ds.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ds[i], ds[j]] = [ds[j], ds[i]];
  }
  let maDung = 'A';
  const lua_chon = ds.map((o, idx) => {
    const ma = CHU_CAI[idx];
    if (o.la_dung) maDung = ma;
    return { ma, noi_dung: o.noi_dung };
  });
  const dapAnHienThi = `${maDung}. ${lua_chon.find((o) => o.ma === maDung).noi_dung}`;
  return { lua_chon, dap_an: maDung, dap_an_hien_thi: dapAnHienThi };
}

export function demSoMauTuoiMoiLon() {
  return Object.values(NGAN_HANG_TUOI_MOI_LON).reduce((s, arr) => s + arr.length, 0);
}

export function layNganHangTuoiMoiLon() {
  return NGAN_HANG_TUOI_MOI_LON;
}

export function sinhBaiTuoiMoiLon({ chuyen_de, do_kho = 'van_dung', dang_bai = '', loai_tru_dang = '', seed } = {}) {
  const rng = seed !== undefined && seed !== null ? taoRng(seed) : ngauNhienMacDinh;
  const cd = MA_CHUYEN_DE_TUOI_MOI_LON.has(chuyen_de) ? chuyen_de : 'tml_day_thi';
  const info = CHUYEN_DE_TUOI_MOI_LON.find((c) => c.ma === cd);
  const kho = NGAN_HANG_TUOI_MOI_LON[cd] || [];

  let mau = null;
  if (dang_bai) {
    mau = kho.find((m) => m.dang_bai === dang_bai) || null;
  }
  if (!mau) {
    const muc = do_kho === 'hon_hop' || do_kho === 'tu_dong' ? '' : do_kho;
    let ds = muc ? kho.filter((m) => m.do_kho === muc) : kho;
    if (!ds.length) ds = kho;
    if (loai_tru_dang && ds.length > 1) {
      const khac = ds.filter((m) => m.dang_bai !== loai_tru_dang);
      if (khac.length) ds = khac;
    }
    mau = ds[Math.floor(rng() * ds.length)];
  }

  const tn = xaoTronLuaChon(rng, mau.lua_chon, mau.dap_an);
  return {
    mon: info.mon,
    ten_mon: info.ten_mon,
    chuyen_de: cd,
    ten_chuyen_de: info.ten,
    do_kho: mau.do_kho,
    dang_bai: mau.dang_bai,
    kieu: 'trac_nghiem',
    de_bai: mau.de_bai,
    lua_chon: tn.lua_chon,
    dap_an: tn.dap_an,
    dap_an_hien_thi: tn.dap_an_hien_thi,
    kieu_dap_an: 'trac_nghiem',
    goi_y_1: mau.goi_y_1,
    goi_y_2: mau.goi_y_2,
    loi_giai: mau.loi_giai,
    svg: '',
    tai_lieu: TAI_LIEU_TUOI_MOI_LON[cd],
  };
}
