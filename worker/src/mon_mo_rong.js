// Kho bai hoc tham khao + ngan hang cau hoi & bo sinh dong cho 3 mon mo rong:
//   1) Lich su (lich_su): ls_viet_nam, ls_the_gioi
//   2) Khoa hoc (khoa_hoc): kh_vat_ly_hoa, kh_sinh_vu_tru
//   3) Hieu biet xa hoi (xa_hoi): xh_dia_ly, xh_doi_song
// Thuan JS, zero external deps, ho tro seed xac dinh cho test.
// Dap an & tinh toan 100% do code quyet dinh.

import { locCauGanDay } from './chon_cau.js';
import { taoRng } from './toan7.js';
import { CAU_LICH_SU } from './cau_lich_su.js';

export const CHUYEN_DE_MO_RONG = [
  {
    ma: 'ls_viet_nam',
    mon: 'lich_su',
    ten_mon: 'Lịch sử',
    bieu_tuong: '🏛️',
    ten: 'Lịch sử Việt Nam',
    mo_ta: 'Nhà Lý – Trần – Hồ – Lê sơ, kháng chiến giữ nước & các mốc lịch sử trọng đại',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'ls_the_gioi',
    mon: 'lich_su',
    ten_mon: 'Lịch sử',
    bieu_tuong: '🏛️',
    ten: 'Lịch sử Thế giới',
    mo_ta: 'Tây Âu trung đại, Phục hưng, Phát kiến địa lý, Cách mạng công nghiệp & văn minh phương Đông',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'kh_vat_ly_hoa',
    mon: 'khoa_hoc',
    ten_mon: 'Khoa học',
    bieu_tuong: '🔬',
    ten: 'Vật lý & Hoá học lớp 7',
    mo_ta: 'Tốc độ, ánh sáng, âm thanh, từ trường, nguyên tử & bảng tuần hoàn (có bài tính toán)',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'kh_sinh_vu_tru',
    mon: 'khoa_hoc',
    ten_mon: 'Khoa học',
    bieu_tuong: '🔬',
    ten: 'Sinh học, Trái Đất & Vũ trụ',
    mo_ta: 'Quang hợp, hô hấp, tuần hoàn, Hệ Mặt Trời, ngày đêm – 4 mùa, nhật thực & khí hậu',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'xh_dia_ly',
    mon: 'xa_hoi',
    ten_mon: 'Hiểu biết xã hội',
    bieu_tuong: '🌍',
    ten: 'Địa lý Việt Nam & Thế giới',
    mo_ta: 'Tính múi giờ quốc tế, mật độ dân số, châu lục, thủ đô, địa hình & chủ quyền biển đảo VN',
    hoc_ky: 0,
    mac_dinh: true,
  },
  {
    ma: 'xh_doi_song',
    mon: 'xa_hoi',
    ten_mon: 'Hiểu biết xã hội',
    bieu_tuong: '🌍',
    ten: 'Tài chính, Sức khoẻ & Kỹ năng số',
    mo_ta: 'Lãi suất, ngân sách tiêu vặt, an toàn mạng, sơ cứu cơ bản, dinh dưỡng & tư duy phản biện',
    hoc_ky: 0,
    mac_dinh: true,
  },
];

export const MA_CHUYEN_DE_MO_RONG = new Set(CHUYEN_DE_MO_RONG.map((c) => c.ma));

// ---------- Bai hoc tham khao (MIEN PHI, 0% giam phut thuong) ----------
export const TAI_LIEU_MO_RONG = {
  ls_viet_nam: {
    tieu_de: 'Lịch sử Việt Nam: Các triều đại phong kiến & Mốc hiện đại trọng đại',
    tom_tat: 'Những dấu mốc lớn trong hành trình dựng nước và giữ nước của dân tộc Việt Nam từ chiến thắng Bạch Đằng 938 qua các triều Lý – Trần – Hồ – Lê sơ đến thời đại Hồ Chí Minh.',
    diem_chinh: [
      'Ngô Quyền (938): dùng trận địa cọc gỗ bịt sắt nhọn lợi dụng thuỷ triều trên sông Bạch Đằng đánh tan quân Nam Hán, chấm dứt hơn 1.000 năm Bắc thuộc, mở ra kỷ nguyên độc lập tự chủ.',
      'Nhà Lý (1009–1225): năm 1010, Lý Công Uẩn (Lý Thái Tổ) ban Chiếu dời đô từ Hoa Lư (vùng núi chật hẹp) ra thành Đại La và đổi tên thành Thăng Long (trung tâm đồng bằng rộng lớn, giao thông thuận lợi). Lý Thường Kiệt xây phòng tuyến sông Như Nguyệt chống Tống (1075–1077), gắn với bài thơ thần "Nam quốc sơn hà".',
      'Nhà Trần (1225–1400; Lý Chiêu Hoàng nhường ngôi tháng 12 âm lịch năm 1225, tính theo dương lịch là đầu năm 1226 nên sách giáo khoa ghi 1226): 3 lần đại thắng quân xâm lược Mông – Nguyên (1258, 1285, 1288). Năm 1285 họp Hội nghị Diên Hồng hỏi ý các bô lão (đồng thanh hô "Đánh!"). Trần Hưng Đạo viết Hịch tướng sĩ, áp dụng kế "vườn không nhà trống", và năm 1288 chỉ huy trận Bạch Đằng đánh tan đoàn thuyền lương và thuỷ quân Nguyên.',
      'Nhà Hồ (1400–1407): Hồ Quý Ly lập nhà Hồ, đặt quốc hiệu Đại Ngu, thực hiện nhiều cải cách táo bạo (phát hành tiền giấy Thông bảo hội sao, hạn điền, hạn nô, đề cao chữ Nôm), nhưng chưa tạo được sự đồng lòng của toàn dân nên thất bại khi quân Minh xâm lược.',
      'Nhà Lê sơ (1428–1527): Lê Lợi lãnh đạo Khởi nghĩa Lam Sơn (1418–1427) đánh đuổi quân Minh; Nguyễn Trãi viết "Bình Ngô đại cáo" tuyên bố nền độc lập. Thời vua Lê Thánh Tông ban hành Bộ luật Hồng Đức (Quốc triều hình luật) — bộ luật tiến bộ có điều khoản bảo vệ quyền lợi phụ nữ và toàn vẹn lãnh thổ.',
      'Các mốc hiện đại trọng đại: Cách mạng Tháng Tám & Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hoà (2/9/1945); Chiến thắng Điện Biên Phủ "lừng lẫy năm châu, chấn động địa cầu" kết thúc kháng chiến chống Pháp (7/5/1954); Chiến dịch Hồ Chí Minh giải phóng miền Nam, thống nhất đất nước (30/4/1975).',
      'Chiến lược & Quy tắc đổi thế kỷ: Lý Thường Kiệt áp dụng chiến lược "Tiên phát chế nhân" (chủ động tiến công trước vào căn cứ hậu cần quân Tống năm 1075 rồi rút về phòng thủ sông Như Nguyệt); nhà Trần áp dụng "vườn không nhà trống", rút khỏi kinh thành bảo toàn lực lượng rồi phản công quyết định. Thời nhà Hồ, Hồ Nguyên Trừng từng nói "Tôi không sợ đánh, chỉ sợ lòng dân không theo" phản ánh nguyên nhân mất nước năm 1407. Quy tắc tính thế kỷ: năm không chia hết cho 100 thì thế kỷ = phần nguyên(năm/100) + 1 (vd 1010 → thế kỷ XI / 11; 1288 → thế kỷ XIII / 13).',
      'Buổi đầu độc lập (905–1009): Khúc Thừa Dụ giành quyền tự chủ (905) nhưng vẫn mang danh Tiết độ sứ, một chức quan của nhà Đường. Năm 939 Ngô Quyền bỏ chức đó, xưng vương, đóng đô ở Cổ Loa. Ông mất năm 944, triều đình yếu dần, nhà Ngô sụp đổ năm 965, các hào trưởng chiếm giữ từng vùng (12 sứ quân). Đinh Bộ Lĩnh dẹp yên cuối năm 967, lên ngôi năm 968, đặt tên nước Đại Cồ Việt, đóng đô ở Hoa Lư, đúc tiền riêng. Năm 979 Đinh Tiên Hoàng bị giết, vua mới 6 tuổi, quân Tống sắp sang nên Lê Hoàn được tôn làm vua (980) và đánh thắng năm 981.',
      'Nhà Lý xây dựng đất nước: ban hành Hình thư (1042), bộ luật thành văn đầu tiên; đổi tên nước là Đại Việt (1054); dựng Văn Miếu thờ Khổng Tử (1070), mở khoa thi đầu tiên (1075), lập Quốc Tử Giám (1076). Vua cày tịch điền để khuyến khích nghề nông, phạt nặng việc giết trâu bò vì đó là sức kéo. "Ngụ binh ư nông": lính thay phiên nhau về cày ruộng, có giặc thì gọi đủ quân. Gả công chúa cho tù trưởng miền núi để giữ yên biên giới. Phật giáo rất thịnh, nhà sư Vạn Hạnh góp phần đưa Lý Công Uẩn lên ngôi.',
      'Kháng chiến chống Tống (1075–1077): Lý Thường Kiệt đánh phá kho lương ở Ung Châu để tự vệ rồi rút ngay về nước. Ông lập phòng tuyến ở bờ nam sông Như Nguyệt, nơi sông chắn ngang đường bộ từ phía bắc về Thăng Long; thuỷ quân Tống bị chặn ở vùng biển Đông Bắc nên không giúp được quân bộ vượt sông. Khi giặc kiệt sức, ông chủ động giảng hoà để bớt đổ máu và giữ quan hệ yên ổn.',
      'Nhà Trần xây dựng đất nước: nhà Lý suy yếu, Lý Chiêu Hoàng nhường ngôi cho chồng là Trần Cảnh. Vua sớm nhường ngôi cho con, làm Thái thượng hoàng để chỉ bảo. Đặt Hà đê sứ coi việc đắp đê; năm 1266 cho vương hầu chiêu tập dân nghèo khai hoang, lập điền trang. Lê Văn Hưu soạn "Đại Việt sử ký" (1272), Trần Nhân Tông lập Thiền phái Trúc Lâm. Cuối thế kỷ XIV, vua quan ăn chơi, mất mùa, ruộng đất dồn vào tay quý tộc, nông dân nổi dậy nhiều nơi.',
      'Ba lần chống Mông – Nguyên: năm 1258 thắng ở Đông Bộ Đầu; Mông Cổ còn bận đánh Nam Tống đến năm 1279 nên năm 1285 mới đánh lần hai. Hội nghị Bình Than bàn kế với vương hầu, quan tướng; Hội nghị Diên Hồng hỏi ý bô lão; "Hịch tướng sĩ" thúc giục tướng sĩ luyện tập. Lần ba, Trần Khánh Dư đánh tan thuyền lương ở Vân Đồn, rồi quân ta thắng lớn ở Bạch Đằng (1288). Trần Quốc Tuấn gạt thù nhà, đoàn kết với Trần Quang Khải, và dặn vua "khoan thư sức dân". Thắng lợi còn chặn quân Nguyên tiến xuống Đông Nam Á.',
      'Hồ Quý Ly và khởi nghĩa Lam Sơn: Hồ Quý Ly phát hành tiền giấy (1396), dời đô vào Tây Đô ở Thanh Hoá và đặt phép hạn điền (1397) để giảm thế lực quý tộc nhà Trần. Lê Lợi cùng 18 người thề ở Lũng Nhai (1416), xưng Bình Định Vương và khởi nghĩa (1418), tạm hoà với quân Minh để củng cố lực lượng (1423), theo kế Nguyễn Chích vào Nghệ An (1424), thắng ở Tốt Động – Chúc Động (1426). Năm 1427 nghĩa quân vây thành Đông Quan, diệt viện binh Liễu Thăng ở Chi Lăng – Xương Giang, Mộc Thạnh bỏ chạy; Hội thề Đông Quan kết thúc chiến tranh, quân Minh được cấp thuyền, ngựa, lương ăn để về nước.',
      'Nhà Lê sơ (1428–1527): phép quân điền định kỳ chia ruộng công làng xã cho dân cày. Nho giáo giữ địa vị cao nhất, Phật giáo và Đạo giáo bị hạn chế. Dựng bia tiến sĩ để tôn vinh người tài; cả thời kỳ có 989 tiến sĩ, riêng đời Lê Thánh Tông 501 người. Lê Thánh Tông bỏ chức Tể tướng để trực tiếp nắm sáu bộ, mỗi đạo có ba ti (Đô ti, Thừa ti, Hiến ti), lập hội Tao đàn. Lương Thế Vinh viết "Đại thành toán pháp", Ngô Sĩ Liên soạn "Đại Việt sử ký toàn thư" (1479). Thơ chữ Nôm phát triển, gốm Chu Đậu được chở bán xa bằng đường biển.',
      'Chăm-pa và Nam Bộ: vương triều Vi-giay-a (từ 988) đóng đô ở vùng Bình Định, thịnh đạt nhất từ năm 1220 đến năm 1353, sau khi thoát khỏi sự chiếm đóng của Chân Lạp. Người Chăm trồng lúa, đi biển, buôn bán qua các cảng Đại Chiêm, Thị Nại và xây đền tháp bằng gạch. Vùng Nam Bộ từ thế kỷ X đến đầu thế kỷ XIV trên danh nghĩa thuộc Chân Lạp, nhưng dân cư thưa và khó quản lí.',
      'Cách đọc sử: phân biệt sự kiện (tra cứu được đúng sai) với ý kiến đánh giá (khen, chê, so sánh). Sách viết sau sự kiện nhiều năm vẫn quý nhưng nên đối chiếu với nguồn khác và hiện vật khảo cổ. Chỉ kết luận trong phạm vi bằng chứng cho phép, và kiểm tra xem việc nào xảy ra trước, việc nào xảy ra sau.',
    ],
    vi_du: 'Ví dụ cách tư duy sử học: Khi hỏi về nguyên nhân thắng lợi của nhà Trần trước quân Mông – Nguyên, hãy liên kết 3 yếu tố: sự đoàn kết vua–tôi–nhân dân (Hội nghị Diên Hồng), chiến lược rút lui bảo toàn lực lượng ("vườn không nhà trống"), và tận dụng địa hình sông nước (trận Bạch Đằng 1288).',
  },
  ls_the_gioi: {
    tieu_de: 'Lịch sử Thế giới: Trung đại, Phục hưng, Phát kiến địa lý & Công nghiệp hoá',
    tom_tat: 'Những bước ngoặt làm thay đổi bộ mặt nhân loại: văn minh phương Đông cổ–trung đại, sự chuyển mình của Tây Âu qua Phục hưng, các chuyến hải trình mở rộng thế giới và Cách mạng công nghiệp.',
    diem_chinh: [
      'Văn minh phương Đông: Trung Quốc đóng góp "Tứ đại phát minh" (kỹ thuật làm giấy, in ấn, la bàn, thuốc súng) lan truyền sang châu Âu qua thương nhân Ả Rập và Con đường Tơ lụa. Ấn Độ sáng tạo hệ chữ số thập phân và đặc biệt là chữ số 0.',
      'Tây Âu trung đại: kinh tế ban đầu khép kín trong các lãnh địa phong kiến; từ thế kỷ XI, thành thị trung đại ra đời thúc đẩy thương nghiệp, thủ công nghiệp và sự xuất hiện các trường đại học đầu tiên (như Bologna, Paris, Oxford).',
      'Phong trào Văn hoá Phục hưng (thế kỷ XIV–XVII): khởi nguồn từ bán đảo Ý (Italy), đề cao tinh thần Nhân văn (giá trị con người, lý trí, khoa học). Tiêu biểu: Leonardo da Vinci (hoạ sĩ – nhà khoa học toàn tài), Nicolaus Copernicus & Galileo Galilei (thuyết Nhật tâm — Trái Đất quay quanh Mặt Trời), Johannes Gutenberg (máy in chữ rời kim loại giúp sách rẻ và tri thức lan rộng nhanh chóng).',
      'Các cuộc phát kiến địa lý (thế kỷ XV–XVI): bắt nguồn từ nhu cầu tìm đường biển sang phương Đông (Ấn Độ) mua hương liệu/vàng bạc khi đường bộ bị cản trở, nhờ tiến bộ la bàn, bản đồ và tàu caravel. Mốc lớn: Christopher Columbus đến châu Mỹ (1492), Vasco da Gama vòng qua mũi Hảo Vọng tới Ấn Độ (1498), đoàn thám hiểm Ferdinand Magellan đi vòng quanh Trái Đất (1519–1522) chứng minh Trái Đất hình cầu.',
      'Hệ quả của phát kiến địa lý có hai mặt: thúc đẩy giao lưu kinh tế–văn hoá toàn cầu và thương mại thế giới, đồng thời mở đầu thời kỳ xâm lược thuộc địa và buôn bán nô lệ châu Phi.',
      'Cách mạng công nghiệp (cuối thế kỷ XVIII): khởi phát đầu tiên ở nước Anh (nhờ hội tụ đồng thời cách mạng tư sản sớm, tích luỹ tư bản từ thương mại, nguồn nhân công tự do từ phong trào rào đất và tài nguyên than đá – quặng sắt phong phú). Dấu mốc quyết định là James Watt hoàn thiện máy hơi nước (1784), chuyển từ lao động thủ công sang sản xuất bằng máy móc trong nhà máy, thúc đẩy đường sắt và đô thị hoá.',
      'Trao đổi Columbus & Quy tắc đổi thế kỷ: Phát kiến địa lý tạo ra "Trao đổi Columbus" đưa cây trồng mới (khoai tây, ngô, cà chua) từ châu Mỹ sang Cựu Thế giới giúp tăng lương thực toàn cầu, nhưng cũng kéo theo dịch bệnh, sự suy vong của các nền văn minh bản địa châu Mỹ và nạn buôn bán nô lệ Đại Tây Dương. Đổi năm sang thế kỷ: 1492 → thế kỷ 15; 1522 → thế kỷ 16; 1784 → thế kỷ 18.',
      'Phong kiến Tây Âu: năm 476 đế quốc Tây La Mã sụp đổ, người Giéc-man lập các vương quốc mới. Lãnh chúa có ruộng đất, quân đội, toà án, luật lệ riêng nên vua khó can thiệp (phân quyền). Nông nô nhận đất của lãnh chúa, phải làm không công, nộp tô và nhiều khoản khác, nhưng có gia đình và công cụ riêng. Lãnh địa tự cấp, tự túc, chỉ mua từ ngoài vài thứ như muối, sắt.',
      'Thành thị trung đại: thợ thủ công rời lãnh địa, đến nơi đông người qua lại để mở xưởng và bán hàng. Cư dân chủ yếu là thợ thủ công và thương nhân, lập phường hội, thương hội để giữ nghề và bảo vệ nhau. Ở nhiều nơi, nông nô sống trong thành thị đủ một năm một ngày thì được tự do. Thành thị phá vỡ kinh tế khép kín, ủng hộ vua thống nhất đất nước và là nơi các trường đại học ra đời. Giữa thế kỷ XIV, dịch hạch làm thiếu người lao động, chế độ nông nô càng suy yếu.',
      'Sau phát kiến địa lí: Bồ Đào Nha và Tây Ban Nha đi đầu. Columbus tưởng đã tới Ấn Độ nên gọi cư dân châu Mỹ là "Indians", dù họ đã sống ở đó hàng nghìn năm. Magellan mất dọc đường (1521), chỉ 18 người về cùng tàu Victoria. Các cảng bên Đại Tây Dương vươn lên thay Địa Trung Hải; năm 1511 Bồ Đào Nha chiếm Ma-lắc-ca. Vốn từ buôn bán, thuộc địa và nhân công là nông dân mất đất làm nảy sinh chủ nghĩa tư bản: chủ xưởng bỏ vốn (tư sản), thợ làm thuê (vô sản).',
      'Phục hưng và Cải cách tôn giáo: Phục hưng bắt đầu ở Ý vì nơi đây có thành thị giàu sớm và nhiều di sản La Mã; phong trào học tinh hoa cổ đại để tạo nền văn hoá mới của giai cấp tư sản. Năm 1517 Martin Luther viết 95 luận đề phản đối bán thẻ miễn tội, cho rằng con người được cứu rỗi nhờ đức tin. Nhờ máy in, tư tưởng của ông lan nhanh hơn nhiều so với Jan Hus năm 1415. Đạo Tin Lành bớt lễ nghi tốn kém, hợp với người làm ăn buôn bán.',
      'Trung Quốc: nhà Đường (618–907) có kinh đô Trường An sầm uất, chọn quan qua khoa thi, có Lý Bạch, Đỗ Phủ, nhà sư Huyền Trang; loạn An Lộc Sơn (755) nổ ra vì tướng biên giới nắm quá nhiều quyền. Nhà Tống (960–1279) có tiền giấy và chữ rời bằng đất sét của Tất Thăng (khoảng 1040). Hốt Tất Liệt lập nhà Nguyên (1271), phân biệt đối xử với người Hán nên bị khởi nghĩa lật đổ. Nhà Minh (từ 1368) xây Tử Cấm Thành, cử Trịnh Hoà đi biển (1405–1433) chủ yếu để thể hiện uy thế.',
      'Ấn Độ: vương triều Gúp-ta (thế kỷ IV–VI) do người Ấn lập, là thời kỳ hoàng kim về kinh tế, văn học, khoa học; Ka-li-đa-sa viết kịch "Sơ-kun-tơ-la". Vương triều Hồi giáo Đê-li (1206–1526) do người Hồi giáo từ ngoài vào lập, phân biệt đối xử với người theo Hin-đu nên mâu thuẫn tăng cao. Năm 1526 vương triều Mô-gôn thay thế Đê-li.',
      'Đông Nam Á: thương nhân và nhà tu hành đưa tôn giáo, chữ viết Ấn Độ tới; người bản địa tiếp thu có sáng tạo (chữ Khơ-me, chữ Thái, chữ Lào; người Việt tạo chữ Nôm từ chữ Hán). Thuyền buôn chờ gió mùa ở các cảng, Ma-lắc-ca giàu nhờ nằm bên eo biển, đạo Hồi theo thương nhân vào vùng đảo. Thế kỷ XIII người Thái dời xuống phía nam khi quân Mông – Nguyên tấn công. Các mốc: Su-khô-thay của người Thái (1238), Mô-giô-pa-hít ở In-đô-nê-xi-a (1293), A-út-thay-a (1351).',
      'Cam-pu-chia và Lào: thời Ăng-co (từ năm 802), người Khơ-me đào hồ Ba-ray trữ nước cho mùa khô, xây Ăng-co Vát (thế kỷ XII) ban đầu thờ thần Vi-snu, sau thờ Phật. Thế kỷ XV kinh đô dời về phía nam Biển Hồ để tránh người Thái và tiện buôn bán. Pha Ngừm thống nhất các mường Lào (1353), đặt tên nước là Lan Xang nghĩa là "Triệu Voi"; nước này giữ hoà hiếu với láng giềng nhưng kiên quyết chống xâm lược.',
      'Cách đọc sử: hỏi ai viết, viết khi nào, có chứng kiến không. Ví dụ Chu Đạt Quan ở Ăng-co gần một năm (1296–1297) nên ghi chép rất quý, nhưng đó là góc nhìn của người nước ngoài. Với mỗi đồ vật, món ăn, phát minh trong chuyện kể, hãy kiểm tra xem thời đó đã có chưa: cà chua, khoai tây, ngô chỉ tới châu Âu sau năm 1492.',
    ],
    vi_du: 'Ví dụ cách liên kết nhân – quả: Phát minh máy in chữ rời của Gutenberg (khoảng giữa thế kỷ XV) đã hạ mạnh giá thành sách, nhờ đó tư tưởng khoa học và nghệ thuật thời Phục hưng lan rộng khắp châu Âu thay vì chỉ nằm trong tay một nhóm nhỏ.',
  },
  kh_vat_ly_hoa: {
    tieu_de: 'Vật lý & Hoá học lớp 7: Tốc độ, Ánh sáng, Âm thanh, Từ trường & Nguyên tử',
    tom_tat: 'Các định luật vật lý cơ bản (tốc độ, phản xạ ánh sáng, âm thanh, nam châm) và cấu tạo nguyên tử, bảng tuần hoàn, liên kết hoá học trong chương trình KHTN 7.',
    diem_chinh: [
      'Tốc độ: v = s / t ⇒ s = v · t và t = s / v. Đổi đơn vị cực kỳ hay dùng: 1 m/s = 3,6 km/h (từ km/h sang m/s thì chia 3,6; từ m/s sang km/h thì nhân 3,6). Tốc độ trung bình trên nhiều chặng: v_tb = (s₁ + s₂) / (t₁ + t₂), KHÔNG lấy trung bình cộng (v₁ + v₂)/2 khi thời gian khác nhau!',
      'Phản xạ ánh sáng trên gương phẳng: đường pháp tuyến vuông góc với mặt gương (hợp với mặt gương góc 90°). Định luật phản xạ: góc phản xạ i′ luôn bằng góc tới i (i′ = i). Nếu tia tới hợp với mặt gương góc α thì góc tới i = 90° − α.',
      'Âm thanh: phát ra từ vật dao động. Tần số (đơn vị Hz = số dao động/giây) quyết định độ cao (tần số lớn → âm bổng/cao). Biên độ dao động quyết định độ to (biên độ lớn → âm to). Âm truyền nhanh nhất trong chất rắn, rồi lỏng, rồi khí, và KHÔNG truyền được trong chân không.',
      'Từ trường & Nam châm điện: nam châm hút sắt/thép/niken/coban; hai cực cùng tên đẩy nhau, khác tên hút nhau. Lực từ của nam châm điện mạnh hơn khi tăng cường độ dòng điện hoặc tăng số vòng dây quấn quanh lõi sắt non.',
      'Nguyên tử & Bảng tuần hoàn: nguyên tử gồm hạt nhân (proton mang điện tích dương + và neutron không mang điện) và lớp vỏ (electron mang điện tích âm −). Nguyên tử trung hoà điện nên số p = số e (= số hiệu nguyên tử Z). Khối lượng nguyên tử tập trung chủ yếu ở hạt nhân: A ≈ p + n (đơn vị amu). Bảng tuần hoàn xếp nguyên tố theo chiều tăng dần điện tích hạt nhân (Z).',
      'Liên kết hoá học: liên kết ion hình thành do lực hút tĩnh điện giữa ion trái dấu (thường giữa kim loại nhường e và phi kim nhận e, vd NaCl); liên kết cộng hoá trị hình thành do dùng chung cặp electron (thường giữa các phi kim, vd H₂O, CO₂).',
      'Công thức nâng cao Vật lý & Hoá học:\n  • Hai xe đi ngược chiều: t = S / (v₁ + v₂). Xe 2 đuổi kịp xe 1 cách trước S₀: t = S₀ / (v₂ − v₁) (nhớ đổi cùng đơn vị km/h và giờ/phút!).\n  • Tiếng vang / siêu âm đo độ sâu: sóng đi rồi phản xạ về nên quãng đường gấp đôi độ sâu ⇒ s = (v · t) / 2 (âm trong không khí ~340 m/s, trong nước biển ~1500 m/s).\n  • Xoay gương phẳng: giữ nguyên tia tới, nếu xoay gương một góc β thì pháp tuyến xoay góc β ⇒ góc tới tăng/giảm β và góc hợp bởi tia tới với tia phản xạ bằng 2·i.\n  • Phân tử khối & % khối lượng: %X = (số nguyên tử X · M_X / M_hợp_chất) × 100%. Hệ tổng hạt nguyên tử: tổng hạt S = 2p + n; hiệu hạt mang điện và không mang điện D = 2p − n ⇒ 4p = S + D.',
    ],
    vi_du: 'Ví dụ đổi tốc độ & phản xạ:\n• Một ô tô chạy 72 km/h ⇒ tốc độ theo m/s là 72 : 3,6 = 20 m/s.\n• Tia sáng chiếu tới gương phẳng hợp với mặt gương góc 30° ⇒ góc tới i = 90° − 30° = 60° ⇒ góc phản xạ i′ = 60°.',
  },
  kh_sinh_vu_tru: {
    tieu_de: 'Sinh học lớp 7, Trái Đất & Hệ Mặt Trời',
    tom_tat: 'Tìm hiểu cách thực vật tạo chất hữu cơ, cách cơ thể sống trao đổi chất, cùng các quy luật vận động của Trái Đất, Mặt Trăng và Hệ Mặt Trời.',
    diem_chinh: [
      'Quang hợp (ở lục lạp tế bào thực vật, cần ánh sáng): Nước (H₂O) + Khí cacbonic (CO₂) → Chất hữu cơ (glucose) + Khí oxygen (O₂). Đây là quá trình tích luỹ năng lượng và cung cấp O₂ cho sự sống.',
      'Hô hấp tế bào (ở ti thể của cả thực vật và động vật, diễn ra cả ngày lẫn đêm): Chất hữu cơ (glucose) + O₂ → CO₂ + H₂O + Năng lượng (ATP) giúp tế bào hoạt động.',
      'Trao đổi nước ở thực vật: rễ hút nước và muối khoáng qua lông hút; mạch gỗ dẫn nước & muối khoáng từ rễ lên lá; mạch rây dẫn chất hữu cơ từ lá đi nuôi các cơ quan; khí khổng ở lá thoát hơi nước giúp điều hoà nhiệt độ và tạo lực hút kéo nước lên.',
      'Tuần hoàn & Miễn dịch cơ bản: hồng cầu chứa hemoglobin vận chuyển O₂; bạch cầu tiêu diệt vi khuẩn/virus; vắc-xin đưa kháng nguyên đã làm yếu/bất hoạt vào cơ thể để kích thích hệ miễn dịch chủ động tạo kháng thể phòng bệnh.',
      'Hệ Mặt Trời gồm 8 hành tinh theo thứ tự từ trong ra ngoài: Sao Thuỷ, Sao Kim, Trái Đất, Sao Hoả (4 hành tinh đất đá) → Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương (4 hành tinh khí/băng). Sao Mộc lớn nhất; Sao Kim nóng nhất do khí quyển CO₂ cực dày gây hiệu ứng nhà kính mãnh liệt.',
      'Quy luật Trái Đất – Mặt Trăng: Trái Đất tự quay quanh trục (24 giờ) sinh ra ngày và đêm. Trái Đất quay quanh Mặt Trời (365,25 ngày) với trục nghiêng 23,5° sinh ra 4 mùa (KHÔNG phải do xa hay gần Mặt Trời). Nhật thực xảy ra ban ngày khi Mặt Trăng ở giữa Mặt Trời và Trái Đất; Nguyệt thực xảy ra đêm trăng tròn khi Trái Đất ở giữa Mặt Trời và Mặt Trăng.',
      'Khí hậu & Năng lượng: hiệu ứng nhà kính tăng mạnh do khí CO₂, CH₄ giữ nhiệt làm Trái Đất nóng lên. Năng lượng tái tạo (mặt trời, gió, thuỷ điện, địa nhiệt) ít phát thải hơn nhiên liệu hoá thạch (than đá, dầu mỏ, khí đốt).',
      'Kiến thức nâng cao Sinh – Vũ trụ:\n  • Tốc độ ánh sáng & sóng radio trong chân không: c = 300.000 km/s = 18.000.000 km/phút (tín hiệu điều khiển đi và phản hồi về 2 chiều phải tính quãng đường 2·d!).\n  • Thực vật quang hợp chỉ diễn ra khi có ánh sáng, còn hô hấp tế bào diễn ra liên tục cả 24 giờ mỗi ngày ⇒ lượng CO₂ hấp thụ ròng = (CO₂ quang hợp ban ngày) − (CO₂ hô hấp 24 giờ).\n  • Không phải tháng nào cũng có nhật thực/nguyệt thực vì mặt phẳng quỹ đạo Mặt Trăng nghiêng khoảng 5° so với mặt phẳng quỹ đạo Trái Đất quanh Mặt Trời. Bắc và Nam Bán Cầu luôn có mùa trái ngược nhau; nếu trục Trái Đất không nghiêng (0°) sẽ không có 4 mùa rõ rệt.',
    ],
    vi_du: 'Ví dụ phân biệt ngày/đêm và 4 mùa: Ở Bắc Bán Cầu vào tháng 6 là mùa hè không phải vì Trái Đất gần Mặt Trời hơn, mà vì nửa cầu Bắc nghiêng về phía Mặt Trời nên nhận ánh sáng chiếu thẳng góc hơn và có ngày dài hơn.',
  },
  xh_dia_ly: {
    tieu_de: 'Địa lý Việt Nam & Thế giới: Múi giờ, Dân số, Châu lục & Biển đảo',
    tom_tat: 'Nắm công thức tính giờ quốc tế, mật độ dân số, kiến thức chuẩn về 7 châu lục – 5 đại dương, thủ đô các nước và địa lý – chủ quyền lãnh thổ Việt Nam.',
    diem_chinh: [
      'Tính giờ theo múi giờ UTC: giờ nơi B = giờ nơi A + (múi giờ B − múi giờ A). Việt Nam ở múi giờ UTC+7. Ví dụ: Tokyo (UTC+9) nhanh hơn VN 2 giờ; Singapore/Bắc Kinh (UTC+8) nhanh hơn VN 1 giờ; London (UTC+0) chậm hơn VN 7 giờ; Paris (UTC+1) chậm hơn VN 6 giờ; New York (UTC−5) chậm hơn VN 12 giờ; Sydney (UTC+10) nhanh hơn VN 3 giờ. Nếu kết quả ≥ 24 thì trừ 24 (sang ngày hôm sau); nếu < 0 thì cộng 24 (lùi ngày hôm trước).',
      'Mật độ dân số (người/km²) = Tổng số dân (người) / Tổng diện tích đất liền (km²).',
      '7 châu lục: Châu Á (rộng nhất và đông dân nhất), Châu Phi, Bắc Mỹ, Nam Mỹ, Châu Nam Cực, Châu Âu, Châu Đại Dương. 5 đại dương: Thái Bình Dương (lớn nhất và sâu nhất), Đại Tây Dương, Ấn Độ Dương, Nam Đại Dương, Bắc Băng Dương.',
      'Thủ đô dễ nhầm cần nhớ chính xác: Úc → Canberra (không phải Sydney); Hoa Kỳ → Washington, D.C. (không phải New York); Canada → Ottawa (không phải Toronto); Brazil → Brasília (không phải Rio de Janeiro); Nhật Bản → Tokyo; Pháp → Paris.',
      'Địa lý Việt Nam: 3/4 diện tích đất liền là đồi núi (chủ yếu đồi núi thấp); khí hậu nhiệt đới ẩm gió mùa; đường bờ biển dài khoảng 3.260 km; hai đồng bằng châu thổ lớn là Đồng bằng sông Hồng (phía Bắc) và Đồng bằng sông Cửu Long (phía Nam — vựa lúa lớn nhất cả nước).',
      'Chủ quyền biển đảo Việt Nam: Việt Nam có đầy đủ bằng chứng lịch sử và cơ sở pháp lý khẳng định chủ quyền đối với hai quần đảo Hoàng Sa (thuộc thành phố Đà Nẵng) và Trường Sa (thuộc tỉnh Khánh Hoà) trên Biển Đông.',
      'Thiên tai & Biến đổi khí hậu: nước biển dâng gây xâm nhập mặn nghiêm trọng ở Đồng bằng sông Cửu Long (cộng hưởng với việc xây đập thuỷ điện thượng nguồn sông Mê Kông làm giảm dòng chảy nước ngọt/phù sa mùa khô và khai thác nước ngầm gây sụt lún); lũ quét và sạt lở đất thường xảy ra ở vùng núi dốc khi mưa lớn kéo dài.',
      'Công thức Địa lý nâng cao:\n  • Chuyến bay xuyên múi giờ: Giờ địa phương lúc hạ cánh = (Giờ cất cánh + Thời gian bay + (UTC đích − UTC đi)) điều chỉnh theo chu kỳ 24 giờ (nếu ≥ 24 trừ 24; nếu < 0 cộng 24).\n  • Nhiệt độ theo độ cao (đai cao): càng lên cao 100 m nhiệt độ không khí giảm 0,6°C (tức lên 1.000 m giảm 6°C).\n  • Tỉ lệ bản đồ 1 : S: Khoảng cách thực tế (cm) = khoảng cách trên bản đồ (cm) × S; đổi sang km thì chia cho 100.000 (vì 1 km = 100.000 cm).',
    ],
    vi_du: 'Ví dụ tính múi giờ & mật độ dân số:\n• Khi Việt Nam (UTC+7) là 10 giờ, ở Tokyo (UTC+9) là 10 + (9 − 7) = 12 giờ cùng ngày.\n• Một địa phương có 120.000 dân và diện tích 400 km² ⇒ mật độ dân số = 120.000 : 400 = 300 người/km².',
  },
  xh_doi_song: {
    tieu_de: 'Tài chính cá nhân, Sức khoẻ tuổi dậy thì, Sơ cứu & An toàn mạng',
    tom_tat: 'Những kỹ năng sống thiết thực cho lứa tuổi học sinh THCS: quản lý tiền bạc thông minh, bảo vệ bản thân trên mạng, chăm sóc sức khoẻ và xử trí đúng tình huống khẩn cấp.',
    diem_chinh: [
      'Tài chính cá nhân: phân biệt Nhu cầu thiết yếu (Needs: ăn uống, học tập, đi lại, y tế) với Mong muốn (Wants: đồ chơi, trà sữa, skin game). Quy tắc ngân sách 50–30–20: 50% Nhu cầu, 30% Mong muốn, 20% Tiết kiệm/Dự phòng. Lãi đơn: Tiền lãi = Tiền gốc × lãi suất (%/năm) × số năm. Lãi kép: tiền lãi năm trước nhập vào gốc để sinh lãi năm sau. Lạm phát làm giá hàng hoá tăng nên cùng một số tiền sẽ mua được ít hàng hơn.',
      'An toàn mạng & Kỹ năng số: mật khẩu mạnh dài ≥ 12 ký tự (gồm chữ hoa, chữ thường, số, ký tự đặc biệt) và bật xác thực 2 bước (2FA). Nhận diện lừa đảo phishing: thúc giục gấp, hứa quà lớn, đường link giả mạo, yêu cầu mật khẩu hoặc mã OTP (TUYỆT ĐỐI không chia sẻ mã OTP cho bất kỳ ai). Kiểm chứng tin giả bằng cách xem nguồn gốc, tác giả và đối chiếu nhiều báo chính thống.',
      'Sức khoẻ tuổi dậy thì (12–14 tuổi): cần ngủ đủ 8–10 tiếng mỗi đêm để phát triển chiều cao và trí nhớ; hạn chế màn hình điện tử 30–60 phút trước khi ngủ. Khi đọc nhãn dinh dưỡng cần chú ý khẩu phần (serving size), lượng đường bổ sung và lượng muối (natri/sodium).',
      'Sơ cứu cơ bản ĐÚNG khoa học:\n  • Bỏng nhiệt nhẹ: xả nước mát sạch chảy nhẹ lên vết bỏng 15–20 phút (KHÔNG chườm đá trực tiếp, KHÔNG bôi kem đánh răng hay nước mắm).\n  • Chảy máu cam: ngồi thẳng, hơi cúi đầu về phía trước, dùng ngón tay bóp nhẹ hai cánh mũi khoảng 10 phút và thở bằng miệng (KHÔNG ngửa đầu ra sau vì máu sẽ chảy xuống họng gây sặc/nôn).\n  • Hóc dị vật tắc đường thở nặng (còn tỉnh nhưng không ho, không nói, không thở được): gọi người giúp và gọi 115 ngay; vỗ lưng 5 cái giữa hai bả vai, nếu chưa ra thì ép bụng 5 cái (Heimlich: ép vào trong và hướng lên trên), lặp lại đến khi dị vật ra. Trẻ dưới 1 tuổi làm cách khác, KHÔNG ép bụng.',
      'An toàn giao thông & Tư duy phản biện: đội mũ bảo hiểm đạt chuẩn có cài quai chắc chắn khi ngồi xe máy/xe đạp điện; phân biệt rõ Sự thật (fact — có số liệu, kiểm chứng được) với Ý kiến cá nhân (opinion — cảm nhận chủ quan).',
      'Kiến thức nâng cao Tài chính, Dinh dưỡng & An toàn số:\n  • Giảm giá kép: giảm 20% rồi giảm tiếp 10% trên giá đã giảm chỉ bằng giảm 28% (vì 0,8 × 0,9 = 0,72), ít hơn giảm thẳng 30%. Lãi kép sau n năm: Tổng = Gốc × (1 + r)^n.\n  • Tính năng lượng thực phẩm (quy tắc 4–4–9): 1 g chất đạm (protein) = 4 kcal; 1 g chất bột đường (carbohydrate) = 4 kcal; 1 g chất béo (fat) = 9 kcal. Luôn nhân với số khẩu phần trong cả gói!\n  • Tư duy phản biện & Lừa đảo tinh vi: tránh ngụy biện số đông ("ai cũng làm thì chắc đúng") và nhầm tương quan thành nhân quả. Ổ khoá HTTPS chỉ mã hoá đường truyền — kẻ lừa đảo vẫn tạo được tên miền giả có HTTPS, nên phải kiểm tra chính xác tên miền gốc và gọi xác minh qua kênh khác khi gặp yêu cầu chuyển tiền/mượn tiền gấp (kể cả khi có giọng nói/video nghi giả mạo AI deepfake).',
    ],
    vi_du: 'Ví dụ tính lãi tiết kiệm & giảm giá:\n• Gửi tiết kiệm 200 nghìn đồng với lãi suất 6%/năm ⇒ sau 1 năm tiền lãi là 200 × 6 / 100 = 12 nghìn đồng, tổng nhận về 212 nghìn đồng.\n• Một quyển sách giá 100 nghìn được giảm 20% ⇒ giá còn 100 × (100% − 20%) = 80 nghìn đồng.',
  },
};

