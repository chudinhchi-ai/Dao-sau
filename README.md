# Đào Sâu · thử thách mỗi ngày

Trò chơi đố vui tiếng Việt: 117 câu hỏi thuộc 13 chủ đề, 7 câu mỗi ngày, mỗi câu 25 giây. Gõ đáp án đúng, càng hiếm càng được nhiều điểm, chuột chũi khoan càng sâu (tối đa 7.000 m).

## Chạy trên máy tính

Cách 1: nháy đúp `index.html`, game mở trong trình duyệt (Chrome, Edge, Firefox…).

Cách 2 (nên dùng khi lập trình): mở Terminal trong thư mục này rồi gõ

```
python -m http.server 8000
```

sau đó vào http://localhost:8000. Sửa file xong thì bấm F5 là thấy thay đổi.

## Các file

| File | Chứa gì | Khi nào sửa |
|---|---|---|
| `index.html` | Khung trang | Ít khi |
| `css/style.css` | Màu, chữ, các hiệu ứng chuyển động (`@keyframes`) | Đổi giao diện |
| `js/data.js` | 6 tầng độ hiếm và kho câu hỏi | Thêm câu hỏi, đáp án |
| `js/game.js` | Luật chơi, đồng hồ, giếng mỏ, pháo giấy | Thêm tính năng |
| `js/mole.js` | Chuột chũi pixel art: lưới điểm ảnh 20×21 và các khung hình (đứng, chớp mắt, đào, ăn mừng) | Vẽ lại nhân vật |
| `js/audio.js` | Âm thanh và nhạc nền, tạo bằng Web Audio API (không dùng file nhạc) | Đổi tiếng, đổi nhạc |
| `assets/emoji/*.webp` | Emoji động (ảnh WebP) | Thêm emoji mới |
| `lib/confetti.browser.js` | Thư viện pháo giấy, dự phòng khi không tải được từ mạng | Không |

## Thêm một câu hỏi

Trong `js/data.js`, chép một dòng rồi sửa:

```js
{c:'Ẩm thực',q:'Kể tên một loại bánh',t:['phổ biến nhất','...','...','...','...','hiếm nhất']},
```

- `c` là chủ đề. Dùng lại tên chủ đề có sẵn (Vật lý, Hóa học, Toán học, Phim ảnh, Âm nhạc…) hoặc đặt tên mới, game tự thêm nút chọn chủ đề đó.
- `t` phải có đúng 6 chuỗi, theo thứ tự Đất thịt → Có một không hai.
- Dấu phẩy ngăn các đáp án. Dấu `|` ngăn các cách viết khác nhau của cùng một đáp án, ví dụ `dứa|thơm|khóm`.

## Gợi ý khi gõ

Khi người chơi gõ từ 2 ký tự trở lên, ô trả lời hiện tối đa 6 đáp án có trong kho của câu đó. Bấm (hoặc chạm) vào một gợi ý là nộp luôn. Trên bàn phím, dùng mũi tên lên/xuống để chọn, Enter để nộp, Esc để đóng.

- Tìm không cần dấu và hiểu các tiền tố như "đàn", "thành phố": gõ `dan bau` vẫn ra "Đàn bầu".
- Gõ sai vài chữ vẫn ra (từ 4 ký tự trở lên, chữ cái đầu phải đúng): `stoikov` ra "Stoichkov", `enstein` ra "Einstein".
- Gõ có dấu thì tên đúng dấu được xếp trước: gõ `hà` thì "Hà Anh Tuấn" đứng trước "Hiếu Thứ Hai".
- Gợi ý không cho biết độ hiếm. Đáp án phổ biến hơn đứng trước khi mức khớp ngang nhau.
- Nút bóng đèn trên thanh tiêu đề bật/tắt gợi ý; game nhớ lựa chọn trong trình duyệt.
- Phần code nằm trong mục "Gợi ý khi gõ" của `js/game.js` (hàm `suggest`). Chỉ mục của mỗi câu chỉ dựng một lần, lần đầu câu đó được hỏi.

## Thêm emoji động khác

Emoji lấy từ Noto Animated Emoji: https://googlefonts.github.io/noto-emoji-animation/
Mỗi emoji có ảnh động `https://fonts.gstatic.com/s/e/notoemoji/latest/<mã>/512.webp` (ví dụ 🎉 là `1f389`).
Ảnh gốc 512px khá nặng, nên thu nhỏ còn 128px rồi lưu thành `assets/emoji/<tên>.webp`
(có thể dùng Python + Pillow, hoặc trang ezgif.com > WebP resize).
Trong `game.js`, dùng `E('<tên>','🎉')` để hiện nó. Ký tự 🎉 sẽ hiện tạm trong lúc ảnh đang tải.

## Vẽ lại chuột chũi

Trong `js/mole.js`, mỗi ký tự trong `BODY`, `PAW`, `FOOT` là một điểm ảnh, màu tra trong bảng `PAL`
(ví dụ `h` là vàng mũ, `n` là mũi hồng, `.` là trong suốt). `SPEC` đặt vị trí tay chân cho từng khung hình.
Đổi ký tự rồi F5 là thấy ngay.

## Âm thanh và nhạc nền

Mọi âm thanh được tạo trực tiếp bằng code trong `js/audio.js`, không có file mp3 nào.
- Muốn đổi một hiệu ứng: sửa trong `FX` (ví dụ `wrong`, `tick`) hoặc các hàm `reveal`, `drill`, `fanfare`.
- Muốn đổi nhạc nền: sửa `BPM` (tốc độ), `CHORDS` (vòng hợp âm, ghi bằng số nốt MIDI: 57 là La, 60 là Đô) và hàm `playStep`.
- Hai nút loa và nốt nhạc trên thanh tiêu đề dùng để bật/tắt, game nhớ lựa chọn trong trình duyệt.

## Nguồn và giấy phép

- Noto Animated Emoji, Google: CC BY 4.0 (phải ghi nguồn, đã ghi ở chân trang).
- canvas-confetti 1.9.3 (ISC).
- Độ hiếm của đáp án do người soạn ước tính, không lấy từ dữ liệu người chơi.
