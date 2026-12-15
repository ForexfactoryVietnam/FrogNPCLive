/* =====================================================================
 *  CHUA ECH ONLINE ($FROG) - LIVE ENGINE
 *  Express + WebSocket + TikTok-Live-Connector + Demo Simulator
 *  Chay:  node server.js            (tu dong fallback demo neu chua Live)
 *         node server.js --demo     (ep chay demo, khong ket noi TikTok)
 *  URL cho TikTok Live Studio / OBS:  http://localhost:3000/?autostart=1
 * ===================================================================== */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const express = require('express');

/* ------------------------- CAU HINH ------------------------- */
const PORT = Number(process.env.PORT || 3000);
function readUserFile() {
  try {
    const t = fs.readFileSync(path.join(__dirname, 'TAI-KHOAN.txt'), 'utf8');
    const first = t.split(/\r?\n/).map(x => x.trim()).filter(x => x && !x.startsWith('#'))[0];
    if (first) return first.replace(/^https?:\/\/(www\.)?tiktok\.com\//, '').replace(/^@/, '').split('/')[0];
  } catch (_) {}
  return null;
}
let TIKTOK_USER = (process.env.TIKTOK_USER || readUserFile() || 'frogvufx').replace(/^@/, '');
const TELEGRAM_URL = process.env.TELEGRAM_URL || 'https://t.me/ChuaEchFrogBot?profile';

const ARGV = process.argv.slice(2);
const FORCE_DEMO = ARGV.includes('--demo') || /^(1|true|on|yes)$/i.test(process.env.FROG_DEMO || '');
const NO_DEMO = ARGV.includes('--no-demo') || /^(1|true|on|yes)$/i.test(process.env.FROG_NO_DEMO || '');

// Diem cong duc theo spec
const MERIT = { BONK: 5, FORTUNE: 10, GIFT: 50, SOCIAL: 5 };

const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

/* ------------------------- QUE / SAM CHUA ECH ------------------------- */
const FORTUNES = [
  'Thượng Thượng Thiêm: Linh khí hôm nay tụ quanh đạo hữu, chạm việc gì cũng thuận. Nhớ uống đủ nước.',
  'Đại Cát Thiêm: Có luồng khí vận màu vàng kim đi ngang mệnh cung. Tin vui tới trước bữa tối.',
  'Trung Bình Thiêm: Đừng ngồi đợi linh đan rơi xuống miệng. Tự trồng linh thảo mà dùng.',
  'Hài Hước Thiêm: Tướng đạo hữu có khí chất chưởng môn, nhưng hôm nay vẫn phải rửa bát.',
  'Tình Duyên Thiêm: Có người đã để ý đạo hữu từ lâu mà chưa dám truyền âm. Đạo hữu nhắn trước xem.',
  'Tài Lộc Thiêm: Túi càn khôn hôm nay nhẹ tênh, nhưng tâm cảnh còn nhẹ hơn. Thế cũng là được.',
  'Kiên Nhẫn Thiêm: Linh chi ngàn năm cũng mọc từng ngày. Đừng đuổi theo đỉnh mà mua vội.',
  'Cảnh Báo Thiêm: Ta thấy tâm ma trong mắt đạo hữu. Hít vào, thở ra, vận công một vòng đã.',
  'An Lành Thiêm: Đêm nay nhập định sớm một canh giờ, mai tỉnh táo gấp bội.',
  'Hành Động Thiêm: Việc nhỏ làm ngay, việc lớn chia nhỏ ra làm ngay. Thiên cơ chỉ có vậy.',
  'Bằng Hữu Thiêm: Một đạo hữu cũ sắp truyền âm tới. Có thể để mượn linh thạch, cũng có thể để rủ đi chơi.',
  'Sức Khoẻ Thiêm: Lưng đạo hữu cong như cầu vồng rồi. Đứng dậy đi một vòng động phủ đi.',
  'Công Danh Thiêm: Có quý nhân phù trợ, nhưng quý nhân đang bế quan. Cứ làm tốt phần mình trước.',
  'Vui Vẻ Thiêm: Hôm nay cười được ba lần là có lãi. Đạo hữu vừa cười một lần rồi đó.',
  'Học Hành Thiêm: Thần thức sáng như gương, chỉ tới khi mở điện thoại ra là mờ.',
  'Bình An Thiêm: Không có hung tin tức là cát tường. Ta chúc đạo hữu một ngày không sóng gió.',
  'May Mắn Thiêm: Số may hôm nay bằng đúng số nhịp mõ đạo hữu gõ. Cứ gõ tiếp đi.',
  'Tiết Kiệm Thiêm: Bớt mua pháp bảo linh tinh, cuối tháng đạo hữu sẽ tạ ơn ta.',
  'Kiên Trì Thiêm: Đã đi được bảy phần đường lên núi. Quay đầu lúc này thì phí lắm.',
  'Khiêm Tốn Thiêm: Tu vi đạo hữu không tệ, nhưng nói ít đi thì còn cao hơn.',
  'Buông Bỏ Thiêm: Có thứ nên bỏ lại dưới chân núi. Đạo hữu biết là thứ gì rồi.',
  'Quý Nhân Thiêm: Hãy tử tế với kẻ nhập môn sau. Mai này họ thành trưởng lão của đạo hữu.',
  'Thiên Thời Thiêm: Chưa tới lúc xuất quan, mới là lúc mài kiếm. Mài cho sắc đã.',
  'Lộc Ăn Thiêm: Tối nay nên ăn một bữa thật ngon. Ta cho phép phá giới một bữa.'
];

const DEMO_NAMES = [
  'Ếch Con Vũ',
  'Thí Chủ Minh Anh',
  'Bác Tài Xế Đêm',
  'Cô Ba Sài Gòn',
  'Frog Hunter',
  'Chú Tiểu Mập',
  'Hoàng Tử Ếch',
  'Bà Tám Hàng Xóm',
  'Người Qua Đường',
  'Đại Gia Chân Đất',
  'Sen Vàng 2k5',
  'Anh Ba Khía',
  'Trạm Chủ Frog',
  'Chị Hai Lúa',
  'Soái Ca Áo Xanh'
];
const DEMO_CHATS = [
  'gõ 1',
  'gõ 1',
  'gõ 1',
  'gõ',
  'mõ',
  'gõ mõ cái nào',
  '1',
  'gõ 2',
  'quẻ',
  'xin xăm',
  '2',
  'cho xin quẻ với thầy',
  'link',
  'tải game ở đâu',
  'chơi sao vậy',
  'app tên gì',
  'Thầy ơi con chào Thầy',
  'Chùa đẹp quá',
  'Hôm nay vía ếch mạnh',
  'Thầy đẹp trai quá',
  'Con mới vào',
  'Ếch vàng muôn năm',
  'Chúc Thầy nhiều sức khoẻ'
];
const DEMO_GIFTS = [
  { name: 'Rose', count: 1 }, { name: 'Rose', count: 5 }, { name: 'TikTok', count: 1 },
  { name: 'Finger Heart', count: 3 }, { name: 'Perfume', count: 1 }, { name: 'Doughnut', count: 1 },
  { name: 'Sen Vàng', count: 9 }
];

/* ------------------------- SU THAY TRA LOI THEO TU KHOA ------------------------- */
/* Khop tren chuoi da bo dau, chu thuong. {user} se duoc thay bang ten thi chu. */
const REPLIES = [
  { k: /(^|\b)(xin chao|chao thay|chao su|chao|hello|hallo|hi|alo)(\b|$)/, a: [
    'Đạo hữu {user} tới rồi. Ngồi xuống bồ đoàn, uống chén linh trà đã.',
    'Hữu duyên thiên lý. Chào đạo hữu {user}, động phủ hôm nay đông vui.',
    'Chào {user}. Gõ một nhịp mõ lấy khí đầu giờ đi đạo hữu.' ] },

  { k: /\b(ten gi|ten la gi|thay la ai|ban la ai|ai day)\b/, a: [
    'Ta là Ếch Tiên Tôn, tọa trấn đạo tràng Chùa Ếch. Chuyên luận đạo và gỡ rối tơ lòng.',
    'Đạo hiệu của ta là Ếch Tiên Tôn. Tu ở Chùa Ếch, ăn chay, gõ mõ, xem thiên cơ.' ] },

  { k: /\b(dep trai|xinh|de thuong|cute|gioi qua|hay qua|tuyet voi|qua dinh|xuat sac)\b/, a: [
    'Đạo hữu {user} khen làm ta đỏ cả mặt. May là trong động phủ tối, không ai thấy.',
    'Lời khen cũng là một loại cúng dường. Ta nhận, đa tạ {user}.' ] },

  { k: /\b(buon ngu|ngu day|thuc khuya|mat ngu|di ngu)\b/, a: [
    'Khuya rồi {user}. Nhập định sớm một hôm thôi, mai đạo hữu sẽ tạ ơn chính mình.',
    'Ta cũng gà gật đây. Nhưng ta là ếch, ếch thức đêm quen rồi.' ] },

  { k: /\b(buon(?! ngu)|chan nan|chan qua|met moi|met qua|stress|ap luc|kho qua|khoc|tui than)\b/, a: [
    'Đạo hữu {user} à, kiếp nạn nào rồi cũng qua. Hôm nay khó thì mai dễ hơn một chút.',
    'Ta nghe rồi. Đặt gánh xuống đã, gõ với ta vài nhịp mõ cho nhẹ lòng.',
    'Buồn thì cứ buồn, đừng trách mình vì đã buồn. Ta ngồi đây với {user}.' ] },

  { k: /\b(nguoi yeu|tinh yeu|crush|chia tay|that tinh|ban gai|ban trai|cuoi vo|lay chong|e)\b/, a: [
    'Duyên tới thì tới. Đạo hữu cứ sống cho vui, người ta thấy vui thì người ta lại gần.',
    'Ta xem thiên cơ thấy {user} không ế, chỉ là đang kén. Mà kén cũng tốt.',
    'Mất một người không hợp là được lại chính mình. Đó cũng là một lần đột phá.' ] },

  { k: /\b(ngheo|het tien|khong co tien|no nan|luong|giau|kiem tien|lam giau)\b/, a: [
    'Linh thạch như thủy triều, có lúc rút có lúc lên. Giữ sức khoẻ là giữ đạo cơ.',
    'Ta không xem được số linh thạch, nhưng xem được số chăm. {user} chăm thì sẽ có.' ] },

  { k: /\b(doi bung|doi qua|an gi|an com chua|an chua|nau gi)\b/, a: [
    'Đạo hữu đi ăn đi, ta đợi. Bụng đói thì tâm không tịnh được đâu.',
    'Ta đề nghị một tô gì đó có nước. Ăn xong quay lại tu tiếp.' ] },

  { k: /\b(thi cu|di thi|hoc bai|deadline|bai tap|kiem tra|phong van)\b/, a: [
    'Ta chúc {user} hanh thông. Làm được bao nhiêu chắc bấy nhiêu, tham thì tẩu hỏa.',
    'Gõ một nhịp mõ lấy bình tĩnh rồi vào làm. Tâm tịnh ăn đứt thông minh.' ] },

  { k: /\b(om|benh|sot|dau dau|dau bung|suc khoe|met nguoi)\b/, a: [
    'Đạo hữu uống miếng nước ấm, nghỉ cho lại khí. Động phủ lúc nào cũng mở cửa.',
    'Thân thể là đạo cơ, mấy thứ kia là ngọn. {user} nhớ giùm ta.' ] },

  { k: /\b(cam on|thank|tks)\b/, a: [
    'Không có chi. Đạo hữu vui là ta đủ công đức rồi.',
    'Đa tạ, {user} khách sáo quá.' ] },

  { k: /\b(tam biet|bye|di day|thoi nhe|ngu ngon)\b/, a: [
    'Đạo hữu {user} đi mạnh giỏi. Mai ghé đạo tràng sớm nhé.',
    'Hữu duyên tái ngộ, {user}. Ta gõ thêm một hồi mõ tiễn chân.' ] },

  { k: /\b(frog|token|coin|airdrop|pump|dump|ca map|chart)\b/, a: [
    'Ta không bàn giá cả trong đạo tràng. Nhưng chúc {user} tay to tâm vững.',
    'Xanh đỏ là vô thường, đạo hữu ạ. Quản trị rủi ro mới là tu.' ] },

  { k: /\b(yeu thay|thuong thay|thay oi|hihi|haha)\b/, a: [
    'Ta cũng quý {user}. Nhưng ta tu rồi, chỉ nhận công đức thôi.',
    'Cười được là tốt. Cả đạo tràng cười theo {user} đây.' ] },

  { k: /\b(tu tien|tu luyen|canh gioi|tu vi|dot pha|be quan|nhap dinh|linh thach)\b/, a: [
    'Tu luyện không có đường tắt, {user} ạ. Mỗi ngày một nhịp mõ, góp lại thành cảnh giới.',
    'Đạo hữu hỏi đúng chỗ rồi. Gõ mõ tích công đức, đủ mốc là tự thăng cảnh giới.',
    'Muốn đột phá thì trước hết đừng nóng. Ta bế quan ba trăm năm mới hiểu điều đó.' ] },

  { k: /\b(phap bao|kiem|than thong|cong phap|bi kip)\b/, a: [
    'Bí kíp trong tay ta chỉ có một câu: làm đều mỗi ngày. Nghe chán nhưng hiệu nghiệm.',
    'Pháp bảo mạnh nhất của {user} là sự kiên trì. Thứ đó không ai cướp được.' ] }
];

function findReply(text, user) {
  const t = normalize(text);
  for (const r of REPLIES) {
    if (r.k.test(t)) {
      const line = r.a[Math.floor(Math.random() * r.a.length)];
      return line.replace(/\{user\}/g, user);
    }
  }
  return null;
}

/* ------------------------- TRANG THAI ------------------------- */
const state = {
  merit: 0,
  bonks: 0,
  fortunes: 0,
  giftCount: 0,
  viewers: 0,
  donors: {},                 // { [name]: merit }
  startedAt: Date.now(),
  tiktok: { status: 'init', user: TIKTOK_USER, lastError: null },
  simulator: { on: false, forced: FORCE_DEMO }
};

function loadState() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (raw && typeof raw.merit === 'number') {
      state.merit = raw.merit;
      state.bonks = raw.bonks || 0;
      state.fortunes = raw.fortunes || 0;
      state.giftCount = raw.giftCount || 0;
      state.donors = raw.donors && typeof raw.donors === 'object' ? raw.donors : {};
      log('Da nap cong duc da luu:', state.merit);
    }
  } catch (_) { /* lan dau chay: bo qua */ }
}
let saveTimer = null;
function saveStateSoon() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(STATE_FILE, JSON.stringify({
        merit: state.merit, bonks: state.bonks, fortunes: state.fortunes,
        giftCount: state.giftCount, donors: state.donors, savedAt: Date.now()
      }, null, 2));
    } catch (e) { log('Khong luu duoc state:', e.message); }
  }, 4000);
}