// ---------- Helpers ----------
const ngauNhienMacDinh = () => {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
};
const randInt = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const chon = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const fmtVN = (num) => String(num).replace('.', ',');
const CHU_CAI = ['A', 'B', 'C', 'D'];

function xaoTronLuaChon(rng, luaChonGoc, dapAnGoc) {
  const ds = luaChonGoc.map((noi_dung, idx) => ({ noi_dung, la_dung: idx === dapAnGoc }));
  for (let i = ds.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = ds[i];
    ds[i] = ds[j];
    ds[j] = tmp;
  }
  let maDung = 'A';
  let textDung = '';
  const lua_chon = ds.map((item, idx) => {
    const ma = CHU_CAI[idx];
    if (item.la_dung) {
      maDung = ma;
      textDung = item.noi_dung;
    }
    return { ma, noi_dung: item.noi_dung };
  });
  return {
    lua_chon,
    dap_an: maDung,
    dap_an_hien_thi: `${maDung}. ${textDung}`,
  };
}

// Helper tao mau cau hoi trac nghiem gon sach
function tn(id, do_kho, de_bai, lua_chon_goc, dap_an_goc, goi_y_1, goi_y_2, loi_giai) {
  return {
    id,
    do_kho,
    kieu: 'trac_nghiem',
    sinh(rng) {
      const sh = xaoTronLuaChon(rng, lua_chon_goc, dap_an_goc);
      return {
        kieu: 'trac_nghiem',
        de_bai,
        lua_chon: sh.lua_chon,
        dap_an: sh.dap_an,
        dap_an_hien_thi: sh.dap_an_hien_thi,
        kieu_dap_an: 'trac_nghiem',
        don_vi: '',
        goi_y_1,
        goi_y_2,
        loi_giai,
      };
    },
  };
}

// Cau trong cau_lich_su.js: phuong an dau tien la dap an dung, tn() xao vi tri khi ra de.
const tuCauLichSu = ([id, do_kho, de_bai, lua_chon, goi_y_1, goi_y_2, loi_giai]) =>
  tn(id, do_kho, de_bai, lua_chon, 0, goi_y_1, goi_y_2, loi_giai);

// Helper tao mau cau hoi tu dien (moc nam / so co dinh)
function nhapCoDinh(id, do_kho, de_bai, dap_an, dap_an_hien_thi, kieu_dap_an, don_vi, goi_y_1, goi_y_2, loi_giai) {
  return {
    id,
    do_kho,
    kieu: 'nhap',
    sinh() {
      return {
        kieu: 'nhap',
        de_bai,
        dap_an: String(dap_an),
        dap_an_hien_thi: String(dap_an_hien_thi),
        kieu_dap_an: kieu_dap_an || 'so',
        don_vi: don_vi || '',
        goi_y_1,
        goi_y_2,
        loi_giai,
      };
    },
  };
}

