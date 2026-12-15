// Tro choi O chu Tieng Anh (Crossword A2-B1+) doi phut thuong chung tran 20 phut/ngay.
// Kho tu vung >= 220 tu chuan Lop 7 & nang cao (6 chu de), thuat toan sinh luoi giao nhau that,
// chong F12 (tuyet doi khong lo dap an khi chua mo/chua hoan thanh).

export const PHAT_GOI_Y_GIAY = 15;
export const TOI_DA_LICH_SU_OCHU = 20;

export const O_CHU_CAU_HINH = {
  vua: {
    loai: 'vua',
    ten: 'Ô chữ Vừa',
    trinh_do: 'A2–B1',
    so_tu: 8,
    diem_toi_da_giay: 240, // +4 phut
    kich_thuoc_toi_da: 13,
    mo_ta: '8 từ tiếng Anh A2–B1 giao nhau · Thưởng +4 phút',
  },
  kho: {
    loai: 'kho',
    ten: 'Ô chữ Khó',
    trinh_do: 'B1–B2',
    so_tu: 12,
    diem_toi_da_giay: 420, // +7 phut
    kich_thuoc_toi_da: 15,
    mo_ta: '12 từ học thuật B1–B2 giao nhau · Thưởng +7 phút',
  },
};

export const LOAI_OCHU_HOP_LE = new Set(['vua', 'kho']);

export const HANGMAN_TOI_DA_SAI = 6;
export const TOI_DA_TU_HANGMAN_GAN_NHAT = 30;

export const HANGMAN_CAU_HINH = {
  hangman_vua: {
    loai: 'hangman_vua',
    muc_tu: 'vua',
    ten: 'Hangman Vừa',
    trinh_do: 'A2–B1',
    diem_toi_da_giay: 45, // +0,75 phut
    toi_da_sai: HANGMAN_TOI_DA_SAI,
    mo_ta: 'Đoán 1 từ tiếng Anh A2–B1 (6 mạng) · Thưởng +45 giây',
  },
  hangman_kho: {
    loai: 'hangman_kho',
    muc_tu: 'kho',
    ten: 'Hangman Khó',
    trinh_do: 'B1–B2',
    diem_toi_da_giay: 75, // +1,25 phut
    toi_da_sai: HANGMAN_TOI_DA_SAI,
    mo_ta: 'Đoán 1 từ học thuật B1–B2 (6 mạng) · Thưởng +75 giây',
  },
};

export const LOAI_HANGMAN_HOP_LE = new Set(['hangman_vua', 'hangman_kho']);

export const CHU_DE_O_CHU = {
  science: { ma: 'science', ten: 'Science & Nature', ten_vi: 'Khoa học & Tự nhiên', bieu_tuong: '🔬' },
  geography: { ma: 'geography', ten: 'World & Geography', ten_vi: 'Thế giới & Địa lý', bieu_tuong: '🌍' },
  history: { ma: 'history', ten: 'History & Culture', ten_vi: 'Lịch sử & Văn hoá', bieu_tuong: '🏛️' },
  tech_school: { ma: 'tech_school', ten: 'Technology & Math', ten_vi: 'Công nghệ & Toán', bieu_tuong: '💻' },
  life_finance: { ma: 'life_finance', ten: 'Daily Life & Finance', ten_vi: 'Đời sống & Tài chính', bieu_tuong: '💰' },
  academic: { ma: 'academic', ten: 'Academic English', ten_vi: 'Học thuật B1–B2', bieu_tuong: '📘' },
};

// Bai hoc tham khao mien phi (0% giam thuong) — KHONG lo dap an bat ky bang nao.
export const TAI_LIEU_O_CHU = {
  tieu_de: 'Mẹo giải Ô chữ Tiếng Anh & nhận diện gốc từ (miễn phí 0% giảm thưởng)',
  tom_tat: 'Dùng tiền tố (prefix), hậu tố (suffix) và chữ cái giao cắt giữa hàng ngang – hàng dọc để suy luận chính xác từ vựng mà không cần mở gợi ý.',
  diem_chinh: [
    'Tiền tố thường gặp (Prefixes): un- / dis- / in- / im- (phủ định, trái nghĩa), re- (làm lại), pre- (trước), sub- (dưới), inter- (giữa các phần), bio- (sự sống), geo- (Trái Đất).',
    'Hậu tố danh từ (Noun suffixes): -tion / -sion (quá trình, sự việc), -ment (kết quả, trạng thái), -ity (tính chất), -ology (ngành khoa học), -ist / -er / -or (người làm nghề).',
    'Hậu tố tính từ (Adjective suffixes): -able / -ible (có thể), -ous / -ful (đầy, có tính), -ive (mang tính chất), -al / -ic (thuộc về lĩnh vực).',
    'Chiến thuật giải ô chữ chuẩn: (1) Điền trước các từ bạn chắc chắn 100% để tạo "xương sống" chữ cái giao cắt; (2) Đếm đúng số ô và xem loại từ cần điền (danh từ / động từ / tính từ) trong câu khuyết ___; (3) Kiểm tra lại chữ cái chung ở mọi giao điểm Ngang ↔ Dọc.',
  ],
  vi_du: 'Ví dụ cách suy luận: Câu gợi ý "A scientist who studies living things (9 letters)" có dạng danh từ chỉ người → kết thúc bằng -ist, gốc bio- (sự sống) → kết hợp chữ cái giao cắt sẽ tìm ra ngay đáp án chính xác!',
};

// Ham tao ban ghi gon de giu kho tu vung sach, de kiem soat chat luong.
function w(tu, muc, chu_de, goi_y_en, goi_y_vi, giai_thich) {
  return { tu, muc, chu_de, goi_y_en, goi_y_vi, giai_thich };
}

