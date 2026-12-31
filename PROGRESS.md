# Tiến độ HẺM 123

## Đã có
- Lõi: giờ thật, hoá đơn theo tháng, cọc giữ riêng, hợp đồng 0, 6, 12 tháng, xin khất, bỏ cọc, sổ khớp từng đồng.
- Hướng dẫn 8 bài ngay khi vào game, có thể bỏ qua, xem lại trong Cài đặt, Cách chơi.
- Mỗi tính năng có mẹo riêng hiện lần đầu gặp (`src/content/tips.ts`). Thêm tính năng thì phải thêm mẹo.
- Mùng 1: đi gõ cửa từng phòng thu tiền, rồi tổng kết tháng.
- Bong bóng thoại trên đầu khách, nội dung theo phòng, gu, giờ, thời tiết, kỳ lương.
- Nâng cấp: phòng thường 7 món, căn hộ 9 món, mỗi món 5 cấp. Gộp, tách.
- Xây dựng: chỉ còn tầng mới và những món có lợi đo được.
- Khách tới ngẫu nhiên có 4 nhóm: Một mình, Ở ghép, Cặp đôi, Gia đình có con. Khoảng 1/8 là khách nước ngoài (10 nước, `src/content/foreign.ts`). Hiện đủ mặt và tên từng người.
- Hàng quán, biển quảng cáo: người ta tới hỏi, mỗi lần một người, ít khi lặp lại. 59 loại hàng (8 loại theo mùa), 32 đối tác biển, ai cũng có lời chào riêng (`src/content/biz.ts`).
- Truyện: 10 đại cốt truyện, 30 chuyện nhân vật riêng, 51 chuyện nhiều hồi khác, 80 chuyện lẻ, 6 chuyện tiếp nối.

## Chưa làm, chưa kiểm
- Chưa thử trên điện thoại thật, Safari, Firefox.
- Chưa có âm thanh.
- Phòng gần như luôn kín khách trong mô phỏng, độ khó về sau còn nhẹ.

## Cốt truyện rõ mạch, tiện ích ghi rõ lợi ích

- Mười chương nối thành một mạch quanh số điện thoại đuôi 99, cô Lành và câu hỏi của Dì May. Mỗi hồi có tên, nhắc hồi trước, nêu tình huống và kết quả lựa chọn.
- Ba nhà thuê đầu tiên có truyện riêng: chú Bảy Khoá, Hân và Duy, Hạ Vy.
- Màn Cốt truyện (trong Tin nhắn). Xây tầng mở khoá theo chương.
- Bảng Xây dựng chia ba nhóm lợi ích, có số tiền mỗi phòng, thu chung mỗi tháng, thời gian hoàn vốn và hình pixel.
- Bỏ Nội quy chung. Khách mới thì chọn cọc và thời hạn lúc ký; hết hợp đồng hay trễ tiền thì game nhắn tin hỏi lúc xảy ra.
- Mỗi món trong Xây dựng là một dãy 3 đến 4 bậc (`CHAINS` trong `src/content/house.ts`), 21 dãy, mỗi bậc một hình pixel.
- Cuối game khó hơn: thuế doanh thu theo bậc (`CFG.tax`), món tăng giá thuê đắt theo số phòng (`sysCost`), tầng cao đắt hơn, nhà trên 12 phòng tốn thêm người phụ việc.
- Vay ngân hàng trong Tài chính (`src/core/bank.ts`, thông số ở `CFG.bank`): năm điều kiện, trả cố định mùng 1, trả thêm tuỳ ý.
- Truyện mở đầu 9 trang có tranh pixel (`src/content/intro.ts`, `src/render/intro.ts`, `src/ui/intro.tsx`), tự mở một lần mỗi ván, xem lại ở Cốt truyện.
- Bỏ giá đăng: khách coi phòng xong tự ra giá (`guest.ts opening`), chốt hoặc đòi lại tối đa 3 lượt. Màn gặp khách và thương lượng làm lại.
- Màn đầu game mới (`src/ui/title.tsx`), nền `public/art/nen-doc.webp` và `nen-ngang.webp`; tranh cũ cất ở `tools/art-cu`. Sao lưu tự động mỗi tháng, sao lưu tay, quay lại bản cũ, tải tệp (`core/save.ts`).
- Ván mới: chọn nam nữ, đặt tên mình và tên nhà trọ (`core/me.ts`, `WhoForm` trong `ui/title.tsx`), đổi lại trong Cài đặt. Hẻm 123 vẫn là tên con hẻm, tên nhà trọ nằm trên bảng hiệu.
- Phòng vẽ lại: `render/noithat.ts` (tường, sàn, cửa sổ, giường, tủ, bàn 5 cấp, thảm, tranh, cây). Sprite cũ tự có mặt sáng tối nhờ `relief` trong `px.ts`. Ngoài cửa sổ tối dần theo giờ.

## Chuyện bất ngờ và quan hệ giữa khách

- 50 chuyện mới (`src/content/viec.txt`), hơn 30 chuyện tình cảm và xích mích (`src/content/tinh.txt`). Có giá trước khi bấm, hậu quả thật hiện sau khi bấm (`src/core/hauqua.ts`), vài lựa chọn hên xui.
- Quan hệ tự phát theo từng cặp người (`src/core/soc.ts`): quen, bạn, thích, yêu, cưới, chia tay, ghét, hoà giải. Người chơi không ghép đôi được. Về chung, ở ghép, tách phòng ở `src/core/don.ts`.
- Hình minh hoạ 64×64 hai khung ghép từ nhân vật và đồ có sẵn (`src/render/minh.ts`).
- Hồ sơ khách: điểm hài lòng tháng này tăng giảm bao nhiêu, lý do tăng, lý do giảm (`satMonth` trong `src/core/home.ts`), và Quan hệ trong xóm.
- Game tự dừng và mở bảng khi có chuyện cần quyết, trả lời xong chạy tiếp. Tắt được trong Cài đặt.
- Đo 6 năm, 3 kiểu chơi: khoảng 2 tới 3 chuyện lẻ mỗi tháng, chưa tính các hồi cốt truyện và tin nhắn. Chuyện tình cảm đang chiếm khoảng 20 tới 32%, cao hơn mức nhắm 15%.
