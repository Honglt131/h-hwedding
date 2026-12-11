# Hiệu ứng cuộn ở Couple Section

Khi cuộn tới phần giới thiệu cô dâu – chú rể, ảnh hai người và hai khung chữ di chuyển theo thanh cuộn.

## Tên gọi

- Tên chung, hay dùng: **parallax scrolling**.
- Tên chính xác hơn: **scroll-linked animation** (hay *scroll-driven animation*). Vị trí của từng phần tử gắn trực tiếp với mức độ cuộn trang.

## Cách làm trong project

- Plugin: jQuery **`jquery.pointparallax`** v1.0.2 (https://github.com/BlackSiriuS/jquery.pointparallax).
  - File: `public/assets/js/jquery.pointparallax.min.js`
  - Được nạp ở `src/components/layout/ThemeScripts.tsx`
- Khối bọc ngoài có class `pointparallax` (`src/components/home/CoupleSection.tsx`).
- Mỗi phần tử chuyển động có class `point__item` và các thuộc tính:
  - `data-position`: vị trí bắt đầu
  - `data-point`: điểm đích sẽ trượt tới
  - `data-path="280"`: tốc độ trượt. Phần tử tới đích khi section mới cuộn được khoảng 1/2.8 ≈ 36% quãng đường, rồi dừng ở đó (tuỳ chọn `stoponpoint` mặc định bật).

| Phần tử           | Bắt đầu (`data-position`) | Trượt tới (`data-point`) |
| ----------------- | ------------------------- | ------------------------ |
| Ảnh chú rể        | `left-top`                | `middle`                 |
| Ảnh cô dâu        | `right`                   | `middle`                 |
| Khung chữ Hoàng   | `center-top`              | `left`                   |
| Khung chữ Hồng    | `left-bottom`             | `right-bottom`           |

Hai ảnh `groom.png` và `bride.png` có cùng khung 763×822: khi cùng dừng ở `middle` chúng chồng khít lên nhau và ghép thành ảnh hai người đứng cạnh nhau, tay gần chạm nhau. Chữ luôn nằm giữa khung nền đúng như template. Từ 1600px giữ nguyên template, ảnh hiển thị đủ kích thước; dưới 1600px khung chữ dùng cỡ 520px của theme, chữ hẹp lại một chút (330px), và ảnh được giới hạn theo từng khoảng màn hình (`src/components/home/Couple.module.css`) — các giới hạn này đo được để ảnh không bao giờ che chữ.

## Cơ chế hoạt động

1. Mỗi lần cuộn, plugin tính xem section đã đi được bao nhiêu phần trong màn hình:

   ```
   progress = (scrollTop - sectionTop + windowHeight) / (windowHeight + sectionHeight)
   ```

   Kết quả được giới hạn trong khoảng 0 → 1. Giá trị là 0 khi mép trên của section vừa xuất hiện ở đáy màn hình, và là 1 khi mép dưới của section vừa ra khỏi đỉnh màn hình.
2. Hệ số di chuyển là `h = (data-path / 100) × progress`, tối đa bằng 1.
3. Từng phần tử được đẩy từ vị trí bắt đầu về điểm đích theo tỉ lệ `h` bằng `transform: translate3d(x, y, 0)`.

Kết quả là cô dâu và chú rể trượt lại gần nhau ở giữa, còn hai khung chữ tách ra hai bên. Cuộn ngược lên thì mọi thứ trượt ngược lại.

## Phân biệt với hai hiệu ứng hay bị nhầm

| Hiệu ứng                                      | Đặc điểm                                                                                                                    |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Parallax cổ điển                              | Các lớp di chuyển với tốc độ khác nhau để tạo cảm giác có chiều sâu, ví dụ ảnh nền trôi chậm hơn nội dung.                   |
| Scroll reveal (AOS, WOW.js…)                  | Phần tử chạy animation một lần theo thời gian khi vừa lọt vào màn hình, không phụ thuộc vào việc cuộn nhanh hay chậm.        |
| **Scroll-linked animation** (hiệu ứng ở đây)  | Chuyển động bám theo thanh cuộn: cuộn tới đâu, phần tử di chuyển tới đó; cuộn ngược lên thì phần tử trượt ngược lại.         |