// Kho >= 240 tu vung Tieng Anh chuan Lop 7 & nang cao (A2-B2), 100% ASCII A-Z, do dai 4-12.
// Moi goi_y_en KHONG chua tu dap an.
export const KHO_TU_O_CHU = [
  // ==================== 1. SCIENCE & NATURE (42 tu) ====================
  w('GRAVITY', 'vua', 'science', 'The invisible force that pulls objects toward Earth. Ex: Apples fall down because of ___.', 'trọng lực, lực hấp dẫn', 'GRAVITY (trọng lực): Apples fall down because of gravity.'),
  w('OXYGEN', 'vua', 'science', 'A colorless gas in the air that humans and animals must breathe to live. Ex: Trees release ___ during the day.', 'khí ô-xy', 'OXYGEN (khí ô-xy): Trees release oxygen during the day.'),
  w('CARBON', 'vua', 'science', 'A chemical element found in diamonds, coal, and all living organisms. Ex: Plants absorb ___ dioxide from the air.', 'nguyên tố cacbon', 'CARBON (cacbon): Plants absorb carbon dioxide from the air.'),
  w('ENERGY', 'vua', 'science', 'The power needed to do work, move objects, or produce heat and light. Ex: Solar panels turn sunlight into electrical ___.', 'năng lượng', 'ENERGY (năng lượng): Solar panels turn sunlight into electrical energy.'),
  w('MAGNET', 'vua', 'science', 'An object made of iron or steel that attracts certain metals. Ex: Stick the note on the fridge with a ___.', 'nam châm', 'MAGNET (nam châm): Stick the note on the fridge with a magnet.'),
  w('FOSSIL', 'vua', 'science', 'The hardened remains or imprint of an ancient plant or animal preserved in rock. Ex: Scientists found a dinosaur ___ in the desert.', 'hoá thạch', 'FOSSIL (hoá thạch): Scientists found a dinosaur fossil in the desert.'),
  w('PLANET', 'vua', 'science', 'A large round body in space that orbits a star. Ex: Mars is the fourth ___ from the Sun.', 'hành tinh', 'PLANET (hành tinh): Mars is the fourth planet from the Sun.'),
  w('GALAXY', 'vua', 'science', 'A massive system of billions of stars, dust, and gas held together in space. Ex: Our Solar System lies in the Milky Way ___.', 'thiên hà', 'GALAXY (thiên hà): Our Solar System lies in the Milky Way galaxy.'),
  w('LIQUID', 'vua', 'science', 'A state of matter that flows freely and takes the shape of its container. Ex: Water is a ___ at room temperature.', 'chất lỏng', 'LIQUID (chất lỏng): Water is a liquid at room temperature.'),
  w('SOLID', 'vua', 'science', 'A state of matter with a fixed shape and volume. Ex: When water freezes, it turns into a ___.', 'chất rắn', 'SOLID (chất rắn): When water freezes, it turns into a solid.'),
  w('VAPOR', 'vua', 'science', 'Tiny drops or gas formed when a liquid heats up and rises into the air. Ex: Clouds form when water ___ cools high in the sky.', 'hơi nước, hơi khí', 'VAPOR (hơi): Clouds form when water vapor cools high in the sky.'),
  w('ATOM', 'vua', 'science', 'The smallest basic unit of a chemical element. Ex: Every ___ contains a tiny central core and electrons.', 'nguyên tử', 'ATOM (nguyên tử): Every atom contains a tiny central core and electrons.'),
  w('ORBIT', 'vua', 'science', 'The curved path an object takes as it moves around a star or planet. Ex: Earth completes one ___ around the Sun each year.', 'quỹ đạo', 'ORBIT (quỹ đạo): Earth completes one orbit around the Sun each year.'),
  w('PRISM', 'vua', 'science', 'A clear glass block with flat sides that splits white light into rainbow colors. Ex: Shine a beam through a ___ to see seven colors.', 'lăng kính', 'PRISM (lăng kính): Shine a beam through a prism to see seven colors.'),
  w('SOLAR', 'vua', 'science', 'Relating to or coming from the Sun. Ex: Many rooftops now use ___ panels to save electricity.', 'thuộc Mặt Trời', 'SOLAR (thuộc Mặt Trời): Many rooftops now use solar panels to save electricity.'),
  w('LUNAR', 'vua', 'science', 'Relating to the Moon. Ex: The astronaut studied rocks collected during the ___ mission.', 'thuộc Mặt Trăng', 'LUNAR (thuộc Mặt Trăng): The astronaut studied rocks collected during the lunar mission.'),
  w('COMET', 'vua', 'science', 'An icy space object that grows a bright glowing tail when passing near the Sun. Ex: Halley is a famous ___ visible every 76 years.', 'sao chổi', 'COMET (sao chổi): Halley is a famous comet visible every 76 years.'),
  w('TISSUE', 'vua', 'science', 'A group of similar living cells working together in a plant or animal body. Ex: Muscle ___ helps your arms and legs move.', 'mô (sinh học)', 'TISSUE (mô sinh học): Muscle tissue helps your arms and legs move.'),
  w('POLLEN', 'vua', 'science', 'Fine yellow powder produced by flowers to help plants make seeds. Ex: Bees carry ___ from one blossom to another.', 'phấn hoa', 'POLLEN (phấn hoa): Bees carry pollen from one blossom to another.'),
  w('CELL', 'vua', 'science', 'The smallest living building block of all plants and animals. Ex: You need a microscope to see a single onion ___.', 'tế bào', 'CELL (tế bào): You need a microscope to see a single onion cell.'),
  w('CRYSTAL', 'vua', 'science', 'A clear, regular geometric solid formed by minerals such as salt or quartz. Ex: Under a lens, table salt looks like a tiny cube ___.', 'tinh thể', 'CRYSTAL (tinh thể): Under a lens, table salt looks like a tiny cube crystal.'),
  w('MOLECULE', 'kho', 'science', 'Two or more atoms chemically bonded together as a single unit. Ex: Each water ___ has two hydrogen atoms and one oxygen atom.', 'phân tử', 'MOLECULE (phân tử): Each water molecule has two hydrogen atoms and one oxygen atom.'),
  w('ECOSYSTEM', 'kho', 'science', 'A community of living organisms interacting with their physical environment. Ex: A coral reef is a rich marine ___.', 'hệ sinh thái', 'ECOSYSTEM (hệ sinh thái): A coral reef is a rich marine ecosystem.'),
  w('ECLIPSE', 'kho', 'science', 'An event in which one celestial body moves into the shadow of another. Ex: During a total solar ___, the sky briefly grows dark.', 'nhật thực / nguyệt thực', 'ECLIPSE (thiên thực): During a total solar eclipse, the sky briefly grows dark.'),
  w('NUCLEUS', 'kho', 'science', 'The dense central core of an atom or the control center of a living cell. Ex: Protons and neutrons sit inside the atomic ___.', 'hạt nhân / nhân tế bào', 'NUCLEUS (hạt nhân): Protons and neutrons sit inside the atomic nucleus.'),
  w('ATMOSPHERE', 'kho', 'science', 'The protective blanket of gases surrounding Earth or another planet. Ex: Earths ___ shields us from harmful radiation.', 'khí quyển', 'ATMOSPHERE (khí quyển): Earths atmosphere shields us from harmful radiation.'),
  w('VELOCITY', 'kho', 'science', 'The speed of a moving object together with its direction. Ex: The physicist calculated the rocket\'s upward ___.', 'vận tốc (có hướng)', 'VELOCITY (vận tốc): The physicist calculated the rocket\'s upward velocity.'),
  w('SPECTRUM', 'kho', 'science', 'The full band of colors or wavelengths produced when light is separated. Ex: Red and violet sit at opposite ends of the visible ___.', 'quang phổ', 'SPECTRUM (quang phổ): Red and violet sit at opposite ends of the visible spectrum.'),
  w('ELECTRON', 'kho', 'science', 'A negatively charged tiny particle orbiting around the core of an atom. Ex: Electric current is the flow of ___ particles through a wire.', 'hạt ê-léc-trôn', 'ELECTRON (ê-léc-trôn): Electric current is the flow of electrons through a wire.'),
  w('PROTON', 'kho', 'science', 'A positively charged particle inside the center of an atom. Ex: The number of ___ particles defines which element an atom is.', 'hạt prô-tôn', 'PROTON (prô-tôn): The number of protons defines which element an atom is.'),
  w('NEUTRON', 'kho', 'science', 'A particle in an atomic core that has no electric charge. Ex: An atom carries both protons and ___ particles in its core.', 'hạt nơ-trôn', 'NEUTRON (nơ-trôn): An atom carries both protons and neutrons in its core.'),
  w('FRICTION', 'kho', 'science', 'The resistance force created when two surfaces rub against each other. Ex: Rough tire treads increase ___ so cars do not slip.', 'lực ma sát', 'FRICTION (ma sát): Rough tire treads increase friction so cars do not slip.'),
  w('PRESSURE', 'kho', 'science', 'The amount of force applied per unit of surface area. Ex: Deep-sea submarines must withstand huge water ___.', 'áp suất', 'PRESSURE (áp suất): Deep-sea submarines must withstand huge water pressure.'),
  w('DENSITY', 'kho', 'science', 'How much mass is packed into a given volume of a substance. Ex: Oil floats on water because it has lower ___.', 'khối lượng riêng, mật độ', 'DENSITY (khối lượng riêng): Oil floats on water because it has lower density.'),
  w('HABITAT', 'kho', 'science', 'The natural home or environment where a particular species lives. Ex: Protecting forests preserves the tiger\'s natural ___.', 'môi trường sống', 'HABITAT (môi trường sống): Protecting forests preserves the tiger\'s natural habitat.'),
  w('SPECIES', 'kho', 'science', 'A biological group of similar living things that can produce offspring together. Ex: Scientists discover new insect ___ in rainforests every year.', 'loài sinh vật', 'SPECIES (loài): Scientists discover new insect species in rainforests every year.'),
  w('CATALYST', 'kho', 'science', 'A substance that speeds up a chemical reaction without being used up itself. Ex: Enzymes act as a natural ___ inside the body.', 'chất xúc tác', 'CATALYST (chất xúc tác): Enzymes act as a natural catalyst inside the body.'),
  w('ISOTOPE', 'kho', 'science', 'A form of an element with the same number of protons but a different number of neutrons. Ex: Archaeologists use a carbon ___ to date ancient wood.', 'đồng vị', 'ISOTOPE (đồng vị): Archaeologists use a carbon isotope to date ancient wood.'),
  w('GENOME', 'kho', 'science', 'The complete set of genetic instructions inside a living organism. Ex: Biologists mapped the entire human ___ in 2003.', 'bộ gen', 'GENOME (bộ gen): Biologists mapped the entire human genome in 2003.'),
  w('BACTERIA', 'kho', 'science', 'Microscopic single-celled organisms found almost everywhere; some help digestion while others cause illness. Ex: Yogurt contains helpful ___.', 'vi khuẩn', 'BACTERIA (vi khuẩn): Yogurt contains helpful bacteria.'),
  w('REACTION', 'kho', 'science', 'A process in which substances change into new substances with different properties. Ex: Mixing vinegar and baking soda causes a fizzy chemical ___.', 'phản ứng hoá học', 'REACTION (phản ứng): Mixing vinegar and baking soda causes a fizzy chemical reaction.'),
  w('THERMAL', 'kho', 'science', 'Relating to heat or temperature. Ex: Wool coats provide great ___ insulation in winter.', 'thuộc về nhiệt', 'THERMAL (nhiệt): Wool coats provide great thermal insulation in winter.'),

  // ==================== 2. WORLD & GEOGRAPHY (40 tu) ====================
  w('OCEAN', 'vua', 'geography', 'A vast body of salt water covering most of Earth\'s surface. Ex: The Pacific is the largest ___ on Earth.', 'đại dương', 'OCEAN (đại dương): The Pacific is the largest ocean on Earth.'),
  w('ISLAND', 'vua', 'geography', 'A piece of land completely surrounded by water. Ex: Phu Quoc is a famous tropical ___ in Vietnam.', 'hòn đảo', 'ISLAND (hòn đảo): Phu Quoc is a famous tropical island in Vietnam.'),
  w('DESERT', 'vua', 'geography', 'A very dry region that receives little rain and has sparse plant life. Ex: Camels are well adapted to life in the Sahara ___.', 'sa mạc', 'DESERT (sa mạc): Camels are well adapted to life in the Sahara desert.'),
  w('VALLEY', 'vua', 'geography', 'A low area of land lying between hills or mountains, often with a river running through it. Ex: Farmers grew rice across the green ___.', 'thung lũng', 'VALLEY (thung lũng): Farmers grew rice across the green valley.'),
  w('CLIMATE', 'vua', 'geography', 'The usual long-term weather pattern of a region over many years. Ex: Vietnam has a warm monsoon ___.', 'khí hậu', 'CLIMATE (khí hậu): Vietnam has a warm monsoon climate.'),
  w('COMPASS', 'vua', 'geography', 'A navigation tool with a magnetic needle that always points north. Ex: Hikers carry a map and a ___ in the mountains.', 'la bàn', 'COMPASS (la bàn): Hikers carry a map and a compass in the mountains.'),
  w('VOLCANO', 'vua', 'geography', 'A mountain with an opening through which hot lava, ash, and gas can erupt. Ex: Mount Fuji is a dormant ___ in Japan.', 'núi lửa', 'VOLCANO (núi lửa): Mount Fuji is a dormant volcano in Japan.'),
  w('GLACIER', 'vua', 'geography', 'A huge, slow-moving river of thick ice formed over centuries in cold mountains. Ex: Warming temperatures are causing every mountain ___ to melt faster.', 'sông băng', 'GLACIER (sông băng): Warming temperatures are causing every mountain glacier to melt faster.'),
  w('CANYON', 'vua', 'geography', 'A deep, narrow gorge with steep rocky sides carved by a river. Ex: Millions of tourists visit the Grand ___ every year.', 'hẻm núi sâu', 'CANYON (hẻm núi): Millions of tourists visit the Grand Canyon every year.'),
  w('HARBOR', 'vua', 'geography', 'A sheltered area of deep coastal water where ships can anchor safely. Ex: Fishing boats returned to the ___ before the storm.', 'bến cảng', 'HARBOR (bến cảng): Fishing boats returned to the harbor before the storm.'),
  w('BORDER', 'vua', 'geography', 'The official dividing line separating two countries or regions. Ex: Travelers show their passports when crossing the ___.', 'biên giới', 'BORDER (biên giới): Travelers show their passports when crossing the border.'),
  w('CAPITAL', 'vua', 'geography', 'The main city where a country\'s central government is located. Ex: Hanoi is the ___ city of Vietnam.', 'thủ đô', 'CAPITAL (thủ đô): Hanoi is the capital city of Vietnam.'),
  w('JUNGLE', 'vua', 'geography', 'A dense, tangled tropical forest filled with tall trees and wild animals. Ex: Explorers trekked through the Amazon ___.', 'rừng rậm nhiệt đới', 'JUNGLE (rừng rậm): Explorers trekked through the Amazon jungle.'),
  w('COAST', 'vua', 'geography', 'The strip of land right next to the sea or ocean. Ex: Many scenic beaches stretch along Vietnam\'s central ___.', 'bờ biển', 'COAST (bờ biển): Many scenic beaches stretch along Vietnam\'s central coast.'),
  w('DELTA', 'vua', 'geography', 'A flat, fertile triangle of land formed where a large river splits before meeting the sea. Ex: The Mekong ___ produces huge harvests of rice.', 'châu thổ, đồng bằng cửa sông', 'DELTA (châu thổ): The Mekong Delta produces huge harvests of rice.'),
  w('FOREST', 'vua', 'geography', 'A large area thickly covered with trees and undergrowth. Ex: Planting trees helps restore a damaged ___.', 'khu rừng', 'FOREST (khu rừng): Planting trees helps restore a damaged forest.'),
  w('SUMMIT', 'vua', 'geography', 'The very highest peak or top point of a mountain. Ex: Climbers cheered when they reached the ___ of Fansipan.', 'đỉnh núi', 'SUMMIT (đỉnh núi): Climbers cheered when they reached the summit of Fansipan.'),
  w('RIVER', 'vua', 'geography', 'A large natural stream of fresh water flowing toward a lake or the sea. Ex: The Red ___ flows right past Hanoi.', 'dòng sông', 'RIVER (dòng sông): The Red River flows right past Hanoi.'),
  w('HORIZON', 'vua', 'geography', 'The distant line where the sky appears to meet the earth or sea. Ex: The orange sun slowly sank below the ___.', 'đường chân trời', 'HORIZON (chân trời): The orange sun slowly sank below the horizon.'),
  w('TROPICAL', 'vua', 'geography', 'Relating to the hot, humid regions near the middle of the Earth. Ex: Mangoes and bananas thrive in a ___ climate.', 'nhiệt đới', 'TROPICAL (nhiệt đới): Mangoes and bananas thrive in a tropical climate.'),
  w('CONTINENT', 'kho', 'geography', 'One of the seven giant landmasses on Earth, such as Asia or Europe. Ex: Antarctica is the coldest ___ on our planet.', 'châu lục', 'CONTINENT (châu lục): Antarctica is the coldest continent on our planet.'),
  w('EQUATOR', 'kho', 'geography', 'The imaginary zero-degree line circling Earth halfway between the North and South Poles. Ex: Countries near the ___ stay warm all year.', 'đường xích đạo', 'EQUATOR (xích đạo): Countries near the equator stay warm all year.'),
  w('PENINSULA', 'kho', 'geography', 'A piece of land projecting into water and surrounded on three sides by sea. Ex: Italy and Korea each sit on a famous ___.', 'bán đảo', 'PENINSULA (bán đảo): Italy and Korea each sit on a famous peninsula.'),
  w('LATITUDE', 'kho', 'geography', 'The distance north or south of the Equator measured in degrees. Ex: Cities at high ___ have very short winter days.', 'vĩ độ', 'LATITUDE (vĩ độ): Cities at high latitude have very short winter days.'),
  w('LONGITUDE', 'kho', 'geography', 'The distance east or west of the Prime Meridian measured in degrees. Ex: Time zones are based on lines of ___.', 'kinh độ', 'LONGITUDE (kinh độ): Time zones are based on lines of longitude.'),
  w('PLATEAU', 'kho', 'geography', 'A wide, flat area of elevated high land rising sharply above lower terrain. Ex: Da Lat sits on the cool Lam Vien ___.', 'cao nguyên', 'PLATEAU (cao nguyên): Da Lat sits on the cool Lam Vien plateau.'),
  w('MONSOON', 'kho', 'geography', 'A strong seasonal wind system in South and Southeast Asia that brings heavy summer rains. Ex: Farmers depend on the summer ___ for water.', 'gió mùa', 'MONSOON (gió mùa): Farmers depend on the summer monsoon for water.'),
  w('ALTITUDE', 'kho', 'geography', 'The height of a place or object above sea level. Ex: Air gets thinner and colder at high ___.', 'độ cao so với mực nước biển', 'ALTITUDE (độ cao): Air gets thinner and colder at high altitude.'),
  w('EROSION', 'kho', 'geography', 'The gradual wearing away of soil or rock by wind, water, or ice. Ex: Tree roots hold the hillside together and prevent ___.', 'sự xói mòn', 'EROSION (xói mòn): Tree roots hold the hillside together and prevent erosion.'),
  w('DROUGHT', 'kho', 'geography', 'A long period with abnormally little or no rainfall causing water shortages. Ex: A severe ___ dried up the reservoir.', 'hạn hán', 'DROUGHT (hạn hán): A severe drought dried up the reservoir.'),
  w('TYPHOON', 'kho', 'geography', 'A powerful rotating tropical storm that forms over the western Pacific Ocean. Ex: Coastal towns prepared shelters before the ___ arrived.', 'bão nhiệt đới (Thái Bình Dương)', 'TYPHOON (bão lớn): Coastal towns prepared shelters before the typhoon arrived.'),
  w('TERRAIN', 'kho', 'geography', 'The physical features and surface shape of a stretch of land. Ex: Mountain bikes are built to handle rough, rocky ___.', 'địa hình', 'TERRAIN (địa hình): Mountain bikes are built to handle rough, rocky terrain.'),
  w('TUNDRA', 'kho', 'geography', 'A vast, treeless Arctic plain where the subsoil stays frozen all year. Ex: Mosses and reindeer survive across the icy ___.', 'đài nguyên lạnh giá', 'TUNDRA (đài nguyên): Mosses and reindeer survive across the icy tundra.'),
  w('SAVANNA', 'kho', 'geography', 'A wide tropical grassland dotted with scattered trees, common in Africa. Ex: Lions and giraffes roam across the open ___.', 'thảo nguyên xa-van', 'SAVANNA (xa-van): Lions and giraffes roam across the open savanna.'),
  w('MERIDIAN', 'kho', 'geography', 'An imaginary line running from the North Pole to the South Pole used to measure time and position. Ex: The Prime ___ passes through Greenwich.', 'kinh tuyến', 'MERIDIAN (kinh tuyến): The Prime Meridian passes through Greenwich.'),
  w('ESTUARY', 'kho', 'geography', 'The wide tidal mouth of a river where fresh water mixes with salty ocean water. Ex: Mangrove trees flourish along the muddy ___.', 'cửa sông nước lợ', 'ESTUARY (cửa sông): Mangrove trees flourish along the muddy estuary.'),
  w('TSUNAMI', 'kho', 'geography', 'A series of giant ocean waves triggered by an underwater earthquake. Ex: Early warning sirens give coastal cities time to evacuate before a ___.', 'sóng thần', 'TSUNAMI (sóng thần): Early warning sirens give coastal cities time to evacuate before a tsunami.'),
  w('MINERAL', 'kho', 'geography', 'A natural non-living solid substance formed in the earth, such as quartz or iron ore. Ex: Salt is an essential ___ found in rocks and oceans.', 'khoáng sản, khoáng chất', 'MINERAL (khoáng sản): Salt is an essential mineral found in rocks and oceans.'),
  w('CURRENT', 'kho', 'geography', 'A continuous, directed movement of ocean water or air. Ex: The warm Gulf Stream ___ keeps Western Europe milder in winter.', 'hải lưu, dòng chảy', 'CURRENT (dòng hải lưu): The warm Gulf Stream current keeps Western Europe milder in winter.'),
  w('REGION', 'vua', 'geography', 'A particular area or part of a country or the world with shared features. Ex: The northern ___ has four distinct seasons.', 'vùng, khu vực', 'REGION (khu vực): The northern region has four distinct seasons.'),

  // ==================== 3. HISTORY & CULTURE (40 tu) ====================
  w('EMPIRE', 'vua', 'history', 'A large group of territories or nations ruled by a single supreme leader. Ex: Roads connected every province of the Roman ___.', 'đế chế', 'EMPIRE (đế chế): Roads connected every province of the Roman Empire.'),
  w('EMPEROR', 'vua', 'history', 'The supreme male ruler of a vast realm made up of many lands. Ex: The ___ signed a new law for the entire kingdom.', 'hoàng đế', 'EMPEROR (hoàng đế): The emperor signed a new law for the entire kingdom.'),
  w('KINGDOM', 'vua', 'history', 'A country or territory ruled by a king or queen. Ex: Trade flourished across the peaceful ___.', 'vương quốc', 'KINGDOM (vương quốc): Trade flourished across the peaceful kingdom.'),
  w('ANCIENT', 'vua', 'history', 'Belonging to the very distant past, thousands of years ago. Ex: The pyramids are famous monuments of ___ Egypt.', 'cổ đại', 'ANCIENT (cổ đại): The pyramids are famous monuments of ancient Egypt.'),
  w('CASTLE', 'vua', 'history', 'A large fortified stone building where medieval rulers lived and defended against attacks. Ex: A deep moat surrounded the hilltop ___.', 'lâu đài', 'CASTLE (lâu đài): A deep moat surrounded the hilltop castle.'),
  w('TEMPLE', 'vua', 'history', 'A historic building dedicated to worship, remembrance, or scholarly honor. Ex: The ___ of Literature in Hanoi was built in 1070.', 'ngôi đền, văn miếu', 'TEMPLE (ngôi đền): The Temple of Literature in Hanoi was built in 1070.'),
  w('PALACE', 'vua', 'history', 'The grand official residence of a king, queen, or royal family. Ex: Visitors toured the golden halls of the royal ___.', 'cung điện', 'PALACE (cung điện): Visitors toured the golden halls of the royal palace.'),
  w('MUSEUM', 'vua', 'history', 'A public building where historical objects, artworks, and scientific treasures are displayed. Ex: Our class visited the national history ___.', 'bảo tàng', 'MUSEUM (bảo tàng): Our class visited the national history museum.'),
  w('VOYAGE', 'vua', 'history', 'A long journey, especially by sea across an ocean. Ex: Magellan led the first ___ around the globe.', 'chuyến hải trình', 'VOYAGE (hải trình): Magellan led the first voyage around the globe.'),
  w('STATUE', 'vua', 'history', 'A carved or cast sculpture of a person or animal, often made of stone or bronze. Ex: A tall bronze ___ stands in the city square.', 'bức tượng', 'STATUE (bức tượng): A tall bronze statue stands in the city square.'),
  w('LEGEND', 'vua', 'history', 'A traditional story passed down from the past about heroes or origins. Ex: The ___ of Saint Giong teaches bravery and patriotism.', 'truyền thuyết', 'LEGEND (truyền thuyết): The legend of Saint Giong teaches bravery and patriotism.'),
  w('CUSTOM', 'vua', 'history', 'A traditional way of behaving or celebrating shared by a community. Ex: Giving lucky money at Tet is a beloved Vietnamese ___.', 'phong tục', 'CUSTOM (phong tục): Giving lucky money at Tet is a beloved Vietnamese custom.'),
  w('KNIGHT', 'vua', 'history', 'A medieval armored warrior on horseback who served a lord or king. Ex: The ___ wore steel armor during the tournament.', 'hiệp sĩ trung cổ', 'KNIGHT (hiệp sĩ): The knight wore steel armor during the tournament.'),
  w('CROWN', 'vua', 'history', 'A circular ornament of gold and jewels worn on the head by a monarch. Ex: The queen placed the golden ___ on her head.', 'vương miện', 'CROWN (vương miện): The queen placed the golden crown on her head.'),
  w('SHIELD', 'vua', 'history', 'A broad piece of metal or wood held by ancient soldiers to block weapons. Ex: The warrior raised his round ___ to defend himself.', 'chiếc khiên', 'SHIELD (chiếc khiên): The warrior raised his round shield to defend himself.'),
  w('BATTLE', 'vua', 'history', 'A major fight between armed forces during a war. Ex: The ___ of Bach Dang in 938 won lasting independence.', 'trận chiến', 'BATTLE (trận chiến): The Battle of Bach Dang in 938 won lasting independence.'),
  w('VICTORY', 'vua', 'history', 'The act of defeating an opponent or winning a difficult struggle. Ex: Smart strategy brought a decisive ___ to the defenders.', 'chiến thắng', 'VICTORY (chiến thắng): Smart strategy brought a decisive victory to the defenders.'),
  w('COLONY', 'vua', 'history', 'A territory controlled and settled by a distant foreign country. Ex: Thirteen regions once formed a British ___ in North America.', 'thuộc địa', 'COLONY (thuộc địa): Thirteen regions once formed a British colony in North America.'),
  w('CENTURY', 'vua', 'history', 'A period of exactly one hundred years. Ex: The printing press changed Europe in the fifteenth ___.', 'thế kỷ', 'CENTURY (thế kỷ): The printing press changed Europe in the fifteenth century.'),
  w('FESTIVAL', 'vua', 'history', 'A joyful public celebration with music, food, and cultural traditions. Ex: Lanterns glow brightly during the Mid-Autumn ___.', 'lễ hội', 'FESTIVAL (lễ hội): Lanterns glow brightly during the Mid-Autumn Festival.'),
  w('DYNASTY', 'kho', 'history', 'A long line of rulers belonging to the same royal family across generations. Ex: The Ly ___ moved the capital to Thang Long in 1010.', 'triều đại', 'DYNASTY (triều đại): The Ly Dynasty moved the capital to Thang Long in 1010.'),
  w('RENAISSANCE', 'kho', 'history', 'The great European rebirth of art, science, and classical learning from the 14th to 17th centuries. Ex: Leonardo da Vinci was a master of the ___.', 'thời kỳ Phục hưng', 'RENAISSANCE (Phục hưng): Leonardo da Vinci was a master of the Renaissance.'),
  w('ARTIFACT', 'kho', 'history', 'An object made by humans in the past, such as pottery or bronze drums, studied by historians. Ex: The Dong Son bronze drum is a priceless ___.', 'cổ vật, hiện vật', 'ARTIFACT (hiện vật cổ): The Dong Son bronze drum is a priceless artifact.'),
  w('CITADEL', 'kho', 'history', 'A strong fortress built to protect a historic capital city. Ex: The Imperial ___ of Thang Long is a UNESCO heritage site.', 'hoàng thành, thành luỹ', 'CITADEL (thành cổ): The Imperial Citadel of Thang Long is a UNESCO heritage site.'),
  w('HERITAGE', 'kho', 'history', 'Valuable traditions, monuments, and natural wonders passed down from earlier generations. Ex: Ha Long Bay is recognized as World Natural ___.', 'di sản', 'HERITAGE (di sản): Ha Long Bay is recognized as World Natural Heritage.'),
  w('REVOLUTION', 'kho', 'history', 'A sudden, far-reaching change in government, industry, or society. Ex: Steam engines powered the Industrial ___ in Britain.', 'cuộc cách mạng', 'REVOLUTION (cách mạng): Steam engines powered the Industrial Revolution in Britain.'),
  w('TREATY', 'kho', 'history', 'A formal written agreement signed between two or more nations. Ex: The peace ___ officially ended the long conflict.', 'hiệp ước', 'TREATY (hiệp ước): The peace treaty officially ended the long conflict.'),
  w('CHRONICLE', 'kho', 'history', 'A detailed written record of historical events arranged in order of time. Ex: Royal scholars kept a careful ___ of each reign.', 'biên niên sử', 'CHRONICLE (biên niên sử): Royal scholars kept a careful chronicle of each reign.'),
  w('MONUMENT', 'kho', 'history', 'A lasting structure built to honor a famous person or historic event. Ex: Citizens placed flowers beside the independence ___.', 'tượng đài, công trình tưởng niệm', 'MONUMENT (tượng đài): Citizens placed flowers beside the independence monument.'),
  w('REPUBLIC', 'kho', 'history', 'A form of government where citizens elect leaders rather than being ruled by a king. Ex: Rome became a ___ centuries before it had emperors.', 'nền cộng hoà', 'REPUBLIC (cộng hoà): Rome became a republic centuries before it had emperors.'),
  w('MERCHANT', 'kho', 'history', 'A trader who buys and sells goods, especially across distant lands. Ex: Every ___ along the Silk Road traded spices and silk.', 'thương nhân', 'MERCHANT (thương nhân): Every merchant along the Silk Road traded spices and silk.'),
  w('SCHOLAR', 'kho', 'history', 'A learned person who studies a subject deeply through research and books. Ex: Each ___ passed tough royal exams to serve the court.', 'học giả, sĩ tử', 'SCHOLAR (học giả): Each scholar passed tough royal exams to serve the court.'),
  w('REFORM', 'kho', 'history', 'Planned changes made to improve laws, education, or government systems. Ex: Land ___ helped small farmers increase their harvests.', 'cải cách', 'REFORM (cải cách): Land reform helped small farmers increase their harvests.'),
  w('ALLIANCE', 'kho', 'history', 'A formal partnership between countries or groups to support each other. Ex: Three neighboring states formed a defense ___.', 'liên minh', 'ALLIANCE (liên minh): Three neighboring states formed a defense alliance.'),
  w('FEUDAL', 'kho', 'history', 'Describing the medieval social system where lords granted land in exchange for loyalty and service. Ex: Peasants worked on large ___ estates in Europe.', 'phong kiến', 'FEUDAL (phong kiến): Peasants worked on large feudal estates in Europe.'),
  w('ARCHIVE', 'kho', 'history', 'A protected collection of original historical documents and official records. Ex: Historians checked the national ___ for old maps.', 'kho lưu trữ lịch sử', 'ARCHIVE (kho lưu trữ): Historians checked the national archive for old maps.'),
  w('MONARCH', 'kho', 'history', 'A royal head of state such as a king, queen, or emperor. Ex: The ___ ruled the country for forty peaceful years.', 'quân chủ, vị vua', 'MONARCH (quân chủ): The monarch ruled the country for forty peaceful years.'),
  w('NAVIGATE', 'kho', 'history', 'To plan and steer the route of a ship across unknown seas. Ex: Early sailors used stars and compasses to ___ open waters.', 'điều hướng, đi biển', 'NAVIGATE (điều hướng): Early sailors used stars and compasses to navigate open waters.'),
  w('CONQUEST', 'kho', 'history', 'Taking control of a territory or people through military victory. Ex: The ___ expanded the empire\'s borders across three rivers.', 'cuộc chinh phục', 'CONQUEST (chinh phục): The conquest expanded the empire\'s borders across three rivers.'),
  w('DECADES', 'vua', 'history', 'Periods of ten years each. Ex: The cathedral took several ___ to finish building.', 'nhiều thập kỷ', 'DECADES (thập kỷ): The cathedral took several decades to finish building.'),

  // ==================== 4. TECHNOLOGY & MATH (42 tu) ====================
  w('BROWSER', 'vua', 'tech_school', 'A software application used to open and view websites on the internet. Ex: Chrome and Safari are popular web ___ apps.', 'trình duyệt web', 'BROWSER (trình duyệt): Chrome and Safari are popular web browsers.'),
  w('SOFTWARE', 'vua', 'tech_school', 'Computer programs and instructions that tell a device what to do. Ex: Always update your ___ to fix security bugs.', 'phần mềm', 'SOFTWARE (phần mềm): Always update your software to fix security bugs.'),
  w('HARDWARE', 'vua', 'tech_school', 'The physical parts of a computer you can touch, such as the screen and keyboard. Ex: A faster processor is a ___ upgrade.', 'phần cứng', 'HARDWARE (phần cứng): A faster processor is a hardware upgrade.'),
  w('NETWORK', 'vua', 'tech_school', 'A group of computers and devices linked together to share data. Ex: Our home Wi-Fi ___ connects laptops and phones.', 'mạng lưới máy tính', 'NETWORK (mạng): Our home Wi-Fi network connects laptops and phones.'),
  w('SCREEN', 'vua', 'tech_school', 'The flat display surface on a computer, tablet, or smartphone. Ex: Take a short break so your eyes rest from the ___.', 'màn hình', 'SCREEN (màn hình): Take a short break so your eyes rest from the screen.'),
  w('KEYBOARD', 'vua', 'tech_school', 'The panel of letter, number, and symbol keys used to type into a computer. Ex: Touch-typing on a ___ saves a lot of time.', 'bàn phím', 'KEYBOARD (bàn phím): Touch-typing on a keyboard saves a lot of time.'),
  w('PASSWORD', 'vua', 'tech_school', 'A secret combination of characters used to unlock an account safely. Ex: Never share your ___ with strangers online.', 'mật khẩu', 'PASSWORD (mật khẩu): Never share your password with strangers online.'),
  w('BACKUP', 'vua', 'tech_school', 'An extra saved copy of important files kept in case the original is lost. Ex: Make a weekly ___ of your school projects.', 'bản sao lưu', 'BACKUP (sao lưu): Make a weekly backup of your school projects.'),
  w('BINARY', 'vua', 'tech_school', 'A base-2 number system used by computers that only uses 0 and 1. Ex: Every digital photo is stored as ___ code.', 'hệ nhị phân', 'BINARY (nhị phân): Every digital photo is stored as binary code.'),
  w('DIGITAL', 'vua', 'tech_school', 'Using electronic data represented as numbers rather than paper or film. Ex: Students now read both printed and ___ textbooks.', 'kỹ thuật số', 'DIGITAL (kỹ thuật số): Students now read both printed and digital textbooks.'),
  w('SERVER', 'vua', 'tech_school', 'A powerful computer that stores websites or data and delivers them to other devices. Ex: The school web ___ handles hundreds of visits each day.', 'máy chủ', 'SERVER (máy chủ): The school web server handles hundreds of visits each day.'),
  w('CODING', 'vua', 'tech_school', 'Writing step-by-step instructions in a programming language for a computer. Ex: Learning ___ builds strong logical thinking.', 'lập trình', 'CODING (lập trình): Learning coding builds strong logical thinking.'),
  w('ROBOT', 'vua', 'tech_school', 'A programmable machine capable of carrying out tasks automatically. Ex: A factory ___ can assemble car parts with high precision.', 'người máy, rô-bốt', 'ROBOT (rô-bốt): A factory robot can assemble car parts with high precision.'),
  w('SIGNAL', 'vua', 'tech_school', 'An electrical wave or message carrying information from one device to another. Ex: Move closer to the router for a stronger Wi-Fi ___.', 'tín hiệu', 'SIGNAL (tín hiệu): Move closer to the router for a stronger Wi-Fi signal.'),
  w('ANGLE', 'vua', 'tech_school', 'The space formed where two straight rays meet at a point, measured in degrees. Ex: A right ___ measures exactly 90 degrees.', 'góc (hình học)', 'ANGLE (góc): A right angle measures exactly 90 degrees.'),
  w('RADIUS', 'vua', 'tech_school', 'The straight distance from the center of a circle to its outer edge. Ex: Double the ___ to get the circle\'s diameter.', 'bán kính', 'RADIUS (bán kính): Double the radius to get the circle\'s diameter.'),
  w('DEGREE', 'vua', 'tech_school', 'A standard unit used to measure angles or temperature. Ex: A full circle contains 360 ___s.', 'độ (góc / nhiệt độ)', 'DEGREE (độ): A full circle contains 360 degrees.'),
  w('GRAPH', 'vua', 'tech_school', 'A visual diagram showing relationships between numbers using bars, lines, or curves. Ex: Draw a line ___ to track monthly rainfall.', 'biểu đồ, đồ thị', 'GRAPH (đồ thị): Draw a line graph to track monthly rainfall.'),
  w('VOLUME', 'vua', 'tech_school', 'The amount of three-dimensional space inside a solid object or container. Ex: Multiply length, width, and height to find a box\'s ___.', 'thể tích', 'VOLUME (thể tích): Multiply length, width, and height to find a box\'s volume.'),
  w('RATIO', 'vua', 'tech_school', 'A comparison showing how many times one quantity contains another, written like 3:2. Ex: The map uses a scale ___ of 1 to 1000.', 'tỉ số', 'RATIO (tỉ số): The map uses a scale ratio of 1 to 1000.'),
  w('FACTOR', 'vua', 'tech_school', 'A whole number that divides evenly into another number with no remainder. Ex: The number 6 is a ___ of 24.', 'ước số, thừa số', 'FACTOR (ước / thừa số): The number 6 is a factor of 24.'),
  w('ALGORITHM', 'kho', 'tech_school', 'A clear, step-by-step set of rules a computer follows to solve a problem. Ex: A sorting ___ arranges names in alphabetical order.', 'thuật toán', 'ALGORITHM (thuật toán): A sorting algorithm arranges names in alphabetical order.'),
  w('DATABASE', 'kho', 'tech_school', 'An organized electronic collection of records that can be searched and updated quickly. Ex: The library stores every book title in a ___.', 'cơ sở dữ liệu', 'DATABASE (cơ sở dữ liệu): The library stores every book title in a database.'),
  w('EQUATION', 'kho', 'tech_school', 'A mathematical statement showing that two expressions are equal, using an = sign. Ex: Solve the ___ 2x + 5 = 17 for x.', 'phương trình', 'EQUATION (phương trình): Solve the equation 2x + 5 = 17 for x.'),
  w('FRACTION', 'kho', 'tech_school', 'A numerical quantity written as one integer over another, representing part of a whole. Ex: Simplify the ___ 6/8 to 3/4.', 'phân số', 'FRACTION (phân số): Simplify the fraction 6/8 to 3/4.'),
  w('GEOMETRY', 'kho', 'tech_school', 'The branch of mathematics studying shapes, lines, angles, and spaces. Ex: We proved two triangles equal in ___ class.', 'hình học', 'GEOMETRY (hình học): We proved two triangles equal in geometry class.'),
  w('THEOREM', 'kho', 'tech_school', 'A mathematical rule that has been proven true through logical steps. Ex: Every seventh-grader learns the angle-sum ___ for triangles.', 'định lý', 'THEOREM (định lý): Every seventh-grader learns the angle-sum theorem for triangles.'),
  w('VARIABLE', 'kho', 'tech_school', 'A letter such as x or y that stands for an unknown or changing number in math or code. Ex: Assign the value 10 to the ___ before running the loop.', 'biến số', 'VARIABLE (biến số): Assign the value 10 to the variable before running the loop.'),
  w('ENCRYPT', 'kho', 'tech_school', 'To scramble readable data into secret code so unauthorized people cannot read it. Ex: Banking apps ___ your messages to keep them safe.', 'mã hoá', 'ENCRYPT (mã hoá): Banking apps encrypt your messages to keep them safe.'),
  w('POLYGON', 'kho', 'tech_school', 'A flat closed shape made of three or more straight line segments. Ex: A hexagon is a six-sided ___.', 'đa giác', 'POLYGON (đa giác): A hexagon is a six-sided polygon.'),
  w('SYMMETRY', 'kho', 'tech_school', 'Exact balance where one half of a shape is a mirror image of the other half. Ex: A butterfly\'s wings show clear bilateral ___.', 'tính đối xứng', 'SYMMETRY (đối xứng): A butterfly\'s wings show clear bilateral symmetry.'),
  w('PARALLEL', 'kho', 'tech_school', 'Describing two straight lines on a flat plane that stay the same distance apart and never meet. Ex: Railroad tracks run ___ to each other.', 'song song', 'PARALLEL (song song): Railroad tracks run parallel to each other.'),
  w('DIAGONAL', 'kho', 'tech_school', 'A straight segment connecting two opposite corners of a rectangle or polygon. Ex: Cutting a square along its ___ makes two right triangles.', 'đường chéo', 'DIAGONAL (đường chéo): Cutting a square along its diagonal makes two right triangles.'),
  w('DECIMAL', 'kho', 'tech_school', 'A number system based on powers of ten using a point to separate whole and fractional parts. Ex: Write 3/4 as the ___ 0.75.', 'số thập phân', 'DECIMAL (thập phân): Write 3/4 as the decimal 0.75.'),
  w('INTEGER', 'kho', 'tech_school', 'A whole number that can be positive, negative, or zero, with no fractional part. Ex: The number -7 is an example of an ___.', 'số nguyên', 'INTEGER (số nguyên): The number -7 is an example of an integer.'),
  w('EXPONENT', 'kho', 'tech_school', 'The small raised number showing how many times a base is multiplied by itself. Ex: In 5^3, the number 3 is the ___.', 'số mũ', 'EXPONENT (số mũ): In 5^3, the number 3 is the exponent.'),
  w('FORMULA', 'kho', 'tech_school', 'A standard mathematical rule written with symbols to calculate a value. Ex: Use the ___ v = s / t to find average speed.', 'công thức', 'FORMULA (công thức): Use the formula v = s / t to find average speed.'),
  w('FIREWALL', 'kho', 'tech_school', 'A network security barrier that blocks unauthorized connections to a computer. Ex: The ___ stopped a suspicious incoming connection.', 'tường lửa bảo mật', 'FIREWALL (tường lửa): The firewall stopped a suspicious incoming connection.'),
  w('PROTOCOL', 'kho', 'tech_school', 'An official set of rules governing how computers exchange information over the internet. Ex: HTTPS is a secure web ___.', 'giao thức mạng', 'PROTOCOL (giao thức): HTTPS is a secure web protocol.'),
  w('COMPILER', 'kho', 'tech_school', 'A specialized program that translates human-written source code into machine code. Ex: The Go ___ checked the project for errors in two seconds.', 'trình biên dịch', 'COMPILER (trình biên dịch): The Go compiler checked the project for errors in two seconds.'),
  w('BANDWIDTH', 'kho', 'tech_school', 'The maximum amount of internet data that can travel through a connection each second. Ex: Streaming HD video requires higher ___.', 'băng thông mạng', 'BANDWIDTH (băng thông): Streaming HD video requires higher bandwidth.'),
  w('FUNCTION', 'kho', 'tech_school', 'A reusable block of code or a math rule that maps each input to one output. Ex: Write a small ___ to calculate the area of a triangle.', 'hàm số / hàm lập trình', 'FUNCTION (hàm): Write a small function to calculate the area of a triangle.'),

  // ==================== 5. DAILY LIFE & FINANCE (40 tu) ====================
  w('BUDGET', 'vua', 'life_finance', 'A written plan showing how much money you expect to earn and spend. Ex: Follow a monthly ___ so you never overspend.', 'ngân sách', 'BUDGET (ngân sách): Follow a monthly budget so you never overspend.'),
  w('SAVINGS', 'vua', 'life_finance', 'Money set aside safely instead of being spent right away. Ex: She put part of her gift money into her ___ account.', 'tiền tiết kiệm', 'SAVINGS (tiết kiệm): She put part of her gift money into her savings account.'),
  w('DISCOUNT', 'vua', 'life_finance', 'A reduction taken off the regular selling price of an item. Ex: The bookstore offered a 20% ___ on science books.', 'giảm giá', 'DISCOUNT (giảm giá): The bookstore offered a 20% discount on science books.'),
  w('VITAMIN', 'vua', 'life_finance', 'An essential natural nutrient in food that keeps your body healthy and strong. Ex: Oranges are rich in ___ C.', 'vi-ta-min', 'VITAMIN (vi-ta-min): Oranges are rich in vitamin C.'),
  w('SCHEDULE', 'vua', 'life_finance', 'A timetable listing planned activities and the exact times they happen. Ex: Check your study ___ before packing your school bag.', 'thời gian biểu, lịch trình', 'SCHEDULE (lịch trình): Check your study schedule before packing your school bag.'),
  w('DEADLINE', 'vua', 'life_finance', 'The final date or time by which a task or project must be finished. Ex: Finish your essay before Friday\'s ___.', 'hạn chót', 'DEADLINE (hạn chót): Finish your essay before Friday\'s deadline.'),
  w('RECEIPT', 'vua', 'life_finance', 'A printed or digital slip proving you have paid for goods or services. Ex: Keep the ___ in case you need to exchange the shoes.', 'hoá đơn, biên lai', 'RECEIPT (biên lai): Keep the receipt in case you need to exchange the shoes.'),
  w('INCOME', 'vua', 'life_finance', 'Money earned regularly from work, business, or investments. Ex: Good planners save at least 20% of their monthly ___.', 'thu nhập', 'INCOME (thu nhập): Good planners save at least 20% of their monthly income.'),
  w('EXPENSE', 'vua', 'life_finance', 'The cost or money spent on buying something or paying a bill. Ex: Rent is usually a family\'s largest monthly ___.', 'chi phí, khoản chi', 'EXPENSE (chi phí): Rent is usually a family\'s largest monthly expense.'),
  w('HEALTHY', 'vua', 'life_finance', 'In good physical and mental condition; promoting well-being. Ex: Regular exercise and sleep keep teenagers ___.', 'khoẻ mạnh, lành mạnh', 'HEALTHY (khoẻ mạnh): Regular exercise and sleep keep teenagers healthy.'),
  w('BALANCE', 'vua', 'life_finance', 'The remaining amount of money in an account, or an even, steady state. Ex: Check your bank ___ before making a big purchase.', 'số dư / sự cân bằng', 'BALANCE (số dư / cân bằng): Check your bank balance before making a big purchase.'),
  w('HABIT', 'vua', 'life_finance', 'Something you do regularly, often automatically, as part of daily life. Ex: Reading twenty minutes every night is a great ___.', 'thói quen', 'HABIT (thói quen): Reading twenty minutes every night is a great habit.'),
  w('SAFETY', 'vua', 'life_finance', 'The condition of being protected from danger, risk, or injury. Ex: Always wear a helmet for road ___.', 'sự an toàn', 'SAFETY (an toàn): Always wear a helmet for road safety.'),
  w('PROFIT', 'vua', 'life_finance', 'The money a business keeps after subtracting all costs from its sales. Ex: The lemonade stand made a small ___ on Sunday.', 'lợi nhuận', 'PROFIT (lợi nhuận): The lemonade stand made a small profit on Sunday.'),
  w('WALLET', 'vua', 'life_finance', 'A small folding pocket case used to carry cash and bank cards. Ex: He checked his ___ to make sure he had enough cash.', 'chiếc ví tiền', 'WALLET (ví tiền): He checked his wallet to make sure he had enough cash.'),
  w('MARKET', 'vua', 'life_finance', 'A place or system where buyers and sellers exchange goods and services. Ex: Fresh vegetables are sold every morning at the local ___.', 'chợ, thị trường', 'MARKET (thị trường / chợ): Fresh vegetables are sold every morning at the local market.'),
  w('CREDIT', 'vua', 'life_finance', 'An arrangement allowing you to buy now and pay back later, often with interest. Ex: Be careful not to overspend with a ___ card.', 'tín dụng', 'CREDIT (tín dụng): Be careful not to overspend with a credit card.'),
  w('REWARD', 'vua', 'life_finance', 'A prize or benefit earned for hard work or good achievement. Ex: Solving the puzzle gave him extra play time as a ___.', 'phần thưởng', 'REWARD (phần thưởng): Solving the puzzle gave him extra play time as a reward.'),
  w('ROUTINE', 'vua', 'life_finance', 'A regular sequence of everyday actions followed in the same order. Ex: A calm evening ___ helps you fall asleep faster.', 'nếp sinh hoạt thường ngày', 'ROUTINE (nếp sinh hoạt): A calm evening routine helps you fall asleep faster.'),
  w('PROTEIN', 'vua', 'life_finance', 'A vital nutrient in eggs, beans, fish, and meat that builds and repairs muscles. Ex: Athletes eat plenty of ___ after training.', 'chất đạm (prô-tê-in)', 'PROTEIN (chất đạm): Athletes eat plenty of protein after training.'),
  w('INTEREST', 'kho', 'life_finance', 'Extra money earned on savings in a bank or charged when borrowing money. Ex: Compound ___ helps long-term savings grow faster.', 'tiền lãi, lãi suất', 'INTEREST (lãi suất): Compound interest helps long-term savings grow faster.'),
  w('NUTRITION', 'kho', 'life_finance', 'The science of food and how nutrients nourish the body for growth and health. Ex: Read the ___ label to check sugar and calories.', 'dinh dưỡng', 'NUTRITION (dinh dưỡng): Read the nutrition label to check sugar and calories.'),
  w('STRATEGY', 'kho', 'life_finance', 'A carefully designed long-term plan to achieve an important goal. Ex: Saving early is a smart financial ___.', 'chiến lược', 'STRATEGY (chiến lược): Saving early is a smart financial strategy.'),
  w('INFLATION', 'kho', 'life_finance', 'A general rise in prices over time that reduces what each unit of money can buy. Ex: High ___ makes everyday groceries more expensive.', 'lạm phát', 'INFLATION (lạm phát): High inflation makes everyday groceries more expensive.'),
  w('CURRENCY', 'kho', 'life_finance', 'The official system of money used in a particular country. Ex: The Vietnamese dong is our national ___.', 'đơn vị tiền tệ', 'CURRENCY (tiền tệ): The Vietnamese dong is our national currency.'),
  w('INVEST', 'kho', 'life_finance', 'To put money, time, or effort into something expecting future growth or benefit. Ex: It is wise to ___ time in learning new skills.', 'đầu tư', 'INVEST (đầu tư): It is wise to invest time in learning new skills.'),
  w('CALORIE', 'kho', 'life_finance', 'A unit measuring the amount of energy that food provides to your body. Ex: Checking the ___ count helps you plan balanced meals.', 'ca-lo (đơn vị năng lượng thực phẩm)', 'CALORIE (ca-lo): Checking the calorie count helps you plan balanced meals.'),
  w('POSTURE', 'kho', 'life_finance', 'The way you hold your back, neck, and shoulders when sitting or standing. Ex: Good ___ prevents back pain while studying at a desk.', 'tư thế ngồi/đứng', 'POSTURE (tư thế): Good posture prevents back pain while studying at a desk.'),
  w('HYGIENE', 'kho', 'life_finance', 'Cleanliness practices that help maintain health and prevent disease. Ex: Washing hands before meals is basic personal ___.', 'vệ sinh cá nhân', 'HYGIENE (vệ sinh): Washing hands before meals is basic personal hygiene.'),
  w('ECONOMY', 'kho', 'life_finance', 'The system of how a country produces, distributes, and consumes goods and money. Ex: Exports and tourism both strengthen the national ___.', 'nền kinh tế', 'ECONOMY (kinh tế): Exports and tourism both strengthen the national economy.'),
  w('DEPOSIT', 'kho', 'life_finance', 'A sum of money placed into a bank account for safekeeping or paid upfront. Ex: She made a cash ___ into her savings account.', 'khoản tiền gửi / tiền đặt cọc', 'DEPOSIT (tiền gửi): She made a cash deposit into her savings account.'),
  w('CONSUMER', 'kho', 'life_finance', 'A person who buys goods or uses services for personal needs. Ex: A smart ___ compares prices and quality before buying.', 'người tiêu dùng', 'CONSUMER (người tiêu dùng): A smart consumer compares prices and quality before buying.'),
  w('WARRANTY', 'kho', 'life_finance', 'A written promise by a seller to repair or replace a faulty product within a set time. Ex: The new laptop comes with a two-year ___.', 'chế độ bảo hành', 'WARRANTY (bảo hành): The new laptop comes with a two-year warranty.'),
  w('PRIORITY', 'kho', 'life_finance', 'Something considered more urgent or important than other tasks. Ex: Finishing homework is my top ___ before playing games.', 'sự ưu tiên', 'PRIORITY (ưu tiên): Finishing homework is my top priority before playing games.'),
  w('PRIVACY', 'kho', 'life_finance', 'The right to keep your personal information and online data safe from others. Ex: Review your app ___ settings to protect your location.', 'quyền riêng tư', 'PRIVACY (quyền riêng tư): Review your app privacy settings to protect your location.'),
  w('SCAMMER', 'kho', 'life_finance', 'A dishonest person who tricks people online or by phone to steal money or passwords. Ex: Never click fake prize links sent by a ___.', 'kẻ lừa đảo', 'SCAMMER (kẻ lừa đảo): Never click fake prize links sent by a scammer.'),
  w('IMMUNITY', 'kho', 'life_finance', 'The body\'s natural ability to resist and fight off infections. Ex: Vaccines and good sleep strengthen your ___.', 'hệ miễn dịch, sức đề kháng', 'IMMUNITY (miễn dịch): Vaccines and good sleep strengthen your immunity.'),
  w('STAMINA', 'kho', 'life_finance', 'The physical or mental strength to keep doing a hard activity for a long time. Ex: Swimming twice a week builds great ___.', 'sức bền', 'STAMINA (sức bền): Swimming twice a week builds great stamina.'),
  w('BARGAIN', 'kho', 'life_finance', 'Something bought for a much lower price than its usual value. Ex: Buying that hardcover dictionary for half price was a real ___.', 'món hời', 'BARGAIN (món hời): Buying that hardcover dictionary for half price was a real bargain.'),
  w('RESERVE', 'kho', 'life_finance', 'An extra supply of money or resources kept for future emergencies. Ex: Families keep an emergency ___ for unexpected bills.', 'quỹ dự phòng', 'RESERVE (dự phòng): Families keep an emergency reserve for unexpected bills.'),

  // ==================== 6. ACADEMIC VERBS & ADJECTIVES (42 tu) ====================
  w('COMPARE', 'vua', 'academic', 'To examine two or more things to find how they are alike and different. Ex: ___ both methods before choosing the faster one.', 'so sánh', 'COMPARE (so sánh): Compare both methods before choosing the faster one.'),
  w('DISCOVER', 'vua', 'academic', 'To find out or learn something for the very first time. Ex: Marie Curie helped ___ two new chemical elements.', 'khám phá, phát hiện', 'DISCOVER (khám phá): Marie Curie helped discover two new chemical elements.'),
  w('SOLUTION', 'vua', 'academic', 'The correct answer or practical way to fix a difficult problem. Ex: Double-check every step of your math ___.', 'lời giải, giải pháp', 'SOLUTION (giải pháp / lời giải): Double-check every step of your math solution.'),
  w('CREATIVE', 'vua', 'academic', 'Using imagination to invent original ideas, stories, or designs. Ex: Her ___ poster won first prize at the science fair.', 'sáng tạo', 'CREATIVE (sáng tạo): Her creative poster won first prize at the science fair.'),
  w('EXPLAIN', 'vua', 'academic', 'To make an idea clear and easy to understand by giving reasons or details. Ex: Can you ___ how you solved that equation?', 'giải thích', 'EXPLAIN (giải thích): Can you explain how you solved that equation?'),
  w('IMPROVE', 'vua', 'academic', 'To make something better in quality, skill, or performance. Ex: Daily reading will quickly ___ your English vocabulary.', 'cải thiện, nâng cao', 'IMPROVE (cải thiện): Daily reading will quickly improve your English vocabulary.'),
  w('PREDICT', 'vua', 'academic', 'To state what you think will happen in the future based on clues or data. Ex: Meteorologists use satellite images to ___ storms.', 'dự đoán', 'PREDICT (dự đoán): Meteorologists use satellite images to predict storms.'),
  w('MEASURE', 'vua', 'academic', 'To find the exact size, length, weight, or amount of something using a tool. Ex: Use a protractor to ___ the angle carefully.', 'đo lường', 'MEASURE (đo lường): Use a protractor to measure the angle carefully.'),
  w('OBSERVE', 'vua', 'academic', 'To watch or notice something closely in order to gather information. Ex: Scientists ___ how plants react to sunlight.', 'quan sát', 'OBSERVE (quan sát): Scientists observe how plants react to sunlight.'),
  w('PROCESS', 'vua', 'academic', 'A connected series of steps or actions taken to achieve a result. Ex: Recycling turns old paper into new sheets through a clean ___.', 'quy trình, quá trình', 'PROCESS (quy trình): Recycling turns old paper into new sheets through a clean process.'),
  w('PATTERN', 'vua', 'academic', 'A repeated decorative design or a regular predictable order of numbers or events. Ex: Spot the ___ in the sequence 2, 6, 18, 54.', 'quy luật, hoa văn', 'PATTERN (quy luật): Spot the pattern in the sequence 2, 6, 18, 54.'),
  w('PURPOSE', 'vua', 'academic', 'The main reason or goal for which something exists or is done. Ex: The ___ of a glossary is to explain key terms.', 'mục đích', 'PURPOSE (mục đích): The purpose of a glossary is to explain key terms.'),
  w('SUMMARY', 'vua', 'academic', 'A short version giving only the main points of a longer text or lesson. Ex: Write a three-sentence ___ of the chapter.', 'bản tóm tắt', 'SUMMARY (tóm tắt): Write a three-sentence summary of the chapter.'),
  w('OPINION', 'vua', 'academic', 'A personal belief or judgment that is not necessarily proven fact. Ex: Support your ___ with clear examples.', 'ý kiến, quan điểm', 'OPINION (ý kiến): Support your opinion with clear examples.'),
  w('CONNECT', 'vua', 'academic', 'To join or link two things or ideas together. Ex: Good learners ___ new facts to what they already know.', 'kết nối, liên hệ', 'CONNECT (kết nối): Good learners connect new facts to what they already know.'),
  w('DEVELOP', 'vua', 'academic', 'To grow, build, or advance something gradually over time. Ex: Practice helps you ___ strong problem-solving skills.', 'phát triển', 'DEVELOP (phát triển): Practice helps you develop strong problem-solving skills.'),
  w('EXPLORE', 'vua', 'academic', 'To travel through or study a new place or topic carefully. Ex: Space probes ___ distant moons for signs of water.', 'thám hiểm, tìm hiểu', 'EXPLORE (khám phá): Space probes explore distant moons for signs of water.'),
  w('PATIENT', 'vua', 'academic', 'Able to stay calm and keep trying without getting angry or giving up. Ex: Be ___ when solving a tough logic puzzle.', 'kiên nhẫn', 'PATIENT (kiên nhẫn): Be patient when solving a tough logic puzzle.'),
  w('CURIOUS', 'vua', 'academic', 'Eager to learn, ask questions, and understand how things work. Ex: ___ minds often make the greatest discoveries.', 'tò mò, ham học hỏi', 'CURIOUS (ham học hỏi): Curious minds often make the greatest discoveries.'),
  w('LOGICAL', 'vua', 'academic', 'Clear, sensible, and following sound step-by-step reasoning. Ex: She gave a ___ argument backed by facts.', 'hợp lý, lô-gic', 'LOGICAL (lô-gic): She gave a logical argument backed by facts.'),
  w('ANALYZE', 'kho', 'academic', 'To examine information carefully part by part in order to understand it deeply. Ex: First ___ the chart before answering the questions.', 'phân tích', 'ANALYZE (phân tích): First analyze the chart before answering the questions.'),
  w('CONCLUDE', 'kho', 'academic', 'To arrive at a final judgment or decision after studying the facts. Ex: From the test data, we can ___ that the hypothesis is true.', 'kết luận', 'CONCLUDE (kết luận): From the test data, we can conclude that the hypothesis is true.'),
  w('ACCURATE', 'kho', 'academic', 'Completely correct, exact, and free from mistakes. Ex: Atomic clocks keep extraordinarily ___ time.', 'chính xác', 'ACCURATE (chính xác): Atomic clocks keep extraordinarily accurate time.'),
  w('EFFICIENT', 'kho', 'academic', 'Achieving the best results without wasting time, energy, or resources. Ex: LED bulbs are far more ___ than old glass lamps.', 'hiệu quả, tiết kiệm năng lượng', 'EFFICIENT (hiệu quả): LED bulbs are far more efficient than old glass lamps.'),
  w('RELIABLE', 'kho', 'academic', 'Consistently trustworthy and able to be depended on every time. Ex: Always verify facts from a ___ encyclopedia or textbook.', 'đáng tin cậy', 'RELIABLE (đáng tin cậy): Always verify facts from a reliable encyclopedia or textbook.'),
  w('ESSENTIAL', 'kho', 'academic', 'Absolutely necessary and extremely important; impossible to do without. Ex: Clean drinking water is ___ for every living thing.', 'thiết yếu, cốt lõi', 'ESSENTIAL (thiết yếu): Clean drinking water is essential for every living thing.'),
  w('FLEXIBLE', 'kho', 'academic', 'Able to bend easily or adapt smoothly to changing plans and situations. Ex: A ___ thinker tries another approach when stuck.', 'linh hoạt', 'FLEXIBLE (linh hoạt): A flexible thinker tries another approach when stuck.'),
  w('COMPLEX', 'kho', 'academic', 'Made of many connected parts and not simple to understand at first glance. Ex: Break a ___ math problem into smaller steps.', 'phức tạp', 'COMPLEX (phức tạp): Break a complex math problem into smaller steps.'),
  w('EVIDENCE', 'kho', 'academic', 'Facts, clues, or measurements that help prove whether an idea is true. Ex: Fossils provide clear ___ of ancient life.', 'bằng chứng', 'EVIDENCE (bằng chứng): Fossils provide clear evidence of ancient life.'),
  w('RESILIENT', 'kho', 'academic', 'Able to recover quickly and grow stronger after setbacks or difficulties. Ex: ___ students treat mistakes as lessons, not failures.', 'kiên cường, bền bỉ', 'RESILIENT (kiên cường): Resilient students treat mistakes as lessons, not failures.'),
  w('EVALUATE', 'kho', 'academic', 'To judge the quality, value, or accuracy of something carefully. Ex: ___ both sources before trusting an online claim.', 'đánh giá', 'EVALUATE (đánh giá): Evaluate both sources before trusting an online claim.'),
  w('VERIFY', 'kho', 'academic', 'To check and confirm that a fact, calculation, or source is truly correct. Ex: Always ___ your final answer by substituting it back.', 'xác minh, kiểm chứng', 'VERIFY (kiểm chứng): Always verify your final answer by substituting it back.'),
  w('CONCEPT', 'kho', 'academic', 'An abstract general idea or principle underlying a subject. Ex: Once you grasp the core ___, harder problems become much easier.', 'khái niệm', 'CONCEPT (khái niệm): Once you grasp the core concept, harder problems become much easier.'),
  w('CRITICAL', 'kho', 'academic', 'Involving careful objective judgment, or extremely important to success. Ex: ___ thinking helps you spot misleading headlines.', 'phản biện / then chốt', 'CRITICAL (phản biện / quan trọng): Critical thinking helps you spot misleading headlines.'),
  w('PRECISE', 'kho', 'academic', 'Marked by exactness in detail, wording, or measurement. Ex: Engineers need ___ measurements down to the millimeter.', 'chính xác tỉ mỉ', 'PRECISE (tỉ mỉ, chính xác): Engineers need precise measurements down to the millimeter.'),
  w('CONSISTENT', 'kho', 'academic', 'Always behaving or performing in the same steady, dependable way. Ex: ___ daily practice beats cramming the night before.', 'nhất quán, đều đặn', 'CONSISTENT (đều đặn): Consistent daily practice beats cramming the night before.'),
  w('PERSUADE', 'kho', 'academic', 'To convince someone to agree with an idea through strong reasoning. Ex: Clear data can ___ readers more than loud claims.', 'thuyết phục', 'PERSUADE (thuyết phục): Clear data can persuade readers more than loud claims.'),
  w('CONTRAST', 'kho', 'academic', 'To highlight clear differences between two ideas, events, or objects. Ex: The essay will ___ renewable energy with fossil fuels.', 'đối chiếu sự khác biệt', 'CONTRAST (đối chiếu): The essay will contrast renewable energy with fossil fuels.'),
  w('INTERPRET', 'kho', 'academic', 'To explain the deeper meaning of data, a graph, or a historical passage. Ex: Learn how to ___ percentage pie charts accurately.', 'diễn giải, đọc hiểu dữ liệu', 'INTERPRET (diễn giải): Learn how to interpret percentage pie charts accurately.'),
  w('GENERATE', 'kho', 'academic', 'To produce or create energy, ideas, or results. Ex: Wind turbines ___ clean electricity without smoke.', 'tạo ra, phát sinh', 'GENERATE (tạo ra): Wind turbines generate clean electricity without smoke.'),
  w('CRITERIA', 'kho', 'academic', 'The standards or rules used to judge or decide the quality of something. Ex: Accuracy and clarity are the main ___ for grading essays.', 'tiêu chí đánh giá', 'CRITERIA (tiêu chí): Accuracy and clarity are the main criteria for grading essays.'),
  w('SYNTHESIS', 'kho', 'academic', 'Combining separate pieces of information or elements into a unified whole. Ex: A good report ends with a clear ___ of all findings.', 'sự tổng hợp', 'SYNTHESIS (tổng hợp): A good report ends with a clear synthesis of all findings.'),
];

