// Danh muc nen tang: ten mien chan tren trinh duyet + ten tien trinh (.exe) bi dong.
// Nam o SERVER de them/sua nen tang ma khong phai cai lai phan mem tren may con.
// Ten mien: Chrome/Edge URLBlocklist chan ca ten mien con (facebook.com => m.facebook.com),
// con file hosts thi khong co wildcard nen liet ke them cac ten mien con hay dung.
// Tien trinh: so khop KHONG phan biet hoa thuong, chi ten file.

export const NHOM = [
  { ma: 'mxh', ten: 'Mạng xã hội' },
  { ma: 'game', ten: 'Game' },
];

export const DANH_MUC = [
  { ma: 'facebook', ten: 'Facebook', nhom: 'mxh', mau: '#1877f2', chu: 'f',
    mien: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.com', 'fb.watch', 'messenger.com', 'www.messenger.com'],
    exe: ['Messenger.exe'] },
  { ma: 'tiktok', ten: 'TikTok', nhom: 'mxh', mau: '#111', chu: 'Tt',
    mien: ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'tiktokv.com'],
    exe: ['TikTok.exe'] },
  { ma: 'youtube', ten: 'YouTube', nhom: 'mxh', mau: '#ff0000', chu: '▶',
    // Them: trang xem YouTube "thay the" (extension khong kiem duoc kenh) => luon chan cung YouTube.
    mien: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com',
      'yewtu.be', 'invidious.io', 'inv.nadeko.net', 'invidious.nerdvpn.de', 'invidious.private.coffee', 'invidious.f5.si', 'iv.melmac.space',
      'piped.video', 'piped.kavin.rocks', 'piped.private.coffee', 'poketube.fun', 'viewtube.io'],
    // Co danh sach kenh duoc xem + extension dang chay trong trinh duyet => may con BO cac ten mien nay khoi
    // danh sach chan cua trinh duyet do (extension tu chan theo kenh). Phan con lai cua `mien` (YouTube Music,
    // trang thay the) van chan.
    mien_theo_kenh: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'],
    exe: ['FreeTube.exe', 'Grayjay.exe'] },
  { ma: 'instagram', ten: 'Instagram', nhom: 'mxh', mau: '#e1306c', chu: 'Ig',
    mien: ['instagram.com', 'www.instagram.com', 'm.instagram.com'], exe: ['Instagram.exe'] },
  { ma: 'threads', ten: 'Threads', nhom: 'mxh', mau: '#111', chu: '@',
    mien: ['threads.net', 'www.threads.net', 'threads.com', 'www.threads.com'], exe: [] },
  { ma: 'x', ten: 'X (Twitter)', nhom: 'mxh', mau: '#111', chu: 'X',
    mien: ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com'], exe: [] },
  { ma: 'telegram', ten: 'Telegram', nhom: 'mxh', mau: '#27a7e7', chu: 'Tg',
    mien: ['telegram.org', 'web.telegram.org', 't.me'], exe: ['Telegram.exe'] },
  { ma: 'discord', ten: 'Discord', nhom: 'mxh', mau: '#5865f2', chu: 'Dc',
    mien: ['discord.com', 'www.discord.com', 'discord.gg', 'discordapp.com', 'www.discordapp.com'],
    exe: ['Discord.exe', 'DiscordPTB.exe', 'DiscordCanary.exe'] },

  { ma: 'roblox', ten: 'Roblox', nhom: 'game', mau: '#393b3d', chu: 'Rb',
    mien: ['roblox.com', 'www.roblox.com', 'web.roblox.com', 'apis.roblox.com', 'auth.roblox.com', 'games.roblox.com',
      'assetdelivery.roblox.com', 'economy.roblox.com', 'friends.roblox.com', 'presence.roblox.com', 'realtime.roblox.com',
      'clientsettings.roblox.com', 'clientsettingscdn.roblox.com', 'rbxcdn.com', 'tr.rbxcdn.com', 'setup.rbxcdn.com',
      't0.rbxcdn.com', 't1.rbxcdn.com', 'c0.rbxcdn.com', 'js.rbxcdn.com', 'css.rbxcdn.com', 'images.rbxcdn.com',
      'robloxlabs.com', 'www.robloxlabs.com'],
    exe: ['RobloxPlayerBeta.exe', 'RobloxPlayerLauncher.exe', 'RobloxStudioBeta.exe', 'RobloxPlayerInstaller.exe', 'Windows10Universal.exe',
      'RobloxPlayer', 'Roblox', 'RobloxStudio', 'RobloxCrashHandler', 'RobloxPlayerBeta', 'RobloxPlayerInstaller'] },
  { ma: 'minecraft', ten: 'Minecraft', nhom: 'game', mau: '#5b8731', chu: 'Mc',
    mien: [], exe: ['Minecraft.exe', 'MinecraftLauncher.exe', 'Minecraft.Windows.exe', 'TLauncher.exe', 'PrismLauncher', 'Lunar Client', 'Badlion Client'] },
  { ma: 'garena', ten: 'Garena', nhom: 'game', mau: '#ee4d2d', chu: 'G',
    mien: ['garena.com', 'garena.vn', 'www.garena.vn'], exe: ['Garena.exe', 'GarenaMessenger.exe', 'gxxcef.exe'] },
  { ma: 'riot', ten: 'Riot (LMHT, Valorant)', nhom: 'game', mau: '#d13639', chu: 'R',
    mien: ['riotgames.com', 'www.riotgames.com', 'leagueoflegends.com', 'www.leagueoflegends.com', 'playvalorant.com'],
    exe: ['RiotClientServices.exe', 'RiotClientUx.exe', 'Riot Client.exe', 'LeagueClient.exe', 'LeagueClientUx.exe', 'League of Legends.exe', 'VALORANT.exe', 'VALORANT-Win64-Shipping.exe'] },
  { ma: 'steam', ten: 'Steam / Epic', nhom: 'game', mau: '#1b2838', chu: 'St',
    mien: ['store.steampowered.com', 'steamcommunity.com', 'epicgames.com', 'store.epicgames.com'],
    exe: ['steam.exe', 'steamwebhelper.exe', 'EpicGamesLauncher.exe', 'steam_osx', 'Heroic'] },
  { ma: 'gameweb', ten: 'Game trên web', nhom: 'game', mau: '#7b4fd6', chu: 'Gw',
    mien: ['poki.com', 'www.poki.com', 'crazygames.com', 'www.crazygames.com', 'y8.com', 'www.y8.com', 'friv.com', 'www.friv.com', 'gamevui.vn', 'game24h.vn', 'miniclip.com', 'coolmathgames.com', 'now.gg', 'krunker.io', 'agar.io', 'slither.io',
      // Game web choi trong trinh duyet (khong co .exe de dong): them ten mien vao day.
      'bloxd.io', 'www.bloxd.io', 'bloxdhop.io', 'www.bloxdhop.io', 'miniblox.io', 'www.miniblox.io',
      'voxiom.io', 'shellshock.io', 'kour.io', 'ev.io', 'venge.io', 'smashkarts.io', 'zombsroyale.io',
      '1v1.lol', 'diep.io', 'moomoo.io', 'taming.io', 'lagged.com', 'www.lagged.com', 'kizi.com', 'www.kizi.com',
      'iogames.space',
      // Trang nhai Poki doi ten mien lien tuc (08/12/2026: poki.co.in) => them ca lop bat theo tieu de (tu_khoa).
      'poki.co.in', 'www.poki.co.in', 'poki.io', 'poki.pl', 'poki.de', 'poki.nl', 'poki.it', 'poki.fr', 'poki.cz', 'poki.com.br', 'pokigames.io', 'poki2.online',
      // Game PS2/PSP gia lap tren web (PES 2013 Web, 08/12/2026)
      'optijuegos.net', 'www.optijuegos.net', 'pes13.optijuegos.net', 'pes6.optijuegos.net', 'pes.optijuegos.net',
      // Ban qua proxy dich trang cua Google (ten mien doi dau cham thanh gach ngang)
      'pes13-optijuegos-net.translate.goog', 'optijuegos-net.translate.goog', 'www-optijuegos-net.translate.goog', 'pes6-optijuegos-net.translate.goog', 'www-poki-co-in.translate.goog', 'poki-co-in.translate.goog',
      // Trang PES/PS2 gia lap tren web con tim ra 09/12/2026 (doi trang lien tuc)
      'pes14.online', 'www.pes14.online', 'gamingretro.online', 'www.gamingretro.online', 'pes14.gamingretro.online', 'pes13.gamingretro.online',
      'bitrunlog.com', 'www.bitrunlog.com', 'bitrunlog.net', 'www.bitrunlog.net', 'cyberszone.org', 'www.cyberszone.org',
      'gameaz.net', 'www.gameaz.net', 'pcgamesonbrowser.com', 'www.pcgamesonbrowser.com', 'retrario.com', 'www.retrario.com',
      'browserkicks.com', 'www.browserkicks.com', 'retrogames.cc', 'www.retrogames.cc', 'werefilledwit.org', 'www.werefilledwit.org'],
    // Tieu de tab (chu thuong, khop chuoi con): may con >= 1.5.2 dong trinh duyet khi tab dang xem khop trong gio chan.
    // Ca kiem: agent/testdata/tieu_de_20261208.json (sua o day thi sua ca agent/tieude_test.go).
    tu_khoa: ['poki', 'crazygames', 'play online games', 'pes 2013', 'bloxd', 'friv', 'miniclip', 'coolmath', 'krunker', 'slither.io', 'agar.io', '1v1.lol', 'unblocked games', 'kizi', 'lagged.com', 'optijuegos', 'optiprojects', 'pes 20', 'in your browser', 'in the browser', 'on browser', 'en el navegador', 'browserkicks', 'retrario', 'bitrunlog', 'emulator'],
    exe: [] },
];