function topDonors(n = 3) {
  return Object.entries(state.donors)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, merit]) => ({ name, merit }));
}

const MILESTONE_STEP = 1000;
function addMerit(amount, who) {
  const beforeUser = who ? (state.donors[who] || 0) : 0;
  const before = state.merit;
  state.merit += amount;
  if (who) state.donors[who] = (state.donors[who] || 0) + amount;
  saveStateSoon();
  if (who) {
    const t0 = titleOf(beforeUser), t1 = titleOf(state.donors[who]);
    if (t0 !== t1) {
      setTimeout(() => broadcast('LEVEL_UP', {
        user: who, title: t1, merit: state.donors[who], total: state.merit, top: topDonors(3)
      }), 500);
    }
  }
  if (Math.floor(state.merit / MILESTONE_STEP) > Math.floor(before / MILESTONE_STEP)) {
    const level = Math.floor(state.merit / MILESTONE_STEP) * MILESTONE_STEP;
    setTimeout(() => broadcast('MILESTONE', {
      level, total: state.merit, by: who || null, top: topDonors(3)
    }), 700);
  }
}

function snapshot() {
  return {
    merit: state.merit,
    bonks: state.bonks,
    fortunes: state.fortunes,
    giftCount: state.giftCount,
    viewers: state.viewers,
    top: topDonors(3),
    tiktok: state.tiktok,
    simulator: state.simulator,
    telegramUrl: TELEGRAM_URL,
    goal: { now: goalNow, target: GOAL_TARGET },
    shield: shieldUntil > Date.now(),
    golden: multiplier > 1,
    goldenLeftMs: goldenLeft(),
    nextGoldenMs: nextGoldenIn(),
    uptimeMs: Date.now() - state.startedAt
  };
}