// Bo tao so gia ngau nhien (ho tro test deterministic bang rng truyen vao).
function xaoTron(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const keyO = (r, c) => `${r},${c}`;

// Kiem tra dat tu `word` tai (r0, c0) theo huong `huong` ('ngang' | 'doc') co thoa moi bat bien khong.
function kiemTraDatTu(grid, huongMap, bounds, word, r0, c0, huong, maxSize, batBuocGiao) {
  const dr = huong === 'doc' ? 1 : 0;
  const dc = huong === 'ngang' ? 1 : 0;
  const pr = dc; // huong vuong goc
  const pc = dr;
  const L = word.length;

  const rEnd = r0 + (L - 1) * dr;
  const cEnd = c0 + (L - 1) * dc;
  const newMinR = Math.min(bounds.minR, r0);
  const newMaxR = Math.max(bounds.maxR, rEnd);
  const newMinC = Math.min(bounds.minC, c0);
  const newMaxC = Math.max(bounds.maxC, cEnd);
  if ((newMaxR - newMinR + 1) > maxSize || (newMaxC - newMinC + 1) > maxSize) {
    return null;
  }

  // O ngay truoc dau tu va ngay sau cuoi tu PHAI trong (chong noi dinh tu cung truc).
  if (grid.has(keyO(r0 - dr, c0 - dc))) return null;
  if (grid.has(keyO(r0 + L * dr, c0 + L * dc))) return null;

  let soGiao = 0;
  for (let i = 0; i < L; i++) {
    const r = r0 + i * dr;
    const c = c0 + i * dc;
    const k = keyO(r, c);
    const ch = word[i];
    const cu = grid.get(k);
    if (cu !== undefined) {
      if (cu !== ch) return null;
      // Khong duoc de 2 tu cung huong de len nhau.
      const hSet = huongMap.get(k);
      if (hSet && hSet.has(huong)) return null;
      soGiao++;
    } else {
      // O trong: 2 o ben canh vuong goc PHAI trong (chong 2 tu song song dinh sat nhau tao chu la!).
      if (grid.has(keyO(r - pr, c - pc))) return null;
      if (grid.has(keyO(r + pr, c + pc))) return null;
    }
  }

  if (batBuocGiao && soGiao < 1) return null;

  const spanR = newMaxR - newMinR + 1;
  const spanC = newMaxC - newMinC + 1;
  return {
    r: r0,
    c: c0,
    huong,
    soGiao,
    newBounds: { minR: newMinR, maxR: newMaxR, minC: newMinC, maxC: newMaxC },
    area: spanR * spanC,
    aspectDiff: Math.abs(spanR - spanC),
  };
}

function datTuVaoLuoi(grid, huongMap, charIndex, bounds, entry, r0, c0, huong) {
  const dr = huong === 'doc' ? 1 : 0;
  const dc = huong === 'ngang' ? 1 : 0;
  const word = entry.tu;
  for (let i = 0; i < word.length; i++) {
    const r = r0 + i * dr;
    const c = c0 + i * dc;
    const k = keyO(r, c);
    const ch = word[i];
    if (!grid.has(k)) {
      grid.set(k, ch);
      if (!charIndex.has(ch)) charIndex.set(ch, []);
      charIndex.get(ch).push({ r, c });
    }
    if (!huongMap.has(k)) huongMap.set(k, new Set());
    huongMap.get(k).add(huong);
  }
  bounds.minR = Math.min(bounds.minR, r0);
  bounds.maxR = Math.max(bounds.maxR, r0 + (word.length - 1) * dr);
  bounds.minC = Math.min(bounds.minC, c0);
  bounds.maxC = Math.max(bounds.maxC, c0 + (word.length - 1) * dc);
}

function thuSinhMotLuoi(pool, soTu, maxSize, rng) {
  const grid = new Map();
  const huongMap = new Map();
  const charIndex = new Map();
  const placed = [];
  const usedWords = new Set();
  const topicCounts = {};

  // Chon tu goc do dai dep (6-9 chu cai) de nhieu diem giao cat.
  const gocCandidates = pool.filter((x) => x.tu.length >= 6 && x.tu.length <= 9);
  const firstList = gocCandidates.length ? xaoTron(gocCandidates, rng) : xaoTron(pool, rng);
  const first = firstList[0];
  if (!first) return null;

  const firstHuong = rng() < 0.5 ? 'ngang' : 'doc';
  const bounds = { minR: 0, maxR: 0, minC: 0, maxC: 0 };
  datTuVaoLuoi(grid, huongMap, charIndex, bounds, first, 0, 0, firstHuong);
  placed.push({ ...first, r: 0, c: 0, huong: firstHuong });
  usedWords.add(first.tu);
  topicCounts[first.chu_de] = 1;

  let demNgang = firstHuong === 'ngang' ? 1 : 0;
  let demDoc = firstHuong === 'doc' ? 1 : 0;

  const remaining = xaoTron(pool.filter((x) => !usedWords.has(x.tu)), rng);

  while (placed.length < soTu) {
    let bestChoice = null;
    // Quet toi da ~40 ung vien moi buoc de vua cuc nhanh (<5ms) vua tim duoc giao cat dep.
    const limit = Math.min(remaining.length, 40);
    let checked = 0;

    for (let idx = 0; idx < remaining.length && checked < limit; idx++) {
      const cand = remaining[idx];
      if (usedWords.has(cand.tu)) continue;
      checked++;

      const word = cand.tu;
      const seenPos = new Set();
      let bestForWord = null;

      for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        const cells = charIndex.get(ch);
        if (!cells) continue;
        for (let ci = 0; ci < cells.length; ci++) {
          const cell = cells[ci];
          const existingDirs = huongMap.get(keyO(cell.r, cell.c));
          // Chi dat theo huong vuong goc voi tu dang co tai o nay.
          const tryDirs = [];
          if (!existingDirs.has('ngang')) tryDirs.push('ngang');
          if (!existingDirs.has('doc')) tryDirs.push('doc');
          for (const h of tryDirs) {
            const r0 = h === 'doc' ? cell.r - i : cell.r;
            const c0 = h === 'ngang' ? cell.c - i : cell.c;
            const pk = `${h}:${r0},${c0}`;
            if (seenPos.has(pk)) continue;
            seenPos.add(pk);

            const res = kiemTraDatTu(grid, huongMap, bounds, word, r0, c0, h, maxSize, true);
            if (!res) continue;

            // Cham diem: uu tien nhieu giao cat, can bang Ngang/Doc, da dang chu de, luoi gon vuong.
            const balBonus = (h === 'ngang' && demNgang <= demDoc) || (h === 'doc' && demDoc <= demNgang) ? 14 : 0;
            const topicPenalty = (topicCounts[cand.chu_de] || 0) * 6;
            const score = res.soGiao * 45 + balBonus - topicPenalty - res.area * 0.25 - res.aspectDiff * 2.5 + rng() * 3;
            if (!bestForWord || score > bestForWord.score) {
              bestForWord = { cand, idx, res, score };
            }
          }
        }
      }

      if (bestForWord && (!bestChoice || bestForWord.score > bestChoice.score)) {
        bestChoice = bestForWord;
      }
    }

    if (!bestChoice) break;

    const { cand, res } = bestChoice;
    datTuVaoLuoi(grid, huongMap, charIndex, bounds, cand, res.r, res.c, res.huong);
    placed.push({ ...cand, r: res.r, c: res.c, huong: res.huong });
    usedWords.add(cand.tu);
    topicCounts[cand.chu_de] = (topicCounts[cand.chu_de] || 0) + 1;
    if (res.huong === 'ngang') demNgang++;
    else demDoc++;
  }

  if (placed.length !== soTu) return null;
  if (demNgang === 0 || demDoc === 0) return null;

  // Cat gon bounding box va danh so quoc te (tren xuong duoi, trai sang phai).
  const hang = bounds.maxR - bounds.minR + 1;
  const cot = bounds.maxC - bounds.minC + 1;
  if (hang > maxSize || cot > maxSize) return null;

  const oDapAn = {};
  for (const [k, ch] of grid.entries()) {
    const [rStr, cStr] = k.split(',');
    const nr = Number(rStr) - bounds.minR;
    const nc = Number(cStr) - bounds.minC;
    oDapAn[keyO(nr, nc)] = ch;
  }

  const shifted = placed.map((p) => ({
    ...p,
    r: p.r - bounds.minR,
    c: p.c - bounds.minC,
  }));

  const startNgang = new Map();
  const startDoc = new Map();
  for (const p of shifted) {
    const k = keyO(p.r, p.c);
    if (p.huong === 'ngang') startNgang.set(k, p);
    else startDoc.set(k, p);
  }

  let soDem = 0;
  const soMap = new Map();
  const oTrang = [];
  for (let r = 0; r < hang; r++) {
    for (let c = 0; c < cot; c++) {
      const k = keyO(r, c);
      if (!oDapAn[k]) continue;
      let so = 0;
      if (startNgang.has(k) || startDoc.has(k)) {
        soDem++;
        so = soDem;
        soMap.set(k, so);
      }
      oTrang.push({ r, c, so });
    }
  }

  const chuanHoaTu = (p) => {
    const cdInfo = CHU_DE_O_CHU[p.chu_de] || { ten: p.chu_de, ten_vi: p.chu_de, bieu_tuong: '🔤' };
    return {
      so: soMap.get(keyO(p.r, p.c)),
      r: p.r,
      c: p.c,
      do_dai: p.tu.length,
      chu_de: p.chu_de,
      ten_chu_de: cdInfo.ten,
      ten_chu_de_vi: cdInfo.ten_vi,
      bieu_tuong: cdInfo.bieu_tuong,
      goi_y_en: p.goi_y_en,
      goi_y_vi: p.goi_y_vi,
      tu: p.tu,
      giai_thich: p.giai_thich,
    };
  };

  const ngang = shifted.filter((p) => p.huong === 'ngang').map(chuanHoaTu).sort((a, b) => a.so - b.so);
  const doc = shifted.filter((p) => p.huong === 'doc').map(chuanHoaTu).sort((a, b) => a.so - b.so);

  const tongChuCai = shifted.reduce((acc, p) => acc + p.tu.length, 0);
  const tongGiao = tongChuCai - oTrang.length;

  return {
    hang,
    cot,
    o_dap_an: oDapAn,
    o_trang: oTrang,
    tong_so_o: oTrang.length,
    ngang,
    doc,
    so_tu: shifted.length,
    _score: tongGiao * 30 - hang * cot * 0.3 - Math.abs(hang - cot) * 3,
  };
}

