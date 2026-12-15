# 🐸 CHÙA ẾCH ONLINE ($FROG) — Hệ thống Livestream tương tác

Sân khấu Live dọc 9:16 (1080×1920) cho TikTok Live Studio / OBS, chạy bằng
Express + WebSocket + tiktok-live-connector, kèm bộ mô phỏng để quay demo.

---

## 3 BƯỚC GẮN VÀO TIKTOK LIVE STUDIO

**Bước 1 — Chạy server.** Mở PowerShell / CMD tại `D:\FrogNPCLive`:

    npm install
    npm start

Khi thấy dòng `CHUA ECH ONLINE ($FROG) - LIVE ENGINE da san sang` là xong.
Cứ để cửa sổ này chạy suốt phiên Live.

**Bước 2 — Thêm nguồn trong TikTok Live Studio** (hoặc OBS):
`+ Thêm nguồn` → **Trình duyệt / Browser** → dán:

    http://localhost:3000/?autostart=1

Đặt **Chiều rộng 1080**, **Chiều cao 1920**. Tick *Tắt nguồn khi không hiển thị*
và *Làm mới trình duyệt khi hoạt động trở lại*.

**Bước 3 — Bật tiếng.** Trong thuộc tính nguồn, **bỏ tick** "Kiểm soát âm thanh
qua OBS" (OBS) hoặc bật *Audio* cho nguồn (Live Studio) để nghe tiếng mõ,
tiếng chuông và giọng đọc. Xong — bấm Live.

> Tham số `?autostart=1` bỏ qua màn hình chờ "Bước vào chùa" và tự mở khoá
> âm thanh. **Không mở file .html trực tiếp** — phải vào qua `http://localhost:3000`.

---

## CÚ PHÁP CHO NGƯỜI XEM

| Người xem gõ | Lệnh | Hiệu ứng | Công đức |
|---|---|---|---|
| `gõ 1`, `gõ`, `mõ`, `mo`, `1` | BONK | Sư Thầy vung dùi gõ mõ | +5 |
| `gõ 2`, `quẻ`, `que`, `xin xăm`, `2` | FORTUNE | Rút 1 trong 24 quẻ, đọc thành tiếng | +10 |
| `gõ tải`, `link`, `chơi`, `app` | HIGHLIGHT_QR | Khung QR nhấp nháy nổi bật | — |
| Bình luận bất kỳ | CHAT_MSG | Bong bóng thoại của Sư Thầy | — |
| **Tặng quà** | GIFT | Chuông chùa + hào quang + gõ liên hoàn | +50 × số quà |
| Follow / Share | SOCIAL | Lời cảm ơn | +5 |

Không phân biệt hoa thường, có dấu hay không dấu.
Quà tặng chuỗi chỉ cộng điểm **một lần khi kết thúc chuỗi** (`repeatEnd`).

---

## PHÍM TẮT TRÊN SÂN KHẤU

Bấm vào cửa sổ sân khấu rồi nhấn:

| Phím | Tác dụng |
|---|---|
| `T` | Bật / tắt chế độ mô phỏng |
| `M` | Tắt / bật tiếng |
| `S` | Hiện vùng an toàn + dòng phím tắt |
| `1` `2` `3` `4` | Thử BONK / QUẺ / QUÀ / QR |

---

## CHẾ ĐỘ MÔ PHỎNG (quay demo khi chưa Live)

Server **không bao giờ crash** nếu `@frogvufx` chưa bật Live: nó tự chuyển sang
mô phỏng, sinh bình luận và quà ngẫu nhiên mỗi **8–12 giây**, và cứ 60 giây lại
thử kết nối lại. Khi bắt được Live thật, mô phỏng tự tắt.

    npm run demo              # ép chạy mô phỏng, không gọi TikTok
    set FROG_NO_DEMO=1 && npm start    # cấm mô phỏng, chỉ chạy Live thật
    set TIKTOK_USER=tenkhac && npm start
    set PORT=4000 && npm start

---

## BỐ CỤC VÙNG AN TOÀN

| Vùng | Toạ độ | Nội dung |
|---|---|---|
| Top Bar — 15% | 0 → 288 px | Logo, tổng công đức, Top 3 đại thí chủ |
| Center Stage — 55% | 288 → 1344 px | Sư Thầy Ếch, mõ, bong bóng thoại, feed |
| Bottom CTA — 30% | 1344 → 1920 px | QR + cú pháp; **đáy thẻ dừng ở 1740 px**, chừa 180 px cho khung chat TikTok |

Nhấn `S` để xem đường kẻ vùng an toàn khi căn khung.

---

## CÀI GAME VỀ MÁY (PWA)

`manifest.json` + `sw.js` cho phép cài sân khấu như app gốc (chế độ standalone).
Khi đưa lên `frogvu.com/chua-ech`, nhớ chạy qua **HTTPS** và đặt site ở thư mục
gốc của tên miền, hoặc sửa `start_url` và `scope` trong `manifest.json` thành
`/chua-ech/` cho khớp đường dẫn.

Người xem quét QR → mở `@ChuaEchFrogBot` trên Telegram → chọn
*"Thêm vào màn hình chính"* để có icon game trên điện thoại.

---

## CẤU TRÚC THƯ MỤC

    D:\FrogNPCLive\
    ├── package.json
    ├── server.js                  Express + WebSocket + TikTok + mô phỏng
    ├── HUONG-DAN.md               tài liệu này
    ├── data\state.json            công đức được lưu, tự tạo khi chạy
    └── public\
        ├── index.html             sân khấu 1080×1920
        ├── manifest.json          cấu hình PWA
        ├── sw.js                  service worker
        ├── qr-telegram.png        QR trỏ t.me/ChuaEchFrogBot?profile
        └── icon-192 / 512 / maskable / favicon .png

---

## API (dùng cho nút bấm Stream Deck hoặc kiểm thử)

    GET  /api/state      trạng thái hiện tại
    GET  /api/health     kiểm tra sống
    GET  /go/telegram    chuyển hướng sang Telegram bot
    POST /api/sim        {"on":true|false} bật/tắt mô phỏng
    POST /api/event      {"type":"BONK|FORTUNE|GIFT|HIGHLIGHT_QR|CHAT_MSG","user":"...","gift":"Rose","count":3}

Ví dụ bắn một lượt tặng quà từ Stream Deck:

    curl -X POST http://localhost:3000/api/event -H "Content-Type: application/json" -d "{\"type\":\"GIFT\",\"gift\":\"Rose\",\"count\":5}"

---

## XỬ LÝ SỰ CỐ

| Hiện tượng | Cách xử lý |
|---|---|
| Treo ở màn hình "Bước vào chùa" | Thiếu `?autostart=1` trong URL nguồn |
| Không có tiếng | Bật Audio cho nguồn; nhấn `M`; giọng đọc cần giọng tiếng Việt của Windows |
| Không có giọng đọc | Cài *Settings → Time & Language → Speech → Vietnamese* |
| `EADDRINUSE` cổng 3000 | `set PORT=4000 && npm start`, sửa URL nguồn theo cổng mới |
| Status ghi "MÔ PHỎNG" khi đã Live | Kênh chưa thực sự Live, hoặc mạng chặn; server tự thử lại mỗi 60 giây |
| Sửa giao diện không thấy đổi | Chuột phải nguồn → *Refresh* |
