# HẺM 123

Game web quản lý nhà trọ, tranh pixel 2D, chơi được trên điện thoại và máy tính. Không cần máy chủ, dữ liệu lưu ngay trong trình duyệt.

Chơi ngay: https://hnamrt1226.github.io/hem-123/

Mỗi lần cập nhật nhánh `main`, GitHub Actions tự build và đưa bản mới lên link này (`.github/workflows/pages.yml`).

## Chạy trên máy

Cần Node 22 trở lên.

```
npm install
npm run dev
```

Mở http://localhost:5190

## Kiểm tra và đóng gói

| Lệnh | Việc |
| --- | --- |
| `npm test` | Toàn bộ test, gồm 9 ván mô phỏng 10 năm (vài phút, tuỳ máy) |
| `npx vitest run --exclude 'tests/long-*'` | Chỉ test nhanh, bỏ qua các ván mô phỏng |
| `npm run build` | Đóng gói vào thư mục `dist` |
| `npm run preview` | Xem bản đóng gói tại http://localhost:5191 |
| `npm run play -- 390 844 .` | Máy tự chơi thử bằng Microsoft Edge, cần `npm run dev` đang chạy |
| `npm run perf` | Đo khung hình với 60 phòng, 120 người |

## Đưa lên Vercel

1. Đưa mã nguồn lên GitHub.
2. Vào Vercel, chọn Add New Project, chọn kho mã.
3. Framework Preset: Vite. Build Command: `npm run build`. Output Directory: `dist`.
4. Bấm Deploy. Không cần biến môi trường.

Cũng có thể kéo thả thư mục `dist` lên bất kỳ nơi chứa web tĩnh nào.

## Lưu ván

- 3 ô lưu, tự lưu khi chơi và khi ẩn tab.
- Mỗi tháng trong game tự có một bản sao lưu, giữ bốn tháng gần nhất. Tự sao lưu được tối đa năm bản nữa.
- Quay lại bản cũ ở Cài đặt, Lưu và sao lưu, hoặc ở màn đầu game, Ván đã lưu. Trước khi quay lại, ván hiện tại được giữ một bản.
- Xoá dữ liệu trình duyệt là mất hết. Bấm Tải về máy để giữ một tệp, mở lại bằng Mở từ tệp.

## Sửa nội dung

- Truyện: `src/content/*.txt`, xem `docs/VIET-TRUYEN.md`
- Câu nói trên đầu khách: `src/content/talk.ts`
- Hướng dẫn chơi: `src/ui/guide.tsx`
- Giá, cấp, phòng, hàng quán: `src/content/house.ts`
- Khu trọ thứ hai: giá, khách ở `src/core/khu.ts`, chuyện riêng ở `src/content/khu.txt`
- Danh sách nâng cấp còn bán: `SHOWSYS`, `SHOWDEC`, `SHOWROOF` ở cuối `house.ts`