/**
 * Sinh bang O chu Tieng Anh giao nhau that.
 * @param {'vua' | 'kho'} loai
 * @param {() => number} [rng]
 */
export function taoBangOChu(loai = 'vua', rng = Math.random) {
  const maLoai = LOAI_OCHU_HOP_LE.has(loai) ? loai : 'vua';
  const cfg = O_CHU_CAU_HINH[maLoai];
  const poolChinh = KHO_TU_O_CHU.filter((x) => x.muc === maLoai);
  const poolDuPhong = KHO_TU_O_CHU;

  let best = null;
  // Thu nhieu lan voi seed ngau nhien de chon luoi giao cat dep, gon va cuc nhanh (< 10ms).
  let validFound = 0;
  for (let attempt = 0; attempt < 18; attempt++) {
    const pool = attempt < 12 ? poolChinh : poolDuPhong;
    const res = thuSinhMotLuoi(pool, cfg.so_tu, cfg.kich_thuoc_toi_da, rng);
    if (res) {
      validFound++;
      if (!best || res._score > best._score) best = res;
      // Chi can 3 luoi hop le la du chon luoi dep nhat ma van giu toc do < 5ms.
      if (validFound >= 3) break;
    }
  }
  // Fallback tuyet doi: thu them toi da 40 lan voi toan kho de dam bao 100% luon sinh duoc.
  if (!best) {
    for (let attempt = 0; attempt < 40 && !best; attempt++) {
      best = thuSinhMotLuoi(poolDuPhong, cfg.so_tu, cfg.kich_thuoc_toi_da, rng);
    }
  }
  if (!best) {
    throw new Error(`Không sinh được lưới ô chữ hợp lệ cho mức ${maLoai}`);
  }

  return {
    loai: cfg.loai,
    ten_loai: cfg.ten,
    trinh_do: cfg.trinh_do,
    diem_toi_da_giay: cfg.diem_toi_da_giay,
    hang: best.hang,
    cot: best.cot,
    tong_so_o: best.tong_so_o,
    so_tu: best.so_tu,
    o_dap_an: best.o_dap_an,
    o_trang: best.o_trang,
    ngang: best.ngang,
    doc: best.doc,
  };
}