/* ------------------------- LOG ------------------------- */
const LOG_FILE = path.join(DATA_DIR, 'server.log');
function log(...a) {
  const t = new Date().toLocaleTimeString('vi-VN', { hour12: false });
  console.log(`[${t}]`, ...a);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    try { if (fs.statSync(LOG_FILE).size > 400000) fs.truncateSync(LOG_FILE, 0); } catch (_) {}
    const line = a.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
    fs.appendFileSync(LOG_FILE, `[${t}] ${line}\n`);
  } catch (_) {}
}

/* ------------------------- HTTP + WS ------------------------- */
const app = express();
app.use(express.json({ limit: '64kb' }));

// Khong cache HTML de moi lan sua giao dien la thay ngay
app.use((req, res, next) => {
  if (req.path === '/' || req.path.endsWith('.html') || req.path === '/sw.js') {
    res.set('Cache-Control', 'no-store, must-revalidate');
  }
  next();
});
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

app.get('/api/state', (_req, res) => res.json(snapshot()));
app.get('/api/health', (_req, res) => res.json({ ok: true, port: PORT, user: TIKTOK_USER }));
/* Proxy giong doc tieng Viet — cho trinh duyet nhung cua TikTok Live Studio
   (CEF thuong khong co giong vi-VN cua Windows nen speechSynthesis im lang). */
const https = require('https');
app.get('/tts', (req, res) => {
  const text = String(req.query.text || '').trim().slice(0, 190);
  if (!text) return res.status(400).end();
  const url = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=vi&client=tw-ob&q=' + encodeURIComponent(text);
  const rq = https.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      'Referer': 'https://translate.google.com/'
    }
  }, (up) => {
    if (up.statusCode !== 200) {
      log('TTS tra ve HTTP', up.statusCode);
      up.resume();
      if (!res.headersSent) res.status(502).end();
      return;
    }
    res.set('Content-Type', 'audio/mpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    up.pipe(res);
  });
  rq.on('error', (e) => { log('TTS loi mang:', e.message); if (!res.headersSent) res.status(502).end(); });
  rq.setTimeout(9000, () => { rq.destroy(); if (!res.headersSent) res.status(504).end(); });
});

app.get('/go/telegram', (_req, res) => res.redirect(302, TELEGRAM_URL));