// ---------- NGAN HANG CAU HOI & BO SINH DONG (6 chuyen de x 3 bac do kho) ----------
export const MAU_MO_RONG = {
  // ==================== 1. LICH SU VIET NAM ====================
  ls_viet_nam: [
    // CO BAN (6)
    nhapCoDinh(
      'lsvn_nam_bach_dang_938', 'co_ban',
      'Ngô Quyền đã đánh tan quân Nam Hán trên sông Bạch Đằng, chấm dứt hơn 1.000 năm Bắc thuộc vào năm nào?',
      '938', 'Năm 938', 'nam', 'năm',
      'Sự kiện diễn ra vào đầu thế kỷ X, mở ra kỷ nguyên độc lập tự chủ lâu dài cho dân tộc ta.',
      'Hãy xem lại ý đầu tiên trong Bài học tham khảo về chiến thắng của Ngô Quyền trên sông Bạch Đằng (ba chữ số, thuộc thế kỷ X).',
      'Năm 938, Ngô Quyền lợi dụng thuỷ triều và trận địa cọc gỗ bịt sắt nhọn trên sông Bạch Đằng đánh tan quân Nam Hán, chấm dứt hơn 1.000 năm Bắc thuộc.'
    ),
    nhapCoDinh(
      'lsvn_nam_doi_do_1010', 'co_ban',
      'Vua Lý Công Uẩn (Lý Thái Tổ) ban Chiếu dời đô từ Hoa Lư ra thành Đại La và đổi tên thành Thăng Long vào năm nào?',
      '1010', 'Năm 1010', 'nam', 'năm',
      'Sự kiện diễn ra ngay sau khi nhà Lý thành lập (1009), mở đầu cho lịch sử hơn một nghìn năm của Thăng Long – Hà Nội.',
      'Năm này là một số tròn chục gồm 4 chữ số rất dễ nhớ ở đầu thế kỷ XI (sau năm 1009 đúng 1 năm).',
      'Năm 1010, Lý Công Uẩn ban Chiếu dời đô từ Hoa Lư ra Đại La và đổi tên là Thăng Long — trung tâm đồng bằng rộng lớn, thuận lợi cho phát triển lâu dài.'
    ),
    tn(
      'lsvn_ly_thuong_kiet_cb', 'co_ban',
      'Trong cuộc kháng chiến chống quân Tống thời nhà Lý (1075–1077), vị danh tướng nào đã chỉ huy xây dựng phòng tuyến trên sông Như Nguyệt và gắn liền với bài thơ "Nam quốc sơn hà"?',
      [
        'Lý Thường Kiệt',
        'Trần Quang Khải',
        'Trần Hưng Đạo',
        'Đinh Bộ Lĩnh',
      ], 0,
      'Vị tướng này sống dưới triều đại nhà Lý thế kỷ XI, nổi tiếng với chiến lược "tiên phát chế nhân".',
      'Hãy đọc lại mục Nhà Lý trong Bài học tham khảo để đối chiếu tên vị danh tướng bảo vệ phòng tuyến sông Như Nguyệt.',
      'Lý Thường Kiệt là tổng chỉ huy cuộc kháng chiến chống Tống thời nhà Lý; tại phòng tuyến sông Như Nguyệt, bài thơ "Nam quốc sơn hà" được coi như bản tuyên ngôn độc lập đầu tiên.'
    ),
    tn(
      'lsvn_hoi_nghi_dien_hong_cb', 'co_ban',
      'Trước cuộc xâm lược lần thứ hai của quân Nguyên năm 1285, triều đình nhà Trần đã tổ chức hội nghị nào mời các bô lão cả nước về kinh đô hỏi kế "nên hoà hay nên đánh"?',
      [
        'Hội nghị Tân Trào',
        'Hội nghị Diên Hồng',
        'Hội nghị Lũng Nhai',
        'Hội nghị Bình Than',
      ], 1,
      'Tại hội nghị này, các bậc phụ lão đã đồng thanh hô vang "Đánh!", thể hiện ý chí đoàn kết toàn dân.',
      'Tên hội nghị gắn với điện họp nổi tiếng ở kinh thành Thăng Long thời nhà Trần năm 1285.',
      'Hội nghị Diên Hồng (đầu năm 1285) do vua Trần triệu tập các bô lão trong cả nước; tiếng hô đồng thanh "Đánh!" thể hiện sức mạnh đoàn kết toàn dân chống giặc.'
    ),
    nhapCoDinh(
      'lsvn_nam_tuyen_ngon_1945', 'co_ban',
      'Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hoà vào năm nào?',
      '1945', 'Năm 1945', 'nam', 'năm',
      'Sự kiện diễn ra vào ngày 2 tháng 9 sau thắng lợi của Cách mạng Tháng Tám.',
      'Đây cũng là năm Chiến tranh thế giới thứ hai kết thúc ở giữa thế kỷ XX.',
      'Ngày 2/9/1945, tại Quảng trường Ba Đình (Hà Nội), Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hoà.'
    ),
    tn(
      'lsvn_lam_son_le_loi_cb', 'co_ban',
      'Ai là người dựng cờ khởi nghĩa ở vùng núi Lam Sơn (Thanh Hoá) năm 1418, lãnh đạo nhân dân đánh đuổi quân Minh và lập nên triều đại nhà Lê sơ?',
      [
        'Đinh Bộ Lĩnh',
        'Quang Trung',
        'Lê Lợi',
        'Hồ Quý Ly',
      ], 2,
      'Người anh hùng này sau đó lên ngôi hoàng đế lấy hiệu là Lê Thái Tổ năm 1428.',
      'Xem mục Nhà Lê sơ trong Bài học tham khảo — gắn liền với tên cuộc Khởi nghĩa Lam Sơn và quân sư Nguyễn Trãi.',
      'Lê Lợi lãnh đạo Khởi nghĩa Lam Sơn (1418–1427) giành thắng lợi trước quân Minh, lên ngôi vua năm 1428 lập ra nhà Lê sơ.'
    ),

    // VAN DUNG (5)
    nhapCoDinh(
      'lsvn_nam_bach_dang_1288', 'van_dung',
      'Trong cuộc kháng chiến chống quân Nguyên lần thứ ba, Trần Hưng Đạo đã chỉ huy trận đại thắng trên sông Bạch Đằng vào năm nào?',
      '1288', 'Năm 1288', 'nam', 'năm',
      'Nhà Trần đánh thắng quân Mông – Nguyên 3 lần vào các năm 1258, 1285 và một năm cuối thập niên 1280.',
      'Trận đánh diễn ra sau chiến thắng lần thứ hai (1285) đúng 3 năm.',
      'Năm 1288, Trần Hưng Đạo bày trận địa cọc gỗ trên sông Bạch Đằng tiêu diệt đoàn thuỷ quân của Ô Mã Nhi, đập tan hoàn toàn ý chí xâm lược của nhà Nguyên.'
    ),
    tn(
      'lsvn_vuon_khong_nha_trong_vd', 'van_dung',
      'Vì sao trong cả ba lần kháng chiến chống quân Mông – Nguyên, quân dân nhà Trần đều chủ động rút khỏi kinh thành Thăng Long thực hiện kế "vườn không nhà trống"?',
      [
        'Để nhử giặc vào thành rồi dùng hoả công đốt cháy toàn bộ kinh thành Thăng Long',
        'Để dồn toàn bộ quân lên biên giới phía Bắc, chặn giặc ngay từ các cửa ải trên núi',
        'Để tỏ ý nhường đất cầu hoà, đổi lấy việc quân Nguyên tự rút về nước',
        'Để giữ lực lượng chủ lực, cắt nguồn lương thực của giặc và chờ thời cơ phản công',
      ], 3,
      'Quân Mông – Nguyên rất mạnh ở kỵ binh đánh nhanh thắng nhanh nhưng lại phụ thuộc lớn vào nguồn lương thực cướp tại chỗ.',
      'Đứng trước đội quân xâm lược hùng mạnh nhất thế giới lúc bấy giờ, giữ vững lực lượng và làm giặc cạn kiệt lương thực là chìa khoá để chuyển sang phản công.',
      'Kế "vườn không nhà trống" giúp nhà Trần tránh thế mạnh ban đầu của kỵ binh Mông – Nguyên, khiến giặc chiếm thành trống mà thiếu lương thực, suy yếu dần rồi bị ta phản công đánh bại.'
    ),
    tn(
      'lsvn_luat_hong_duc_vd', 'van_dung',
      'Bộ luật nổi tiếng nào được ban hành dưới thời vua Lê Thánh Tông (nhà Lê sơ), được đánh giá rất tiến bộ vì có điều khoản bảo vệ quyền lợi phụ nữ và khẳng định toàn vẹn lãnh thổ?',
      [
        'Bộ luật Hồng Đức',
        'Bộ luật Gia Long',
        'Bộ luật Hình thư',
        'Bộ Quốc triều thông chế',
      ], 0,
      'Tên bộ luật gắn liền với niên hiệu rực rỡ nhất của vua Lê Thánh Tông thế kỷ XV.',
      'Xem lại mục Nhà Lê sơ trong Bài học tham khảo để kiểm tra tên bộ luật thời Lê Thánh Tông.',
      'Bộ luật Hồng Đức (Quốc triều hình luật) ra đời dưới thời Lê Thánh Tông là đỉnh cao của pháp luật phong kiến Việt Nam, chú trọng bảo vệ chủ quyền, người dân và cả quyền lợi của phụ nữ.'
    ),
    nhapCoDinh(
      'lsvn_nam_dien_bien_phu_1954', 'van_dung',
      'Chiến thắng lịch sử Điện Biên Phủ "lừng lẫy năm châu, chấn động địa cầu" kết thúc cuộc kháng chiến chống thực dân Pháp diễn ra vào năm nào?',
      '1954', 'Năm 1954', 'nam', 'năm',
      'Chiến thắng diễn ra vào ngày 7 tháng 5, đúng 9 năm sau khi nước ta giành độc lập năm 1945.',
      'Tính từ năm 1945 cộng thêm 9 năm kháng chiến trường kỳ chống thực dân Pháp.',
      'Ngày 7/5/1954, quân và dân ta giành thắng lợi quyết định tại Điện Biên Phủ, buộc thực dân Pháp ký Hiệp định Giơ-ne-vơ chấm dứt chiến tranh ở Đông Dương.'
    ),
    tn(
      'lsvn_nguyen_trai_binh_ngo_vd', 'van_dung',
      'Tác phẩm bất hủ nào do Nguyễn Trãi soạn thảo thay lời Lê Lợi đầu năm 1428 để tổng kết 10 năm khởi nghĩa Lam Sơn và tuyên bố nền độc lập của Đại Việt?',
      [
        'Nam quốc sơn hà',
        'Bình Ngô đại cáo',
        'Thiên đô chiếu (Chiếu dời đô)',
        'Hịch tướng sĩ',
      ], 1,
      'Tác phẩm mở đầu bằng tư tưởng nhân nghĩa nổi tiếng "Việc nhân nghĩa cốt ở yên dân...".',
      'Ba tác phẩm còn lại thuộc thời nhà Lý và nhà Trần; tác phẩm này thuộc thời nhà Lê sơ sau khi đánh đuổi quân Minh (giặc Ngô).',
      '"Bình Ngô đại cáo" do Nguyễn Trãi viết năm 1428 khẳng định nền độc lập, văn hiến lâu đời của Đại Việt và tổng kết cuộc khởi nghĩa Lam Sơn thắng lợi.'
    ),

    // NANG CAO (5)
    tn(
      'lsvn_y_nghia_doi_do_nc', 'nang_cao',
      'Xét về tầm nhìn chiến lược lâu dài, vì sao quyết định dời đô từ Hoa Lư ra Đại La (Thăng Long) năm 1010 của Lý Công Uẩn được coi là bước ngoặt phát triển của quốc gia Đại Việt?',
      [
        'Chuyển từ vùng đồng bằng trống trải vào vùng núi hiểm trở, dễ dựa vào địa thế để chống giặc lâu dài hơn',
        'Chuyển kinh đô lên sát biên giới phía Bắc để triều đình trực tiếp chỉ huy việc canh giữ các cửa ải',
        'Chuyển từ vùng núi chật hẹp nặng về phòng thủ ra giữa đồng bằng rộng, thuận lợi giao thương và phát triển',
        'Chuyển kinh đô ra sát cửa biển để lấy việc buôn bán với nước ngoài làm nguồn thu chính thay cho nghề nông',
      ], 2,
      'Hãy so sánh địa hình vùng núi đá vôi Hoa Lư (phù hợp phòng thủ thời đầu) với vị trí trung tâm đồng bằng sông Hồng của Đại La.',
      'Khi đất nước đã vững vàng, kinh đô cần nơi "ở giữa khu vực trời đất", địa thế bằng phẳng rộng rãi, giao thông đường thuỷ – bộ kết nối bốn phương.',
      'Hoa Lư có địa hình hiểm trở thích hợp phòng thủ thời Đinh – Tiền Lê, còn Đại La (Thăng Long) ở trung tâm đồng bằng sông Hồng rộng lớn, sông ngòi thuận tiện, tạo nền tảng để Đại Việt vươn lên phát triển mạnh mẽ về kinh tế, văn hoá và chính trị.'
    ),
    tn(
      'lsvn_nguyen_nhan_nha_ho_that_bai_nc', 'nang_cao',
      'Hồ Quý Ly đã thực hiện nhiều cải cách tiến bộ và xây dựng thành Tây Đô kiên cố, nhưng vì sao cuộc kháng chiến chống quân Minh của nhà Hồ (1406–1407) vẫn thất bại nhanh chóng?',
      [
        'Nhà Hồ không có súng thần cơ và thành luỹ kiên cố nên không có cách nào cầm cự được lâu',
        'Nhà Hồ bỏ ngỏ kinh thành theo kế "vườn không nhà trống" nên bị chiếm mất kho lương',
        'Nhà Hồ xin nhà Nguyên đưa quân sang giúp nhưng viện binh lại tới quá muộn so với lời hẹn',
        'Nhà Hồ dựa nhiều vào thành luỹ mà không quy tụ được lòng dân để cả nước cùng đánh giặc',
      ], 3,
      'Hãy đối chiếu bài học thắng lợi của nhà Trần ("Vua tôi đồng lòng, anh em hoà thuận, cả nước góp sức") với tình cảnh của nhà Hồ.',
      'Hồ Nguyên Trừng (con trai Hồ Quý Ly) từng nói câu nổi tiếng: "Thần không sợ đánh, chỉ sợ lòng dân không theo".',
      'Mặc dù có cải cách và vũ khí tốt, nhà Hồ không giành được sự ủng hộ rộng rãi của nhân dân và mắc sai lầm chỉ cố thủ trong thành luỹ thay vì tiến hành chiến tranh nhân dân như nhà Trần.'
    ),
    tn(
      'lsvn_so_sanh_bach_dang_nc', 'nang_cao',
      'Điểm giống nhau cốt lõi về nghệ thuật quân sự giữa trận Bạch Đằng năm 938 (Ngô Quyền) và trận Bạch Đằng năm 1288 (Trần Hưng Đạo) là gì?',
      [
        'Lợi dụng thuỷ triều, cắm cọc ngầm rồi nhử thuyền địch vào bãi cọc khi nước rút',
        'Đắp chiến luỹ dài trên bờ chặn địch, rồi dùng kỵ binh đánh vòng từ phía sau lưng',
        'Rút khỏi kinh thành cho địch thiếu lương thực, rồi đuổi theo đánh khi chúng về nước',
        'Đem quân vượt biên giới đánh trước vào nơi tập kết thuyền chiến của địch',
      ], 0,
      'Hãy chú ý điểm chung về cách tận dụng tự nhiên (dòng sông, con nước) và mưu kế dụ địch của hai vị danh tướng cách nhau 350 năm.',
      'Trận 938 đánh quân Nam Hán (thời Ngô Quyền), trận 1288 đánh quân Nguyên (thời nhà Trần) — kẻ thù và triều đại khác nhau, nhưng nghệ thuật dùng địa hình thuỷ triều giống nhau.',
      'Cả Ngô Quyền (938) và Trần Hưng Đạo (1288) đều lợi dụng xuất sắc quy luật thuỷ triều lên xuống trên sông Bạch Đằng, cắm cọc ngầm và dùng quân nhẹ nhử địch vào đúng thời điểm nước rút.'
    ),
    nhapCoDinh(
      'lsvn_nam_thong_nhat_1975', 'nang_cao',
      'Chiến dịch Hồ Chí Minh toàn thắng vào ngày 30 tháng 4 năm nào đã giải phóng hoàn toàn miền Nam, thống nhất đất nước Việt Nam?',
      '1975', 'Năm 1975', 'nam', 'năm',
      'Mốc lịch sử này diễn ra đúng 30 năm sau Cách mạng Tháng Tám 1945 và 21 năm sau Chiến thắng Điện Biên Phủ 1954.',
      'Hãy cộng 21 năm kể từ năm Chiến thắng Điện Biên Phủ (1954).',
      'Ngày 30/4/1975, Chiến dịch Hồ Chí Minh toàn thắng, giải phóng hoàn toàn miền Nam, kết thúc 21 năm kháng chiến chống Mỹ cứu nước và thống nhất đất nước.'
    ),
    tn(
      'lsvn_bai_hoc_lich_su_nc', 'nang_cao',
      'Nhìn xuyên suốt từ chiến thắng Bạch Đằng (938), 3 lần chống Mông – Nguyên thời Trần đến Điện Biên Phủ (1954), nhân tố xuyên suốt quan trọng nhất giúp một nước nhỏ như Việt Nam nhiều lần chiến thắng kẻ thù lớn mạnh hơn là gì?',
      [
        'Vũ khí và thuyền chiến tốt hơn đối phương, nhờ đó thắng ngay từ những trận đầu',
        'Lòng yêu nước và sức đoàn kết toàn dân, cùng cách đánh sáng tạo biết dựa vào địa hình',
        'Quân số đông hơn đối phương, nên có thể dàn trận đánh trực diện ngay từ lúc đầu',
        'Viện binh của các nước láng giềng, vì lần nào cũng có nước khác đưa quân đến giúp ta',
      ], 1,
      'Trong mọi cuộc kháng chiến, nước ta thường ít quân hơn và vũ khí thô sơ hơn địch ở giai đoạn đầu.',
      'Hãy loại trừ các đáp án sai thực tế về quân số, vũ khí và viện binh để tìm yếu tố cốt lõi về con người và chiến lược.',
      'Sức mạnh lớn nhất trong lịch sử giữ nước của Việt Nam là tinh thần yêu nước, đại đoàn kết toàn dân và nghệ thuật quân sự sáng tạo (lấy nhỏ thắng lớn, lấy ít địch nhiều, tận dụng địa hình).'
    ),

    // THU THACH (5: 2 sinh dong tinh khoang cach/the ky + 3 trac nghiem phan tich chien luoc)
    {
      id: 'lsvn_tt_khoang_cach_moc_lich_su', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { sk1: 'chiến thắng Bạch Đằng của Ngô Quyền', n1: 938, sk2: 'khi Lý Công Uẩn ban Chiếu dời đô về Đại La (Thăng Long)', n2: 1010 },
          { sk1: 'chiến thắng Bạch Đằng của Ngô Quyền', n1: 938, sk2: 'chiến thắng Bạch Đằng của Trần Hưng Đạo đánh quân Nguyên', n2: 1288 },
          { sk1: 'khi Lý Công Uẩn ban Chiếu dời đô về Đại La (Thăng Long)', n1: 1010, sk2: 'chiến thắng Bạch Đằng thời nhà Trần', n2: 1288 },
          { sk1: 'khi nhà Lý thành lập (năm 1009)', n1: 1009, sk2: 'khi nhà Trần được thành lập (Lý Chiêu Hoàng nhường ngôi, lấy mốc năm 1225)', n2: 1225 },
          { sk1: 'khi Khởi nghĩa Lam Sơn bùng nổ', n1: 1418, sk2: 'khi Lê Lợi lên ngôi lập nhà Lê sơ', n2: 1428 },
          { sk1: 'năm Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập', n1: 1945, sk2: 'năm Giải phóng miền Nam, thống nhất đất nước', n2: 1975 },
          { sk1: 'chiến thắng lịch sử Điện Biên Phủ', n1: 1954, sk2: 'năm Giải phóng miền Nam, thống nhất đất nước', n2: 1975 },
        ]);
        const hieu = bo.n2 - bo.n1;
        return {
          kieu: 'nhap',
          de_bai: `Tính khoảng cách thời gian (bao nhiêu năm) từ ${bo.sk1} đến ${bo.sk2}?`,
          dap_an: String(hieu), dap_an_hien_thi: `${hieu} năm`, kieu_dap_an: 'so', don_vi: 'năm',
          goi_y_1: 'Xác định chính xác hai mốc năm lịch sử của hai sự kiện trong Bài học tham khảo, sau đó lấy năm sau trừ năm trước.',
          goi_y_2: `Mốc thứ nhất là năm ${bo.n1}, mốc thứ hai là năm ${bo.n2}. Thực hiện phép trừ ${bo.n2} − ${bo.n1}.`,
          loi_giai: `• ${bo.sk1}: năm ${bo.n1}.\n• ${bo.sk2}: năm ${bo.n2}.\nKhoảng cách thời gian giữa hai sự kiện: ${bo.n2} − ${bo.n1} = ${hieu} (năm).`,
        };
      },
    },
    {
      id: 'lsvn_tt_trieu_dai_the_ky', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        if (rng() < 0.55) {
          const td = chon(rng, [
            { ten: 'nhà Lý', tu: 1009, den: 1225, moc: ' (lấy mốc Lý Chiêu Hoàng nhường ngôi năm 1225)' },
            { ten: 'nhà Trần', tu: 1225, den: 1400, moc: ' (lấy mốc Lý Chiêu Hoàng nhường ngôi năm 1225)' },
            { ten: 'nhà Lê sơ', tu: 1428, den: 1527 },
          ]);
          const soNam = td.den - td.tu;
          return {
            kieu: 'nhap',
            de_bai: `Dựa trên mốc thành lập và kết thúc của ${td.ten} trong lịch sử Việt Nam, triều đại ${td.ten} đã tồn tại trong bao nhiêu năm${td.moc || ''}?`,
            dap_an: String(soNam), dap_an_hien_thi: `${soNam} năm`, kieu_dap_an: 'so', don_vi: 'năm',
            goi_y_1: `Tra cứu năm thành lập và năm kết thúc của ${td.ten} trong Bài học tham khảo, rồi tính hiệu hai mốc năm.`,
            goi_y_2: `${td.ten} trị vì từ năm ${td.tu} đến năm ${td.den}. Lấy ${td.den} − ${td.tu}.`,
            loi_giai: `${td.ten} tồn tại từ năm ${td.tu} đến năm ${td.den}.\nTổng thời gian tồn tại: ${td.den} − ${td.tu} = ${soNam} (năm).`,
          };
        }
        const sk = chon(rng, [
          { ten: 'Lý Công Uẩn dời đô về Thăng Long', nam: 1010, tk: 11 },
          { ten: 'Hội nghị Diên Hồng kháng chiến chống Mông – Nguyên', nam: 1285, tk: 13 },
          { ten: 'Lê Lợi lập ra triều đại nhà Lê sơ', nam: 1428, tk: 15 },
          { ten: 'Chiến thắng Điện Biên Phủ kết thúc kháng chiến chống Pháp', nam: 1954, tk: 20 },
        ]);
        return {
          kieu: 'nhap',
          de_bai: `Sự kiện "${sk.ten}" diễn ra vào thế kỷ thứ mấy (nhập số Ả Rập, ví dụ: 10, 11, 13)?`,
          dap_an: String(sk.tk), dap_an_hien_thi: `Thế kỷ ${sk.tk}`, kieu_dap_an: 'so', don_vi: 'thế kỷ',
          goi_y_1: 'Bước 1: Xác định năm diễn ra sự kiện (xem Bài học tham khảo). Bước 2: Dùng quy tắc đổi năm sang thế kỷ (với năm không chia hết cho 100: lấy 2 chữ số đầu + 1).',
          goi_y_2: `Sự kiện diễn ra vào năm ${sk.nam}. Vì ${sk.nam} không chia hết cho 100 nên lấy phần trăm (${Math.floor(sk.nam / 100)}) cộng thêm 1.`,
          loi_giai: `Sự kiện "${sk.ten}" diễn ra vào năm ${sk.nam}.\nTheo quy tắc tính thế kỷ: ${Math.floor(sk.nam / 100)} + 1 = ${sk.tk} (thế kỷ ${sk.tk}).`,
        };
      },
    },
    tn(
      'lsvn_tt_so_sanh_ly_tran_tn', 'thu_thach',
      'So sánh nghệ thuật quân sự của Lý Thường Kiệt (kháng chiến chống Tống 1075–1077) với nhà Trần (3 lần chống Mông – Nguyên 1258–1288), nhận định nào phản ánh ĐÚNG sự khác biệt về cách mở đầu chiến lược?',
      [
        'Nhà Lý rút khỏi Thăng Long cho địch thiếu lương; nhà Trần đem quân vượt biên giới đánh trước vào căn cứ địch',
        'Nhà Lý chỉ giữ thành Thăng Long chờ địch nản chí; nhà Trần lập phòng tuyến sông Như Nguyệt chặn địch từ đầu',
        'Nhà Lý đánh trước vào căn cứ hậu cần địch; nhà Trần rút lui giữ sức, chờ địch thiếu lương rồi phản công',
        'Nhà Lý và nhà Trần đều đưa quân sang đất địch đánh trước, rồi rút về lập phòng tuyến trên sông để chặn giặc',
      ], 2,
      'Hãy đối chiếu chiến thuật "tiên phát chế nhân" (chủ động đánh chặn trước năm 1075) của nhà Lý với chiến thuật "vườn không nhà trống" rút khỏi kinh thành của nhà Trần.',
      'Xem mục Nhà Lý, Nhà Trần và Chiến lược quân sự trong Bài học tham khảo để loại trừ các phương án sai bối cảnh.',
      'Lý Thường Kiệt chủ động đánh phủ đầu căn cứ hậu cần Tống (1075) rồi lập phòng tuyến sông Như Nguyệt (1077); còn trước kỵ binh Mông – Nguyên cực mạnh, nhà Trần rút khỏi Thăng Long thực hiện "vườn không nhà trống" kéo giãn và làm địch kiệt sức rồi tổng phản công quyết định.'
    ),
    tn(
      'lsvn_tt_nha_ho_that_bai_tn', 'thu_thach',
      'Hồ Quý Ly xây dựng thành Tây Đô kiên cố, chế tạo súng thần cơ và tiến hành nhiều cải cách lớn (tiền giấy, hạn điền, chữ Nôm), nhưng nhà Hồ vẫn thất bại nhanh chóng trước quân Minh (1406–1407). Câu nói của Hồ Nguyên Trừng "Thần không sợ đánh, chỉ sợ lòng dân không theo" chỉ ra nguyên nhân cốt lõi nào?',
      [
        'Súng thần cơ và thành Tây Đô thua xa vũ khí của quân Minh, nên quân sĩ không còn cách nào giữ được thành',
        'Nhà Hồ bỏ hết các cải cách ngay khi lên ngôi, nên nông dân và quý tộc đều thất vọng, không muốn ra trận',
        'Quân sĩ nhà Hồ quá ít vì triều đình chỉ trông vào viện binh nước ngoài, mà viện binh lại không đến như đã hẹn',
        'Cải cách gấp gáp, dân nghèo còn khổ và việc lập triều mới gây chia rẽ, nên nhà Hồ không tập hợp được toàn dân',
      ], 3,
      'Thành cao và vũ khí tốt chưa đủ để giữ nước nếu đánh mất yếu tố quyết định từng giúp nhà Trần ba lần chiến thắng: lòng dân.',
      'Đọc kỹ câu nói của Hồ Nguyên Trừng và mục Nhà Hồ trong Bài học tham khảo để phân tích nguyên nhân nhân – quả.',
      'Dù có thành Tây Đô và súng thần cơ, nhà Hồ thất bại vì chưa quy tụ được lòng dân (tác động của việc thay ngôi nhà Trần và cải cách gấp gáp chưa mang lại đồng thuận) lại quá thiên về phòng thủ thành luỹ thay vì chiến tranh nhân dân.'
    ),
    tn(
      'lsvn_tt_luat_hong_duc_tn', 'thu_thach',
      'Vì sao Bộ luật Hồng Đức (Quốc triều hình luật) thời vua Lê Thánh Tông được đánh giá là bộ luật tiến bộ bậc nhất trong lịch sử phong kiến Việt Nam?',
      [
        'Vì luật bảo vệ quyền thừa kế của phụ nữ, bảo vệ nghề nông và phạt nặng việc xâm phạm lãnh thổ',
        'Vì luật xoá bỏ sự phân biệt giữa vua quan và dân thường, mọi người cùng bầu người đứng đầu đất nước',
        'Vì luật chia đều ruộng đất cả nước cho nông dân và cấm quan lại, quý tộc giữ ruộng đất riêng cho mình',
        'Vì luật bỏ hết các hình phạt thân thể, thay bằng phạt tiền và lao động công ích với mọi loại tội',
      ], 0,
      'Hãy cân nhắc bối cảnh thế kỷ XV (chế độ phong kiến cực thịnh, chưa có bầu cử và vẫn còn phân biệt vua quan với dân thường) để loại trừ các phương án sai thời kỳ.',
      'Xem mục Nhà Lê sơ trong Bài học tham khảo về các nội dung đặc sắc của Bộ luật Hồng Đức.',
      'Bộ luật Hồng Đức vẫn là luật của nhà nước phong kiến nhưng nổi bật vượt thời đại ở tinh thần dân tộc (bảo vệ chặt cương vực lãnh thổ), bảo vệ nông nghiệp và đặc biệt bảo vệ quyền lợi hợp pháp của phụ nữ và người yếu thế.'
    ),

    // CAU BO SUNG theo chuong trinh lop 7 (cau_lich_su.js)
    ...CAU_LICH_SU.ls_viet_nam.map(tuCauLichSu),
  ],

  // ==================== 2. LICH SU THE GIOI ====================
  ls_the_gioi: [
    // CO BAN (5)
    nhapCoDinh(
      'lstg_nam_columbus_1492', 'co_ban',
      'Nhà hàng hải Christopher Columbus đã vượt Đại Tây Dương đặt chân tới châu Mỹ vào năm nào?',
      '1492', 'Năm 1492', 'nam', 'năm',
      'Đây là một trong những mốc phát kiến địa lý nổi tiếng nhất cuối thế kỷ XV.',
      'Xem mục Các cuộc phát kiến địa lý trong Bài học tham khảo (năm gồm 4 chữ số bắt đầu bằng 14..).',
      'Năm 1492, đoàn tàu của Christopher Columbus vượt Đại Tây Dương đến vùng đảo Caribe (châu Mỹ), mở ra thời kỳ giao lưu lớn giữa Cựu Thế giới và Tân Thế giới.'
    ),
    tn(
      'lstg_que_huong_phuc_hung_cb', 'co_ban',
      'Phong trào Văn hoá Phục hưng (thế kỷ XIV–XVII) khởi phát đầu tiên ở vùng đất nay thuộc nước nào của châu Âu?',
      [
        'Đức (Germany)',
        'Ý (Italy)',
        'Anh (England)',
        'Pháp (France)',
      ], 1,
      'Nơi này có các thành phố thương mại giàu có như Florence, Venice và từng là trung tâm đế chế La Mã cổ đại.',
      'Đây là quê hương của Leonardo da Vinci, Michelangelo và Galileo Galilei.',
      'Phong trào Văn hoá Phục hưng bắt đầu từ bán đảo Ý (Italy) — nơi kinh tế thành thị phát triển sớm và lưu giữ nhiều di sản văn hoá Hy Lạp – La Mã cổ đại.'
    ),
    tn(
      'lstg_tu_dai_phat_minh_cb', 'co_ban',
      'Nhóm nào sau đây là "Tứ đại phát minh" nổi tiếng của văn minh Trung Quốc cổ – trung đại đã tác động mạnh mẽ tới toàn thế giới?',
      [
        'Máy hơi nước, la bàn, kính hiển vi và thuốc súng',
        'Kỹ thuật làm giấy, đồng hồ quả lắc, la bàn, kính lúp',
        'Kỹ thuật làm giấy, in ấn, la bàn và thuốc súng',
        'Kính thiên văn, kỹ thuật in ấn, la bàn, thuốc súng',
      ], 2,
      'Các phát minh này ra đời từ thời cổ – trung đại và góp phần quan trọng vào lưu trữ tri thức và hàng hải.',
      'Hãy đối chiếu mục Văn minh phương Đông trong Bài học tham khảo — loại nhóm nào có lẫn phát minh ra đời ở châu Âu (máy hơi nước, kính thiên văn, đồng hồ quả lắc).',
      'Tứ đại phát minh của Trung Quốc gồm: kỹ thuật làm giấy, nghề in, la bàn và thuốc súng — những phát minh này lan sang châu Âu và thúc đẩy mạnh mẽ Phục hưng cũng như phát kiến địa lý.'
    ),
    tn(
      'lstg_james_watt_cb', 'co_ban',
      'Năm 1784, James Watt hoàn thiện loại máy nào, tạo bước ngoặt cho cuộc Cách mạng công nghiệp ở nước Anh?',
      [
        'Máy phát điện',
        'Bóng đèn điện',
        'Máy kéo sợi Jenny',
        'Máy hơi nước',
      ], 3,
      'Thiết bị này dùng sức nóng đun sôi nước tạo áp suất hơi để vận hành máy móc trong nhà máy, tàu thuỷ và đầu máy xe lửa.',
      'Tên loại máy này gắn liền với nguồn năng lượng từ hơi nước sôi.',
      'James Watt hoàn thiện máy hơi nước (1784), giúp nhà máy không còn phụ thuộc vào sức nước gần sông suối, mở ra kỷ nguyên sản xuất cơ khí hiện đại.'
    ),
    tn(
      'lstg_gutenberg_may_in_cb', 'co_ban',
      'Johannes Gutenberg (người Đức) nổi tiếng nhờ đã đưa phát minh nào vào sử dụng ở châu Âu vào giữa thế kỷ XV?',
      [
        'Máy in chữ rời bằng kim loại',
        'Kính thiên văn để ngắm các vì sao',
        'Kỹ thuật làm giấy từ vỏ cây',
        'Đồng hồ quả lắc chạy chính xác',
      ], 0,
      'Phát minh này làm giảm mạnh giá sách và giúp tri thức lan truyền nhanh khắp châu Âu thời Phục hưng.',
      'Xem mục Phong trào Văn hoá Phục hưng trong Bài học tham khảo về phát minh của Gutenberg.',
      'Johannes Gutenberg sáng chế máy in chữ rời kim loại giúp in sách nhanh, rẻ và chính xác, đóng vai trò như một "cuộc cách mạng thông tin" thời Phục hưng.'
    ),

    // VAN DUNG (5)
    tn(
      'lstg_magellan_vong_quanh_vd', 'van_dung',
      'Chuyến hải trình của đoàn thám hiểm do Ferdinand Magellan khởi xướng (1519–1522) đã chứng minh trực tiếp điều quan trọng nào về địa lý?',
      [
        'Trái Đất quay quanh Mặt Trời chứ không đứng yên một chỗ',
        'Trái Đất có dạng hình cầu và các đại dương thông với nhau',
        'Châu Mỹ và châu Á thật ra nối liền với nhau bằng đất liền',
        'Ấn Độ nằm ngay phía tây châu Âu, chỉ cách một biển nhỏ',
      ], 1,
      'Đoàn tàu xuất phát từ Tây Ban Nha đi về hướng Tây nhưng cuối cùng chiếc tàu Victoria lại trở về châu Âu từ hướng Đông.',
      'Đi mãi về một hướng mà quay lại đúng điểm xuất phát là bằng chứng thực nghiệm rõ ràng nhất về hình dạng Trái Đất.',
      'Đoàn thám hiểm Magellan (1519–1522) là đoàn đầu tiên đi vòng quanh thế giới bằng đường biển, chứng minh thực tế rằng Trái Đất hình cầu.'
    ),
    tn(
      'lstg_galileo_nhat_tam_vd', 'van_dung',
      'Nhà khoa học Galileo Galilei thời Phục hưng đã dùng kính thiên văn quan sát bầu trời và ủng hộ học thuyết nào của Copernicus (trái ngược với quan niệm cũ thời Trung đại)?',
      [
        'Thuyết Địa tâm: Mặt Trời và các hành tinh quay quanh Trái Đất',
        'Thuyết Vạn vật hấp dẫn: mọi vật có khối lượng đều hút lẫn nhau',
        'Thuyết Nhật tâm: Trái Đất và các hành tinh quay quanh Mặt Trời',
        'Thuyết Vụ Nổ Lớn: vũ trụ giãn nở ra từ một điểm rất nóng và đặc',
      ], 2,
      'Từ "Nhật" nghĩa là Mặt Trời, "Tâm" nghĩa là trung tâm.',
      'Copernicus và Galileo đã chỉ ra vật thể nào mới thực sự nằm ở trung tâm Hệ Mặt Trời.',
      'Copernicus đề xuất và Galileo dùng kính thiên văn củng cố thuyết Nhật tâm — khẳng định Trái Đất và các hành tinh quay quanh Mặt Trời.'
    ),
    tn(
      'lstg_con_duong_to_lua_vd', 'van_dung',
      'Tuyến đường giao thương lịch sử nổi tiếng nào đã kết nối văn minh phương Đông (Trung Quốc, Ấn Độ) với Trung Á, Ả Rập và châu Âu suốt nhiều thế kỷ?',
      [
        'Con đường Hổ phách',
        'Con đường Muối qua sa mạc Sahara',
        'Con đường Hương liệu Ả Rập',
        'Con đường Tơ lụa',
      ], 3,
      'Tên tuyến đường gắn liền với mặt hàng xa xỉ nổi tiếng bậc nhất của Trung Quốc cổ đại.',
      'Không chỉ vận chuyển hàng hoá, tuyến đường này còn truyền bá giấy, la bàn, gia vị và tri thức giữa Á và Âu.',
      'Con đường Tơ lụa là mạng lưới giao thương nối liền Đông Á với Trung Á, Trung Đông và châu Âu, đóng vai trò cầu nối kinh tế và giao lưu văn minh Á – Âu.'
    ),
    tn(
      'lstg_vasco_da_gama_vd', 'van_dung',
      'Nhà hàng hải Bồ Đào Nha nào đã dẫn đầu đoàn tàu vòng qua mũi Hảo Vọng (phía nam châu Phi) để tới được Ấn Độ bằng đường biển vào năm 1498?',
      [
        'Vasco da Gama',
        'Bartolomeu Dias',
        'Marco Polo',
        'Magellan',
      ], 0,
      'Khác với Columbus đi về hướng Tây, ông đi về hướng Đông Nam men theo bờ biển châu Phi.',
      'Xem mục Các cuộc phát kiến địa lý trong Bài học tham khảo về mốc năm 1498.',
      'Năm 1498, Vasco da Gama vòng qua mũi Hảo Vọng cập bến Calicut (Ấn Độ), mở ra tuyến đường biển trực tiếp từ châu Âu sang châu Á.'
    ),
    tn(
      'lstg_so_0_an_do_vd', 'van_dung',
      'Thành tựu toán học cực kỳ quan trọng nào của cư dân Ấn Độ cổ đại (sau được người Ả Rập truyền sang châu Âu) đang được cả thế giới dùng hằng ngày?',
      [
        'Hệ chữ số La Mã dùng các chữ I, V, X, L, C',
        'Hệ chữ số từ 0 đến 9, trong đó có chữ số 0',
        'Hệ đếm cơ số 60 dùng để chia giờ, phút, giây',
        'Hệ nhị phân chỉ dùng chữ số 0 và chữ số 1',
      ], 1,
      'Nếu không có chữ số đặc biệt này, việc viết các số hàng chục, trăm, nghìn và đặt tính cộng trừ nhân chia sẽ vô cùng khó khăn.',
      'Xem mục Văn minh phương Đông trong Bài học tham khảo về đóng góp toán học của Ấn Độ.',
      'Người Ấn Độ cổ đại phát minh hệ chữ số thập phân với chữ số 0, sau đó qua các học giả Ả Rập lan sang châu Âu và trở thành hệ chữ số phổ biến toàn cầu.'
    ),

    // NANG CAO (5)
    tn(
      'lstg_lien_he_la_ban_phat_kien_nc', 'nang_cao',
      'Những yếu tố nào kết hợp với nhau đã tạo điều kiện cho các cuộc phát kiến địa lý thế kỷ XV–XVI diễn ra thành công?',
      [
        'Nhu cầu tìm nơi bán hàng công nghiệp, cùng với tàu chạy bằng hơi nước và đường dây điện báo vượt biển',
        'Nhu cầu mang sách in đi bán, cùng với việc các nước châu Á mở cửa và mời tàu châu Âu đến buôn bán tự do',
        'Nhu cầu tìm đường biển sang phương Đông buôn bán, cùng với la bàn, hải đồ và tàu buồm đi biển xa tốt hơn',
        'Nhu cầu bớt đi đường biển, vì đường bộ sang phương Đông đã an toàn hơn và hầu như không bị đánh thuế nữa',
      ], 2,
      'Hãy tách hai vế: (1) Động lực kinh tế (vì sao phải ra khơi?) và (2) Điều kiện khoa học – kỹ thuật (nhờ đâu đi biển xa được?).',
      'Máy hơi nước mãi thế kỷ XVIII mới ra đời, nên loại trừ đáp án có tàu chạy bằng hơi nước; còn đường bộ sang phương Đông lúc đó bị tắc nghẽn và đánh thuế rất nặng.',
      'Phát kiến địa lý bùng nổ nhờ động lực kinh tế (tìm đường biển sang Ấn Độ khi đường bộ bị cản trở) cộng với điều kiện kỹ thuật mới (la bàn định hướng, tàu buồm caravel, hải đồ chính xác hơn).'
    ),
    tn(
      'lstg_hai_mat_phat_kien_nc', 'nang_cao',
      'Nhận xét nào sau đây đánh giá KHÁCH QUAN và ĐẦY ĐỦ nhất về hệ quả lịch sử của các cuộc phát kiến địa lý thế kỷ XV–XVI?',
      [
        'Giúp các châu lục giao lưu và cùng có lợi như nhau, nhờ đó đời sống cư dân bản địa châu Mỹ được cải thiện',
        'Làm giàu cho Tây Ban Nha và Bồ Đào Nha, còn đời sống ở các châu lục khác thì gần như không có gì thay đổi',
        'Gây ra chiến tranh và buôn bán nô lệ, còn việc trao đổi hàng hoá, cây trồng giữa các châu lục bị gián đoạn',
        'Mở rộng giao lưu kinh tế, văn hoá giữa các châu lục, nhưng cũng mở đầu việc chiếm thuộc địa, buôn bán nô lệ',
      ], 3,
      'Trong sử học, các biến cố lớn thường có đồng thời mặt tích cực (giao lưu, khoa học) và mặt tiêu cực (chiếm đoạt, bóc lột).',
      'Hãy xem mục Hệ quả hai mặt của phát kiến địa lý trong Bài học tham khảo.',
      'Phát kiến địa lý thúc đẩy thị trường thế giới, giao lưu cây trồng và tri thức địa lý, nhưng mặt trái là châm ngòi cho chủ nghĩa thực dân, tàn sát cư dân bản địa châu Mỹ và buôn bán nô lệ châu Phi.'
    ),
    tn(
      'lstg_vi_sao_cmcn_o_anh_nc', 'nang_cao',
      'Vì sao Cách mạng công nghiệp cuối thế kỷ XVIII lại khởi phát đầu tiên ở nước Anh chứ không phải ở các nước phong kiến nông nghiệp khác?',
      [
        'Anh có vốn lớn nhờ buôn bán, nhiều lao động làm thuê, sẵn than, sắt và khuyến khích phát minh',
        'Anh có diện tích và dân số lớn nhất châu Âu nên cần nhiều nhà máy để làm đủ hàng hoá cho người dân',
        'Anh đứng ngoài việc buôn bán đường biển nên dồn được hết tiền bạc và sức người vào nghề dệt vải',
        'Anh học cách làm máy hơi nước từ Pháp và Đức, là những nước đã công nghiệp hoá từ trước Anh khá lâu',
      ], 0,
      'Để mở nhà máy và chế tạo máy móc hàng loạt, một quốc gia cần hội tụ 4 yếu tố: vốn, nhân công, tài nguyên (than/sắt) và phát minh kỹ thuật.',
      'Loại trừ các dữ kiện sai lịch sử (diện tích Anh không lớn, Anh rất mạnh về thương mại biển, máy hơi nước là phát minh mới thế kỷ XVIII).',
      'Nước Anh hội tụ đủ điều kiện tiên quyết: tích luỹ tư bản (vốn), nguồn lao động làm thuê, mỏ than và quặng sắt phong phú cùng truyền thống sáng chế kỹ thuật.'
    ),
    tn(
      'lstg_tinh_than_nhan_van_nc', 'nang_cao',
      'Điểm cốt lõi của tinh thần "Nhân văn" trong Phong trào Văn hoá Phục hưng là gì?',
      [
        'Đề cao thần thánh và đời sống sau khi chết, coi cuộc sống trần thế chỉ là tạm bợ, nhỏ bé',
        'Đề cao con người, trí tuệ, tự do sáng tạo, khuyến khích tìm hiểu tự nhiên bằng khoa học',
        'Đề cao vua chúa và quý tộc, cho rằng nghệ thuật và khoa học chỉ nên phục vụ giới cầm quyền',
        'Đề cao máy móc và sản xuất lớn, coi trọng số lượng hàng hoá hơn là trí tuệ của con người',
      ], 1,
      'Chữ "Nhân" nghĩa là con người — Phục hưng đặt con người và khả năng tư duy khoa học vào vị trí trung tâm.',
      'Nhớ lại hình tượng Leonardo da Vinci (vừa vẽ tranh vừa nghiên cứu giải phẫu, cơ khí) và Galileo (dùng thực nghiệm và kính thiên văn).',
      'Chủ nghĩa Nhân văn thời Phục hưng giải phóng tư tưởng khỏi sự ràng buộc khắc nghiệt thời Trung đại, đề cao giá trị con người, vẻ đẹp cuộc sống và khoa học thực nghiệm.'
    ),
    tn(
      'lstg_tac_dong_may_in_nc', 'nang_cao',
      'Vì sao phát minh máy in chữ rời của Gutenberg lại thường được các nhà sử học ví như "Internet của thế kỷ XV"?',
      [
        'Vì máy in giúp người ở hai nơi xa nhau trao đổi thư từ với nhau gần như ngay lập tức',
        'Vì sách in có nhiều tranh ảnh, nhờ đó người chưa biết chữ cũng đọc hiểu được hết sách',
        'Vì sách rẻ và nhiều hơn hẳn, nhờ đó tri thức và tư tưởng mới đến được với nhiều người',
        'Vì máy in giúp vua chúa kiểm soát được nội dung mọi cuốn sách trước khi phát hành',
      ], 2,
      'Trước khi có máy in, mỗi cuốn sách phải chép tay mất nhiều tháng nên cực đắt và chỉ rất ít người được tiếp cận.',
      'Điểm giống nhau giữa máy in thế kỷ XV và Internet ngày nay nằm ở tốc độ và chi phí lan toả tri thức tới số đông.',
      'Máy in chữ rời giảm giá sách đi hàng chục lần và tăng tốc độ phổ biến kiến thức, thúc đẩy giáo dục, Phục hưng và cuộc cách mạng khoa học ở châu Âu.'
    ),

    // THU THACH (5: 2 sinh dong + 3 trac nghiem phan tich sau)
    {
      id: 'lstg_tt_khoang_cach_su_kien', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { sk1: 'chuyến đi đầu tiên của Columbus tới châu Mỹ', n1: 1492, sk2: 'khi Vasco da Gama cập bến Ấn Độ', n2: 1498 },
          { sk1: 'chuyến đi đầu tiên của Columbus tới châu Mỹ', n1: 1492, sk2: 'khi đoàn Magellan hoàn thành hành trình vòng quanh Trái Đất', n2: 1522 },
          { sk1: 'khi Vasco da Gama tới Ấn Độ', n1: 1498, sk2: 'khi James Watt hoàn thiện máy hơi nước (năm 1784)', n2: 1784 },
          { sk1: 'chuyến đi đầu tiên của Columbus tới châu Mỹ', n1: 1492, sk2: 'khi James Watt hoàn thiện máy hơi nước (năm 1784)', n2: 1784 },
          { sk1: 'khi đoàn thám hiểm Magellan khởi hành vòng quanh Trái Đất', n1: 1519, sk2: 'khi James Watt hoàn thiện máy hơi nước (năm 1784)', n2: 1784 },
        ]);
        const hieu = bo.n2 - bo.n1;
        return {
          kieu: 'nhap',
          de_bai: `Tính khoảng cách thời gian (bao nhiêu năm) từ ${bo.sk1} đến ${bo.sk2}?`,
          dap_an: String(hieu), dap_an_hien_thi: `${hieu} năm`, kieu_dap_an: 'so', don_vi: 'năm',
          goi_y_1: 'Tra chính xác năm xảy ra từng sự kiện trong Bài học tham khảo, rồi lấy mốc năm sau trừ mốc năm trước.',
          goi_y_2: `Sự kiện 1 diễn ra năm ${bo.n1}, sự kiện 2 diễn ra năm ${bo.n2}. Thực hiện phép tính ${bo.n2} − ${bo.n1}.`,
          loi_giai: `• ${bo.sk1}: năm ${bo.n1}.\n• ${bo.sk2}: năm ${bo.n2}.\nKhoảng cách thời gian: ${bo.n2} − ${bo.n1} = ${hieu} (năm).`,
        };
      },
    },
    {
      id: 'lstg_tt_doi_the_ky_su_kien', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const sk = chon(rng, [
          { ten: 'Christopher Columbus vượt Đại Tây Dương đặt chân tới châu Mỹ', nam: 1492, tk: 15 },
          { ten: 'Vasco da Gama vòng qua phía nam châu Phi tới Ấn Độ', nam: 1498, tk: 15 },
          { ten: 'Đoàn thám hiểm Magellan hoàn tất chuyến đi vòng quanh Trái Đất', nam: 1522, tk: 16 },
          { ten: 'James Watt hoàn thiện máy hơi nước tạo bước ngoặt Cách mạng công nghiệp', nam: 1784, tk: 18 },
        ]);
        return {
          kieu: 'nhap',
          de_bai: `Sự kiện "${sk.ten}" diễn ra vào thế kỷ thứ mấy (nhập số Ả Rập, ví dụ: 15, 16, 18)?`,
          dap_an: String(sk.tk), dap_an_hien_thi: `Thế kỷ ${sk.tk}`, kieu_dap_an: 'so', don_vi: 'thế kỷ',
          goi_y_1: 'Xác định năm của sự kiện từ Bài học tham khảo, sau đó áp dụng quy tắc đổi năm sang thế kỷ (lấy 2 chữ số đầu + 1 với năm không tròn trăm).',
          goi_y_2: `Sự kiện xảy ra năm ${sk.nam}. Ta có ${Math.floor(sk.nam / 100)} + 1 = ${sk.tk}.`,
          loi_giai: `Sự kiện diễn ra vào năm ${sk.nam}, thuộc thế kỷ ${sk.tk} (vì ${Math.floor(sk.nam / 100)} + 1 = ${sk.tk}).`,
        };
      },
    },
    tn(
      'lstg_tt_day_chuyen_phuc_hung_phat_kien_tn', 'thu_thach',
      'Xét mối liên hệ nhân – quả giữa văn minh phương Đông, Văn hoá Phục hưng và các cuộc Phát kiến địa lý thế kỷ XV–XVI, chuỗi logic nào sau đây là CHÍNH XÁC nhất?',
      [
        'Các chuyến vượt đại dương đem la bàn từ châu Mỹ về châu Âu, từ đó mới có phong trào Phục hưng và những bản đồ đầu tiên',
        'Phong trào Phục hưng phát minh ra la bàn và thuốc súng, sau đó các nhà thám hiểm mang hai phát minh này sang dạy người Trung Quốc',
        'Máy hơi nước ra đời thời Phục hưng giúp tàu không còn phụ thuộc vào gió, nhờ vậy Columbus và Magellan vượt được đại dương',
        'La bàn từ phương Đông cùng tiến bộ thời Phục hưng về bản đồ, thiên văn, đóng tàu đã giúp các chuyến đi vượt đại dương',
      ], 3,
      'Kiểm tra kỹ trình tự thời gian (thế kỷ XV–XVI vs cuối thế kỷ XVIII) và chiều lan truyền phát minh từ phương Đông sang Tây Âu.',
      'Xem các mục Văn minh phương Đông, Phục hưng và Phát kiến địa lý trong Bài học tham khảo.',
      'La bàn (từ Trung Quốc truyền sang châu Âu qua thương nhân Ả Rập) cùng tiến bộ khoa học thời Phục hưng (thiên văn, bản đồ, tàu caravel) là điều kiện kỹ thuật trực tiếp giúp châu Âu thực hiện các cuộc phát kiến địa lý thế kỷ XV–XVI (còn máy hơi nước mãi năm 1784 mới hoàn thiện).'
    ),
    tn(
      'lstg_tt_vi_sao_anh_cmcn_tn', 'thu_thach',
      'Vì sao Cách mạng công nghiệp cuối thế kỷ XVIII lại khởi phát đầu tiên ở NƯỚC ANH chứ không phải các cường quốc châu Âu khác lúc bấy giờ?',
      [
        'Vì Anh có cách mạng tư sản sớm, vốn lớn, nhiều lao động tự do, sẵn mỏ than và quặng sắt gần đường thuỷ',
        'Vì Anh giữ chế độ phong kiến lâu nhất, nông dân gắn chặt với ruộng đất nên giá lương thực và nhân công rẻ',
        'Vì Anh rộng nhất châu Âu, nguồn thu từ nông nghiệp lớn nên nhà vua có đủ tiền để tự mình xây các nhà máy',
        'Vì Anh không có mỏ than và quặng sắt, nên các xưởng buộc phải chế tạo máy móc để tiết kiệm nguyên liệu nhập về',
      ], 0,
      'Một cuộc cách mạng kinh tế – kỹ thuật lớn đòi hỏi đủ cả 4 yếu tố: thể chế, vốn (tư bản), lao động và tài nguyên/kỹ thuật.',
      'Xem mục Cách mạng công nghiệp trong Bài học tham khảo để đối chiếu các điều kiện hội tụ ở nước Anh.',
      'Nước Anh khởi phát Cách mạng công nghiệp sớm nhất vì hội tụ đồng thời thể chế tư sản sớm, vốn tích luỹ lớn, nguồn lao động tự do (sau phong trào rào đất) và tài nguyên than đá – quặng sắt phong phú thuận tiện vận chuyển.'
    ),
    tn(
      'lstg_tt_hai_mat_trao_doi_columbus_tn', 'thu_thach',
      'Khi đánh giá khách quan về các cuộc Phát kiến địa lý và "Trao đổi Columbus" (thế kỷ XV–XVI), nhận định nào phản ánh ĐẦY ĐỦ cả hai mặt tích cực và tiêu cực?',
      [
        'Nhiều cây trồng mới lan khắp thế giới giúp tăng lương thực, đồng thời cư dân bản địa châu Mỹ giữ được đất đai và ngày càng đông',
        'Nhiều cây trồng mới lan khắp thế giới giúp tăng lương thực, nhưng cư dân bản địa châu Mỹ bị tàn phá và nạn buôn nô lệ phát triển',
        'Buôn bán đường biển bị thu hẹp làm châu Âu nghèo đi, nhưng nhờ vậy các nền văn minh bản địa châu Mỹ có thời gian phát triển mạnh',
        'Cây trồng và vật nuôi hầu như không được trao đổi, tác động chủ yếu là vàng bạc từ châu Á chảy sang châu Mỹ và châu Phi',
      ], 1,
      'Tư duy sử học luôn nhìn nhận sự kiện lớn một cách đa chiều: vừa thấy bước tiến giao lưu kinh tế – nông nghiệp, vừa thấy mặt tối của chủ nghĩa thực dân.',
      'Xem mục Hệ quả của phát kiến địa lý và Trao đổi Columbus trong Bài học tham khảo.',
      'Phát kiến địa lý và Trao đổi Columbus mở rộng thương mại thế giới, lan truyền nhiều cây trồng mới nuôi sống hàng trăm triệu người, nhưng mặt tối là chinh phục thuộc địa, dịch bệnh tàn phá cư dân bản địa châu Mỹ và buôn bán nô lệ châu Phi.'
    ),

    // CAU BO SUNG theo chuong trinh lop 7 (cau_lich_su.js)
    ...CAU_LICH_SU.ls_the_gioi.map(tuCauLichSu),
  ],

  // ==================== 3. KHOA HOC: VAT LY & HOA HOC LOP 7 (18 mau, 8 bo sinh dong) ====================
  kh_vat_ly_hoa: [
    // CO BAN (6: 2 sinh dong + 4 trac nghiem)
    {
      id: 'kh_tinh_toc_do_cb', do_kho: 'co_ban', kieu: 'nhap',
      sinh(rng) {
        const laKmH = rng() < 0.6;
        if (laKmH) {
          const v = chon(rng, [12, 15, 18, 20, 30, 40, 45, 50, 60]);
          const t = chon(rng, [2, 3, 4, 5]);
          const s = v * t;
          return {
            kieu: 'nhap',
            de_bai: `Một người đi xe đạp (hoặc ô tô) đi hết quãng đường ${s} km trong thời gian ${t} giờ với tốc độ không đổi. Tính tốc độ của xe theo đơn vị km/h.`,
            dap_an: String(v), dap_an_hien_thi: `${v} km/h`, kieu_dap_an: 'so', don_vi: 'km/h',
            goi_y_1: 'Áp dụng công thức tính tốc độ: v = s / t (quãng đường chia cho thời gian).',
            goi_y_2: `Lấy quãng đường ${s} km chia cho thời gian ${t} giờ.`,
            loi_giai: `Tốc độ của xe là:\nv = s / t = ${s} / ${t} = ${v} (km/h).`,
          };
        }
        const v = chon(rng, [4, 5, 6, 8, 10, 12, 15]);
        const t = chon(rng, [5, 10, 12, 15, 20]);
        const s = v * t;
        return {
          kieu: 'nhap',
          de_bai: `Một vận động viên chạy được quãng đường ${s} m trong thời gian ${t} giây. Tính tốc độ chạy trung bình của vận động viên theo đơn vị m/s.`,
          dap_an: String(v), dap_an_hien_thi: `${v} m/s`, kieu_dap_an: 'so', don_vi: 'm/s',
          goi_y_1: 'Áp dụng công thức tốc độ: v = s / t.',
          goi_y_2: `Lấy ${s} m chia cho ${t} giây.`,
          loi_giai: `Tốc độ chạy của vận động viên:\nv = s / t = ${s} / ${t} = ${v} (m/s).`,
        };
      },
    },
    {
      id: 'kh_tinh_quang_duong_cb', do_kho: 'co_ban', kieu: 'nhap',
      sinh(rng) {
        const v = chon(rng, [36, 40, 45, 50, 60, 70, 80]);
        const t = chon(rng, [1.5, 2, 2.5, 3, 4]);
        const s = v * t; // khong lam tron: 45 km/h trong 1,5 gio la 67,5 km
        return {
          kieu: 'nhap',
          de_bai: `Một tàu hoả chạy đều với tốc độ ${v} km/h trong thời gian ${fmtVN(t)} giờ. Tính quãng đường tàu đi được (đơn vị km).`,
          dap_an: String(s), dap_an_hien_thi: `${fmtVN(s)} km`, kieu_dap_an: 'so', don_vi: 'km',
          goi_y_1: 'Từ v = s / t suy ra công thức tính quãng đường: s = v · t.',
          goi_y_2: `Nhân tốc độ ${v} km/h với thời gian ${fmtVN(t)} giờ.`,
          loi_giai: `Quãng đường tàu đi được:\ns = v · t = ${v} · ${fmtVN(t)} = ${fmtVN(s)} (km).`,
        };
      },
    },
    tn(
      'kh_cau_tao_nguyen_tu_cb', 'co_ban',
      'Hạt nhân của nguyên tử được cấu tạo từ hai loại hạt cơ bản nào sau đây?',
      [
        'Electron (mang điện âm) và neutron (không mang điện)',
        'Electron (mang điện âm) và proton (mang điện dương)',
        'Proton (mang điện dương) và neutron (không mang điện)',
        'Electron (mang điện âm) và photon (hạt ánh sáng)',
      ], 2,
      'Nguyên tử có 2 phần: hạt nhân nằm ở tâm và lớp vỏ bao quanh bên ngoài (chứa electron).',
      'Hãy xem mục Nguyên tử trong Bài học tham khảo: hạt nào nằm ở lớp vỏ, hai hạt nào nằm trong hạt nhân?',
      'Hạt nhân nguyên tử gồm các hạt proton (điện tích +) và neutron (không mang điện); còn electron (điện tích −) chuyển động ở lớp vỏ xung quanh hạt nhân.'
    ),
    tn(
      'kh_moi_truong_truyen_am_cb', 'co_ban',
      'Âm thanh KHÔNG thể truyền được qua môi trường nào sau đây?',
      [
        'Chất khí (như không khí quanh ta)',
        'Chất lỏng (như nước trong bể bơi)',
        'Chất rắn (như mặt bàn gỗ)',
        'Chân không (như ngoài vũ trụ)',
      ], 3,
      'Âm thanh truyền đi nhờ sự lan truyền dao động từ hạt vật chất này sang hạt vật chất kế tiếp.',
      'Môi trường nào hoàn toàn không có các hạt vật chất (phân tử/nguyên tử) để truyền dao động?',
      'Âm thanh cần môi trường vật chất (rắn, lỏng, khí) để lan truyền; trong chân không không có các hạt vật chất nên âm thanh không truyền được (các phi hành gia ngoài vũ trụ phải liên lạc bằng sóng vô tuyến).'
    ),
    tn(
      'kh_tan_so_do_cao_cb', 'co_ban',
      'Khi gảy dây đàn, đại lượng nào quyết định âm phát ra nghe CAO (bổng) hay THẤP (trầm)?',
      [
        'Tần số dao động của dây',
        'Biên độ dao động của dây',
        'Màu sắc và độ bóng của dây',
        'Khoảng cách từ đàn tới tai',
      ], 0,
      'Vật dao động càng nhanh trong một giây thì âm phát ra càng cao/bổng.',
      'Hãy phân biệt: độ cao phụ thuộc vào số dao động trong 1 giây, còn độ to phụ thuộc vào biên độ dao động.',
      'Tần số dao động (số dao động thực hiện trong 1 giây, đơn vị Hz) quyết định độ cao của âm: tần số càng lớn thì âm càng bổng, tần số càng nhỏ thì âm càng trầm.'
    ),
    tn(
      'kh_nam_cham_hut_vat_cb', 'co_ban',
      'Vật liệu nào sau đây bị nam châm hút mạnh?',
      [
        'Dây đồng và thước kẻ bằng gỗ',
        'Đinh sắt và kẹp giấy bằng thép',
        'Lon nhôm và giấy nhôm gói kẹo',
        'Nhẫn vàng và thìa bằng bạc nguyên chất',
      ], 1,
      'Nam châm chỉ hút mạnh các vật liệu có từ tính (như sắt, thép, niken, coban).',
      'Không phải kim loại nào cũng bị nam châm hút: nhôm, đồng, vàng, bạc và cả gỗ đều không bị hút.',
      'Nam châm hút mạnh các vật làm từ vật liệu từ tính như sắt, thép, niken, coban; không hút gỗ, nhựa, thuỷ tinh, nhôm hay đồng.'
    ),

    // VAN DUNG (6: 3 sinh dong + 3 trac nghiem)
    {
      id: 'kh_doi_don_vi_toc_do_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const sangMs = rng() < 0.5;
        if (sangMs) {
          const ms = chon(rng, [5, 10, 15, 20, 25, 30, 35]);
          const kmh = Math.round(ms * 3.6);
          return {
            kieu: 'nhap',
            de_bai: `Một đoàn tàu cao tốc đang chạy với tốc độ ${kmh} km/h. Hãy đổi tốc độ này sang đơn vị m/s.`,
            dap_an: String(ms), dap_an_hien_thi: `${ms} m/s`, kieu_dap_an: 'so', don_vi: 'm/s',
            goi_y_1: 'Nhớ quy đổi chuẩn: 1 m/s = 3,6 km/h. Muốn đổi từ km/h sang m/s ta chia cho 3,6.',
            goi_y_2: `Tính ${kmh} : 3,6 (hoặc đổi ${kmh} km = ${kmh * 1000} m rồi chia cho 3600 giây).`,
            loi_giai: `Đổi từ km/h sang m/s ta chia cho 3,6:\n${kmh} km/h = ${kmh} : 3,6 = ${ms} (m/s).`,
          };
        }
        const ms = chon(rng, [5, 10, 15, 20, 25, 30]);
        const kmh = Math.round(ms * 3.6);
        return {
          kieu: 'nhap',
          de_bai: `Một con báo săn có thể đạt tốc độ ${ms} m/s khi đuổi mồi. Tốc độ đó tương đương bao nhiêu km/h?`,
          dap_an: String(kmh), dap_an_hien_thi: `${kmh} km/h`, kieu_dap_an: 'so', don_vi: 'km/h',
          goi_y_1: 'Muốn đổi từ m/s sang km/h ta nhân với 3,6.',
          goi_y_2: `Tính ${ms} · 3,6.`,
          loi_giai: `Đổi từ m/s sang km/h ta nhân với 3,6:\n${ms} m/s = ${ms} · 3,6 = ${kmh} (km/h).`,
        };
      },
    },
    {
      id: 'kh_phan_xa_guong_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const kieu = rng() < 0.5 ? 'mat_guong' : 'tia_toi_px';
        if (kieu === 'mat_guong') {
          const alpha = chon(rng, [20, 25, 30, 35, 40, 50, 55, 60]);
          const gocToi = 90 - alpha;
          return {
            kieu: 'nhap',
            de_bai: `Chiếu một tia sáng tới gương phẳng sao cho tia tới hợp với MẶT GƯƠNG một góc ${alpha}°. Tính số đo góc phản xạ i′ (đơn vị độ).`,
            dap_an: String(gocToi), dap_an_hien_thi: `${gocToi}°`, kieu_dap_an: 'goc', don_vi: '°',
            goi_y_1: 'Cẩn thận! Góc tới i là góc giữa tia tới và ĐƯỜNG PHÁP TUYẾN (vuông góc mặt gương 90°), không phải góc với mặt gương.',
            goi_y_2: `Tính góc tới i = 90° − ${alpha}°. Theo định luật phản xạ ánh sáng thì góc phản xạ i′ = i.`,
            loi_giai: `Vì đường pháp tuyến vuông góc với mặt gương (90°) nên góc tới:\ni = 90° − ${alpha}° = ${gocToi}°.\nTheo định luật phản xạ ánh sáng: i′ = i = ${gocToi}°.`,
          };
        }
        const i = chon(rng, [25, 30, 35, 40, 45, 50, 55, 60]);
        const tong = 2 * i;
        return {
          kieu: 'nhap',
          de_bai: `Chiếu một tia sáng tới gương phẳng với góc hợp bởi tia tới và tia phản xạ là ${tong}°. Tính số đo góc tới i (đơn vị độ).`,
          dap_an: String(i), dap_an_hien_thi: `${i}°`, kieu_dap_an: 'goc', don_vi: '°',
          goi_y_1: 'Góc hợp bởi tia tới và tia phản xạ bằng tổng góc tới i + góc phản xạ i′, mà i′ = i.',
          goi_y_2: `Chia ${tong}° cho 2 để tìm góc tới i.`,
          loi_giai: `Theo định luật phản xạ ánh sáng: i = i′.\nTa có i + i′ = ${tong}° ⇒ 2i = ${tong}° ⇒ i = ${i}°.`,
        };
      },
    },
    {
      id: 'kh_nguyen_tu_khoi_luong_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const dsNt = [
          { ten: 'Carbon (C)', p: 6, n: 6 },
          { ten: 'Nitrogen (N)', p: 7, n: 7 },
          { ten: 'Oxygen (O)', p: 8, n: 8 },
          { ten: 'Sodium / Natri (Na)', p: 11, n: 12 },
          { ten: 'Magnesium (Mg)', p: 12, n: 12 },
          { ten: 'Aluminium / Nhôm (Al)', p: 13, n: 14 },
          { ten: 'Phosphorus (P)', p: 15, n: 16 },
          { ten: 'Sulfur / Lưu huỳnh (S)', p: 16, n: 16 },
          { ten: 'Potassium / Kali (K)', p: 19, n: 20 },
          { ten: 'Calcium (Ca)', p: 20, n: 20 },
        ];
        const nt = chon(rng, dsNt);
        const A = nt.p + nt.n;
        const hoiA = rng() < 0.5;
        if (hoiA) {
          return {
            kieu: 'nhap',
            de_bai: `Nguyên tử nguyên tố ${nt.ten} có ${nt.p} electron ở lớp vỏ và ${nt.n} neutron trong hạt nhân. Tính khối lượng nguyên tử gần đúng (theo đơn vị amu).`,
            dap_an: String(A), dap_an_hien_thi: `${A} amu`, kieu_dap_an: 'so', don_vi: 'amu',
            goi_y_1: 'Nguyên tử trung hoà điện nên số proton bằng số electron; khối lượng nguyên tử xấp xỉ tổng số proton + số neutron.',
            goi_y_2: `Số proton = ${nt.p}, số neutron = ${nt.n} ⇒ lấy ${nt.p} + ${nt.n}.`,
            loi_giai: `Vì nguyên tử trung hoà điện nên số proton p = số electron e = ${nt.p}.\nKhối lượng nguyên tử xấp xỉ: A ≈ p + n = ${nt.p} + ${nt.n} = ${A} (amu).`,
          };
        }
        return {
          kieu: 'nhap',
          de_bai: `Nguyên tử nguyên tố ${nt.ten} có khối lượng nguyên tử là ${A} amu và có ${nt.p} proton trong hạt nhân. Hỏi trong hạt nhân có bao nhiêu hạt neutron?`,
          dap_an: String(nt.n), dap_an_hien_thi: `${nt.n} hạt`, kieu_dap_an: 'so', don_vi: 'hạt',
          goi_y_1: 'Khối lượng nguyên tử (amu) xấp xỉ tổng số proton và số neutron (khối lượng electron rất nhỏ nên bỏ qua).',
          goi_y_2: `Lấy khối lượng nguyên tử ${A} trừ đi số proton ${nt.p}.`,
          loi_giai: `Ta có A ≈ p + n ⇒ số hạt neutron là:\nn = ${A} − ${nt.p} = ${nt.n} (hạt).`,
        };
      },
    },
    tn(
      'kh_bang_tuan_hoan_vd', 'van_dung',
      'Trong Bảng tuần hoàn các nguyên tố hoá học hiện đại, các nguyên tố được sắp xếp theo nguyên tắc chính nào?',
      [
        'Tăng dần theo khối lượng riêng của đơn chất',
        'Theo thứ tự năm con người tìm ra nguyên tố',
        'Tăng dần theo điện tích hạt nhân (số proton)',
        'Theo thứ tự bảng chữ cái của kí hiệu hoá học',
      ], 2,
      'Mỗi ô nguyên tố có một số hiệu nguyên tử Z chính bằng số proton trong hạt nhân.',
      'Xem mục Nguyên tử & Bảng tuần hoàn trong Bài học tham khảo.',
      'Bảng tuần hoàn hiện đại sắp xếp các nguyên tố theo chiều tăng dần của điện tích hạt nhân (số hiệu nguyên tử Z = số proton), đồng thời xếp cùng chu kì theo số lớp electron và cùng nhóm theo tính chất tương tự.'
    ),
    tn(
      'kh_nam_cham_dien_vd', 'van_dung',
      'Cách nào sau đây giúp làm TĂNG lực từ của một nam châm điện?',
      [
        'Giữ nguyên dòng điện nhưng thay lõi sắt non bằng lõi nhôm cùng cỡ',
        'Đổi chiều dòng điện chạy qua cuộn dây bằng cách đảo hai cực của pin',
        'Rút lõi sắt non ra để lòng cuộn dây rỗng, từ trường dễ đi qua',
        'Tăng cường độ dòng điện hoặc tăng số vòng dây quấn quanh lõi sắt',
      ], 3,
      'Từ trường của nam châm điện sinh ra bởi dòng điện chạy trong cuộn dây quấn quanh lõi sắt non.',
      'Càng nhiều vòng dây và dòng điện càng mạnh thì lực từ càng lớn.',
      'Để tăng lực từ của nam châm điện, ta tăng cường độ dòng điện qua cuộn dây, tăng số vòng dây hoặc dùng lõi sắt non thích hợp.'
    ),
    tn(
      'kh_lien_ket_hoa_hoc_vd', 'van_dung',
      'Phân tử muối ăn (NaCl) hình thành khi nguyên tử kim loại Na nhường 1 electron cho nguyên tử phi kim Cl tạo hai ion trái dấu hút nhau. Đây là loại liên kết hoá học nào?',
      [
        'Liên kết ion',
        'Liên kết hydrogen',
        'Liên kết kim loại',
        'Liên kết cộng hoá trị',
      ], 0,
      'Liên kết hình thành do lực hút tĩnh điện giữa ion dương và ion âm.',
      'Phân biệt trong Bài học tham khảo: dùng chung electron là cộng hoá trị; nhường–nhận electron tạo ion trái dấu hút nhau là liên kết gì?',
      'Muối ăn (NaCl) được tạo bởi lực hút tĩnh điện giữa ion dương Na⁺ và ion âm Cl⁻, gọi là liên kết ion.'
    ),

    // NANG CAO (6: 3 sinh dong + 3 trac nghiem)
    {
      id: 'kh_toc_do_trung_binh_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { s1: 60, t1: 2, s2: 90, t2: 3, vtb: 30 },
          { s1: 40, t1: 1, s2: 110, t2: 2, vtb: 50 },
          { s1: 30, t1: 1, s2: 90, t2: 2, vtb: 40 },
          { s1: 50, t1: 1, s2: 150, t2: 3, vtb: 50 },
          { s1: 45, t1: 1, s2: 135, t2: 3, vtb: 45 },
          { s1: 80, t1: 2, s2: 100, t2: 1, vtb: 60 },
          { s1: 36, t1: 1, s2: 108, t2: 2, vtb: 48 },
        ]);
        return {
          kieu: 'nhap',
          de_bai: `Một ô tô đi chặng đầu dài ${bo.s1} km trong ${bo.t1} giờ, rồi đi tiếp chặng sau dài ${bo.s2} km trong ${bo.t2} giờ. Tính tốc độ trung bình của ô tô trên CẢ hai chặng (đơn vị km/h).`,
          dap_an: String(bo.vtb), dap_an_hien_thi: `${bo.vtb} km/h`, kieu_dap_an: 'so', don_vi: 'km/h',
          goi_y_1: 'Cẩn thận bẫy! Tốc độ trung bình trên cả hành trình = (Tổng quãng đường) / (Tổng thời gian), KHÔNG lấy trung bình cộng hai tốc độ.',
          goi_y_2: `Tổng quãng đường = ${bo.s1} + ${bo.s2} = ${bo.s1 + bo.s2} km; tổng thời gian = ${bo.t1} + ${bo.t2} = ${bo.t1 + bo.t2} giờ. Chia hai số đó cho nhau.`,
          loi_giai: `Tổng quãng đường: s = ${bo.s1} + ${bo.s2} = ${bo.s1 + bo.s2} (km).\nTổng thời gian: t = ${bo.t1} + ${bo.t2} = ${bo.t1 + bo.t2} (giờ).\nTốc độ trung bình: v_tb = ${bo.s1 + bo.s2} / ${bo.t1 + bo.t2} = ${bo.vtb} (km/h).`,
        };
      },
    },
    {
      id: 'kh_tong_hat_nguyen_tu_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const ds = [
          { ten: 'X', p: 11, n: 12 }, // tong=34, mang dien nhieu hon 10
          { ten: 'Y', p: 13, n: 14 }, // tong=40, mang dien nhieu hon 12
          { ten: 'Z', p: 15, n: 16 }, // tong=46, mang dien nhieu hon 14
          { ten: 'M', p: 17, n: 18 }, // tong=52, mang dien nhieu hon 16
          { ten: 'Q', p: 19, n: 20 }, // tong=58, mang dien nhieu hon 18
          { ten: 'R', p: 9, n: 10 },  // tong=28, mang dien nhieu hon 8
        ];
        const nt = chon(rng, ds);
        const tong = 2 * nt.p + nt.n;
        const hieu = 2 * nt.p - nt.n;
        return {
          kieu: 'nhap',
          de_bai: `Tổng số hạt cơ bản (proton, neutron, electron) trong một nguyên tử nguyên tố ${nt.ten} là ${tong}. Trong đó số hạt mang điện nhiều hơn số hạt không mang điện là ${hieu} hạt. Tìm số proton trong hạt nhân nguyên tử ${nt.ten}.`,
          dap_an: String(nt.p), dap_an_hien_thi: `${nt.p} proton`, kieu_dap_an: 'so', don_vi: 'proton',
          goi_y_1: 'Số hạt mang điện là (p + e) = 2p; số hạt không mang điện là n. Ta biết cả tổng (2p + n) và hiệu (2p − n)!',
          goi_y_2: `Tìm số hạt mang điện: 2p = (${tong} + ${hieu}) / 2 = ${(tong + hieu) / 2}. Sau đó chia cho 2 để tìm p.`,
          loi_giai: `Vì nguyên tử trung hoà điện nên p = e, số hạt mang điện là 2p.\nTa có: 2p + n = ${tong} và 2p − n = ${hieu}.\nCộng hai phương trình: 4p = ${tong} + ${hieu} = ${tong + hieu} ⇒ p = ${nt.p}.`,
        };
      },
    },
    {
      id: 'kh_phan_xa_thay_doi_goc_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const alpha = chon(rng, [25, 30, 35, 40, 50]);
        const gocToi = 90 - alpha;
        const gocGiua = 2 * gocToi;
        return {
          kieu: 'nhap',
          de_bai: `Một tia sáng chiếu tới gương phẳng hợp với mặt gương góc ${alpha}°. Tính góc hợp bởi tia tới và tia phản xạ (đơn vị độ).`,
          dap_an: String(gocGiua), dap_an_hien_thi: `${gocGiua}°`, kieu_dap_an: 'goc', don_vi: '°',
          goi_y_1: 'Tìm góc tới i trước bằng cách lấy 90° trừ góc hợp với mặt gương, sau đó nhân đôi vì góc giữa tia tới và tia phản xạ là i + i′ = 2i.',
          goi_y_2: `Góc tới i = 90° − ${alpha}° = ${gocToi}°. Góc cần tìm = 2 · ${gocToi}°.`,
          loi_giai: `Góc tới: i = 90° − ${alpha}° = ${gocToi}°.\nTheo định luật phản xạ ánh sáng: i′ = i = ${gocToi}°.\nGóc hợp bởi tia tới và tia phản xạ: i + i′ = ${gocToi}° + ${gocToi}° = ${gocGiua}°.`,
        };
      },
    },
    tn(
      'kh_toc_do_am_ran_long_khi_nc', 'nang_cao',
      'Khi áp tai xuống đường ray tàu hoả (chất rắn), người ta nghe thấy tiếng tàu từ rất xa sớm hơn khi nghe qua không khí. Giải thích khoa học nào đúng?',
      [
        'Đường ray bằng thép làm tần số âm tăng lên nên âm tới tai sớm hơn âm qua không khí',
        'Các hạt trong chất rắn ở sát nhau, liên kết chặt nên truyền âm nhanh hơn không khí',
        'Không khí làm âm đổi hướng nhiều lần nên âm phải đi một quãng đường dài gấp đôi',
        'Đường ray giữ cho âm to hơn, mà âm càng to thì truyền đi càng nhanh trong mọi chất',
      ], 1,
      'So sánh mật độ sắp xếp các hạt vật chất trong chất rắn, chất lỏng và chất khí.',
      'Tốc độ truyền âm: v_rắn > v_lỏng > v_khí (trong thép ~5.000 m/s, còn trong không khí chỉ ~340 m/s).',
      'Các phân tử/nguyên tử trong chất rắn nằm rất sát nhau và liên kết chặt nên truyền dao động âm nhanh hơn rất nhiều lần so với chất khí (không khí).'
    ),
    tn(
      'kh_tieng_vang_nc', 'nang_cao',
      'Vì sao khi nói to trong một căn phòng nhỏ đã treo rèm dày và trải thảm thì ta KHÔNG nghe thấy tiếng vang rõ như trong hang đá rộng?',
      [
        'Rèm và thảm phản xạ âm rất tốt, nên các âm phản xạ chồng lên nhau và tự mất trước khi đến tai',
        'Trong phòng nhỏ âm truyền chậm hơn trong hang, nên âm phản xạ tắt hẳn trước khi kịp quay lại',
        'Rèm và thảm hấp thụ âm, tường lại quá gần nên âm phản xạ đến tai gần như cùng lúc với âm trực tiếp',
        'Tường gạch không phản xạ âm như vách đá, nên âm đi xuyên qua tường chứ không quay lại trong phòng',
      ], 2,
      'Để nghe thấy tiếng vang, âm phản xạ cần đến tai chậm hơn âm trực tiếp ít nhất 1/15 giây và đủ mạnh.',
      'Hãy nghĩ đến cả hai yếu tố: khoảng cách tới mặt phản xạ và tính chất hấp thụ âm của bề mặt mềm xốp.',
      'Rèm vải và thảm có bề mặt mềm xốp giúp hấp thụ âm tốt (giảm âm phản xạ), đồng thời phòng nhỏ có khoảng cách tường ngắn nên âm phản xạ đến tai quá sớm để tách thành tiếng vang.'
    ),
    tn(
      'kh_lien_ket_cong_hoa_tri_nc', 'nang_cao',
      'Vì sao phân tử khí oxygen (O₂) và nước (H₂O) có liên kết cộng hoá trị chứ không phải liên kết ion?',
      [
        'Vì một nguyên tử nhường hẳn electron, tạo ra hai ion trái dấu hút nhau',
        'Vì oxygen là chất khí còn nước là chất lỏng ở nhiệt độ phòng bình thường',
        'Vì các electron chuyển động tự do giữa nhiều ion kim loại xếp thành mạng',
        'Vì các nguyên tử phi kim góp chung electron thành những cặp dùng chung',
      ], 3,
      'Hãy phân biệt cơ chế tạo liên kết giữa hai nguyên tử phi kim (dùng chung) với kim loại – phi kim (nhường – nhận).',
      'Xem mục Liên kết hoá học trong Bài học tham khảo.',
      'Trong H₂O và O₂, các nguyên tử đều là phi kim nên có xu hướng góp chung electron tạo thành các cặp electron dùng chung — đó là liên kết cộng hoá trị.'
    ),

    // THU THACH (5 bo sinh so dong nhieu buoc!)
    {
      id: 'kh_tt_hai_xe_gap_duoi', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        if (rng() < 0.5) {
          const bo = chon(rng, [
            { v1: 54, v2Ms: 10, S: 45 }, // v2=36, sum=90 -> 30 phut
            { v1: 48, v2Ms: 20, S: 90 }, // v2=72, sum=120 -> 45 phut
            { v1: 36, v2Ms: 15, S: 60 }, // v2=54, sum=90 -> 40 phut
            { v1: 42, v2Ms: 15, S: 48 }, // v2=54, sum=96 -> 30 phut
            { v1: 60, v2Ms: 10, S: 80 }, // v2=36, sum=96 -> 50 phut
          ]);
          const v2 = bo.v2Ms * 3.6;
          const tongV = bo.v1 + v2;
          const phut = (bo.S * 60) / tongV;
          return {
            kieu: 'nhap',
            de_bai: `Hai địa điểm A và B cách nhau ${bo.S} km. Cùng một lúc, xe thứ nhất đi từ A về B với tốc độ ${bo.v1} km/h, xe thứ hai đi từ B về A với tốc độ ${bo.v2Ms} m/s. Hỏi sau bao nhiêu PHÚT kể từ lúc xuất phát thì hai xe gặp nhau?`,
            dap_an: String(phut), dap_an_hien_thi: `${phut} phút`, kieu_dap_an: 'so', don_vi: 'phút',
            goi_y_1: `Cẩn thận đơn vị! Đổi tốc độ xe thứ hai từ m/s sang km/h trước (nhân 3,6), rồi tính thời gian gặp nhau t = S / (v₁ + v₂) theo giờ và đổi sang PHÚT (× 60).`,
            goi_y_2: `v₂ = ${bo.v2Ms} × 3,6 = ${v2} km/h ⇒ tổng vận tốc = ${bo.v1} + ${v2} = ${tongV} km/h. Thời gian t = (${bo.S} / ${tongV}) × 60 phút.`,
            loi_giai: `Đổi tốc độ xe 2: v₂ = ${bo.v2Ms} m/s = ${bo.v2Ms} × 3,6 = ${v2} (km/h).\nTổng tốc độ hai xe đi ngược chiều: v₁ + v₂ = ${bo.v1} + ${v2} = ${tongV} (km/h).\nThời gian gặp nhau: t = ${bo.S} / ${tongV} (giờ) = (${bo.S} × 60) / ${tongV} = ${phut} (phút).`,
          };
        }
        const bo = chon(rng, [
          { v1: 40, v2: 60, t0: 30 }, // d0=20, dv=20 -> 60 phut
          { v1: 30, v2: 45, t0: 20 }, // d0=10, dv=15 -> 40 phut
          { v1: 36, v2: 54, t0: 15 }, // d0=9, dv=18 -> 30 phut
          { v1: 45, v2: 75, t0: 30 }, // d0=22.5, dv=30 -> 45 phut
          { v1: 48, v2: 72, t0: 20 }, // d0=16, dv=24 -> 40 phut
        ]);
        const d0 = (bo.v1 * bo.t0) / 60;
        const dv = bo.v2 - bo.v1;
        const phut = (d0 * 60) / dv;
        return {
          kieu: 'nhap',
          de_bai: `Xe A khởi hành từ điểm M với tốc độ ${bo.v1} km/h. Sau ${bo.t0} phút, xe B cũng xuất phát từ M đuổi theo xe A với tốc độ ${bo.v2} km/h. Hỏi sau bao nhiêu PHÚT kể từ lúc xe B xuất phát thì xe B đuổi kịp xe A?`,
          dap_an: String(phut), dap_an_hien_thi: `${phut} phút`, kieu_dap_an: 'so', don_vi: 'phút',
          goi_y_1: `Bước 1: Tính khoảng cách ban đầu S₀ mà xe A đã đi trước được trong ${bo.t0} phút. Bước 2: Tính thời gian đuổi kịp t = S₀ / (v₂ − v₁) rồi đổi sang phút.`,
          goi_y_2: `Trong ${bo.t0} phút, xe A đi trước S₀ = ${bo.v1} × (${bo.t0}/60) = ${fmtVN(d0)} km. Hiệu tốc độ là ${bo.v2} − ${bo.v1} = ${dv} km/h. Tính (${fmtVN(d0)} / ${dv}) × 60.`,
          loi_giai: `Quãng đường xe A đi trước trong ${bo.t0} phút: S₀ = ${bo.v1} · (${bo.t0}/60) = ${fmtVN(d0)} (km).\nHiệu tốc độ hai xe: v₂ − v₁ = ${bo.v2} − ${bo.v1} = ${dv} (km/h).\nThời gian xe B đuổi kịp xe A: t = (${fmtVN(d0)} / ${dv}) · 60 = ${phut} (phút).`,
        };
      },
    },
    {
      id: 'kh_tt_tieng_vang_sieu_am', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        if (rng() < 0.5) {
          const t = chon(rng, [1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6]);
          const s = (1500 * t) / 2;
          return {
            kieu: 'nhap',
            de_bai: `Một tàu khảo sát phát sóng siêu âm thẳng đứng xuống đáy biển (tốc độ truyền âm trong nước biển là 1500 m/s). Sau ${fmtVN(t)} giây kể từ lúc phát, thiết bị trên tàu thu lại được tín hiệu phản xạ từ đáy biển. Tính độ sâu đáy biển tại vị trí đó (mét).`,
            dap_an: String(s), dap_an_hien_thi: `${s} m`, kieu_dap_an: 'so', don_vi: 'm',
            goi_y_1: 'Cẩn thận bẫy quen thuộc: sóng siêu âm phải đi từ tàu xuống đáy biển RỒI dội ngược lại tàu ⇒ tổng quãng đường âm đi được bằng 2 lần độ sâu!',
            goi_y_2: `Áp dụng s = (v · t) / 2 = (1500 · ${fmtVN(t)}) / 2.`,
            loi_giai: `Tổng quãng đường sóng siêu âm đi xuống và phản xạ lên: 2s = v · t = 1500 · ${fmtVN(t)} = ${1500 * t} (m).\nĐộ sâu đáy biển: s = ${1500 * t} : 2 = ${s} (m).`,
          };
        }
        const t = chon(rng, [1.5, 2, 2.5, 3, 3.5, 4]);
        const s = (340 * t) / 2;
        return {
          kieu: 'nhap',
          de_bai: `Một người đứng trước một vách núi đá và hét lớn. Sau ${fmtVN(t)} giây người đó nghe thấy tiếng vang của chính mình (biết tốc độ truyền âm trong không khí là 340 m/s). Tính khoảng cách từ người đó đến vách núi (mét).`,
          dap_an: String(s), dap_an_hien_thi: `${s} m`, kieu_dap_an: 'so', don_vi: 'm',
          goi_y_1: 'Âm thanh truyền từ người đến vách núi rồi phản xạ quay lại tai người đó ⇒ quãng đường âm truyền gấp 2 lần khoảng cách cần tìm.',
          goi_y_2: `Khoảng cách s = (v · t) / 2 = (340 · ${fmtVN(t)}) / 2.`,
          loi_giai: `Quãng đường sóng âm đi và phản xạ về: 2s = 340 · ${fmtVN(t)} = ${340 * t} (m).\nKhoảng cách từ người đến vách núi: s = ${340 * t} : 2 = ${s} (m).`,
        };
      },
    },
    {
      id: 'kh_tt_xoay_guong_phang', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const alpha = chon(rng, [25, 30, 35, 40, 45, 50, 55]);
        const beta = chon(rng, [8, 10, 12, 15]);
        const i1 = 90 - alpha;
        const tang = rng() < 0.5;
        const i2 = tang ? i1 + beta : i1 - beta;
        const gocMoi = 2 * i2;
        return {
          kieu: 'nhap',
          de_bai: `Một tia sáng chiếu tới gương phẳng hợp với mặt gương góc ${alpha}°. Giữ nguyên phương của tia tới, người ta xoay gương một góc ${beta}° theo chiều làm ${tang ? 'GIẢM góc hợp bởi tia tới với mặt gương đi' : 'TĂNG góc hợp bởi tia tới với mặt gương thêm'} ${beta}°. Hỏi sau khi xoay gương, góc hợp bởi tia tới và tia phản xạ bằng bao nhiêu độ?`,
          dap_an: String(gocMoi), dap_an_hien_thi: `${gocMoi}°`, kieu_dap_an: 'goc', don_vi: '°',
          goi_y_1: `Bước 1: Tìm góc hợp bởi tia tới và mặt gương sau khi xoay (${tang ? `${alpha}° − ${beta}°` : `${alpha}° + ${beta}°`}). Bước 2: Tính góc tới mới i′ = 90° − α_mới. Bước 3: Góc giữa tia tới và tia phản xạ bằng 2·i′!`,
          goi_y_2: `Góc tới ban đầu i = 90° − ${alpha}° = ${i1}°. Sau khi xoay gương, góc tới mới là ${i1}° ${tang ? '+' : '−'} ${beta}° = ${i2}°. Nhân đôi để ra góc giữa tia tới và tia phản xạ.`,
          loi_giai: `Góc hợp bởi tia tới và mặt gương sau khi xoay: α_mới = ${alpha}° ${tang ? '−' : '+'} ${beta}° = ${tang ? alpha - beta : alpha + beta}°.\nGóc tới mới (hợp với pháp tuyến): i_mới = 90° − ${tang ? alpha - beta : alpha + beta}° = ${i2}°.\nTheo định luật phản xạ ánh sáng (góc phản xạ = góc tới), góc hợp bởi tia tới và tia phản xạ mới là: 2 · ${i2}° = ${gocMoi}°.`,
        };
      },
    },
    {
      id: 'kh_tt_phan_tu_khoi_phan_tram', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { ct: 'CaCO₃', ten: 'đá vôi', nt: 'O (oxygen)', mNt: 'Ca = 40, C = 12, O = 16', k: 3, mX: 16, M: 100, pct: 48 },
          { ct: 'CaCO₃', ten: 'đá vôi', nt: 'Ca (calcium)', mNt: 'Ca = 40, C = 12, O = 16', k: 1, mX: 40, M: 100, pct: 40 },
          { ct: 'MgO', ten: 'magnesium oxide', nt: 'Mg (magnesium)', mNt: 'Mg = 24, O = 16', k: 1, mX: 24, M: 40, pct: 60 },
          { ct: 'SO₂', ten: 'sulfur dioxide', nt: 'S (lưu huỳnh)', mNt: 'S = 32, O = 16', k: 1, mX: 32, M: 64, pct: 50 },
          { ct: 'SO₃', ten: 'sulfur trioxide', nt: 'O (oxygen)', mNt: 'S = 32, O = 16', k: 3, mX: 16, M: 80, pct: 60 },
          { ct: 'Fe₂O₃', ten: 'sắt(III) oxide', nt: 'Fe (sắt)', mNt: 'Fe = 56, O = 16', k: 2, mX: 56, M: 160, pct: 70 },
          { ct: 'CH₄', ten: 'khí methane', nt: 'C (carbon)', mNt: 'C = 12, H = 1', k: 1, mX: 12, M: 16, pct: 75 },
          { ct: 'CuO', ten: 'đồng(II) oxide', nt: 'Cu (đồng)', mNt: 'Cu = 64, O = 16', k: 1, mX: 64, M: 80, pct: 80 },
          { ct: 'NaOH', ten: 'sodium hydroxide', nt: 'Na (natri)', mNt: 'Na = 23, O = 16, H = 1', k: 1, mX: 23, M: 40, pct: 57.5 },
          { ct: 'NH₄NO₃', ten: 'phân đạm ammonium nitrate', nt: 'N (nitrogen)', mNt: 'N = 14, H = 1, O = 16', k: 2, mX: 14, M: 80, pct: 35 },
        ]);
        return {
          kieu: 'nhap',
          de_bai: `Cho hợp chất ${bo.ten} có công thức hoá học là ${bo.ct} (biết khối lượng nguyên tử theo amu: ${bo.mNt}). Hãy tính phần trăm (%) về khối lượng của nguyên tố ${bo.nt} trong phân tử ${bo.ct}.`,
          dap_an: String(bo.pct), dap_an_hien_thi: `${fmtVN(bo.pct)}%`, kieu_dap_an: 'phan_tram', don_vi: '%',
          goi_y_1: `Bước 1: Tính phân tử khối M(${bo.ct}) bằng tổng khối lượng các nguyên tử trong công thức. Bước 2: % nguyên tố = (khối lượng nguyên tố đó trong 1 phân tử / M) × 100%.`,
          goi_y_2: `M(${bo.ct}) = ${bo.M} amu. Trong 1 phân tử có ${bo.k} nguyên tử ${bo.nt} nặng ${bo.k}·${bo.mX} = ${bo.k * bo.mX} amu. Tính (${bo.k * bo.mX} / ${bo.M}) × 100%.`,
          loi_giai: `Phân tử khối của ${bo.ct}: M = ${bo.M} (amu).\nKhối lượng nguyên tố ${bo.nt} trong 1 phân tử: ${bo.k} · ${bo.mX} = ${bo.k * bo.mX} (amu).\nPhần trăm khối lượng của ${bo.nt}: (${bo.k * bo.mX} / ${bo.M}) · 100% = ${fmtVN(bo.pct)}%.`,
        };
      },
    },
    {
      id: 'kh_tt_tong_hat_hieu_hat', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const nt = chon(rng, [
          { ten: 'Carbon (C)', p: 6, n: 6 },
          { ten: 'Oxygen (O)', p: 8, n: 8 },
          { ten: 'Sodium (Na)', p: 11, n: 12 },
          { ten: 'Magnesium (Mg)', p: 12, n: 12 },
          { ten: 'Aluminium (Al)', p: 13, n: 14 },
          { ten: 'Phosphorus (P)', p: 15, n: 16 },
          { ten: 'Sulfur (S)', p: 16, n: 16 },
          { ten: 'Chlorine (Cl)', p: 17, n: 18 },
          { ten: 'Calcium (Ca)', p: 20, n: 20 },
        ]);
        const S = 2 * nt.p + nt.n;
        const D = 2 * nt.p - nt.n;
        const hoi = chon(rng, ['p', 'n', 'A']);
        const dapAn = hoi === 'p' ? nt.p : (hoi === 'n' ? nt.n : nt.p + nt.n);
        const cauHoi = hoi === 'p'
          ? 'số hạt PROTON (p)'
          : (hoi === 'n' ? 'số hạt NEUTRON (n)' : 'khối lượng nguyên tử xấp xỉ A = p + n (amu)');
        const dv = hoi === 'A' ? 'amu' : 'hạt';
        return {
          kieu: 'nhap',
          de_bai: `Tổng số hạt cơ bản (proton, neutron, electron) trong một nguyên tử nguyên tố X là ${S} hạt. Biết số hạt MANG ĐIỆN nhiều hơn số hạt KHÔNG MANG ĐIỆN là ${D} hạt. Hãy tìm ${cauHoi} của nguyên tử X.`,
          dap_an: String(dapAn), dap_an_hien_thi: `${dapAn} ${dv}`, kieu_dap_an: 'so', don_vi: dv,
          goi_y_1: 'Nguyên tử trung hoà điện nên số p = số e ⇒ số hạt mang điện là 2p, số hạt không mang điện là n. Lập hệ 2p + n = S và 2p − n = D.',
          goi_y_2: `Cộng hai vế: (2p + n) + (2p − n) = ${S} + ${D} ⇒ 4p = ${S + D} ⇒ p = ${nt.p}, suy ra n = 2·${nt.p} − ${D} = ${nt.n}.`,
          loi_giai: `Vì nguyên tử trung hoà điện (p = e) nên:\n• Tổng số hạt: 2p + n = ${S}.\n• Hạt mang điện nhiều hơn hạt không mang điện: 2p − n = ${D}.\nCộng hai phương trình: 4p = ${S} + ${D} = ${S + D} ⇒ p = ${nt.p}.\nSuy ra n = 2·${nt.p} − ${D} = ${nt.n} (đây là nguyên tử ${nt.ten}).\nVậy ${cauHoi} là ${dapAn} ${dv}.`,
        };
      },
    },
  ],

  // ==================== 4. KHOA HOC: SINH HOC, TRAI DAT & VU TRU (15 mau) ====================
  kh_sinh_vu_tru: [
    // CO BAN (5)
    tn(
      'khsv_quang_hop_cb', 'co_ban',
      'Trong quá trình quang hợp dưới ánh sáng Mặt Trời, cây xanh lấy vào hai chất nào để tổng hợp chất hữu cơ và giải phóng khí oxygen (O₂)?',
      [
        'Nước (H₂O) và khí cacbonic (CO₂)',
        'Đường glucose và khí oxygen (O₂)',
        'Khí oxygen (O₂) và khí nitơ (N₂)',
        'Đường glucose và khí cacbonic (CO₂)',
      ], 0,
      'Quang hợp diễn ra ở lục lạp trong lá xanh, giúp hấp thụ khí gây hiệu ứng nhà kính và thải ra khí cho chúng ta thở.',
      'Xem phương trình chữ của quá trình quang hợp ở ý đầu tiên trong Bài học tham khảo.',
      'Quang hợp: Nước (H₂O) + Khí cacbonic (CO₂) + Ánh sáng → Chất hữu cơ (glucose) + Khí oxygen (O₂).'
    ),
    tn(
      'khsv_ngay_dem_cb', 'co_ban',
      'Hiện tượng ngày và đêm luân phiên nhau trên Trái Đất do nguyên nhân trực tiếp nào gây ra?',
      [
        'Trái Đất hình cầu và quay quanh Mặt Trời, mỗi vòng khoảng 365 ngày',
        'Trái Đất hình cầu và tự quay quanh trục, mỗi vòng khoảng 24 giờ',
        'Trục của Trái Đất nghiêng so với mặt phẳng quỹ đạo quanh Mặt Trời',
        'Mặt Trăng quay quanh Trái Đất và che mất ánh sáng Mặt Trời vào mỗi buổi tối',
      ], 1,
      'Tại mỗi thời điểm, Mặt Trời chỉ chiếu sáng được một nửa bề mặt của quả cầu Trái Đất.',
      'Khi Trái Đất tự quay quanh trục, mọi địa điểm lần lượt đi vào vùng sáng (ban ngày) rồi vùng tối (ban đêm).',
      'Do Trái Đất có dạng hình cầu và tự quay quanh trục mất khoảng 24 giờ, mỗi nửa cầu lần lượt hướng về và quay lưng lại Mặt Trời nên sinh ra ngày và đêm.'
    ),
    tn(
      'khsv_hanh_tinh_lon_nhat_cb', 'co_ban',
      'Hành tinh nào có kích thước và khối lượng LỚN NHẤT trong Hệ Mặt Trời?',
      [
        'Sao Thổ (Saturn)',
        'Sao Hải Vương (Neptune)',
        'Sao Mộc (Jupiter)',
        'Sao Thiên Vương (Uranus)',
      ], 2,
      'Đây là hành tinh khí khổng lồ đứng thứ 5 tính từ Mặt Trời, nổi tiếng với cơn bão "Vết Đỏ Lớn".',
      'Xem mục Hệ Mặt Trời trong Bài học tham khảo.',
      'Sao Mộc (Jupiter) là hành tinh lớn nhất trong Hệ Mặt Trời, có khối lượng lớn gấp hơn 2 lần tổng khối lượng của tất cả 7 hành tinh còn lại cộng lại.'
    ),
    tn(
      'khsv_hong_cau_cb', 'co_ban',
      'Trong máu người, loại tế bào máu nào làm nhiệm vụ chính vận chuyển khí oxygen (O₂) từ phổi đi nuôi các tế bào khắp cơ thể?',
      [
        'Đại thực bào',
        'Tiểu cầu',
        'Bạch cầu',
        'Hồng cầu',
      ], 3,
      'Loại tế bào này chứa sắc tố hemoglobin làm cho máu có màu đỏ.',
      'Loại dần: bạch cầu và đại thực bào chống vi khuẩn, virus; tiểu cầu giúp đông máu khi bị thương.',
      'Hồng cầu chứa huyết sắc tố (hemoglobin) có khả năng gắn kết và vận chuyển khí oxygen từ phổi tới mọi tế bào trong cơ thể.'
    ),
    tn(
      'khsv_nang_luong_tai_tao_cb', 'co_ban',
      'Nhóm nguồn năng lượng nào sau đây đều là NĂNG LƯỢNG TÁI TẠO (thân thiện môi trường, không cạn kiệt nhanh)?',
      [
        'Mặt Trời, gió và thuỷ điện',
        'Than đá, dầu mỏ và khí đốt',
        'Gió, xăng dầu và than đá',
        'Thuỷ điện, khí đốt và dầu diesel',
      ], 0,
      'Năng lượng tái tạo được thiên nhiên liên tục bổ sung lại như nắng, gió, dòng chảy sông suối.',
      'Than đá, dầu mỏ, khí đốt là nhiên liệu hoá thạch (không tái tạo).',
      'Năng lượng Mặt Trời, gió, thuỷ điện và địa nhiệt là các nguồn năng lượng tái tạo, giúp giảm phát thải khí nhà kính so với nhiên liệu hoá thạch.'
    ),

    // VAN DUNG (5)
    tn(
      'khsv_mach_go_mach_ray_vd', 'van_dung',
      'Trong thân cây xanh, mạch gỗ và mạch rây đảm nhận hai chiều vận chuyển khác nhau như thế nào?',
      [
        'Mạch gỗ dẫn chất hữu cơ từ lá đi khắp cây; mạch rây dẫn nước, muối khoáng từ rễ lên lá',
        'Mạch gỗ dẫn nước, muối khoáng từ rễ lên lá; mạch rây dẫn chất hữu cơ từ lá đi khắp cây',
        'Mạch gỗ dẫn khí oxygen từ lá xuống rễ; mạch rây dẫn khí cacbonic từ rễ lên lá',
        'Mạch gỗ dẫn nước lên lá vào ban ngày; mạch rây dẫn nước lên lá vào ban đêm khi trời mát',
      ], 1,
      'Rễ hút nước từ đất đưa lên trên; lá quang hợp tạo chất hữu cơ đưa đi nuôi thân, hoa, quả, rễ.',
      'Nhớ mẹo: Gỗ dẫn nước từ rễ lên; Rây dẫn chất hữu cơ từ lá đi.',
      'Mạch gỗ vận chuyển nước và muối khoáng một chiều từ rễ lên thân và lá; mạch rây vận chuyển chất hữu cơ do lá quang hợp tạo ra đi nuôi toàn bộ cây.'
    ),
    tn(
      'khsv_nhat_thuc_nguyet_thuc_vd', 'van_dung',
      'Hiện tượng NHẬT THỰC (Mặt Trời bị che khuất một phần hoặc toàn phần vào ban ngày) xảy ra khi ba thiên thể nằm thẳng hàng theo thứ tự nào?',
      [
        'Mặt Trời — Trái Đất — Mặt Trăng (Trái Đất ở giữa)',
        'Mặt Trăng — Mặt Trời — Trái Đất (Mặt Trời ở giữa)',
        'Mặt Trời — Mặt Trăng — Trái Đất (Mặt Trăng ở giữa)',
        'Mặt Trời — Sao Kim — Trái Đất (Sao Kim ở giữa)',
      ], 2,
      'Muốn che ánh sáng từ Mặt Trời chiếu tới Trái Đất thì thiên thể nào phải chắn ở chính giữa?',
      'Phân biệt trong Bài học tham khảo: Nhật thực xảy ra ban ngày (Mặt Trăng che Mặt Trời); Nguyệt thực xảy ra ban đêm (Trái Đất che ánh sáng tới Mặt Trăng).',
      'Nhật thực xảy ra khi Mặt Trăng đi vào giữa Mặt Trời và Trái Đất trên một đường thẳng, đổ bóng Mặt Trăng xuống một vùng trên Trái Đất.'
    ),
    tn(
      'khsv_vac_xin_vd', 'van_dung',
      'Tiêm vắc-xin giúp cơ thể phòng tránh hiệu quả nhiều bệnh truyền nhiễm theo cơ chế khoa học nào?',
      [
        'Đưa sẵn thuốc kháng sinh vào máu để tiêu diệt vi khuẩn và virus mỗi khi chúng xâm nhập cơ thể',
        'Làm thân nhiệt tăng lên trong vài ngày để tiêu diệt hết các loại mầm bệnh đang có trong cơ thể',
        'Tăng số lượng hồng cầu để máu chở được nhiều oxygen hơn, giúp cơ thể khoẻ hơn và ít ốm hơn',
        'Cho hệ miễn dịch tập nhận diện mầm bệnh đã làm yếu hoặc một phần của nó để tạo kháng thể',
      ], 3,
      'Hệ miễn dịch có "trí nhớ" — khi đã tập đối phó với kháng nguyên an toàn, nó sẽ phản ứng cực nhanh khi gặp mầm bệnh thật.',
      'Xem mục Tuần hoàn & Miễn dịch cơ bản trong Bài học tham khảo.',
      'Vắc-xin kích thích hệ miễn dịch chủ động sản sinh kháng thể và tế bào ghi nhớ mà không gây bệnh nặng, giúp cơ thể sẵn sàng tiêu diệt mầm bệnh thật nếu sau này bị xâm nhập.'
    ),
    tn(
      'khsv_ho_hap_ban_dem_vd', 'van_dung',
      'Vì sao không nên đặt quá nhiều chậu cây xanh lớn trong phòng ngủ đóng kín cửa vào ban đêm?',
      [
        'Vì ban đêm cây ngừng quang hợp nhưng vẫn hô hấp, lấy khí O₂ và thải khí CO₂',
        'Vì ban đêm cây quang hợp mạnh hơn ban ngày, lấy hết khí CO₂ và hơi nước trong phòng',
        'Vì ban đêm cây ngừng hô hấp nên thải ra rất nhiều khí O₂, làm phòng bị ngột ngạt',
        'Vì ban đêm cây toả nhiệt ra ngoài nhiều làm nhiệt độ trong phòng tăng lên, khó ngủ',
      ], 0,
      'Hãy nhớ thời điểm diễn ra của Quang hợp (cần ánh sáng) so với Hô hấp tế bào (diễn ra cả ngày lẫn đêm).',
      'Ban đêm không quang hợp tạo O₂ nữa, trong khi hô hấp của cây lại lấy O₂ và thải CO₂ giống như người.',
      'Hô hấp tế bào diễn ra liên tục cả ngày lẫn đêm; vào ban đêm cây không quang hợp nên chỉ hút O₂ và thải CO₂, nếu đặt nhiều cây trong phòng kín có thể làm giảm lượng O₂ trong không khí.'
    ),
    {
      id: 'khsv_anh_sang_mat_troi_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { ten: 'Trái Đất', km: 150000000, giay: 500 },
          { ten: 'Sao Thuỷ (gần Mặt Trời)', km: 60000000, giay: 200 },
          { ten: 'Sao Kim', km: 108000000, giay: 360 },
          { ten: 'Sao Hoả (vị trí gần trung bình)', km: 228000000, giay: 760 },
        ]);
        const trieuKm = bo.km / 1000000;
        return {
          kieu: 'nhap',
          de_bai: `Ánh sáng truyền trong chân không với tốc độ xấp xỉ 300.000 km/s. Biết khoảng cách trung bình từ Mặt Trời tới ${bo.ten} khoảng ${trieuKm} triệu km (${bo.km.toLocaleString('en-US').replace(/,/g, '.')} km). Hỏi ánh sáng mất khoảng bao nhiêu giây để đi từ Mặt Trời tới đó?`,
          dap_an: String(bo.giay), dap_an_hien_thi: `${bo.giay} giây`, kieu_dap_an: 'so', don_vi: 'giây',
          goi_y_1: 'Áp dụng công thức thời gian t = s / v (lấy khoảng cách km chia cho tốc độ ánh sáng 300.000 km/s).',
          goi_y_2: `Đổi ${trieuKm} triệu km = ${trieuKm * 10} trăm nghìn km rồi chia cho 3 trăm nghìn km/s (tức lấy ${trieuKm} × 1000 : 300).`,
          loi_giai: `Thời gian ánh sáng truyền từ Mặt Trời tới ${bo.ten}:\nt = s / v = ${trieuKm}.000.000 / 300.000 = ${bo.giay} (giây).`,
        };
      },
    },

    // NANG CAO (5)
    tn(
      'khsv_nguyen_nhan_4_mua_nc', 'nang_cao',
      'Nhiều người hiểu nhầm rằng mùa hè nóng hơn mùa đông vì lúc đó Trái Đất ở gần Mặt Trời hơn. Nguyên nhân khoa học ĐÚNG gây ra 4 mùa Xuân – Hạ – Thu – Đông là gì?',
      [
        'Trục Trái Đất thẳng đứng, nhưng Trái Đất quay quanh Mặt Trời lúc nhanh lúc chậm nên lượng nhiệt nhận được thay đổi',
        'Trục Trái Đất nghiêng 23,5° và giữ nguyên hướng khi quay quanh Mặt Trời, nên góc chiếu sáng và độ dài ngày thay đổi',
        'Mặt Trời toả nhiệt mạnh hơn vào giữa năm và yếu đi vào cuối năm, nên cả Trái Đất cùng nóng lên rồi cùng lạnh đi',
        'Mặt Trăng tới gần Trái Đất hơn vào mùa đông và che bớt ánh nắng, đến mùa hè thì ra xa nên nắng chiếu nhiều hơn',
      ], 1,
      'Bằng chứng phản bác hiểu nhầm: Khi Bắc Bán Cầu (Việt Nam) đang là mùa hè tháng 6 thì Nam Bán Cầu (nước Úc) lại đang là mùa đông lạnh giá!',
      'Xem mục Quy luật Trái Đất – Mặt Trăng trong Bài học tham khảo về độ nghiêng trục 23,5°.',
      'Do trục Trái Đất nghiêng khoảng 23,5° khi quay quanh Mặt Trời, nửa cầu nào ngả về phía Mặt Trời sẽ nhận ánh sáng chiếu gần thẳng góc hơn và có ngày dài hơn (mùa hạ), trong khi nửa cầu kia là mùa đông.'
    ),
    tn(
      'khsv_sao_kim_nong_nhat_nc', 'nang_cao',
      'Mặc dù Sao Thuỷ nằm gần Mặt Trời nhất, nhưng hành tinh có nhiệt độ bề mặt NÓNG NHẤT Hệ Mặt Trời (~465°C) lại là Sao Kim. Vì sao?',
      [
        'Vì Sao Kim tự quay rất nhanh nên ma sát với khí quyển sinh ra lượng nhiệt khổng lồ',
        'Vì Sao Kim không có khí quyển nên ánh nắng chiếu thẳng xuống bề mặt suốt cả ngày',
        'Vì khí quyển dày đặc khí CO₂ gây hiệu ứng nhà kính rất mạnh, giữ nhiệt ở lại',
        'Vì Sao Kim là hành tinh lớn nhất Hệ Mặt Trời nên hứng được nhiều ánh nắng hơn Sao Thuỷ',
      ], 2,
      'Sao Thuỷ hầu như không có khí quyển nên ban đêm mất nhiệt cực nhanh, còn Sao Kim có lớp "chăn khí" dày đặc giữ nhiệt.',
      'Liên hệ với khái niệm Hiệu ứng nhà kính trong Bài học tham khảo.',
      'Khí quyển Sao Kim dày đặc khí CO₂ (khoảng 96%) tạo nên hiệu ứng nhà kính cực mạnh giữ nhiệt suốt ngày đêm, khiến bề mặt nóng hơn cả Sao Thuỷ.'
    ),
    tn(
      'khsv_hieu_ung_nha_kinh_nc', 'nang_cao',
      'Cơ chế nào khiến việc đốt quá nhiều nhiên liệu hoá thạch (than đá, dầu mỏ) làm Trái Đất nóng lên bất thường?',
      [
        'Khí CO₂ làm thủng tầng ozon, nên tia nắng chiếu thẳng xuống và đốt nóng mặt đất nhiều hơn',
        'Nhiệt từ ống khói nhà máy và động cơ xe toả thẳng ra, làm sôi dần không khí ở mọi nơi',
        'Khói bụi bay lên cao như tấm gương, phản xạ thêm ánh nắng từ vũ trụ xuống nên đất nóng lên',
        'Khí CO₂ tăng lên trong khí quyển, giữ lại nhiệt toả ra từ mặt đất nên nhiệt khó thoát ra ngoài',
      ], 3,
      'Hãy tưởng tượng một chiếc ô tô đỗ dưới nắng đóng kín cửa kính: ánh sáng vào được nhưng hơi nóng bên trong khó thoát ra ngoài.',
      'Xem mục Khí hậu & Năng lượng trong Bài học tham khảo về khí CO₂ và CH₄.',
      'Khí nhà kính (CO₂, CH₄...) cho bức xạ Mặt Trời đi xuống làm nóng bề mặt Trái Đất nhưng lại hấp thụ và giữ lại tia nhiệt hồng ngoại phát ra từ mặt đất, làm nhiệt độ trung bình toàn cầu tăng lên.'
    ),
    tn(
      'khsv_thoat_hoi_nuoc_khi_khong_nc', 'nang_cao',
      'Quá trình thoát hơi nước qua khí khổng ở lá tưởng như làm cây "mất nước", nhưng thực chất mang lại hai lợi ích sống còn nào cho thực vật?',
      [
        'Tạo lực kéo nước và muối khoáng từ rễ lên lá, đồng thời làm mát lá khi trời nắng gắt',
        'Tạo ra khí oxygen cho cây hô hấp, đồng thời đẩy đường từ lá xuống nuôi bộ rễ',
        'Giữ khí CO₂ không vào được trong lá, đồng thời ngăn côn trùng bám vào mặt lá',
        'Đưa muối khoáng thừa ra khỏi rễ, đồng thời giữ ấm cho lá khi trời trở lạnh về đêm',
      ], 0,
      'Liên hệ với việc con người toát mồ hôi khi trời nóng và việc hút nước qua ống hút.',
      'Xem mục Trao đổi nước ở thực vật trong Bài học tham khảo.',
      'Thoát hơi nước tạo động lực đầu trên kéo dòng nước và muối khoáng theo mạch gỗ từ rễ lên ngọn cây, đồng thời làm mát bề mặt lá tránh bị cháy nắng.'
    ),
    tn(
      'khsv_can_bang_he_sinh_thai_nc', 'nang_cao',
      'Nếu trong một khu rừng tự nhiên, con người săn bắt sạch các loài thú ăn thịt (như sói, báo), điều gì rất dễ xảy ra tiếp theo theo quy luật cân bằng hệ sinh thái?',
      [
        'Thú ăn cỏ giảm dần vì không còn bị săn đuổi nên ít vận động và sinh sản kém hơn trước',
        'Thú ăn cỏ tăng nhanh, ăn trụi cây cối làm rừng suy thoái, rồi chính chúng cũng thiếu ăn',
        'Cây cối mọc rậm hơn hẳn vì bớt đi một loài thú giẫm đạp, nên rừng ngày càng xanh tốt',
        'Các loài còn lại giữ nguyên số lượng, vì thú ăn thịt không phải là thức ăn của chúng',
      ], 1,
      'Hãy theo dõi chuỗi thức ăn: Thực vật → Động vật ăn cỏ → Động vật ăn thịt.',
      'Mất mắt xích kiểm soát ở đỉnh chuỗi thức ăn sẽ làm mắt xích ở giữa bùng nổ mất kiểm soát.',
      'Trong chuỗi thức ăn, loài ăn thịt kiểm soát số lượng loài ăn cỏ. Nếu loại bỏ hẳn thú ăn thịt, loài ăn cỏ phát triển quá mức sẽ tàn phá thảm thực vật, gây mất cân bằng nghiêm trọng cả hệ sinh thái.'
    ),

    // THU THACH (5: 2 sinh dong nhieu buoc + 3 trac nghiem phan tich co che)
    {
      id: 'khsv_tt_anh_sang_hanh_tinh', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { kieu: '1chieu', ten: 'Sao Kim', dTrieu: 108, kq: 6, mota: 'từ Mặt Trời truyền tới Sao Kim' },
          { kieu: '1chieu', ten: 'Sao Hoả', dTrieu: 225, kq: 12.5, mota: 'từ Mặt Trời truyền tới Sao Hoả' },
          { kieu: '1chieu', ten: 'Sao Thổ', dTrieu: 1440, kq: 80, mota: 'từ Mặt Trời truyền tới Sao Thổ' },
          { kieu: '2chieu', ten: 'Sao Hoả (vị trí gần)', dTrieu: 90, kq: 10, mota: 'đi từ Trái Đất tới tàu tự hành trên Sao Hoả RỒI tín hiệu phản hồi truyền ngược về Trái Đất' },
          { kieu: '2chieu', ten: 'Sao Hoả (vị trí trung bình)', dTrieu: 135, kq: 15, mota: 'đi từ Trái Đất tới tàu tự hành trên Sao Hoả RỒI tín hiệu phản hồi truyền ngược về Trái Đất' },
        ]);
        if (bo.kieu === '1chieu') {
          return {
            kieu: 'nhap',
            de_bai: `Ánh sáng truyền trong chân không với tốc độ 300.000 km/giây. Biết khoảng cách từ Mặt Trời tới ${bo.ten} khoảng ${bo.dTrieu} triệu km. Hỏi ánh sáng đi ${bo.mota} mất bao nhiêu PHÚT?`,
            dap_an: String(bo.kq), dap_an_hien_thi: `${fmtVN(bo.kq)} phút`, kieu_dap_an: 'so', don_vi: 'phút',
            goi_y_1: 'Bước 1: Đổi tốc độ ánh sáng sang km/phút (300.000 × 60 = 18.000.000 km/phút = 18 triệu km/phút), hoặc chia lấy giây rồi chia tiếp cho 60.',
            goi_y_2: `Lấy ${bo.dTrieu} triệu km chia cho 18 triệu km/phút (tức ${bo.dTrieu} : 18).`,
            loi_giai: `Mỗi phút ánh sáng đi được: 300.000 × 60 = 18.000.000 km = 18 triệu km.\nThời gian ánh sáng truyền từ Mặt Trời tới ${bo.ten}: ${bo.dTrieu} : 18 = ${fmtVN(bo.kq)} (phút).`,
          };
        }
        return {
          kieu: 'nhap',
          de_bai: `Sóng radio điều khiển tàu tự hành truyền với tốc độ ánh sáng 300.000 km/giây. Khi Sao Hoả cách Trái Đất ${bo.dTrieu} triệu km, một tín hiệu lệnh được gửi ${bo.mota}. Tổng thời gian chờ cả ĐI LẪN VỀ là bao nhiêu PHÚT?`,
          dap_an: String(bo.kq), dap_an_hien_thi: `${fmtVN(bo.kq)} phút`, kieu_dap_an: 'so', don_vi: 'phút',
          goi_y_1: 'Chú ý tín hiệu truyền 2 chiều (đi tới Sao Hoả + phản hồi ngược về Trái Đất) nên tổng quãng đường gấp 2 lần khoảng cách! Mỗi phút sóng radio đi được 18 triệu km.',
          goi_y_2: `Tổng quãng đường 2 chiều là 2 × ${bo.dTrieu} = ${2 * bo.dTrieu} triệu km. Chia cho 18 triệu km/phút.`,
          loi_giai: `Tổng quãng đường sóng radio truyền cả đi lẫn về: 2 · ${bo.dTrieu} = ${2 * bo.dTrieu} (triệu km).\nMỗi phút sóng radio đi được: 300.000 · 60 = 18 triệu km.\nTổng thời gian chờ hai chiều: ${2 * bo.dTrieu} : 18 = ${fmtVN(bo.kq)} (phút).`,
        };
      },
    },
    {
      id: 'khsv_tt_quang_hop_ho_hap', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { hSang: 10, a: 18, b: 4, ngay: 5 },  // 180 - 96 = 84 -> x5 = 420
          { hSang: 12, a: 15, b: 3, ngay: 4 },  // 180 - 72 = 108 -> x4 = 432
          { hSang: 10, a: 22, b: 5, ngay: 3 },  // 220 - 120 = 100 -> x3 = 300
          { hSang: 8, a: 25, b: 5, ngay: 5 },   // 200 - 120 = 80 -> x5 = 400
          { hSang: 12, a: 20, b: 5, ngay: 7 },  // 240 - 120 = 120 -> x7 = 840
        ]);
        const hapThuNgay = bo.hSang * bo.a;
        const thaiNgay = 24 * bo.b;
        const rong1Ngay = hapThuNgay - thaiNgay;
        const tong = rong1Ngay * bo.ngay;
        return {
          kieu: 'nhap',
          de_bai: `Một cây xanh trong vườn quang hợp trung bình ${bo.hSang} giờ mỗi ngày (ban ngày), hấp thụ ${bo.a} gam khí CO₂ mỗi giờ. Tuy nhiên cây cũng hô hấp liên tục suốt cả ngày lẫn đêm (24 giờ/ngày), thải ra ${bo.b} gam CO₂ mỗi giờ. Hỏi sau ${bo.ngay} ngày, cây hấp thụ RÒNG (thực tế giữ lại) được bao nhiêu gam CO₂?`,
          dap_an: String(tong), dap_an_hien_thi: `${tong} g`, kieu_dap_an: 'so', don_vi: 'g',
          goi_y_1: `Cẩn thận bẫy sinh học! Quang hợp chỉ diễn ra trong ${bo.hSang} giờ có ánh sáng, còn hô hấp diễn ra đủ 24 giờ mỗi ngày (cả ngày lẫn đêm)!`,
          goi_y_2: `Mỗi ngày cây hấp thụ ${bo.hSang}·${bo.a} = ${hapThuNgay} g CO₂ và thải ra 24·${bo.b} = ${thaiNgay} g CO₂ ⇒ hấp thụ ròng ${rong1Ngay} g/ngày. Nhân với ${bo.ngay} ngày.`,
          loi_giai: `Lượng CO₂ quang hợp hấp thụ mỗi ngày: ${bo.hSang} · ${bo.a} = ${hapThuNgay} (g).\nLượng CO₂ hô hấp thải ra trong 24 giờ mỗi ngày: 24 · ${bo.b} = ${thaiNgay} (g).\nLượng CO₂ hấp thụ ròng mỗi ngày: ${hapThuNgay} − ${thaiNgay} = ${rong1Ngay} (g).\nSau ${bo.ngay} ngày: ${rong1Ngay} · ${bo.ngay} = ${tong} (g).`,
        };
      },
    },
    tn(
      'khsv_tt_truc_nghieng_hai_ban_cau_tn', 'thu_thach',
      'Trái Đất thực tế ở vị trí GẦN Mặt Trời nhất (điểm cận nhật) vào đầu tháng 1, nhưng khi đó miền Bắc Việt Nam (Bắc Bán Cầu) lại đang là MÙA ĐÔNG lạnh giá còn nước Úc (Nam Bán Cầu) lại là MÙA HÈ. Nguyên nhân khoa học nào giải thích ĐÚNG hiện tượng này?',
      [
        'Quỹ đạo Trái Đất hình elip: tháng 1 Nam Bán Cầu ở gần Mặt Trời hơn Bắc Bán Cầu hàng triệu ki-lô-mét nên nóng hơn',
        'Trái Đất tự quay quanh trục: tháng 1 Bắc Bán Cầu quay chậm lại nên lạnh, còn Nam Bán Cầu quay nhanh hơn nên nóng',
        'Trục Trái Đất nghiêng: tháng 1 Bắc Bán Cầu ngả ra xa Mặt Trời nên lạnh, Nam Bán Cầu ngả về Mặt Trời nên nóng',
        'Mặt Trời phát sáng không đều: tháng 1 nửa dưới của Mặt Trời sáng hơn nửa trên, nên Nam Bán Cầu nhận nhiều nhiệt hơn',
      ], 2,
      'Khoảng cách thay đổi nhỏ trên quỹ đạo gần tròn KHÔNG quyết định 4 mùa — yếu tố quyết định là góc chiếu của tia sáng Mặt Trời và độ dài ban ngày do độ nghiêng trục 23,5°.',
      'Xem mục Quy luật Trái Đất – Mặt Trăng và Kiến thức nâng cao Sinh – Vũ trụ trong Bài học tham khảo.',
      'Trục Trái Đất nghiêng 23,5° và giữ nguyên phương khi quay quanh Mặt Trời. Vào tháng 1, Nam Bán Cầu nghiêng về phía Mặt Trời nhận nhiều nhiệt lượng (mùa hè), trong khi Bắc Bán Cầu ngả ra xa nên ánh sáng chiếu xiên và ngày ngắn (mùa đông).'
    ),
    tn(
      'khsv_tt_vi_sao_khong_nhat_thuc_moi_thang_tn', 'thu_thach',
      'Mặt Trăng quay quanh Trái Đất mỗi tháng một vòng (nên tháng nào cũng có ngày không trăng và đêm trăng tròn), nhưng vì sao KHÔNG PHẢI tháng nào trên Trái Đất cũng xảy ra nhật thực và nguyệt thực?',
      [
        'Vì Mặt Trăng tự quay quanh trục rất chậm, nên phải vài tháng mới có một lần quay đúng mặt tối của nó về phía Trái Đất',
        'Vì Mặt Trăng chỉ lại gần Trái Đất vào mùa hè, nên các tháng còn lại nó ở quá xa và không tạo ra bóng nào cả',
        'Vì tháng nào cũng có nhật thực và nguyệt thực, nhưng thường rơi vào lúc trời nhiều mây nên con người không nhìn thấy được',
        'Vì quỹ đạo Mặt Trăng nghiêng khoảng 5° so với quỹ đạo Trái Đất, nên đa số tháng các bóng bị lệch lên hoặc lệch xuống',
      ], 3,
      'Ba thiên thể Mặt Trời – Trái Đất – Mặt Trăng chỉ thẳng hàng tuyệt đối trong không gian 3 chiều khi Mặt Trăng đi qua giao tuyến hai mặt phẳng quỹ đạo.',
      'Xem mục Kiến thức nâng cao Sinh – Vũ trụ trong Bài học tham khảo về góc nghiêng quỹ đạo Mặt Trăng.',
      'Do mặt phẳng quỹ đạo của Mặt Trăng nghiêng khoảng 5° so với mặt phẳng hoàng đạo (quỹ đạo Trái Đất quanh Mặt Trời), đa số kỳ trăng non/trăng tròn Mặt Trăng nằm hơi cao hơn hoặc thấp hơn đường thẳng nối Mặt Trời – Trái Đất nên không xảy ra thực.'
    ),
    tn(
      'khsv_tt_chu_trinh_carbon_he_sinh_thai_tn', 'thu_thach',
      'Khi con người đồng thời đốt lượng lớn nhiên liệu hoá thạch (than, dầu) và phá rừng diện rộng trên toàn cầu, tác động kép nào xảy ra đối với chu trình carbon và khí hậu Trái Đất?',
      [
        'Lượng CO₂ thải ra tăng trong khi rừng hấp thụ ít đi, làm hiệu ứng nhà kính mạnh thêm và nước biển bị axit hoá',
        'Lượng CO₂ thải ra tăng nhưng đại dương hấp thụ hết, nên khí hậu giữ nguyên còn nước biển thì bớt axit hơn trước',
        'Lượng CO₂ giảm đi vì có ít cây hô hấp hơn, nên Trái Đất mất dần lớp khí giữ nhiệt và cứ thế lạnh đi',
        'Lượng O₂ tăng lên do than và dầu cháy sinh ra, bù lại phần rừng đã mất, nên chu trình carbon tự cân bằng trở lại',
      ], 0,
      'Hãy phân tích cả hai phía của cán cân chu trình carbon: đầu vào (phát thải CO₂) và đầu ra (hấp thụ CO₂ nhờ quang hợp của rừng).',
      'Kết hợp kiến thức về quang hợp, nhiên liệu hoá thạch và hiệu ứng nhà kính trong Bài học tham khảo.',
      'Đốt nhiên liệu hoá thạch giải phóng lượng lớn carbon cổ đại thành CO₂, còn phá rừng làm mất đi lực lượng quang hợp hấp thụ CO₂; hậu quả kép là CO₂ tích tụ mạnh trong khí quyển gây nóng lên toàn cầu và hoà tan thêm vào đại dương gây axit hoá nước biển.'
    ),
  ],

  // ==================== 5. HIEU BIET XA HOI: DIA LY VN & THE GIOI (16 mau, 4 bo sinh dong) ====================
  xh_dia_ly: [
    // CO BAN (5: 1 sinh dong + 4 trac nghiem)
    {
      id: 'xh_mui_gio_cb', do_kho: 'co_ban', kieu: 'nhap',
      sinh(rng) {
        const noi = chon(rng, [
          { ten: 'Tokyo (Nhật Bản)', utc: 9 },
          { ten: 'Singapore', utc: 8 },
          { ten: 'Bắc Kinh (Trung Quốc)', utc: 8 },
          { ten: 'Seoul (Hàn Quốc)', utc: 9 },
          { ten: 'Sydney (Úc)', utc: 10 },
          { ten: 'London (Anh)', utc: 0 },
          { ten: 'Paris (Pháp)', utc: 1 },
        ]);
        const diff = noi.utc - 7;
        // Chon gio VN sao cho gio o noi kia van trong cung ngay (0..23)
        const minVn = Math.max(7, -diff + 1);
        const maxVn = Math.min(20, 23 - diff);
        const gioVn = randInt(rng, minVn, maxVn);
        const gioDich = gioVn + diff;
        const dauUtc = noi.utc >= 0 ? `UTC+${noi.utc}` : `UTC${noi.utc}`;
        return {
          kieu: 'nhap',
          de_bai: `Việt Nam thuộc múi giờ UTC+7, còn ${noi.ten} thuộc múi giờ ${dauUtc}. Khi ở Việt Nam đang là ${gioVn} giờ cùng ngày thì ở ${noi.ten} là mấy giờ? (Nhập số giờ từ 0 đến 23)`,
          dap_an: String(gioDich), dap_an_hien_thi: `${gioDich} giờ`, kieu_dap_an: 'gio', don_vi: 'giờ',
          goi_y_1: 'Áp dụng công thức: Giờ nơi đến = Giờ Việt Nam + (múi giờ nơi đến − 7).',
          goi_y_2: `Chênh lệch múi giờ là ${noi.utc} − 7 = ${diff >= 0 ? '+' + diff : diff} giờ. Lấy ${gioVn} ${diff >= 0 ? '+' : '−'} ${Math.abs(diff)}.`,
          loi_giai: `Chênh lệch múi giờ giữa ${noi.ten} (${dauUtc}) và Việt Nam (UTC+7): ${noi.utc} − 7 = ${diff >= 0 ? '+' + diff : diff} giờ.\nGiờ tại ${noi.ten}: ${gioVn} ${diff >= 0 ? '+' : '−'} ${Math.abs(diff)} = ${gioDich} giờ.`,
        };
      },
    },
    tn(
      'xh_dai_duong_lon_nhat_cb', 'co_ban',
      'Đại dương nào có diện tích LỚN NHẤT và sâu nhất trên Trái Đất?',
      [
        'Bắc Băng Dương',
        'Thái Bình Dương',
        'Ấn Độ Dương',
        'Đại Tây Dương',
      ], 1,
      'Đại dương này nằm giữa châu Á – châu Đại Dương ở phía Tây và châu Mỹ ở phía Đông, chiếm gần một phần ba bề mặt Trái Đất.',
      'Rãnh Mariana sâu nhất thế giới (~11 km) nằm dưới đáy đại dương này.',
      'Thái Bình Dương là đại dương lớn nhất và sâu nhất hành tinh, bao phủ khoảng 30% diện tích bề mặt Trái Đất.'
    ),
    tn(
      'xh_chau_luc_dong_dan_cb', 'co_ban',
      'Châu lục nào vừa có diện tích LỚN NHẤT vừa có số dân ĐÔNG NHẤT thế giới?',
      [
        'Châu Mỹ',
        'Châu Âu',
        'Châu Á',
        'Châu Phi',
      ], 2,
      'Việt Nam, Ấn Độ, Trung Quốc và Nhật Bản đều thuộc châu lục này.',
      'Châu lục này chiếm gần 60% tổng dân số toàn cầu.',
      'Châu Á là châu lục lớn nhất (khoảng 44,5 triệu km²) và đông dân nhất thế giới.'
    ),
    tn(
      'xh_hoang_sa_truong_sa_cb', 'co_ban',
      'Hai quần đảo xa bờ thuộc chủ quyền Việt Nam trên Biển Đông là quần đảo Hoàng Sa và quần đảo Trường Sa lần lượt thuộc hai tỉnh/thành phố nào của nước ta?',
      [
        'Hoàng Sa thuộc tỉnh Khánh Hoà; Trường Sa thuộc TP. Đà Nẵng',
        'Hoàng Sa thuộc TP. Hải Phòng; Trường Sa thuộc tỉnh Cà Mau',
        'Hoàng Sa thuộc tỉnh Quảng Ngãi; Trường Sa thuộc tỉnh Lâm Đồng',
        'Hoàng Sa thuộc TP. Đà Nẵng; Trường Sa thuộc tỉnh Khánh Hoà',
      ], 3,
      'Cả hai tỉnh/thành phố này đều nằm ở khu vực Duyên hải Nam Trung Bộ.',
      'Xem mục Chủ quyền biển đảo Việt Nam trong Bài học tham khảo.',
      'Quần đảo Hoàng Sa trực thuộc thành phố Đà Nẵng và quần đảo Trường Sa trực thuộc tỉnh Khánh Hoà — là bộ phận lãnh thổ thiêng liêng không thể tách rời của Việt Nam.'
    ),
    tn(
      'xh_khi_hau_vn_cb', 'co_ban',
      'Khí hậu Việt Nam mang tính chất đặc trưng nào sau đây?',
      [
        'Nhiệt đới ẩm gió mùa',
        'Ôn đới hải dương',
        'Cận nhiệt địa trung hải',
        'Nhiệt đới khô, nửa hoang mạc',
      ], 0,
      'Việt Nam nằm trong vùng nội chí tuyến, tiếp giáp Biển Đông rộng lớn và chịu tác động của hai mùa gió chính.',
      'Nhiệt độ trung bình năm cao, độ ẩm lớn, lượng mưa dồi dào và có gió mùa Đông Bắc – Tây Nam.',
      'Nước ta có khí hậu nhiệt đới ẩm gió mùa: nắng nhiều, ẩm cao, mưa lớn và phân hoá theo mùa gió cũng như theo vĩ độ Bắc – Nam.'
    ),

    // VAN DUNG (6: 1 sinh dong + 5 trac nghiem)
    {
      id: 'xh_mat_do_dan_so_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { ten: 'tỉnh A', dan: 1200000, dt: 4000, md: 300 },
          { ten: 'huyện B', dan: 180000, dt: 450, md: 400 },
          { ten: 'thành phố C', dan: 900000, dt: 600, md: 1500 },
          { ten: 'tỉnh D', dan: 750000, dt: 3000, md: 250 },
          { ten: 'quận E', dan: 240000, dt: 80, md: 3000 },
          { ten: 'tỉnh G', dan: 1600000, dt: 3200, md: 500 },
        ]);
        return {
          kieu: 'nhap',
          de_bai: `Một địa phương (${bo.ten}) có số dân là ${bo.dan.toLocaleString('en-US').replace(/,/g, '.')} người và diện tích đất liền là ${bo.dt.toLocaleString('en-US').replace(/,/g, '.')} km². Tính mật độ dân số của địa phương đó (đơn vị: người/km²).`,
          dap_an: String(bo.md), dap_an_hien_thi: `${bo.md} người/km²`, kieu_dap_an: 'so', don_vi: 'người/km²',
          goi_y_1: 'Áp dụng công thức: Mật độ dân số = Tổng số dân / Tổng diện tích đất liền.',
          goi_y_2: `Lấy ${bo.dan.toLocaleString('en-US').replace(/,/g, '.')} chia cho ${bo.dt.toLocaleString('en-US').replace(/,/g, '.')}.`,
          loi_giai: `Mật độ dân số của ${bo.ten}:\nD = ${bo.dan.toLocaleString('en-US').replace(/,/g, '.')} : ${bo.dt.toLocaleString('en-US').replace(/,/g, '.')} = ${bo.md} (người/km²).`,
        };
      },
    },
    tn(
      'xh_thu_do_uc_vd', 'van_dung',
      'Thủ đô chính thức của nước Úc (Australia) là thành phố nào sau đây?',
      [
        'Brisbane',
        'Canberra',
        'Melbourne',
        'Sydney',
      ], 1,
      'Cẩn thận bẫy quen thuộc! Thành phố đông dân và nổi tiếng nhất với Nhà hát Con Sò KHÔNG phải thủ đô.',
      'Thủ đô nước Úc được xây dựng riêng nằm giữa hai thành phố lớn Sydney và Melbourne.',
      'Canberra mới là thủ đô chính thức của nước Úc (được chọn năm 1908 để dung hoà giữa hai thành phố lớn Sydney và Melbourne).'
    ),
    tn(
      'xh_thu_do_my_vd', 'van_dung',
      'Thủ đô của Hợp chúng quốc Hoa Kỳ (Mỹ) là thành phố nào?',
      [
        'Philadelphia',
        'Los Angeles',
        'Washington, D.C.',
        'New York',
      ], 2,
      'New York là trung tâm tài chính lớn nhất nhưng KHÔNG phải thủ đô hành chính của Mỹ.',
      'Tên thủ đô được đặt theo vị Tổng thống đầu tiên của Hoa Kỳ.',
      'Washington, D.C. là thủ đô của Hoa Kỳ (nơi đặt Nhà Trắng và Điện Capitol), còn New York là thành phố đông dân và trung tâm kinh tế lớn nhất.'
    ),
    tn(
      'xh_vua_lua_dbscl_vd', 'van_dung',
      'Đồng bằng nào rộng lớn nhất và là vựa lúa, vựa trái cây, thuỷ sản lớn nhất của Việt Nam?',
      [
        'Đồng bằng Thanh – Nghệ – Tĩnh',
        'Đồng bằng duyên hải miền Trung',
        'Đồng bằng sông Hồng',
        'Đồng bằng sông Cửu Long',
      ], 3,
      'Đồng bằng này nằm ở cực Nam Tổ quốc, được bồi đắp bởi phù sa hệ thống sông Mê Kông (sông Tiền và sông Hậu).',
      'Xem mục Địa lý Việt Nam trong Bài học tham khảo.',
      'Đồng bằng sông Cửu Long rộng khoảng 40.000 km², địa hình thấp phẳng, mạng lưới kênh rạch chằng chịt, đóng góp hơn 50% sản lượng lúa cả nước.'
    ),
    tn(
      'xh_dia_hinh_vn_vd', 'van_dung',
      'Đặc điểm nổi bật nhất về tỉ lệ địa hình đất liền của Việt Nam là gì?',
      [
        'Khoảng 3/4 là đồi núi (chủ yếu là núi thấp), 1/4 là đồng bằng',
        'Khoảng 3/4 là đồng bằng (chủ yếu ở ven biển), 1/4 là đồi núi',
        'Khoảng 1/2 là đồng bằng (chủ yếu ở phía Bắc), 1/2 là núi cao',
        'Khoảng 3/4 là cao nguyên (chủ yếu ở phía Nam), 1/4 là núi đá',
      ], 0,
      'Dãy Trường Sơn và vùng núi Tây Bắc, Đông Bắc chiếm phần lớn diện tích lãnh thổ đất liền nước ta.',
      'Xem mục Địa lý Việt Nam trong Bài học tham khảo về tỉ lệ đồi núi và đồng bằng.',
      'Địa hình đất liền Việt Nam có tới 3/4 diện tích là đồi núi (trong đó chủ yếu là đồi núi thấp dưới 1.000 m), 1/4 là đồng bằng.'
    ),
    tn(
      'xh_an_toan_bao_lu_vd', 'van_dung',
      'Khi địa phương có cảnh báo bão lớn sắp đổ bộ hoặc lũ quét vùng núi, hành động nào sau đây là AN TOÀN và ĐÚNG quy tắc phòng chống thiên tai?',
      [
        'Theo dõi thông báo, nhưng chờ nước vào tới nhà rồi mới sơ tán để khỏi mất công dọn đồ quá sớm',
        'Theo dõi thông báo, ở trong nhà kiên cố hoặc sơ tán sớm lên nơi cao, không lội qua nước chảy xiết',
        'Tranh thủ trước lúc bão vào, lội qua suối sang nhà người thân vì ở đông người sẽ yên tâm hơn',
        'Tìm gốc cây to hoặc cột điện thật chắc để đứng trú khi gió giật mạnh mà mình chưa kịp về tới nhà',
      ], 1,
      'Nước lũ chảy xiết chỉ cao tới đầu gối đã đủ cuốn trôi người, còn cây to ngoài trời dễ đổ gãy và hút sét.',
      'An toàn tính mạng luôn đặt lên hàng đầu: tránh xa dòng nước xiết, cây cao, dây điện đứt và tuân thủ lệnh sơ tán.',
      'Khi có bão/lũ quét, cần cập nhật cảnh báo chính thức, chằng chống nhà cửa hoặc sơ tán sớm tới khu vực cao kiên cố, tuyệt đối không lội qua dòng nước chảy xiết hay trú dưới cây cao.'
    ),

    // NANG CAO (5: 2 sinh dong + 3 trac nghiem)
    {
      id: 'xh_mui_gio_qua_ngay_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const ca = chon(rng, [
          // VN (UTC+7) -> New York (UTC-5): cham hon 12 gio
          { tu: 'Việt Nam (UTC+7)', den: 'New York, Mỹ (UTC−5)', diff: -12, gioA: chon(rng, [8, 9, 10, 11, 19, 20, 21]) },
          // VN (UTC+7) -> London (UTC+0): cham hon 7 gio (xuyen qua 0h khi VN 1h..6h)
          { tu: 'Việt Nam (UTC+7)', den: 'London, Anh (UTC+0)', diff: -7, gioA: chon(rng, [2, 3, 4, 5, 6]) },
          // VN (UTC+7) -> Sydney (UTC+10): nhanh hon 3 gio (xuyen qua 24h khi VN 22h, 23h)
          { tu: 'Việt Nam (UTC+7)', den: 'Sydney, Úc (UTC+10)', diff: 3, gioA: chon(rng, [21, 22, 23]) },
          // London (UTC+0) -> VN (UTC+7): nhanh hon 7 gio (xuyen qua 24h khi London 18h..22h)
          { tu: 'London, Anh (UTC+0)', den: 'Việt Nam (UTC+7)', diff: 7, gioA: chon(rng, [18, 19, 20, 21, 22]) },
        ]);
        const raw = ca.gioA + ca.diff;
        const gioB = ((raw % 24) + 24) % 24;
        const ghiChuNgay = raw >= 24 ? 'ngày hôm sau' : raw < 0 ? 'ngày hôm trước' : 'cùng ngày';
        return {
          kieu: 'nhap',
          de_bai: `Khi ở ${ca.tu} đang là ${ca.gioA} giờ, hỏi cùng thời điểm đó ở ${ca.den} là mấy giờ? (Chú ý trường hợp chuyển sang ngày hôm trước/hôm sau; nhập số giờ từ 0 đến 23)`,
          dap_an: String(gioB), dap_an_hien_thi: `${gioB} giờ (${ghiChuNgay})`, kieu_dap_an: 'gio', don_vi: 'giờ',
          goi_y_1: 'Tính chênh lệch múi giờ rồi cộng vào giờ ban đầu; nếu kết quả ≥ 24 thì trừ 24, nếu < 0 thì cộng 24.',
          goi_y_2: `Chênh lệch là ${ca.diff >= 0 ? '+' + ca.diff : ca.diff} giờ ⇒ ${ca.gioA} ${ca.diff >= 0 ? '+' : '−'} ${Math.abs(ca.diff)} = ${raw}. Quy đổi về khung 0–23 giờ.`,
          loi_giai: `Chênh lệch múi giờ là ${ca.diff >= 0 ? '+' + ca.diff : ca.diff} giờ.\nTa tính: ${ca.gioA} ${ca.diff >= 0 ? '+' : '−'} ${Math.abs(ca.diff)} = ${raw}.\nQuy đổi sang đồng hồ 24 giờ: ${gioB} giờ (${ghiChuNgay}).`,
        };
      },
    },
    {
      id: 'xh_mat_do_so_sanh_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { d1: 1500000, s1: 3000, md1: 500, d2: 600000, s2: 3000, md2: 200 },
          { d1: 2400000, s1: 2000, md1: 1200, d2: 900000, s2: 1500, md2: 600 },
          { d1: 1800000, s1: 1500, md1: 1200, d2: 700000, s2: 2000, md2: 350 },
          { d1: 1000000, s1: 1250, md1: 800, d2: 450000, s2: 1500, md2: 300 },
        ]);
        const chenh = bo.md1 - bo.md2;
        return {
          kieu: 'nhap',
          de_bai: `Tỉnh A có ${bo.d1.toLocaleString('en-US').replace(/,/g, '.')} dân trên diện tích ${bo.s1.toLocaleString('en-US').replace(/,/g, '.')} km². Tỉnh B có ${bo.d2.toLocaleString('en-US').replace(/,/g, '.')} dân trên diện tích ${bo.s2.toLocaleString('en-US').replace(/,/g, '.')} km². Hỏi mật độ dân số tỉnh A cao hơn tỉnh B bao nhiêu người/km²?`,
          dap_an: String(chenh), dap_an_hien_thi: `${chenh} người/km²`, kieu_dap_an: 'so', don_vi: 'người/km²',
          goi_y_1: 'Tính riêng mật độ dân số từng tỉnh bằng công thức (Dân số / Diện tích), rồi lấy hiệu hai mật độ.',
          goi_y_2: `Mật độ tỉnh A = ${bo.md1} người/km²; mật độ tỉnh B = ${bo.md2} người/km². Lấy ${bo.md1} − ${bo.md2}.`,
          loi_giai: `Mật độ dân số tỉnh A: ${bo.d1.toLocaleString('en-US').replace(/,/g, '.')} : ${bo.s1.toLocaleString('en-US').replace(/,/g, '.')} = ${bo.md1} (người/km²).\nMật độ dân số tỉnh B: ${bo.d2.toLocaleString('en-US').replace(/,/g, '.')} : ${bo.s2.toLocaleString('en-US').replace(/,/g, '.')} = ${bo.md2} (người/km²).\nHiệu mật độ: ${bo.md1} − ${bo.md2} = ${chenh} (người/km²).`,
        };
      },
    },
    tn(
      'xh_xam_nhap_man_dbscl_nc', 'nang_cao',
      'Vì sao Đồng bằng sông Cửu Long (Việt Nam) là một trong những vùng chịu ảnh hưởng nặng nề nhất của biến đổi khí hậu và nước biển dâng?',
      [
        'Vì đất cao và dốc về phía biển, nên nước mưa chảy đi rất nhanh, không giữ lại được cho mùa khô',
        'Vì vùng này hầu như không có sông ngòi, nên mùa khô phải đưa nước biển vào tưới cho ruộng lúa',
        'Vì đất thấp, bằng phẳng và giáp biển nhiều phía, nên mùa khô nước mặn dễ lấn sâu vào đồng ruộng',
        'Vì vùng này mưa quanh năm và không có mùa khô, nên nước sông luôn tràn bờ, đẩy muối vào ruộng',
      ], 2,
      'Hãy xem độ cao địa hình của Đồng bằng sông Cửu Long so với mực nước biển (chỉ cao trung bình 1–2 m).',
      'Khi nước biển dâng và dòng chảy sông Mê Kông mùa khô giảm, nước mặn từ biển dễ đẩy sâu vào kênh rạch làm hại ruộng lúa và cây ăn trái.',
      'Địa hình Đồng bằng sông Cửu Long thấp phẳng và nhiều cửa sông thông ra biển nên khi mực nước biển dâng cộng hạn hán mùa khô, tình trạng xâm nhập mặn và sạt lở bờ sông diễn ra rất nghiêm trọng.'
    ),
    tn(
      'xh_phan_hoa_khi_hau_bac_nam_nc', 'nang_cao',
      'Cùng nằm trong vùng nhiệt đới nhưng vì sao miền Bắc Việt Nam (như Hà Nội) có mùa đông lạnh, còn miền Nam (như TP. Hồ Chí Minh) lại nóng quanh năm với hai mùa mưa – khô rõ rệt?',
      [
        'Vì miền Bắc giáp biển nên đón gió lạnh từ đại dương, còn miền Nam nằm sâu trong đất liền nên ấm hơn',
        'Vì miền Bắc có nhiều núi cao phủ tuyết quanh năm làm lạnh không khí, còn miền Nam chỉ có đồng bằng',
        'Vì mùa đông miền Bắc ở xa Mặt Trời hơn miền Nam hàng triệu ki-lô-mét, nên nhận được ít nhiệt hơn hẳn',
        'Vì gió mùa Đông Bắc lạnh thổi thẳng vào miền Bắc, còn vào tới miền Nam thì đã yếu đi và bị núi chắn bớt',
      ], 3,
      'Hãy nhớ hướng thổi của gió mùa Đông Bắc vào mùa đông và vai trò chắn gió của dãy núi Bạch Mã (ở miền Trung).',
      'Miền Bắc gần trung tâm áp cao lạnh phương Bắc hơn; càng vào Nam gió mùa Đông Bắc càng biến tính ấm lên và bị địa hình chắn lại.',
      'Gió mùa Đông Bắc lạnh tràn từ phương Bắc vào miền Bắc tạo nên mùa đông lạnh; khi đi xuống phía Nam, gió bị dãy Bạch Mã chắn và suy yếu nên miền Nam nóng ẩm quanh năm, chia thành hai mùa mưa và khô.'
    ),
    tn(
      'xh_thu_do_hay_nham_nc', 'nang_cao',
      'Cặp Quốc gia – Thủ đô nào sau đây là CHÍNH XÁC 100%?',
      [
        'Canada — Ottawa; Brazil — Brasília',
        'Canada — Toronto; Brazil — Brasília',
        'Canada — Ottawa; Brazil — São Paulo',
        'Úc — Canberra; Hoa Kỳ — New York',
      ], 0,
      'Cẩn thận với những thành phố du lịch/kinh tế cực nổi tiếng nhưng KHÔNG phải thủ đô (Toronto, Rio, Sydney, New York, Osaka).',
      'Xem mục Thủ đô dễ nhầm trong Bài học tham khảo.',
      'Thủ đô Canada là Ottawa (không phải Toronto) và thủ đô Brazil là Brasília (không phải Rio de Janeiro hay São Paulo).'
    ),

    // THU THACH (4: 3 bo sinh so dong nhieu buoc + 1 trac nghiem phan tich tong hop)
    {
      id: 'xh_tt_chuyen_bay_xuyen_mui_gio', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { tp: 'Tokyo (Nhật Bản, UTC+9)', utc: 9, h0: 21, T: 5 },   // 21+5+2=28 -> 4h
          { tp: 'Sydney (Úc, UTC+10)', utc: 10, h0: 19, T: 9 },      // 19+9+3=31 -> 7h
          { tp: 'London (Anh, UTC+0)', utc: 0, h0: 23, T: 13 },      // 23+13-7=29 -> 5h
          { tp: 'London (Anh, UTC+0)', utc: 0, h0: 9, T: 12 },       // 9+12-7=14 -> 14h
          { tp: 'Paris (Pháp, UTC+1)', utc: 1, h0: 22, T: 12 },      // 22+12-6=28 -> 4h
          { tp: 'New York (Hoa Kỳ, UTC−5)', utc: -5, h0: 10, T: 18 },// 10+18-12=16 -> 16h
          { tp: 'New York (Hoa Kỳ, UTC−5)', utc: -5, h0: 20, T: 17 },// 20+17-12=25 -> 1h
          { tp: 'Dubai (UAE, UTC+4)', utc: 4, h0: 1, T: 7 },         // 1+7-3=5 -> 5h
        ]);
        const lech = bo.utc - 7;
        const tong = bo.h0 + bo.T + lech;
        const gioHaCanh = ((tong % 24) + 24) % 24;
        return {
          kieu: 'nhap',
          de_bai: `Một chuyến bay cất cánh từ Hà Nội (UTC+7) lúc ${bo.h0} giờ địa phương, bay thẳng hết ${bo.T} giờ để tới ${bo.tp}. Hỏi lúc máy bay hạ cánh, đồng hồ giờ ĐỊA PHƯƠNG tại thành phố đích đang chỉ mấy giờ (theo hệ 24 giờ, 0–23)?`,
          dap_an: String(gioHaCanh), dap_an_hien_thi: `${gioHaCanh} giờ`, kieu_dap_an: 'gio', don_vi: 'giờ',
          goi_y_1: `Bước 1: Cộng thời gian bay (${bo.T} giờ) vào giờ cất cánh để ra giờ tại Hà Nội lúc hạ cánh. Bước 2: Cộng thêm độ lệch múi giờ (${bo.utc} − 7 = ${lech >= 0 ? '+' + lech : lech} giờ), rồi điều chỉnh theo vòng 24 giờ.`,
          goi_y_2: `Tính ${bo.h0} + ${bo.T} + (${lech}) = ${tong}. ${tong >= 24 ? `Vì ${tong} ≥ 24 nên trừ 24.` : (tong < 0 ? `Vì ${tong} < 0 nên cộng 24.` : 'Kết quả nằm trong khoảng 0..23 giờ.')}`,
          loi_giai: `Giờ Hà Nội lúc hạ cánh (tính cộng dồn): ${bo.h0} + ${bo.T} = ${bo.h0 + bo.T} (giờ).\nĐộ lệch múi giờ đích so với Hà Nội: ${bo.utc} − 7 = ${lech} (giờ).\nGiờ địa phương đích: ${bo.h0 + bo.T} + (${lech}) = ${tong} ⇒ ${tong >= 24 ? `${tong} − 24 = ${gioHaCanh}` : (tong < 0 ? `${tong} + 24 = ${gioHaCanh}` : String(gioHaCanh))} (giờ).`,
        };
      },
    },
    {
      id: 'xh_tt_nhiet_do_dinh_nui', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        if (rng() < 0.6) {
          const bo = chon(rng, [
            { h1: 200, h2: 2200, t1: 28 }, // dh=2000 -> giam 12 -> 16
            { h1: 500, h2: 3000, t1: 26 }, // dh=2500 -> giam 15 -> 11
            { h1: 100, h2: 3100, t1: 25 }, // dh=3000 -> giam 18 -> 7
            { h1: 400, h2: 1900, t1: 30 }, // dh=1500 -> giam 9 -> 21
            { h1: 300, h2: 2800, t1: 24 }, // dh=2500 -> giam 15 -> 9
            { h1: 150, h2: 2650, t1: 22.5 }, // dh=2500 -> giam 15 -> 7.5
          ]);
          const dh = bo.h2 - bo.h1;
          const giam = (dh / 100) * 0.6;
          const t2 = Math.round((bo.t1 - giam) * 10) / 10;
          return {
            kieu: 'nhap',
            de_bai: `Theo quy luật đai cao khí hậu, trung bình cứ lên cao 100 m nhiệt độ không khí giảm 0,6°C. Biết tại chân núi ở độ cao ${bo.h1} m nhiệt độ là ${fmtVN(bo.t1)}°C. Tính nhiệt độ không khí tại đỉnh núi ở độ cao ${bo.h2} m (°C).`,
            dap_an: String(t2), dap_an_hien_thi: `${fmtVN(t2)}°C`, kieu_dap_an: 'so', don_vi: '°C',
            goi_y_1: `Bước 1: Tính độ chênh lệch độ cao giữa đỉnh và chân núi (${bo.h2} − ${bo.h1} m). Bước 2: Chia cho 100 rồi nhân 0,6°C để ra mức nhiệt giảm đi, sau đó lấy nhiệt độ chân núi trừ mức giảm.`,
            goi_y_2: `Chênh lệch độ cao Δh = ${dh} m ⇒ nhiệt độ giảm (${dh} / 100) × 0,6 = ${fmtVN(giam)}°C. Lấy ${fmtVN(bo.t1)} − ${fmtVN(giam)}.`,
            loi_giai: `Chênh lệch độ cao từ chân lên đỉnh núi: ${bo.h2} − ${bo.h1} = ${dh} (m).\nNhiệt độ giảm đi: (${dh} : 100) · 0,6 = ${fmtVN(giam)} (°C).\nNhiệt độ tại đỉnh núi: ${fmtVN(bo.t1)} − ${fmtVN(giam)} = ${fmtVN(t2)} (°C).`,
          };
        }
        const bo = chon(rng, [
          { t1: 29, t2: 17, dh: 2000 },
          { t1: 27, t2: 12, dh: 2500 },
          { t1: 31, t2: 13, dh: 3000 },
          { t1: 26, t2: 17, dh: 1500 },
          { t1: 24, t2: 15, dh: 1500 },
        ]);
        const dt = bo.t1 - bo.t2;
        return {
          kieu: 'nhap',
          de_bai: `Biết cứ lên cao 100 m nhiệt độ không khí giảm 0,6°C. Một ngày nắng ráo, người ta đo nhiệt độ ở chân núi là ${bo.t1}°C và tại đỉnh núi là ${bo.t2}°C. Hỏi đỉnh núi cao hơn chân núi bao nhiêu MÉT?`,
          dap_an: String(bo.dh), dap_an_hien_thi: `${bo.dh} m`, kieu_dap_an: 'so', don_vi: 'm',
          goi_y_1: `Tính độ chênh lệch nhiệt độ Δt = ${bo.t1} − ${bo.t2} (°C). Mỗi 0,6°C tương ứng với 100 m độ cao ⇒ Δh = (Δt / 0,6) × 100.`,
          goi_y_2: `Δt = ${dt}°C ⇒ số lần 100 m là ${dt} : 0,6 = ${bo.dh / 100}. Nhân với 100 m.`,
          loi_giai: `Chênh lệch nhiệt độ giữa chân và đỉnh núi: ${bo.t1} − ${bo.t2} = ${dt} (°C).\nĐỉnh núi cao hơn chân núi: (${dt} : 0,6) · 100 = ${bo.dh} (m).`,
        };
      },
    },
    {
      id: 'xh_tt_ti_le_ban_do', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { tiLe: '1 : 500.000', S: 500000, dCm: 12, v: 60 },   // 60 km -> 1h (hoi km)
          { tiLe: '1 : 1.000.000', S: 1000000, dCm: 18, v: 60 },// 180 km -> 3h
          { tiLe: '1 : 2.000.000', S: 2000000, dCm: 15, v: 75 },// 300 km -> 4h
          { tiLe: '1 : 2.500.000', S: 2500000, dCm: 8, v: 50 }, // 200 km -> 4h
          { tiLe: '1 : 500.000', S: 500000, dCm: 24, v: 60 },   // 120 km -> 2h
          { tiLe: '1 : 2.000.000', S: 2000000, dCm: 12, v: 80 },// 240 km -> 3h
        ]);
        const km = (bo.dCm * bo.S) / 100000;
        const hoiGio = rng() < 0.5;
        if (hoiGio) {
          const gio = km / bo.v;
          return {
            kieu: 'nhap',
            de_bai: `Trên một bản đồ địa lý có tỉ lệ ${bo.tiLe}, khoảng cách đo được giữa thành phố A và thành phố B là ${bo.dCm} cm. Nếu một ô tô đi thẳng từ A đến B với tốc độ trung bình ${bo.v} km/h thì hết bao nhiêu GIỜ?`,
            dap_an: String(gio), dap_an_hien_thi: `${gio} giờ`, kieu_dap_an: 'so', don_vi: 'giờ',
            goi_y_1: `Bước 1: Đổi tỉ lệ bản đồ ra thực tế: nhân ${bo.dCm} cm với ${bo.S.toLocaleString('en-US').replace(/,/g, '.')} rồi chia cho 100.000 (vì 1 km = 100.000 cm) để ra km. Bước 2: Tính thời gian t = s / v.`,
            goi_y_2: `1 cm trên bản đồ ứng với ${bo.S / 100000} km thực tế ⇒ quãng đường AB = ${bo.dCm} × ${bo.S / 100000} = ${km} km. Chia cho ${bo.v} km/h.`,
            loi_giai: `Tỉ lệ ${bo.tiLe} nghĩa là 1 cm trên bản đồ ứng với ${bo.S / 100000} km ngoài thực tế (vì 1 km = 100.000 cm).\nKhoảng cách thực tế AB: ${bo.dCm} · ${bo.S / 100000} = ${km} (km).\nThời gian ô tô đi từ A đến B: ${km} : ${bo.v} = ${gio} (giờ).`,
          };
        }
        return {
          kieu: 'nhap',
          de_bai: `Trên một bản đồ Việt Nam có tỉ lệ ${bo.tiLe}, khoảng cách đo được giữa hai địa điểm là ${bo.dCm} cm. Hỏi khoảng cách thực tế ngoài đời giữa hai địa điểm đó là bao nhiêu ki-lô-mét (km)?`,
          dap_an: String(km), dap_an_hien_thi: `${km} km`, kieu_dap_an: 'so', don_vi: 'km',
          goi_y_1: 'Nhớ quy đổi: 1 km = 1.000 m = 100.000 cm (bỏ 5 chữ số 0 khi đổi từ cm sang km)!',
          goi_y_2: `1 cm trên bản đồ ứng với ${bo.S / 100000} km thực tế. Nhân ${bo.dCm} với ${bo.S / 100000}.`,
          loi_giai: `Khoảng cách thực tế theo cm: ${bo.dCm} · ${bo.S} = ${bo.dCm * bo.S} (cm).\nĐổi sang km (chia cho 100.000): ${bo.dCm * bo.S} : 100.000 = ${km} (km).`,
        };
      },
    },
    tn(
      'xh_tt_xam_nhap_man_dbscl_tn', 'thu_thach',
      'Vì sao tình trạng xâm nhập mặn ở Đồng bằng sông Cửu Long những năm gần đây ngày càng nghiêm trọng và cần giải pháp thích ứng tổng hợp?',
      [
        'Mưa quá nhiều trong mùa khô cuốn muối từ biển vào ruộng, trong khi người dân ngừng hẳn việc hút nước ngầm',
        'Nước biển dâng, đập thượng nguồn làm giảm nước ngọt mùa khô và hút nước ngầm quá mức khiến đất sụt lún',
        'Sông Mê Kông đổ về quá nhiều nước ngọt trong mùa khô, làm nước biển bị dồn ngược vào các kênh rạch',
        'Đất đồng bằng được phù sa bồi cao lên rất nhanh, nên nước biển không rút ra được và đọng lại trong ruộng',
      ], 1,
      'Xâm nhập mặn ở ĐBSCL không chỉ có 1 nguyên nhân duy nhất mà là sự cộng hưởng giữa biển (nước biển dâng), thượng nguồn (dòng chảy ngọt giảm) và nội tại (sụt lún đất).',
      'Xem mục Thiên tai & Biến đổi khí hậu trong Bài học tham khảo.',
      'ĐBSCL là đồng bằng thấp bị tác động kép: nước biển dâng đẩy nước mặn vào sâu, trong khi dòng chảy nước ngọt mùa khô từ thượng nguồn sông Mê Kông suy giảm và khai thác nước ngầm gây sụt lún mặt đất.'
    ),
  ],

  // ==================== 6. HIEU BIET XA HOI: TAI CHINH, SUC KHOE & KY NANG SO (16 mau, 4 bo sinh dong) ====================
  xh_doi_song: [
    // CO BAN (5: 1 sinh dong + 4 trac nghiem)
    {
      id: 'xh_ngan_sach_tieu_vat_cb', do_kho: 'co_ban', kieu: 'nhap',
      sinh(rng) {
        const tong = chon(rng, [200, 300, 400, 500]);
        const pctTk = chon(rng, [20, 25, 30]);
        const tietKiem = (tong * pctTk) / 100;
        const nhuCau = chon(rng, [80, 100, 120]);
        const conLai = tong - tietKiem - nhuCau;
        if (rng() < 0.5) {
          return {
            kieu: 'nhap',
            de_bai: `Bạn Minh có ${tong} nghìn đồng tiền tiêu vặt tháng này. Minh quyết định để dành tiết kiệm ${pctTk}% tổng số tiền, và chi ${nhuCau} nghìn đồng cho nhu cầu học tập thiết yếu (vở, bút). Hỏi Minh còn lại bao nhiêu nghìn đồng cho các mong muốn cá nhân?`,
            dap_an: String(conLai), dap_an_hien_thi: `${conLai} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
            goi_y_1: `Tính số tiền tiết kiệm trước (${pctTk}% của ${tong}), rồi lấy tổng tiền trừ đi tiền tiết kiệm và tiền nhu cầu thiết yếu.`,
            goi_y_2: `Tiền tiết kiệm = ${tong} · ${pctTk} / 100 = ${tietKiem} nghìn. Lấy ${tong} − ${tietKiem} − ${nhuCau}.`,
            loi_giai: `Tiền tiết kiệm: ${tong} · ${pctTk}% = ${tietKiem} (nghìn đồng).\nSố tiền còn lại cho mong muốn cá nhân: ${tong} − ${tietKiem} − ${nhuCau} = ${conLai} (nghìn đồng).`,
          };
        }
        return {
          kieu: 'nhap',
          de_bai: `Áp dụng quy tắc quản lý tiền 50–30–20 (20% dành cho tiết kiệm), nếu tháng này bạn có ${tong} nghìn đồng thì cần bỏ ống heo tiết kiệm ít nhất bao nhiêu nghìn đồng?`,
          dap_an: String((tong * 20) / 100), dap_an_hien_thi: `${(tong * 20) / 100} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: 'Tính 20% của tổng số tiền hiện có.',
          goi_y_2: `Lấy ${tong} nhân 20 rồi chia 100 (hoặc chia cho 5).`,
          loi_giai: `Số tiền cần tiết kiệm theo quy tắc 20%:\n${tong} · 20 / 100 = ${(tong * 20) / 100} (nghìn đồng).`,
        };
      },
    },
    tn(
      'xh_nhu_cau_mong_muon_cb', 'co_ban',
      'Trong quản lý tài chính cá nhân, nhóm khoản chi nào sau đây thuộc về NHU CẦU THIẾT YẾU (Needs) chứ không phải Mong muốn (Wants)?',
      [
        'Điện thoại mẫu mới dù máy cũ vẫn còn dùng tốt',
        'Vé xem phim, đồ chơi sưu tầm và trà sữa',
        'Sách giáo khoa, bữa ăn đủ chất và thuốc khi ốm',
        'Trang phục nhân vật và vật phẩm hiếm trong game',
      ], 2,
      'Nhu cầu thiết yếu là những thứ bắt buộc cần có cho sức khoẻ, học tập và cuộc sống cơ bản.',
      'Mong muốn là những thứ có thì vui nhưng không có vẫn sống và học tập bình thường.',
      'Sách học, dinh dưỡng và y tế là Nhu cầu thiết yếu (Needs); còn skin game, trà sữa hay đổi điện thoại chạy theo mốt là Mong muốn (Wants).'
    ),
    tn(
      'xh_so_cuu_bong_nhe_cb', 'co_ban',
      'Khi không may bị bỏng nhiệt nhẹ ở tay (chạm vào nồi nóng hoặc nước sôi), cách sơ cứu ban đầu ĐÚNG KHOA HỌC nhất là gì?',
      [
        'Chườm đá lạnh trực tiếp lên vết bỏng cho đỡ rát',
        'Bôi kem đánh răng hoặc nước mắm lên để làm dịu da',
        'Chọc vỡ nốt phồng rồi băng kín lại cho mau khô',
        'Xả nước mát sạch lên vùng bỏng khoảng 15–20 phút',
      ], 3,
      'Mục tiêu đầu tiên khi bị bỏng nhiệt là làm mát vùng da tổn thương một cách an toàn và giữ sạch tránh nhiễm trùng.',
      'Xem mục Sơ cứu cơ bản trong Bài học tham khảo: tuyệt đối tránh mẹo dân gian sai như kem đánh răng hay nước mắm.',
      'Khi bị bỏng nhẹ, cần ngâm hoặc xả nước mát sạch chảy nhẹ 15–20 phút. Kem đánh răng/nước mắm giữ nhiệt và gây nhiễm trùng, còn đá lạnh trực tiếp gây bỏng lạnh làm tổn thương mô sâu hơn.'
    ),
    tn(
      'xh_so_cuu_chay_mau_cam_cb', 'co_ban',
      'Khi một bạn bị chảy máu cam (chảy máu mũi), tư thế và cách sơ cứu ĐÚNG là gì?',
      [
        'Ngồi hơi cúi đầu về trước, bóp nhẹ hai cánh mũi khoảng 10 phút, thở bằng miệng',
        'Ngồi ngửa hẳn đầu ra sau, bóp nhẹ hai cánh mũi khoảng 10 phút, nuốt máu chảy xuống họng',
        'Nằm ngửa trên sàn, kê đầu thấp hơn chân một chút và chờ tới khi máu tự ngừng chảy',
        'Đứng thẳng, nhét giấy khô thật sâu vào mũi rồi xì mũi thật mạnh cho hết máu đọng',
      ], 0,
      'Nếu ngửa đầu ra sau, máu sẽ chảy xuống họng gây sặc, ho hoặc buồn nôn!',
      'Xem mục Sơ cứu cơ bản trong Bài học tham khảo về chảy máu cam.',
      'Cách sơ cứu chảy máu cam chuẩn y khoa: ngồi hơi cúi đầu về trước (không ngửa đầu), bóp nhẹ hai cánh mũi liên tục ~10 phút và thở bằng miệng.'
    ),
    tn(
      'xh_giac_ngu_tuoi_day_thi_cb', 'co_ban',
      'Theo khuyến nghị của các chuyên gia y tế, học sinh tuổi dậy thì (12–14 tuổi) nên ngủ trung bình bao nhiêu tiếng mỗi đêm để phát triển tốt chiều cao và trí nhớ?',
      [
        'Khoảng 4 đến 5 tiếng mỗi đêm',
        'Khoảng 8 đến 10 tiếng mỗi đêm',
        'Khoảng 5 đến 6 tiếng mỗi đêm',
        'Khoảng 13 đến 15 tiếng mỗi đêm',
      ], 1,
      'Hormone tăng trưởng tiết ra mạnh nhất trong giấc ngủ sâu ban đêm, đồng thời não bộ củng cố kiến thức vừa học.',
      'Xem mục Sức khoẻ tuổi dậy thì trong Bài học tham khảo.',
      'Trẻ 12–14 tuổi cần ngủ đủ 8–10 tiếng mỗi đêm và tránh nhìn màn hình xanh 30–60 phút trước khi ngủ để đảm bảo phát triển thể chất và khả năng tập trung.'
    ),

    // VAN DUNG (6: 2 sinh dong + 4 trac nghiem)
    {
      id: 'xh_lai_tiet_kiem_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const goc = chon(rng, [500, 1000, 2000, 3000, 4000, 5000]); // nghin dong
        const ls = chon(rng, [4, 5, 6, 8]); // %/nam
        const nam = chon(rng, [1, 2]);
        const lai = (goc * ls * nam) / 100;
        const hoiTong = rng() < 0.5;
        if (hoiTong) {
          const tong = goc + lai;
          return {
            kieu: 'nhap',
            de_bai: `Bạn An gửi tiết kiệm ${goc} nghìn đồng với lãi suất đơn ${ls}%/năm. Hỏi sau ${nam} năm, tổng số tiền (cả gốc lẫn lãi) bạn An nhận được là bao nhiêu nghìn đồng?`,
            dap_an: String(tong), dap_an_hien_thi: `${tong} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
            goi_y_1: 'Tính tiền lãi trước (Lãi = Gốc × lãi suất × số năm), sau đó cộng thêm tiền gốc ban đầu.',
            goi_y_2: `Tiền lãi = ${goc} · ${ls}% · ${nam} = ${lai} nghìn đồng. Cộng với gốc ${goc} nghìn đồng.`,
            loi_giai: `Tiền lãi sau ${nam} năm: ${goc} · (${ls} / 100) · ${nam} = ${lai} (nghìn đồng).\nTổng cả gốc lẫn lãi: ${goc} + ${lai} = ${tong} (nghìn đồng).`,
          };
        }
        return {
          kieu: 'nhap',
          de_bai: `Một khoản tiền tiết kiệm ${goc} nghìn đồng được gửi ngân hàng với lãi suất đơn ${ls}%/năm. Hỏi sau ${nam} năm nhận được bao nhiêu nghìn đồng TIỀN LÃI?`,
          dap_an: String(lai), dap_an_hien_thi: `${lai} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: 'Áp dụng công thức lãi đơn: Tiền lãi = Tiền gốc × (lãi suất / 100) × số năm.',
          goi_y_2: `Tính ${goc} · ${ls} / 100 · ${nam}.`,
          loi_giai: `Tiền lãi sau ${nam} năm:\n${goc} · (${ls} / 100) · ${nam} = ${lai} (nghìn đồng).`,
        };
      },
    },
    {
      id: 'xh_giam_gia_so_sanh_vd', do_kho: 'van_dung', kieu: 'nhap',
      sinh(rng) {
        const gia = chon(rng, [200, 300, 400, 500, 600]);
        const pct = chon(rng, [15, 20, 25, 30]);
        const phaiTra = (gia * (100 - pct)) / 100;
        const giam = gia - phaiTra;
        return {
          kieu: 'nhap',
          de_bai: `Một chiếc ba lô đi học có giá niêm yết ${gia} nghìn đồng, đang được khuyến mãi giảm ${pct}%. Hỏi người mua cần trả bao nhiêu nghìn đồng?`,
          dap_an: String(phaiTra), dap_an_hien_thi: `${phaiTra} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: `Giảm ${pct}% nghĩa là người mua chỉ phải trả ${100 - pct}% giá niêm yết (hoặc tính tiền giảm rồi lấy giá gốc trừ đi).`,
          goi_y_2: `Số tiền được giảm là ${gia} · ${pct}% = ${giam} nghìn đồng. Lấy ${gia} − ${giam}.`,
          loi_giai: `Số tiền được giảm: ${gia} · ${pct} / 100 = ${giam} (nghìn đồng).\nGiá cần trả sau giảm: ${gia} − ${giam} = ${phaiTra} (nghìn đồng).`,
        };
      },
    },
    tn(
      'xh_phishing_lua_dao_vd', 'van_dung',
      'Bạn nhận được tin nhắn lạ: "Chúc mừng tài khoản của bạn trúng thưởng 50 triệu! Bấm ngay vào link này trong 5 phút và nhập mật khẩu + mã OTP để nhận quà". Cách xử lý AN TOÀN nhất là gì?',
      [
        'Bấm link xem thử trang web, nếu thấy có biểu tượng ngân hàng thì mới nhập mật khẩu',
        'Nhắn lại hỏi tên công ty và gửi số điện thoại để người ta gọi xác nhận giải thưởng',
        'Coi đây là tin lừa đảo: không bấm link, không đưa mật khẩu, OTP và báo cho bố mẹ',
        'Nhập mật khẩu nhưng không đưa mã OTP, vì thiếu OTP thì kẻ gian không làm gì được mình',
      ], 2,
      'Ba dấu hiệu kinh điển của lừa đảo mạng: quà tặng bất ngờ quá lớn + tạo áp lực thời gian gấp gáp + đòi mật khẩu hoặc mã OTP.',
      'Xem mục An toàn mạng & Kỹ năng số trong Bài học tham khảo.',
      'Đây là chiêu lừa đảo giả mạo (phishing) đánh vào tâm lý ham quà và vội vàng. Không tổ chức uy tín nào đòi mật khẩu hay mã OTP qua đường link lạ.'
    ),
    tn(
      'xh_mat_khau_manh_vd', 'van_dung',
      'Trong các mật khẩu sau đây, mật khẩu nào AN TOÀN và MẠNH NHẤT theo khuyến nghị an ninh mạng?',
      [
        'ngaysinh_cua_minh_2013',
        'matkhau123456789matkhau',
        'tentruong_lop7a_2026',
        'M3o_Chay!Tren#San2026',
      ], 3,
      'Mật khẩu mạnh cần đủ dài (≥ 12 ký tự), khó đoán, không dùng ngày sinh hay chuỗi số liên tiếp và kết hợp nhiều loại ký tự.',
      'So sánh độ dài và sự đa dạng ký tự giữa 4 lựa chọn.',
      'Mật khẩu mạnh phải dài ≥ 12 ký tự, kết hợp chữ hoa, chữ thường, chữ số và ký tự đặc biệt, không dùng thông tin cá nhân dễ đoán, đồng thời bật xác thực 2 lớp (2FA).'
    ),
    tn(
      'xh_doc_nhan_dinh_duong_vd', 'van_dung',
      'Trên nhãn một chai nước ngọt 500 ml ghi: "Khẩu phần (Serving size): 250 ml · Đường (Sugar): 27 g/khẩu phần". Nếu uống HẾT cả chai 500 ml, bạn đã nạp vào cơ thể bao nhiêu gam đường?',
      [
        '54 gam, vì cả chai gồm 2 khẩu phần',
        '27 gam, vì nhãn ghi con số 27 g đường',
        '13,5 gam, vì phải chia đôi số ghi trên nhãn',
        '81 gam, vì cả chai gồm 3 khẩu phần',
      ], 0,
      'Đọc kỹ mục "Khẩu phần" (Serving size): 1 khẩu phần chỉ là 250 ml, còn cả chai là 500 ml!',
      'Cả chai 500 ml = 2 × 250 ml (2 khẩu phần), nên lượng đường phải nhân đôi.',
      'Một lỗi cực hay gặp khi đọc nhãn dinh dưỡng là quên kiểm tra số khẩu phần trong gói/chai. Cả chai 500 ml gồm 2 khẩu phần 250 ml ⇒ lượng đường nạp vào là 27 × 2 = 54 gam (rất cao so với khuyến nghị hằng ngày).'
    ),
    tn(
      'xh_an_toan_giao_thong_vd', 'van_dung',
      'Khi tham gia giao thông bằng xe đạp điện hoặc ngồi sau xe máy, cách đội mũ bảo hiểm nào mới thực sự bảo vệ an toàn cho vùng đầu?',
      [
        'Đội mũ đạt chuẩn, nhưng để quai thật lỏng cho dễ thở và dễ tháo khi cần xuống xe',
        'Đội mũ đạt chuẩn, vừa đầu và cài quai sao cho chỉ luồn vừa 1–2 ngón tay dưới cằm',
        'Đội mũ rộng hơn đầu một cỡ rồi lót thêm khăn cho êm, miễn là vẫn có cài quai dưới cằm',
        'Đội mũ vải hoặc mũ nhựa mỏng khi đi gần nhà, chỉ dùng mũ đạt chuẩn khi đi đường xa',
      ], 1,
      'Nếu không cài quai chắc chắn, khi xảy ra va chạm chiếc mũ sẽ văng ra khỏi đầu trước khi kịp bảo vệ.',
      'Mũ bảo hiểm chỉ phát huy tác dụng khi đạt chuẩn và được cài quai đúng quy cách.',
      'Mũ bảo hiểm phải đạt chuẩn chất lượng, vừa kích cỡ đầu và cài quai chắc chắn (luồn vừa 1–2 ngón tay dưới cằm) để không bị tuột văng khi va chạm.'
    ),

    // NANG CAO (5: 2 sinh dong + 3 trac nghiem)
    {
      id: 'xh_lai_kep_2_nam_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { goc: 1000, ls: 10, nam1: 1100, nam2: 1210 },
          { goc: 2000, ls: 10, nam1: 2200, nam2: 2420 },
          { goc: 5000, ls: 10, nam1: 5500, nam2: 6050 },
          { goc: 10000, ls: 10, nam1: 11000, nam2: 12100 },
          { goc: 4000, ls: 5, nam1: 4200, nam2: 4410 },
          { goc: 2000, ls: 5, nam1: 2100, nam2: 2205 },
        ]);
        return {
          kieu: 'nhap',
          de_bai: `Một khoản tiết kiệm ${bo.goc} nghìn đồng được gửi theo hình thức LÃI KÉP với lãi suất ${bo.ls}%/năm (tiền lãi năm thứ nhất nhập vào gốc để tiếp tục sinh lãi năm thứ hai). Hỏi sau đúng 2 năm, tổng số tiền nhận được là bao nhiêu nghìn đồng?`,
          dap_an: String(bo.nam2), dap_an_hien_thi: `${bo.nam2} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: 'Khác với lãi đơn! Tính tổng tiền cuối năm 1 trước, rồi lấy CHÍNH tổng tiền đó làm gốc tính thêm ' + bo.ls + '% cho năm 2.',
          goi_y_2: `Cuối năm 1 có ${bo.goc} + ${bo.goc * bo.ls / 100} = ${bo.nam1} nghìn đồng. Năm 2 cộng thêm ${bo.ls}% của ${bo.nam1} nghìn đồng.`,
          loi_giai: `Cuối năm 1: ${bo.goc} · (1 + ${bo.ls}/100) = ${bo.nam1} (nghìn đồng).\nCuối năm 2 (lãi kép): ${bo.nam1} · (1 + ${bo.ls}/100) = ${bo.nam2} (nghìn đồng).`,
        };
      },
    },
    {
      id: 'xh_lam_phat_suc_mua_nc', do_kho: 'nang_cao', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { giaCu: 50, pct: 10, giaMoi: 55, n: 4 },
          { giaCu: 40, pct: 25, giaMoi: 50, n: 5 },
          { giaCu: 100, pct: 10, giaMoi: 110, n: 3 },
          { giaCu: 80, pct: 15, giaMoi: 92, n: 5 },
          { giaCu: 60, pct: 20, giaMoi: 72, n: 5 },
        ]);
        const tongMoi = bo.giaMoi * bo.n;
        const chenh = tongMoi - bo.giaCu * bo.n;
        return {
          kieu: 'nhap',
          de_bai: `Năm ngoái một quyển sách giá ${bo.giaCu} nghìn đồng. Do lạm phát, năm nay giá mỗi quyển tăng ${bo.pct}%. Hỏi năm nay mua ${bo.n} quyển sách đó phải tốn thêm bao nhiêu nghìn đồng so với năm ngoái?`,
          dap_an: String(chenh), dap_an_hien_thi: `${chenh} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: `Tính số tiền tăng thêm của 1 quyển sách (${bo.pct}% của ${bo.giaCu} nghìn) rồi nhân với ${bo.n} quyển.`,
          goi_y_2: `Mỗi quyển tăng ${bo.giaMoi - bo.giaCu} nghìn đồng. Nhân với ${bo.n} quyển.`,
          loi_giai: `Giá tăng thêm của 1 quyển sách: ${bo.giaCu} · ${bo.pct}% = ${bo.giaMoi - bo.giaCu} (nghìn đồng).\nMua ${bo.n} quyển phải tốn thêm: ${bo.giaMoi - bo.giaCu} · ${bo.n} = ${chenh} (nghìn đồng).`,
        };
      },
    },
    tn(
      'xh_tin_gia_kiem_chung_nc', 'nang_cao',
      'Khi thấy một bài đăng giật gân trên mạng xã hội kêu gọi "Chia sẻ gấp cho 20 người để tránh tai hoạ" nhưng không ghi rõ nguồn, cách ứng xử thể hiện TƯ DUY PHẢN BIỆN là gì?',
      [
        'Xem bài có nhiều lượt thích và bình luận không, nếu nhiều người tin thì mới chia sẻ',
        'Chia sẻ trước để mọi người kịp phòng tránh, sau này biết là tin sai thì xoá bài đi',
        'Dừng lại, kiểm tra nguồn và so với báo, cơ quan chính thống trước khi tin hay chia sẻ',
        'Chỉ chia sẻ trong nhóm bạn thân và ghi thêm câu "chưa biết thật hay không" cho chắc',
      ], 2,
      'Số lượt thích/chia sẻ cao KHÔNG đồng nghĩa với sự thật — tin giả thường đánh vào nỗi sợ hãi để lan truyền nhanh.',
      'Xem mục An toàn mạng & Tư duy phản biện trong Bài học tham khảo.',
      'Tư duy phản biện trên không gian mạng đòi hỏi kiểm tra nguồn tin, đối chiếu cơ quan/báo chí uy tín và không tiếp tay phát tán tin giả chưa kiểm chứng.'
    ),
    tn(
      'xh_fact_vs_opinion_nc', 'nang_cao',
      'Trong tư duy phản biện, câu nào sau đây là SỰ THẬT CÓ THỂ KIỂM CHỨNG (Fact) chứ không phải Ý KIẾN CHỦ QUAN (Opinion)?',
      [
        'Nhạc cổ điển nghe buồn hơn nhiều so với nhạc pop bây giờ',
        'Mùa đông ở miền Bắc dễ chịu hơn mùa hè',
        'Bóng đá là môn thể thao hay nhất thế giới',
        'Nước tinh khiết sôi ở 100°C khi áp suất là 1 atm',
      ], 3,
      'Sự thật (Fact) có thể đo đạc, thí nghiệm hoặc kiểm chứng khách quan; Ý kiến (Opinion) phụ thuộc sở thích, cảm nhận cá nhân.',
      'Tìm câu nói chứa dữ kiện khoa học có thể kiểm tra bằng nhiệt kế thay vì từ ngữ đánh giá cảm tính ("hay nhất", "dễ chịu hơn", "buồn hơn").',
      '"Nước tinh khiết sôi ở 100°C tại áp suất 1 atm" là dữ kiện khoa học khách quan kiểm chứng được (Fact); ba câu còn lại là cảm nhận cá nhân (Opinion).'
    ),
    tn(
      'xh_hoc_di_vat_heimlich_nc', 'nang_cao',
      'Một bạn đang ăn bỗng ôm chặt cổ, mặt tím tái, còn tỉnh nhưng KHÔNG ho, KHÔNG nói và KHÔNG thở được (dấu hiệu dị vật làm tắc đường thở). Cách sơ cứu nào là ĐÚNG?',
      [
        'Gọi người giúp và gọi 115; vỗ lưng 5 cái giữa hai bả vai, rồi ép bụng 5 cái, lặp lại',
        'Gọi người giúp và gọi 115; cho bạn uống từng ngụm nước nhỏ để dị vật trôi xuống bụng',
        'Đỡ bạn nằm ngửa, kê gối dưới đầu và chờ dị vật tự trôi xuống, chưa cần gọi 115 ngay',
        'Dùng ngón tay móc sâu vào họng để lấy dị vật ra, kể cả khi không nhìn thấy dị vật nằm ở đâu',
      ], 0,
      'Khi đường thở bị tắc hoàn toàn, người bị nạn có thể nguy hiểm tính mạng chỉ sau vài phút — cần tạo áp lực từ phổi đẩy dị vật ra ngoài.',
      'Xem mục Sơ cứu cơ bản trong Bài học tham khảo về hóc dị vật.',
      'Người còn tỉnh mà không ho, không nói, không thở được: gọi người giúp và gọi 115 ngay. Cho người đó cúi về phía trước, vỗ lưng 5 cái giữa hai bả vai. Chưa ra thì đứng phía sau ép bụng 5 cái (Heimlich), ép vào trong và hướng lên trên. Lặp lại vỗ lưng và ép bụng đến khi dị vật ra. Không cho uống nước, không móc họng khi không nhìn thấy dị vật.'
    ),

    // THU THACH (5: 3 bo sinh so dong nhieu buoc + 2 trac nghiem nguy bien & lua dao tinh vi)
    {
      id: 'xh_tt_so_sanh_hai_uu_dai', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        if (rng() < 0.55) {
          const bo = chon(rng, [
            { gia: 500, pThang: 30, p1: 20, p2: 10 }, // 350 vs 360 -> chenh 10
            { gia: 1000, pThang: 30, p1: 20, p2: 10 },// 700 vs 720 -> chenh 20
            { gia: 800, pThang: 35, p1: 20, p2: 15 }, // 520 vs 544 -> chenh 24
            { gia: 600, pThang: 40, p1: 25, p2: 20 }, // 360 vs 360? No! Wait: 600*0.75*0.8 = 360 -> avoid 0!
            { gia: 1000, pThang: 40, p1: 20, p2: 20 },// 600 vs 640 -> chenh 40
            { gia: 400, pThang: 30, p1: 15, p2: 20 }, // 280 vs 272 -> chenh 8
          ].filter((x) => Math.abs((x.gia * (100 - x.pThang)) / 100 - (x.gia * (100 - x.p1) * (100 - x.p2)) / 10000) > 0));
          const giaA = (bo.gia * (100 - bo.pThang)) / 100;
          const sau1 = (bo.gia * (100 - bo.p1)) / 100;
          const giaB = (sau1 * (100 - bo.p2)) / 100;
          const chenh = Math.abs(giaB - giaA);
          const reHon = giaA < giaB ? 'Cửa hàng A' : 'Cửa hàng B';
          return {
            kieu: 'nhap',
            de_bai: `Cùng một chiếc tai nghe có giá niêm yết ${bo.gia} nghìn đồng ở hai cửa hàng:\n• Cửa hàng A: giảm thẳng ${bo.pThang}%.\n• Cửa hàng B: giảm ${bo.p1}% rồi giảm tiếp ${bo.p2}% trên giá đã giảm.\nHỏi chọn mua ở cửa hàng RẺ HƠN sẽ tiết kiệm được bao nhiêu nghìn đồng so với cửa hàng kia?`,
            dap_an: String(chenh), dap_an_hien_thi: `${chenh} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
            goi_y_1: 'Cẩn thận bẫy giảm giá kép! Tính riêng giá cuối ở Cửa hàng A và giá cuối ở Cửa hàng B (nhân liên tiếp hai hệ số), rồi lấy số lớn trừ số nhỏ.',
            goi_y_2: `Cửa hàng A: ${bo.gia} · ${100 - bo.pThang}% = ${giaA} nghìn. Cửa hàng B: ${bo.gia} · ${100 - bo.p1}% = ${sau1} nghìn, rồi giảm tiếp ${bo.p2}% còn ${giaB} nghìn. Tính |${giaB} − ${giaA}|.`,
            loi_giai: `Giá ở Cửa hàng A: ${bo.gia} · (100% − ${bo.pThang}%) = ${giaA} (nghìn đồng).\nGiá ở Cửa hàng B: ${bo.gia} · (100% − ${bo.p1}%) · (100% − ${bo.p2}%) = ${sau1} · ${100 - bo.p2}% = ${giaB} (nghìn đồng).\n${reHon} rẻ hơn và tiết kiệm được: |${giaB} − ${giaA}| = ${chenh} (nghìn đồng).`,
          };
        }
        const bo = chon(rng, [
          { gia: 500, pA: 25, pB: 15, voucher: 60 }, // A=375, B=425-60=365 -> chenh 10
          { gia: 800, pA: 20, pB: 10, voucher: 95 }, // A=640, B=720-95=625 -> chenh 15
          { gia: 600, pA: 20, pB: 15, voucher: 45 }, // A=480, B=510-45=465 -> chenh 15
          { gia: 1000, pA: 25, pB: 20, voucher: 80 },// A=750, B=800-80=720 -> chenh 30
        ]);
        const giaA = (bo.gia * (100 - bo.pA)) / 100;
        const giaB = (bo.gia * (100 - bo.pB)) / 100 - bo.voucher;
        const chenh = Math.abs(giaA - giaB);
        return {
          kieu: 'nhap',
          de_bai: `Một bộ đồ thể thao giá niêm yết ${bo.gia} nghìn đồng có hai cách áp mã:\n• Cách 1: giảm trực tiếp ${bo.pA}%.\n• Cách 2: giảm ${bo.pB}% trước, sau đó trừ thêm voucher ${bo.voucher} nghìn đồng.\nHỏi chọn cách RẺ HƠN sẽ tiết kiệm được bao nhiêu nghìn đồng so với cách còn lại?`,
          dap_an: String(chenh), dap_an_hien_thi: `${chenh} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: 'Tính giá phải trả của từng cách riêng biệt rồi lấy giá cao hơn trừ giá thấp hơn.',
          goi_y_2: `Cách 1: ${bo.gia} · ${100 - bo.pA}% = ${giaA} nghìn. Cách 2: ${bo.gia} · ${100 - bo.pB}% − ${bo.voucher} = ${giaB} nghìn. Tính hiệu hai số.`,
          loi_giai: `Cách 1 phải trả: ${bo.gia} · ${100 - bo.pA}% = ${giaA} (nghìn đồng).\nCách 2 phải trả: ${bo.gia} · ${100 - bo.pB}% − ${bo.voucher} = ${(bo.gia * (100 - bo.pB)) / 100} − ${bo.voucher} = ${giaB} (nghìn đồng).\nChênh lệch tiết kiệm được: |${giaA} − ${giaB}| = ${chenh} (nghìn đồng).`,
        };
      },
    },
    {
      id: 'xh_tt_lai_kep_hon_lai_don', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { goc: 2000, ls: 10, nam: 2, kep: 2420, don: 2400 },  // hon 20
          { goc: 5000, ls: 10, nam: 2, kep: 6050, don: 6000 },  // hon 50
          { goc: 10000, ls: 10, nam: 2, kep: 12100, don: 12000 },// hon 100
          { goc: 4000, ls: 5, nam: 2, kep: 4410, don: 4400 },   // hon 10
          { goc: 1000, ls: 10, nam: 3, kep: 1331, don: 1300 },  // hon 31
          { goc: 2000, ls: 10, nam: 3, kep: 2662, don: 2600 },  // hon 62
        ]);
        const chenh = bo.kep - bo.don;
        return {
          kieu: 'nhap',
          de_bai: `Bạn An gửi tiết kiệm ${bo.goc} nghìn đồng trong đúng ${bo.nam} năm với lãi suất ${bo.ls}%/năm. Hỏi nếu gửi theo hình thức LÃI KÉP (lãi mỗi năm nhập vào gốc cho năm sau) thì tổng số tiền nhận được nhiều hơn so với LÃI ĐƠN bao nhiêu nghìn đồng?`,
          dap_an: String(chenh), dap_an_hien_thi: `${chenh} nghìn đồng`, kieu_dap_an: 'so', don_vi: 'nghìn đồng',
          goi_y_1: `Tính hai kết quả riêng: Lãi đơn = Gốc × (1 + ${bo.nam}·${bo.ls}%); Lãi kép = Gốc × (1 + ${bo.ls}%)^${bo.nam}, rồi lấy lãi kép trừ lãi đơn.`,
          goi_y_2: `Lãi đơn sau ${bo.nam} năm nhận ${bo.don} nghìn đồng. Lãi kép sau ${bo.nam} năm nhận ${bo.kep} nghìn đồng. Tính ${bo.kep} − ${bo.don}.`,
          loi_giai: `• Theo lãi đơn: ${bo.goc} + ${bo.goc} · ${bo.ls}% · ${bo.nam} = ${bo.don} (nghìn đồng).\n• Theo lãi kép: ${bo.goc} · (1 + ${bo.ls}/100)^${bo.nam} = ${bo.kep} (nghìn đồng).\nLãi kép nhiều hơn lãi đơn: ${bo.kep} − ${bo.don} = ${chenh} (nghìn đồng).`,
        };
      },
    },
    {
      id: 'xh_tt_nang_luong_khau_phan_kcal', do_kho: 'thu_thach', kieu: 'nhap',
      sinh(rng) {
        const bo = chon(rng, [
          { soKp: 3, dam: 6, bot: 24, beo: 8 },  // 1 kp = 24+96+72 = 192 -> x3 = 576
          { soKp: 4, dam: 5, bot: 20, beo: 10 }, // 1 kp = 20+80+90 = 190 -> x4 = 760
          { soKp: 2, dam: 10, bot: 35, beo: 12 },// 1 kp = 40+140+108 = 288 -> x2 = 576
          { soKp: 3, dam: 8, bot: 30, beo: 10 }, // 1 kp = 32+120+90 = 242 -> x3 = 726
          { soKp: 5, dam: 4, bot: 16, beo: 8 },  // 1 kp = 16+64+72 = 152 -> x5 = 760
        ]);
        const kcal1 = bo.dam * 4 + bo.bot * 4 + bo.beo * 9;
        const tong = kcal1 * bo.soKp;
        return {
          kieu: 'nhap',
          de_bai: `Trên nhãn dinh dưỡng một gói bánh ghi: "Cả gói gồm ${bo.soKp} khẩu phần; MỖI khẩu phần chứa ${bo.dam} g chất đạm (protein), ${bo.bot} g tinh bột/đường (carb) và ${bo.beo} g chất béo (fat)". Biết 1 g đạm = 4 kcal, 1 g tinh bột = 4 kcal và 1 g chất béo = 9 kcal. Nếu ăn HẾT CẢ GÓI bánh đó thì cơ thể nạp vào tổng cộng bao nhiêu kcal?`,
          dap_an: String(tong), dap_an_hien_thi: `${tong} kcal`, kieu_dap_an: 'so', don_vi: 'kcal',
          goi_y_1: `Đừng quên bẫy khẩu phần! Bước 1: Tính năng lượng của 1 khẩu phần (đạm×4 + tinh bột×4 + chất béo×9). Bước 2: Nhân với ${bo.soKp} khẩu phần trong cả gói!`,
          goi_y_2: `1 khẩu phần = ${bo.dam}·4 + ${bo.bot}·4 + ${bo.beo}·9 = ${kcal1} kcal. Nhân với ${bo.soKp} khẩu phần.`,
          loi_giai: `Năng lượng trong 1 khẩu phần:\n${bo.dam} · 4 + ${bo.bot} · 4 + ${bo.beo} · 9 = ${bo.dam * 4} + ${bo.bot * 4} + ${bo.beo * 9} = ${kcal1} (kcal).\nĂn hết cả gói (${bo.soKp} khẩu phần): ${kcal1} · ${bo.soKp} = ${tong} (kcal).`,
        };
      },
    },
    tn(
      'xh_tt_nguy_bien_logic_tn', 'thu_thach',
      'Một bài đăng quảng cáo viết: "Thống kê cho thấy vào mùa hè, doanh số bán kem tăng vọt và số vụ đuối nước cũng tăng mạnh. Vì vậy ăn kem là nguyên nhân gây ra đuối nước!". Lập luận này mắc lỗi TƯ DUY PHẢN BIỆN nào?',
      [
        'Nhầm nguyên nhân với kết quả: thật ra đuối nước nhiều mới làm doanh số bán kem tăng lên',
        'Nhầm tương quan với nhân quả: cả hai cùng tăng vì một yếu tố thứ ba là trời nắng nóng',
        'Nhầm số liệu: doanh số bán kem thật ra giảm vào mùa hè nên kết luận bị ngược lại',
        'Không nhầm gì cả: hai số liệu cùng tăng một lúc là đủ để kết luận cái này gây ra cái kia',
      ], 1,
      'Hai sự kiện cùng tăng hoặc cùng giảm theo mùa KHÔNG có nghĩa sự kiện này gây ra sự kiện kia — hãy tìm nguyên nhân chung đứng sau cả hai!',
      'Xem mục Tư duy phản biện trong Bài học tham khảo về lỗi nhầm tương quan thành nhân quả.',
      'Đây là lỗi kinh điển "Tương quan không đồng nghĩa nhân quả" (Correlation ≠ Causation): trời nắng nóng mùa hè vừa khiến nhiều người ăn kem, vừa khiến nhiều người đi bơi hơn (làm tăng nguy cơ đuối nước), chứ ăn kem không gây đuối nước.'
    ),
    tn(
      'xh_tt_lua_dao_https_deepfake_tn', 'thu_thach',
      'Tài khoản mạng xã hội của một người quen bất ngờ nhắn tin nhờ chuyển gấp tiền hoặc gửi đường link "https://faceb00k-baomat-quatang.com" có biểu tượng Ổ KHOÁ XANH (HTTPS) bảo đăng nhập xác nhận. Phân tích an toàn mạng nào là CHÍNH XÁC?',
      [
        'Ổ khoá cho biết trang web đã được kiểm duyệt, nên có thể nhập mật khẩu, miễn là đừng đọc thêm mã OTP cho người khác',
        'Tài khoản người quen thì đáng tin, chỉ cần nhắn lại trên chính tài khoản đó hỏi cho chắc rồi chuyển tiền giúp',
        'Ổ khoá chỉ cho biết đường truyền được mã hoá, tên miền là giả; không nhập gì, gọi điện hỏi lại người quen',
        'Tên miền có chữ "baomat" nên là trang bảo mật của Facebook, có thể đăng nhập nhưng không nên chuyển tiền cho ai',
      ], 2,
      'Cẩn thận ngộ nhận phổ biến về HTTPS: kẻ lừa đảo hoàn toàn có thể đăng ký chứng chỉ SSL miễn phí cho tên miền nhái chữ "o" thành số "0"!',
      'Xem mục Kiến thức nâng cao An toàn số trong Bài học tham khảo về bẫy ổ khoá HTTPS và xác minh đa kênh.',
      'Ổ khoá HTTPS chỉ bảo vệ dữ liệu trên đường truyền, KHÔNG xác nhận trang web là chính chủ. Kẻ gian dùng tên miền nhái ("faceb00k-...") và chiếm tài khoản quen để lừa đảo; cách phòng vệ chuẩn là kiểm tra tên miền gốc chính xác và xác minh trực tiếp bằng cuộc gọi.'
    ),
  ],
};

export function demSoMauMoRong() {
  return Object.values(MAU_MO_RONG).reduce((tong, ds) => tong + ds.length, 0);
}

// ---------- Ham sinh bai cho 3 mon mo rong ----------
export function sinhBaiMoRong({ chuyen_de, do_kho = 'hon_hop', dang_bai = '', loai_tru_dang = '', seed } = {}) {
  const rng = seed !== undefined && seed !== null ? taoRng(seed) : ngauNhienMacDinh;
  const cdMa = MA_CHUYEN_DE_MO_RONG.has(chuyen_de) ? chuyen_de : chon(rng, CHUYEN_DE_MO_RONG).ma;
  const cdInfo = CHUYEN_DE_MO_RONG.find((c) => c.ma === cdMa);
  const tatCaMau = MAU_MO_RONG[cdMa];

  let ungVien = tatCaMau;
  if (dang_bai) {
    const khop = tatCaMau.filter((m) => m.id === dang_bai);
    if (khop.length) ungVien = khop;
  } else if (do_kho === 'co_ban' || do_kho === 'van_dung' || do_kho === 'nang_cao' || do_kho === 'thu_thach') {
    const loc = tatCaMau.filter((m) => m.do_kho === do_kho);
    if (loc.length) ungVien = loc;
  }

  if (!dang_bai) ungVien = locCauGanDay(ungVien, loai_tru_dang, (m) => m.id, (m) => m.kieu === 'trac_nghiem');

  const mau = chon(rng, ungVien);
  const b = mau.sinh(rng);
  return {
    mon: cdInfo.mon,
    ten_mon: cdInfo.ten_mon,
    kieu: b.kieu || mau.kieu || 'nhap',
    chuyen_de: cdMa,
    ten_chuyen_de: cdInfo.ten,
    hoc_ky: 0,
    do_kho: mau.do_kho,
    dang_bai: mau.id,
    de_bai: b.de_bai,
    svg: b.svg || '',
    don_vi: b.don_vi || '',
    kieu_dap_an: b.kieu_dap_an || (b.kieu === 'trac_nghiem' ? 'trac_nghiem' : 'so'),
    lua_chon: Array.isArray(b.lua_chon) ? b.lua_chon : null,
    dap_an: String(b.dap_an),
    dap_an_hien_thi: String(b.dap_an_hien_thi ?? b.dap_an),
    goi_y_1: b.goi_y_1,
    goi_y_2: b.goi_y_2,
    loi_giai: b.loi_giai,
    tai_lieu: TAI_LIEU_MO_RONG[cdMa],
    bai_loi_van: false,
    du_kien_ai: null,
  };
}