// Tinh thuong hien tai va co mat thuong (>= 50% o da mo) khong.
export function tinhThuongOChu(ochu) {
  if (!ochu) return { mat_thuong: false, thuong_hien_tai_giay: 0 };
  const soDaMo = Array.isArray(ochu.o_da_mo) ? ochu.o_da_mo.length : 0;
  const tongO = Number(ochu.tong_so_o) || 1;
  const matThuong = soDaMo * 2 >= tongO;
  const soGoiY = Number(ochu.so_goi_y) || 0;
  const toiDa = Number(ochu.diem_toi_da_giay) || 0;
  const thuong = matThuong ? 0 : Math.max(0, toiDa - soGoiY * PHAT_GOI_Y_GIAY);
  return { mat_thuong: matThuong, thuong_hien_tai_giay: thuong };
}

// CHONG F12 100%: Tuyet doi KHONG gui o_dap_an, tu, giai_thich, hay goi_y_vi cua tu chua mo xuong client!
export function oChuChoCon(ochu) {
  if (!ochu) return null;
  const daMoViSet = new Set(Array.isArray(ochu.tu_da_mo_vi) ? ochu.tu_da_mo_vi : []);
  const { mat_thuong, thuong_hien_tai_giay } = tinhThuongOChu(ochu);

  const locTu = (ds, huong) => (ds || []).map((t) => {
    const out = {
      so: t.so,
      r: t.r,
      c: t.c,
      do_dai: t.do_dai,
      chu_de: t.chu_de,
      ten_chu_de: t.ten_chu_de,
      ten_chu_de_vi: t.ten_chu_de_vi,
      bieu_tuong: t.bieu_tuong,
      goi_y_en: t.goi_y_en,
    };
    if (daMoViSet.has(`${huong}:${t.so}`)) {
      out.goi_y_vi = t.goi_y_vi;
    }
    return out;
  });

  return {
    ochu_id: ochu.ochu_id,
    loai: ochu.loai,
    ten_loai: ochu.ten_loai,
    trinh_do: ochu.trinh_do,
    hang: ochu.hang,
    cot: ochu.cot,
    tong_so_o: ochu.tong_so_o,
    so_tu: ochu.so_tu,
    o_trang: (ochu.o_trang || []).map((o) => ({ r: o.r, c: o.c, so: o.so || 0 })),
    ngang: locTu(ochu.ngang, 'ngang'),
    doc: locTu(ochu.doc, 'doc'),
    o_da_mo: (ochu.o_da_mo || []).map((o) => ({ r: o.r, c: o.c, chu: o.chu })),
    tu_da_mo_vi: [...daMoViSet],
    so_goi_y: Number(ochu.so_goi_y) || 0,
    diem_toi_da_giay: Number(ochu.diem_toi_da_giay) || 0,
    thuong_hien_tai_giay,
    mat_thuong,
    bat_dau_luc: ochu.bat_dau_luc || 0,
    tai_lieu: TAI_LIEU_O_CHU,
  };
}