// Web nguoi lon + co bac: danh sach chinh (~29.000 ten mien) nhung san trong agent >= 1.9.0 (scripts/dung-danh-sach-xau.mjs).
// O day chi de BO SUNG trang moi gap ma khong phai phat hanh lai agent; gui xuong may con trong loc_xau.them.
// Soat tay 17/12/2026 theo ten mien + nguon phan loai (khong mo trang). Bao the thao, ti so, hen ho, ket qua xo so, trang chua ro thi KHONG them.
// Giu duoi 220 muc: Chrome/Edge nhan toi da 1.000 muc URLBlocklist, dai hon se day bot danh sach nhung san trong agent.
export const LOC_XAU_THEM = `
missav.live missav.ws missav.com faphouse2.com videoxx.com simpcity.cr leakgallery.com janitorai.com
sex-studentki.team sex-studentki.vodka indoav.com txnhh.com darkero.com eroterest.net dto.jp sexnyk.com p4455.com sexwabs.com
kamareels2.com bhojpurisex.site javwow.com sexmupxinh.net topgirl.co strip2.co annunci69.it av19t.com cityheaven.net fabguys.com
mmcdn.com doppiocdn.com hath.network

betking.com betway.co.za betway.co.mz evo-games.com bingoplus.com ay267.com nesine.com betano.pe ptgaming.ph nustargame.com
arionplay.com betpawa.cm betpawa.cd betpawa.mw betpawa.bj polymarket.com kalshi.com case-battle.moe gzone.ph 1x-cricketwin2.com
zeturf.fr pmu.fr juegosonce.es gamemania.co.ke msport.com snai.it 1win.com stoiximan.gr skyvegas.com lottomatica.it allwyn.cz
win2day.at kdreams.jp betflag.it misli.az odibets.com sportybet.co.za totogaming.am supersport.hr apuestatotal.com dhlottery.co.kr
betmexico.mx gogoroyal.com arenaplus.ph planetwin365.it cv666.net ichancy.com afun.mx betcity.ru juan365.com ninogaming.com betclic.ci
ganamosbet.net ganamosnet.info ganamosonline.com 1jugarbet.com kingdeportes.com winner.rw sportsplus.ph tippmix.hu 1go.plus
maxwinexch99.com zplaybet.xyz znaki.fm biahosted.com sptpub.com melbetegypt.com apuestasroyal.com playtime.ph bet30.fans
granjamillonaria.com penidabet-win.com winline.ru jugabet-apuesta.cl f-1-g-h.com rajabandotstar3.com wy903.com a-b-c-8.com betboom.ru
itsfogo.com 747.live oddschecker.com sportytrader.com happy-gambler.com tombola.it americanwagering.com ycyd123.com stake.us
ligastavok.ru mrbetlogin.com gametwist.com slotcity.ua
`.trim().split(/\s+/);

// Ten mien danh sach nhung san gan nham (cai nghien co bac, chuoi sieu thi Casino): server gui kem trang ngoai le cua bo me, khong can ban agent moi.
export const LOC_XAU_GAN_NHAM = ['gamblersanonymous.org', 'groupe-casino.fr'];

export const MA_HOP_LE = new Set(DANH_MUC.map((n) => n.ma));
