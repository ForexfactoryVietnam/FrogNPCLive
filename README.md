# Chùa Ếch Online — NPC Livestream Overlay

Overlay dọc **1080×1920** cho TikTok LIVE Studio. NPC *Ếch Tiên Tôn* đọc bình luận,
nhận quà, tự thuyết giảng khi phòng vắng, và dẫn người xem vào game
[Chùa Ếch Online](https://t.me/ChuaEchFrogBot) · [frogvu.com/chua-ech](https://frogvu.com/chua-ech/)

## Chạy nhanh

```bash
npm install
node server.js
```

Mở `http://localhost:3000/?autostart=1` rồi thêm vào TikTok LIVE Studio
dưới dạng **Browser Source**, kích thước **1080×1920**.

Trên Windows có thể bấm thẳng `KHOI-DONG-LIVE.bat`.

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `3000` | Cổng HTTP + WebSocket |
| `TIKTOK_USER` | `frogvufx` | Tài khoản TikTok để lắng nghe LIVE |
| `TELEGRAM_URL` | link `@ChuaEchFrogBot` | Đích của mã QR |
| `FROG_IDLE_MS` | `45000` | Auto-Pilot tự nói sau bao lâu im lặng |
| `FROG_NO_DEMO` | — | Đặt `1` để tắt dữ liệu mô phỏng |

Nếu thiếu `tiktok-live-connector`, server tự chuyển sang chế độ mô phỏng
nên vẫn dựng được giao diện mà không cần phiên live thật.

## Các lớp giao diện

| z-index | Thành phần |
|---|---|
| 0 | `assets/canva/bg_loop.mp4` — nền động, ping-pong 13,2s |
| 10 | `assets/canva/char_idle.png` ↔ `char_react.png` — nhịp thở 4s, react phóng 1.03× |
| 11 | Hào quang xanh ngọc quanh quyển sách |
| 12 | Canvas hạt linh khí |
| 13 | `assets/canva/fx_aura.mp4` — `mix-blend-mode: screen` |
| 14 | `assets/ui-frame.png` — bảng vàng công đức + mã QR |
| 28 | Phụ đề động (cách đáy ≥ 380px để tránh khung chat TikTok) |

## Tương tác

- **Chat `1`** — gõ mõ, +5 công đức
- **Chat `2`** — xin quẻ thiên cơ, +10 công đức
- **Tặng quà** — NPC chuyển trạng thái react 4 giây kèm hào quang vàng kim
- **Từ khóa** — `chơi`, `game`, `link`, `cách chơi`, `tu tiên`, `pháp bảo`, `!choi`…
  NPC gọi đích danh tên người xem và chỉ đường vào Telegram

## Phím tắt khi dựng

`1` chào khách · `2` gõ mõ · `3` quà lớn · `4` xin quẻ · `5` hiện QR
`6` bình luận thử · `7` mốc công đức · `8` hợp lực
`T` mô phỏng · `M` tắt tiếng · `B` nhịp mõ nền · `S` vùng an toàn · `[` `]` nhạc nền

## Giọng đọc

Web Speech API `vi-VN`, `pitch 0.88` / `rate 0.97`. Máy cần có sẵn giọng tiếng Việt
của hệ điều hành; nếu không, server có endpoint `/tts` dự phòng (không chỉnh được pitch).

## Giấy phép tài nguyên

Nhân vật *Ếch Tiên Tôn*, khung giao diện và các lớp hiệu ứng trong `public/assets/`
là thiết kế gốc của dự án này.