// Danh sach day du tu vung (chi tra sau khi hoan thanh 100% hoac bo cuoc).
export function tongKetTuVungOChu(ochu) {
  if (!ochu) return [];
  const mapItem = (huong) => (t) => ({
    huong,
    so: t.so,
    tu: t.tu,
    chu_de: t.chu_de,
    ten_chu_de: t.ten_chu_de,
    bieu_tuong: t.bieu_tuong,
    goi_y_en: t.goi_y_en,
    goi_y_vi: t.goi_y_vi,
    giai_thich: t.giai_thich,
  });
  return [
    ...(ochu.ngang || []).map(mapItem('ngang')),
    ...(ochu.doc || []).map(mapItem('doc')),
  ];
}

// Cham diem bang O chu tu o_dien client gui len (KHONG tiet lo chu dung cua o sai!).
export function chamBangOChu(ochu, oDienRaw = {}) {
  const oDapAn = ochu.o_dap_an || {};
  const merged = {};
  if (oDienRaw && typeof oDienRaw === 'object') {
    for (const [k, v] of Object.entries(oDienRaw)) {
      if (!Object.prototype.hasOwnProperty.call(oDapAn, k)) continue;
      const sach = String(v ?? '').toUpperCase().replace(/[^A-Z]/g, '');
      if (sach.length > 0) merged[k] = sach[0];
    }
  }
  // Ghep o da mo san (khoa cung dap an da mo).
  for (const mo of (ochu.o_da_mo || [])) {
    const k = keyO(mo.r, mo.c);
    if (oDapAn[k]) merged[k] = oDapAn[k];
  }

  const oDung = [];
  const oSai = [];
  const keys = Object.keys(oDapAn);
  for (const k of keys) {
    const d = merged[k];
    if (!d) continue;
    if (d === oDapAn[k]) oDung.push(k);
    else oSai.push(k);
  }

  const dungSet = new Set(oDung);
  const tuDung = [];
  const kiemDs = (ds, huong) => {
    for (const t of (ds || [])) {
      let ok = true;
      for (let i = 0; i < t.do_dai; i++) {
        const r = huong === 'doc' ? t.r + i : t.r;
        const c = huong === 'ngang' ? t.c + i : t.c;
        if (!dungSet.has(keyO(r, c))) { ok = false; break; }
      }
      if (ok) tuDung.push(`${huong}:${t.so}`);
    }
  };
  kiemDs(ochu.ngang, 'ngang');
  kiemDs(ochu.doc, 'doc');

  const tongSoO = keys.length;
  const tongSoTu = (ochu.ngang?.length || 0) + (ochu.doc?.length || 0);
  const hoanThanh = tongSoO > 0 && oDung.length === tongSoO;

  return {
    hoan_thanh: hoanThanh,
    o_dung: oDung,
    o_sai: oSai,
    so_o_dung: oDung.length,
    tong_so_o: tongSoO,
    so_tu_dung: tuDung.length,
    tong_so_tu: tongSoTu,
    tu_dung: tuDung,
  };
}