// Bat / tat bo gia lap (nut T tren giao dien goi vao day)
app.post('/api/sim', (req, res) => {
  const want = req.body && typeof req.body.on === 'boolean' ? req.body.on : !state.simulator.on;
  want ? startSimulator('thu cong') : stopSimulator('thu cong');
  res.json({ ok: true, simulator: state.simulator });
});

// Ban su kien thu cong (phim 1/2/3/4 tren giao dien, hoac curl de test)
app.post('/api/event', (req, res) => {
  const b = req.body || {};
  const user = b.user || 'Thi Chu Thu Nghiem';
  switch (String(b.type || '').toUpperCase()) {
    case 'BONK': handleBonk(user); break;
    case 'FORTUNE': handleFortune(user); break;
    case 'GIFT': handleGift(user, b.gift || 'Rose', Number(b.count) || 1, Number(b.value) || 1); break;
    case 'HIGHLIGHT_QR': handleQr(user); break;
    case 'CHAT_MSG': handleChat(user, b.text || 'Xin chào Thầy!'); break;
    case 'WELCOME': broadcast('WELCOME', { user, total: state.merit }); break;
    case 'GROUP_COMBO': broadcast('GROUP_COMBO', { count: Number(b.count) || 6, total: state.merit }); break;
    case 'MILESTONE': broadcast('MILESTONE', {
      level: Number(b.level) || Math.max(1000, Math.floor(state.merit / 1000) * 1000),
      total: state.merit, by: user, top: topDonors(3) }); break;
    default: return res.status(400).json({ ok: false, error: 'type khong hop le' });
  }
  res.json({ ok: true });
});

/* Gia lap de thu khi chua len Live: /api/simulate?what=troll|shield|grand|love|bonk|fortune|golden */
function runSimulate(what, user) {
  user = user || 'Thí Chủ Thử Nghiệm';
  switch (String(what || '').toLowerCase()) {
    case 'bonk':    handleBonk(user); return 'go mo';
    case 'fortune': handleFortune(user); return 'xin que';
    case 'troll':   handleGift(user, 'Hoa Hồng', 1, 1); return 'Set Troll (qua 1 xu)';
    case 'shield':  handleGift(user, 'Bánh Rán', 1, 30); return 'Khien Ho Phap (qua 30 xu)';
    case 'grand':   handleGift(user, 'Galaxy', 1, 1000); return 'Dai Le Chua Ech (qua 1000 xu)';
    case 'love':    handleLike(user, 15); return 'Bao tim';
    case 'golden':  startGolden(30, 'thu nghiem'); return 'Gio Vang x2';
    case 'qr':      handleQr(user); return 'lam noi QR';
    default:        handleChat(user, 'xin chào thầy'); return 'binh luan';
  }
}
/* Xoa sach cong duc de bat dau phien moi — khong can khoi dong lai server */
/* Doi tai khoan TikTok va ket noi lai ngay, khong can khoi dong lai server */
app.all('/api/tiktok-user', (req, res) => {
  const raw = String((req.query && req.query.u) || (req.body && req.body.u) || '').trim();
  const u = raw.replace(/^https?:\/\/(www\.)?tiktok\.com\//i, '').replace(/^@/, '').split(/[/?#]/)[0];
  if (!u) return res.status(400).json({ ok: false, error: 'thieu ten tai khoan' });
  try {
    fs.writeFileSync(path.join(__dirname, 'TAI-KHOAN.txt'),
      '# Ten tai khoan TikTok dang phat Live (khong can dau @).\n' +
      '# Sua xong thi chay lai KHOI-DONG-LIVE.bat, hoac goi /api/tiktok-user?u=<ten>\n' + u + '\n');
  } catch (e) { log('Khong ghi duoc TAI-KHOAN.txt:', e.message); }
  TIKTOK_USER = u;
  state.tiktok.user = u;
  log('>> Doi tai khoan sang @' + u + ', dang ket noi lai...');
  try { if (tiktokConn) tiktokConn.disconnect(); } catch (_) {}
  tiktokConn = null;
  if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  retryCount = 0;
  setTk('connecting');
  connectTikTok();
  res.json({ ok: true, user: u });
});

app.all('/api/reset', (req, res) => {
  state.merit = 0;
  state.bonks = 0;
  state.fortunes = 0;
  state.giftCount = 0;
  state.donors = {};
  try { goalNow = 0; } catch (_) {}
  try { greeted.clear(); } catch (_) {}
  try { recentActive.clear(); } catch (_) {}
  try { fs.unlinkSync(STATE_FILE); } catch (_) {}
  saveStateSoon();
  log('>> Da xoa sach cong duc, bat dau phien moi.');
  broadcast('RESET', { total: 0 });
  pushState();
  res.json({ ok: true, merit: 0 });
});

app.all('/api/simulate', (req, res) => {
  const q = Object.assign({}, req.query, req.body || {});
  const did = runSimulate(q.what || q.type, q.user);
  res.json({ ok: true, did });
});

const server = http.createServer(app);

let WebSocketServer;
try { ({ WebSocketServer } = require('ws')); }
catch (e) {
  console.error('\n[LOI] Thieu goi "ws". Chay:  npm install\n');
  process.exit(1);
}
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.send(JSON.stringify({ type: 'STATE', payload: snapshot() }));
  log(`San khau da ket noi (tong ${wss.clients.size} man hinh)`);
  ws.on('close', () => log(`San khau ngat ket noi (con ${wss.clients.size})`));
  ws.on('error', () => {});
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) return ws.terminate();
    ws.isAlive = false;
    try { ws.ping(); } catch (_) {}
  });
}, 30000);

function broadcast(type, payload) {
  const msg = JSON.stringify({ type, payload, at: Date.now() });
  wss.clients.forEach((ws) => { if (ws.readyState === 1) { try { ws.send(msg); } catch (_) {} } });
}
function pushState() { broadcast('STATE', snapshot()); }

/* ------------------------- BO NAO XU LY LENH ------------------------- */

// Bo dau tieng Viet + ha chu thuong de so khop tu khoa
function normalize(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[đ]/g, 'd').replace(/[Đ]/g, 'D')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

const RE_BONK = /(^|\b)(go\s*1|go\s*mo|go|mo|bonk|knock)(\b|$)/;
const RE_FORTUNE = /(^|\b)(go\s*2|que|xin\s*que|xin\s*xam|xam|boi|fortune)(\b|$)/;
const RE_QR = /(^|\b)(go\s*tai|tai|link|choi|cach\s*choi|app|game|download|telegram|bot|qr|sach|han\s*lap|huong\s*dan|nhap\s*mon)(\b|$)/;