// ---------- Hangman Tieng Anh (tai su dung 100% KHO_TU_O_CHU) ----------
export function taoVanHangman(loai = 'hangman_vua', tuGanNhat = [], rng = Math.random) {
  const maLoai = LOAI_HANGMAN_HOP_LE.has(loai) ? loai : 'hangman_vua';
  const cfg = HANGMAN_CAU_HINH[maLoai];
  const poolMuc = KHO_TU_O_CHU.filter((x) => x.muc === cfg.muc_tu);
  const tranh = new Set(Array.isArray(tuGanNhat) ? tuGanNhat.map((t) => String(t).toUpperCase()) : []);
  const uuTien = poolMuc.filter((x) => !tranh.has(x.tu));
  const pool = uuTien.length > 0 ? uuTien : (poolMuc.length > 0 ? poolMuc : KHO_TU_O_CHU);
  const chon = pool[Math.floor(rng() * pool.length)] || pool[0];
  const cdInfo = CHU_DE_O_CHU[chon.chu_de] || { ten: chon.chu_de, ten_vi: chon.chu_de, bieu_tuong: '🔤' };

  return {
    loai: cfg.loai,
    ten_loai: cfg.ten,
    trinh_do: cfg.trinh_do,
    diem_toi_da_giay: cfg.diem_toi_da_giay,
    toi_da_sai: cfg.toi_da_sai,
    tu: chon.tu,
    do_dai: chon.tu.length,
    chu_de: chon.chu_de,
    ten_chu_de: cdInfo.ten,
    ten_chu_de_vi: cdInfo.ten_vi,
    bieu_tuong: cdInfo.bieu_tuong,
    goi_y_en: chon.goi_y_en,
    goi_y_vi: chon.goi_y_vi,
    giai_thich: chon.giai_thich,
  };
}