function classify(text) {
  const t = normalize(text);
  if (!t) return 'CHAT_MSG';
  if (t === '1') return 'BONK';
  if (t === '2') return 'FORTUNE';
  if (t === '3') return 'HIGHLIGHT_QR';
  if (RE_FORTUNE.test(t)) return 'FORTUNE';   // uu tien "go 2" truoc "go"
  if (RE_QR.test(t)) return 'HIGHLIGHT_QR';
  if (RE_BONK.test(t)) return 'BONK';
  return 'CHAT_MSG';
}

function handleBonk(user, combo = 1) {
  state.bonks += 1;
  markActivity();
  noteActive(user);
  checkGroupCombo(user);
  const gain = MERIT.BONK * combo * multiplier;
  addMerit(gain, user);
  addGoal(gain);
  broadcast('BONK', { user, merit: gain, combo, x: multiplier, total: state.merit, top: topDonors(3) });
}

function handleFortune(user) {
  state.fortunes += 1;
  markActivity();
  noteActive(user);
  addMerit(MERIT.FORTUNE * multiplier, user);
  addGoal(MERIT.FORTUNE * multiplier);
  const text = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
  broadcast('FORTUNE', { user, text, merit: MERIT.FORTUNE * multiplier, x: multiplier,
    total: state.merit, top: topDonors(3) });
}

const QR_LINES = [
  'Thí chủ {user} muốn nhập môn phải không. Quét mã QR trên bàn, hoặc mở Telegram tìm @ChuaEchFrogBot là vào được ngay.',
  '{user} nghe đây. Mã QR góc trái màn hình dẫn thẳng tới @ChuaEchFrogBot, vào là có linh thạch khởi đầu.',
  'Mô Phật, {user}. Đường vào đạo tràng nằm ở mã QR dưới bàn, hoặc gõ frogvu.com chéo chua-ech trên trình duyệt.',
  'Thầy chỉ cho {user} một lối. Quét mã QR trên bàn gỗ, mở @ChuaEchFrogBot, rồi chọn Thêm vào màn hình chính cho tiện tu luyện.',
  '{user} à, quét mã QR bên dưới để thỉnh kinh. Tu đủ công đức là tên thí chủ lên bảng vàng.'
];
function handleQr(user) {
  markActivity();
  const who = user || 'Thí chủ';
  const line = nextOf(QR_LINES, 'qr').replace(/\{user\}/g, who);
  broadcast('HIGHLIGHT_QR', { user: who, url: TELEGRAM_URL, text: line, total: state.merit });
}

function handleChat(user, text) {
  markActivity();
  const clean = String(text).slice(0, 160);
  const reply = canSpeak('chat') ? findReply(clean, user) : null;
  broadcast('CHAT_MSG', { user, text: clean, reply, total: state.merit });
}

function handleGift(user, giftName, count, value) {
  markActivity();
  const n = Math.max(1, Number(count) || 1);
  const val = Number(value) || 1;
  const tier = giftTier(val);
  const hadShield = shieldUntil > Date.now();
  noteActive(user);
  const merit = MERIT.GIFT * n * multiplier;
  state.giftCount += n;
  addMerit(merit, user);
  addGoal(merit);
  broadcast('GIFT', {
    user, gift: giftName, count: n, merit, value: val, tier, shield: hadShield,
    total: state.merit, top: topDonors(3)
  });
  if (tier === 'shield') shieldUntil = Date.now() + 10000;
}

let likeBucket = 0;
function handleLike(user, count) {
  const n = Math.max(1, Number(count) || 1);
  broadcast('LIKE', { user: user || '', count: n });
  likeBucket += n;
  while (likeBucket >= 15) {
    likeBucket -= 15;
    markActivity();
    addMerit(2, user || 'Thí chủ thả tim');
    addGoal(2);
    broadcast('LIKE_MERIT', { user: user || 'Thí chủ', merit: 2, total: state.merit, top: topDonors(3) });
  }
}

function handleSocial(user, kind) {
  markActivity();
  addMerit(MERIT.SOCIAL, user);
  broadcast('SOCIAL', { user, kind, merit: MERIT.SOCIAL, total: state.merit, top: topDonors(3) });
}

const greeted = new Set();
let lastGreetAt = 0;
function handleMember(user) {
  const now = Date.now();
  if (greeted.has(user) || now - lastGreetAt < 8000) return;
  greeted.add(user);
  lastGreetAt = now;
  if (greeted.size > 500) greeted.clear();
  broadcast('WELCOME', { user, total: state.merit });
}

/* Nhieu thi chu cung go trong 10 giay -> dai hop luc */
const recentBonkers = new Map();
function checkGroupCombo(user) {
  const now = Date.now();
  recentBonkers.set(user, now);
  for (const [k, t] of recentBonkers) if (now - t > 10000) recentBonkers.delete(k);
  if (recentBonkers.size >= 5) {
    const n = recentBonkers.size;
    recentBonkers.clear();
    broadcast('GROUP_COMBO', { count: n, total: state.merit });
  }
}

/* ---- Chan bot luong doc thoai khi binh luan do ve qua day ----
   Van tinh du cong duc va van hien len feed; chi gioi han phan NPC mo mieng. */
const SPEAK_GAP = { chat: 2800, bonk: 1500, fortune: 2200, qr: 4000 };
const lastSpokeAt = {};
let lastAnySpeak = 0;
function canSpeak(kind) {
  const now = Date.now();
  if (now - lastAnySpeak < 1200) return false;              // tran chung
  if (now - (lastSpokeAt[kind] || 0) < (SPEAK_GAP[kind] || 2000)) return false;
  lastSpokeAt[kind] = now;
  lastAnySpeak = now;
  return true;
}

function routeComment(user, text) {
  const cmd = classify(text);
  if (cmd === 'BONK') return handleBonk(user);
  if (cmd === 'FORTUNE') return handleFortune(user);
  if (cmd === 'HIGHLIGHT_QR') return handleQr(user);
  return handleChat(user, text);
}

/* ------------------------- BO GIA LAP (FALLBACK) ------------------------- */
let simTimer = null;
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

function startSimulator(reason = '') {
  if (NO_DEMO) { log('Bo gia lap bi tat bang FROG_NO_DEMO.'); return; }
  if (state.simulator.on) return;
  state.simulator.on = true;
  log(`>> BAT che do mo phong ${reason ? '(' + reason + ')' : ''} - su kien ngau nhien moi 8-12 giay.`);
  const loop = () => {
    if (!state.simulator.on) return;
    const user = pick(DEMO_NAMES);
    const roll = Math.random();
    if (roll < 0.14) {
      const g = pick(DEMO_GIFTS);
      handleGift(user, g.name, g.count);
    } else if (roll < 0.20) {
      handleSocial(user, Math.random() < 0.5 ? 'follow' : 'share');
    } else if (roll < 0.26) {
      handleMember(user);
    } else {
      routeComment(user, pick(DEMO_CHATS));
    }
    state.viewers = Math.max(12, state.viewers + Math.round((Math.random() - 0.42) * 7));
    pushState();
    simTimer = setTimeout(loop, 8000 + Math.random() * 4000);  // 8-12s
  };
  state.viewers = state.viewers || 48;
  simTimer = setTimeout(loop, 1500);
  pushState();
}

function stopSimulator(reason = '') {
  if (!state.simulator.on) return;
  state.simulator.on = false;
  if (simTimer) { clearTimeout(simTimer); simTimer = null; }
  log(`>> TAT che do mo phong ${reason ? '(' + reason + ')' : ''}.`);
  pushState();
}

/* ------------------------- SU THAY TU DIEN KHI VANG KHACH ------------------------- */
/* Lay phan tu ke tiep theo vong tron da xao — khong lap lai cho toi khi het banh */
const _bags = {};
function nextOf(arr, key) {
  let bag = _bags[key];
  if (!bag || !bag.length) {
    bag = arr.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    _bags[key] = bag;
  }
  return bag.pop();
}

const IDLE_SAY = [
  'Mô Phật, chư vị đạo hữu đi ngang xin dừng chân một khắc. Quét mã QR trên bàn là vào được đạo tràng Chùa Ếch.',
  'Thầy tọa trấn ở đây từ sáng. Đạo hữu nào muốn thỉnh kinh thì quét mã QR góc trái, hoặc vào frogvu.com chéo chua-ech.',
  'Nhập môn Chùa Ếch Online được tặng linh thạch khởi đầu. Mở Telegram, tìm @ChuaEchFrogBot là có ngay.',
  'Bảng vàng công đức hôm nay còn trống nhiều chỗ. Đạo hữu tu sớm thì ghi danh sớm.',
  'Tu luyện không cần vội, nhưng cần đều. Mỗi ngày gõ vài tiếng mõ là công đức tự tích.',
  'Quét mã QR trên bàn gỗ, chọn Thêm vào màn hình chính, từ đó tu luyện mọi lúc mọi nơi.',
  'Đạo hữu nào đang xem mà chưa nhập môn, Thầy để sẵn mã QR dưới kia rồi đó.',
  'Linh thạch trong chùa phát mỗi ngày. Ai ghé sớm nhận trước, Thầy không giữ phần.',
  'Thầy giảng kinh thì chậm, nhưng đua top bảng vàng thì nhanh lắm. Đạo hữu vào thử một ván xem.',
  'Mô Phật, có thí chủ nào ngoài kia không? Gõ số 1 để Thầy nghe tiếng mõ nào.',
  'Chùa hôm nay hơi vắng. Thí chủ gõ số 1 một cái cho ấm cửa Phật.',
  'Thầy có hai mươi tư quẻ trong hộp, chưa ai rút. Gõ số 2 thử vận đi thí chủ.',
  'Ai đang xem mà chưa gõ mõ, Thầy biết hết đấy nhé.',
  'Gõ 1 tích công đức, gõ 2 xin quẻ. Dễ vậy thôi mà.',
  'Thầy ngồi đây từ sáng tới giờ, chân cũng tê rồi. Thí chủ gõ cho Thầy một nhịp.',
  'Công đức phòng mình còn thiếu một chút nữa là tới mốc. Ai gõ giúp Thầy nào.',
  'Nam mô A Di Đà Ếch. Thí chủ cứ chat thoải mái, Thầy nghe hết.',
  'Buồn chuyện gì cứ kể Thầy nghe, Thầy rảnh mà.',
  'Thầy xem tướng qua màn hình cũng được. Cứ gõ số 2 là biết.',
  'Một tiếng mõ là một chút an yên. Thí chủ thử xem.',
  'Hôm nay vía ếch đang mạnh, thí chủ nào xin quẻ là hên lắm đó.',
  'A di đà phật, thí chủ đi ngang qua cho bần tăng xin một phím 1 gõ mõ tích công đức online nhé!',
  'Gõ phím 2 để Sư Thầy gieo quẻ đầu giờ, xem hôm nay tài lộc hay tình duyên nở hoa nào!',
  'Quét mã QR góc dưới màn hình hoặc vào Telegram @ChuaEchFrogBot để tải game Chùa Ếch về máy, gõ mõ mọi lúc mọi nơi!'
];
const IDLE_BONK = [
  'Cốc… Ta gõ trước một nhịp cho linh khí khỏi tản.',
  'Cốc… Nhịp mõ này ta gửi cho đạo hữu nào đang mệt.',
  'Cốc… Một nhịp cầu an cho cả đạo tràng.',
  'Cốc… Ta gõ mẫu đây, đạo hữu gõ theo nào.',
  'Cốc… Nghe nhịp mõ là tâm tịnh đi một chút.'
];
const IDLE_QR = [
  'Quét mã QR bên dưới là vào chơi game Chùa Ếch trên Telegram, miễn phí.',
  'Thí chủ nào muốn mang Chùa Ếch về điện thoại thì quét mã dưới màn hình nhé.',
  'Mã QR trên bàn gỗ dẫn thẳng tới @ChuaEchFrogBot. Nhập môn là có linh thạch.',
  'Đạo hữu vào frogvu.com chéo chua-ech cũng tới được đạo tràng, không cần quét mã.',
  'Thỉnh kinh, tu luyện, nhận linh thạch, đua top bảng vàng. Tất cả nằm sau mã QR đó.'
];

let lastRealEvent = Date.now();
function markActivity() { lastRealEvent = Date.now(); }