export function tinhOChuHangman(tu, chuDaDoan = []) {
  const daDoanSet = new Set(Array.isArray(chuDaDoan) ? chuDaDoan : []);
  return [...String(tu || '')].map((ch) => (daDoanSet.has(ch) ? ch : '_'));
}

export function tinhThuongHangman(hm) {
  if (!hm) return 0;
  const giam = hm.da_mo_vi ? PHAT_GOI_Y_GIAY : 0;
  return Math.max(0, (Number(hm.diem_toi_da_giay) || 0) - giam);
}

// CHONG F12 100%: Tuyet doi KHONG gui tu dap an, giai_thich, hay goi_y_vi chua mo xuong client!
export function hangmanChoCon(hm) {
  if (!hm) return null;
  const daDoan = Array.isArray(hm.chu_da_doan) ? hm.chu_da_doan : [];
  const tu = String(hm.tu || '');
  const out = {
    hangman_id: hm.hangman_id,
    loai: hm.loai,
    ten_loai: hm.ten_loai,
    trinh_do: hm.trinh_do,
    do_dai: tu.length,
    o_chu: tinhOChuHangman(tu, daDoan),
    chu_de: hm.chu_de,
    ten_chu_de: hm.ten_chu_de,
    ten_chu_de_vi: hm.ten_chu_de_vi,
    bieu_tuong: hm.bieu_tuong,
    goi_y_en: hm.goi_y_en,
    da_mo_vi: !!hm.da_mo_vi,
    sai: Number(hm.sai) || 0,
    toi_da_sai: Number(hm.toi_da_sai) || HANGMAN_TOI_DA_SAI,
    chu_da_doan: [...daDoan],
    chu_dung: daDoan.filter((c) => tu.includes(c)),
    chu_sai: daDoan.filter((c) => !tu.includes(c)),
    diem_toi_da_giay: Number(hm.diem_toi_da_giay) || 0,
    thuong_hien_tai_giay: tinhThuongHangman(hm),
    bat_dau_luc: hm.bat_dau_luc || 0,
    tai_lieu: TAI_LIEU_O_CHU,
  };
  if (hm.da_mo_vi) {
    out.goi_y_vi = hm.goi_y_vi;
  }
  return out;
}

export function chuanHoaTienDoOChu(raw) {
  const o = raw && typeof raw === 'object' ? raw : {};
  const ls = Array.isArray(o.lich_su_ochu) ? o.lich_su_ochu.slice(0, TOI_DA_LICH_SU_OCHU) : [];
  const ganNhat = Array.isArray(o.tu_hangman_gan_nhat)
    ? o.tu_hangman_gan_nhat.map((x) => String(x || '').toUpperCase()).filter(Boolean).slice(0, TOI_DA_TU_HANGMAN_GAN_NHAT)
    : [];
  return { lich_su_ochu: ls, tu_hangman_gan_nhat: ganNhat };
}

export function thongKeOChu(lichSuRaw = []) {
  const ls = Array.isArray(lichSuRaw) ? lichSuRaw : [];
  const hoanThanh = ls.filter((x) => x && x.ket_qua === 'hoan_thanh');
  const hopLe = hoanThanh.filter((x) => Number(x.thoi_gian_giay) > 0 && Number(x.thoi_gian_giay) <= 1800);
  const tongGiay = hopLe.reduce((acc, x) => acc + Number(x.thoi_gian_giay), 0);
  return {
    so_bang_ochu: hoanThanh.length,
    tong_luot_ochu: ls.length,
    tb_giay_ochu: hopLe.length > 0 ? Math.round(tongGiay / hopLe.length) : null,
  };
}