let idleTimer = null;
const IDLE_EVERY = Number(process.env.FROG_IDLE_MS || 45000);   // 45 giay theo kich ban Toa Tran Dao Trang
function scheduleIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (Date.now() - lastRealEvent > IDLE_EVERY - 2000) {
      const roll = Math.random();
      if (roll < 0.62) {
        broadcast('IDLE_ACT', { act: 'say',  text: nextOf(IDLE_SAY,  'say')  });
      } else if (roll < 0.85) {
        broadcast('IDLE_ACT', { act: 'bonk', text: nextOf(IDLE_BONK, 'bonk') });
      } else {
        broadcast('IDLE_ACT', { act: 'qr',   text: nextOf(IDLE_QR,   'qr2')  });
      }
    }
    scheduleIdle();
  }, IDLE_EVERY);
}

/* ------------------------- GIU CHAN NGUOI XEM ------------------------- */
const TITLES = [
  { min: 0,    name: 'Phàm Nhân Mới Nhập Môn' },
  { min: 50,   name: 'Luyện Khí Kỳ' },
  { min: 200,  name: 'Trúc Cơ Kỳ' },
  { min: 600,  name: 'Kết Đan Kỳ' },
  { min: 1500, name: 'Nguyên Anh Kỳ' },
  { min: 4000, name: 'Hóa Thần Kỳ' }
];
function titleOf(merit) {
  let t = TITLES[0].name;
  for (const x of TITLES) if (merit >= x.min) t = x.name;
  return t;
}

/* Khien Ho Phap: bat 10 giay khi nhan qua hang shield */
let shieldUntil = 0;

/* Thanh muc tieu: day 500 -> Gio Vang x2 trong 30 giay */
const GOAL_TARGET = 500;
let goalNow = 0;
function addGoal(n) {
  if (multiplier > 1) return;
  goalNow += n;
  if (goalNow >= GOAL_TARGET) { goalNow = 0; startGolden(30, 'muc tieu day'); }
  else broadcast('GOAL', { now: goalNow, target: GOAL_TARGET });
}

/* Gio Vang: nhan doi cong duc */
let multiplier = 1;
let goldenUntil = 0;
let nextGoldenAt = Date.now() + 150000;
function goldenLeft() { return Math.max(0, goldenUntil - Date.now()); }
function nextGoldenIn() { return Math.max(0, nextGoldenAt - Date.now()); }

function startGolden(seconds, why) {
  if (multiplier > 1) return;
  const sec = seconds || 60;
  multiplier = 2;
  goldenUntil = Date.now() + sec * 1000;
  log(`>> GIO VANG x2 trong ${sec} giay (${why || 'dinh ky'})`);
  broadcast('GOLDEN_START', { seconds: sec, why: why || '', total: state.merit });
  setTimeout(() => {
    multiplier = 1;
    goldenUntil = 0;
    goalNow = 0;
    nextGoldenAt = Date.now() + (300000 + Math.random() * 120000);
    broadcast('GOLDEN_END', { total: state.merit, nextIn: nextGoldenIn(),
      goal: { now: 0, target: GOAL_TARGET } });
    log('>> Het Gio Vang.');
  }, sec * 1000);
}
setInterval(() => {
  if (multiplier === 1 && Date.now() >= nextGoldenAt) startGolden(60, 'dinh ky');
}, 2000);

/* Ban loc: dinh ky rut mot thi chu vua tham gia */
const recentActive = new Map();
function noteActive(user) {
  if (!user) return;
  recentActive.set(user, Date.now());
  if (recentActive.size > 400) recentActive.clear();
}
setInterval(() => {
  const now = Date.now();
  for (const [k, t] of recentActive) if (now - t > 300000) recentActive.delete(k);
  if (recentActive.size < 2) return;
  const names = Array.from(recentActive.keys());
  const who = names[Math.floor(Math.random() * names.length)];
  markActivity();
  addMerit(50, who);
  broadcast('LUCKY', { user: who, merit: 50, total: state.merit, top: topDonors(3),
    title: titleOf(state.donors[who] || 0) });
}, 195000);

/* ------------------------- KET NOI TIKTOK ------------------------- */
/* Lay truong du lieu cho ca ban 1.x (phang) lan 2.x (long trong .user) */
function pickUser(d) {
  if (!d) return 'Thí chủ';
  return d.nickname || d.uniqueId ||
    (d.user && (d.user.nickname || d.user.uniqueId || d.user.displayId)) || 'Thí chủ';
}
function pickComment(d) { return (d && (d.comment || d.content)) || ''; }
function giftValue(d) {
  if (!d) return 1;
  const v = d.diamondCount || d.diamond_count ||
    (d.gift && (d.gift.diamond_count || d.gift.diamondCount)) ||
    (d.giftDetails && d.giftDetails.diamondCount);
  return Number(v) || 1;
}
/* troll = qua 1 xu (Hoa Hong) · shield = 10-99 xu · grand = tu 100 xu */
function giftTier(value) {
  if (value >= 100) return 'grand';
  if (value >= 10) return 'shield';
  return 'troll';
}

function pickGift(d) {
  const name = (d && (d.giftName ||
    (d.gift && (d.gift.name || d.gift.giftName)) ||
    (d.giftDetails && d.giftDetails.giftName))) || 'Quà';
  let type = d && d.giftType;
  if (type === undefined && d && d.gift) type = d.gift.type || d.gift.gift_type;
  if (type === undefined && d && d.giftDetails) type = d.giftDetails.giftType;
  const repeatCount = Number((d && (d.repeatCount || d.comboCount)) || 1) || 1;
  const repeatEnd = !!(d && (d.repeatEnd === true || d.repeatEnd === 1));
  const value = giftValue(d);
  return { name, type, repeatCount, repeatEnd, value, tier: giftTier(value) };
}
let tiktokConn = null;
let retryTimer = null;
const giftStreaks = new Map();   // chong cong trung khi tang qua lien tuc

function setTk(status, err) {
  state.tiktok.status = status;
  state.tiktok.lastError = err ? String(err).slice(0, 200) : null;
  pushState();
}

let retryCount = 0;
function scheduleRetry(ms) {
  if (retryTimer || FORCE_DEMO) return;
  if (ms === undefined) { retryCount++; ms = retryCount <= 24 ? 5000 : 15000; }
  retryTimer = setTimeout(() => { retryTimer = null; connectTikTok(); }, ms);
  log(`Se thu ket noi lai TikTok sau ${Math.round(ms / 1000)} giay.`);
}

function connectTikTok() {
  if (FORCE_DEMO) {
    log('Che do --demo: bo qua ket noi TikTok.');
    setTk('demo');
    startSimulator('co --demo');
    return;
  }

  /* Uu tien lop "legacy" cua ban 2.x: no lam phang du lieu y het ban 1.x,
     nen moi trinh xu ly ben duoi dung duoc cho ca hai doi thu vien. */
  let Ctor = null, via = '';
  const candidates = [
    ['tiktok-live-connector/legacy', 'WebcastPushConnection'],
    ['tiktok-live-connector', 'WebcastPushConnection'],
    ['tiktok-live-connector', 'TikTokLiveConnection']
  ];
  for (const [mod, cls] of candidates) {
    try {
      const m = require(mod);
      const C = m[cls] || (m.default && m.default[cls]);
      if (C) { Ctor = C; via = mod + ' · ' + cls; break; }
    } catch (_) {}
  }
  if (!Ctor) {
    log('Khong nap duoc tiktok-live-connector -> chay che do mo phong. (Chay: npm install)');
    setTk('missing-module');
    startSimulator('thieu tiktok-live-connector');
    return;
  }
  log('Dung:', via);

  const connOpts = {
    processInitialData: false,
    enableExtendedGiftInfo: true,
    requestPollingIntervalMs: 2000
  };
  try { tiktokConn = new Ctor(TIKTOK_USER, connOpts); }
  catch (e) {
    setTk('error', e.message);
    startSimulator('khong khoi tao duoc');
    scheduleRetry();
    return;
  }

  setTk('connecting');
  log(`Dang ket noi TikTok Live @${TIKTOK_USER} ...`);

  log('Phien ban thu vien:', (function(){ try { return require('tiktok-live-connector/package.json').version; } catch(e){ return '?'; } })());
  tiktokConn.connect().then((st) => {
    retryCount = 0;
    setTk('connected');
    stopSimulator('da bat duoc Live that');
    log(`>> DA KET NOI @${TIKTOK_USER}` + (st && st.roomId ? ` (roomId ${st.roomId})` : ''));
  }).catch((err) => {
    const msg = (err && err.message) || String(err);
    log(`Khong ket noi duoc @${TIKTOK_USER}: ${msg}`);
    if (err && err.name) log('   ten loi:', err.name);
    if (err && err.exception && err.exception.message) log('   chi tiet:', err.exception.message);
    if (err && err.stack) log('   stack:', String(err.stack).split('\n').slice(0, 3).join(' | '));
    log('   -> Kenh chua bat Live, hoac sai ten tai khoan. Server van chay binh thuong.');
    setTk('offline', msg);
    startSimulator('kenh chua Live');
    scheduleRetry();
  });

  const on = (evt, fn) => { try { tiktokConn.on(evt, fn); } catch (_) {} };

  on('chat', (d) => {
    routeComment(pickUser(d), pickComment(d));
    pushState();
  });

  on('gift', (d) => {
    const user = pickUser(d);
    const g = pickGift(d);
    const key = `${(d && d.userId) || user}:${(d && d.giftId) || g.name}`;

    // giftType 1 = qua tang lien tuc -> chi cong diem khi ket thuc chuoi
    if (g.type === 1 && !g.repeatEnd) {
      giftStreaks.set(key, g.repeatCount);
      broadcast('GIFT_STREAK', { user, gift: g.name, count: g.repeatCount });
      return;
    }
    const count = g.repeatCount || giftStreaks.get(key) || 1;
    giftStreaks.delete(key);
    handleGift(user, g.name, count, g.value);
    pushState();
  });

  on('follow', (d) => handleSocial(pickUser(d), 'follow'));
  on('share', (d) => handleSocial(pickUser(d), 'share'));
  on('social', (d) => {
    const t = String((d && d.displayType) || '');
    if (/follow/i.test(t)) handleSocial(pickUser(d), 'follow');
    else if (/share/i.test(t)) handleSocial(pickUser(d), 'share');
  });
  on('like', (d) => handleLike(pickUser(d), (d && (d.likeCount || d.count)) || 1));
  on('member', (d) => handleMember(pickUser(d)));
  on('connected', () => {
    setTk('connected');
    stopSimulator('da bat duoc Live that');
    log('>> Su kien connected: da vao phong.');
  });

  on('roomUser', (d) => { state.viewers = (d && (d.viewerCount || d.viewer_count)) || state.viewers; pushState(); });

  on('streamEnd', () => {
    log('Phien Live da ket thuc.');
    setTk('ended');
    startSimulator('Live ket thuc');
    scheduleRetry(30000);
  });

  on('disconnected', () => {
    log('Mat ket noi TikTok.');
    setTk('disconnected');
    startSimulator('mat ket noi');
    scheduleRetry(30000);
  });

  on('error', (e) => log('TikTok error (bo qua, khong crash):', (e && e.message) || e));
}

/* ------------------------- KHOI DONG ------------------------- */
function lanAddresses() {
  const out = [];
  const ifs = os.networkInterfaces();
  for (const name of Object.keys(ifs)) {
    for (const ni of ifs[name] || []) {
      if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
    }
  }
  return out;
}

loadState();

server.listen(PORT, () => {
  const line = '='.repeat(62);
  console.log('\n' + line);
  console.log('   CHUA ECH ONLINE ($FROG) - LIVE ENGINE da san sang');
  console.log(line);
  console.log(`   San khau Live (dan vao TikTok Live Studio / OBS):`);
  console.log(`      http://localhost:${PORT}/?autostart=1`);
  lanAddresses().forEach((ip) => console.log(`      http://${ip}:${PORT}/?autostart=1   (may khac trong mang LAN)`));
  console.log(`   Kich thuoc nguon Browser: 1080 x 1920`);
  console.log(`   Kenh TikTok: @${TIKTOK_USER}   |   Telegram: ${TELEGRAM_URL}`);
  console.log(`   Phim tat tren san khau: T = bat/tat mo phong, M = tat tieng,`);
  console.log(`                           S = vung an toan, 1/2/3/4 = thu su kien`);
  console.log(line + '\n');
  connectTikTok();
  scheduleIdle();
});

process.on('uncaughtException', (e) => log('uncaughtException (da chan, server van chay):', e.message));
process.on('unhandledRejection', (e) => log('unhandledRejection (da chan):', (e && e.message) || e));
process.on('SIGINT', () => { log('Dang tat server...'); try { tiktokConn && tiktokConn.disconnect(); } catch (_) {} process.exit(0); });
