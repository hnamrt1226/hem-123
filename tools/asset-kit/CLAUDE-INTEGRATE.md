# Hẻm 47 · Yêu cầu tích hợp cho Claude Code

Đọc tài liệu này rồi trực tiếp tích hợp bộ sprite vào game Hẻm 47 hiện có. Giữ cơ chế quản lý đơn giản, thời gian tự trôi ×1/×2, thu tiền theo tháng và kiến trúc tối đa 10 tầng. Không thay toàn bộ repo hoặc dựng một trang gallery thay cho gameplay. Kiểm tra cấu trúc repo trước khi chép. Nếu đặt gói này trong thư mục con, chuyển riêng public/hem47 vào public của app, giữ bản gốc công cụ ở thư mục riêng. Đừng ghi đè file cùng tên nếu chưa đối chiếu.

## Tệp và cách chạy

- Hem47-Mix.html mở trực tiếp, không cần mạng. Chọn từng lớp, kiểm tra cách phối và tải một bộ JSON. Đây là bản nhúng sẵn, cần chạy lại node tools/demo.mjs khi đổi atlas.
- public/hem47/manifest.json liệt kê 570 PNG rời. Mỗi mục có id, slot, key, file, rect = [x,y,w,h] trong atlas, anchor = [x,y] trong PNG gốc. Các món trong phòng có place = điểm đặt tính từ góc trái trên phòng. Tọa độ theo pixel gốc, không cắt khoảng trong suốt tự động.
- public/hem47/atlas.png chứa đúng các PNG đó, không tính tranh riêng. Trong game chỉ nạp atlas + manifest một lần. Nếu cần chỉnh từng phần bằng tay, dùng file rời theo trường file. Khi đổi hình gốc thủ công phải đóng gói atlas tương ứng, không chạy build.mjs đè lên bản vẽ tay.
- public/hem47/renderer.mjs là module ESM không phụ thuộc thư viện. Với Vite có thể đưa module này vào src và import từ đó. Nếu game có base URL riêng thì truyền URL đúng vào loadKit.
- public/hem47/saigon.png là tranh mèo ngắm Sài Gòn, một file 3:2 riêng, không có trong atlas. Chỉ tải khi mở khóa tranh. Vẽ trong khung 24×16 thay room/art hoặc trên tường căn hộ gộp ở 48×32. Không tải cùng mọi phòng.
- tools/build.mjs chứa công thức vẽ pixel gốc. Chạy từ thư mục gốc bộ này với Node 24, không cần npm install. Lệnh node tools/build.mjs tái tạo PNG, atlas, sample.png và manifest. Sau đó node tools/demo.mjs và node tools/check.mjs. Không tự động chạy các công cụ này mỗi lần build Vercel.

## Ví dụ tích hợp

~~~js
import {loadKit} from './renderer.mjs'
const kit = await loadKit('/hem47/')
const person = {skin:'s1',hair:'h2c1',face:'e1',top:'t3c0',bottom:'b2c6',
  shoes:'q0c5',hat:'m5',detail:'',extra:'a0',hand:''}
const room = {wall:'wall2',floor:'v1',window:'v2',door:'v0',light:'v3',
  art:'v4',cool:'v3',shelf:'v1',bed:'v3',desk:'v2',seat:'v1',
  storage:'v4',plant:'v2',side:'v0',rug:'v3'}
kit.room(ctx,room,0,0)
kit.actor(ctx,person,90,103,{frame:0,flip:false,blink:false})
// Ở khu kinh doanh trên canvas lớn hơn
kit.draw(ctx,'street/stall/v0',80,208)
kit.draw(ctx,'street/sign/v0',80,152)
const choices = kit.options('actor/top') // không chứa frame bước đi
~~~

Mỗi bộ JSON xuất từ demo có {version:1,actor,room,street}. Giá trị từng ô là key, chuỗi rỗng để ẩn. Kiểm tra kiểu dữ liệu và danh sách key hợp lệ trước khi nhập vào game. Không nạp mã từ bộ phối. Đừng dùng ID phòng làm ngoại hình khách.

## Nhân vật

Khung 32×48. Mốc bàn chân (16,46). Xếp back → skin → face → bottom → top → shoes → detail → hair → extra → hat → hand. Tóc sau dùng cùng key với tóc trước, renderer tự ghép. Có 12 dáng tóc × 6 màu, 6 tông da, 12 biểu cảm, 8 kiểu áo × 8 màu, 4 kiểu quần/váy × 8 màu, 2 kiểu giày/dép × 8 màu, 7 chi tiết mặt, 8 món đội đầu, 8 phụ kiện người, 8 đồ cầm. Khung 0 là đứng. Chu kỳ bước đơn giản 0–1–2–3, hai nhịp nghỉ chân, chỉ dịch chân/quần/giày. Chớp mắt bằng blink. Flip là lật ngang cùng góc nhìn. Đây là 467 file gồm layer và frame, không phải 467 người khác nhau.

- Sinh ngoại hình một lần bằng seed và ID NPC, lưu vào save. Đổi biểu cảm, đồ cầm, đồng phục, quần áo đi ngủ và đồ đi chơi bằng cách thay key. Không quay lại random toàn bộ khi render. Nhân vật truyện có nhận diện cố định. Có thể dùng thử nhân viên mặc sơ mi t1c5, thẻ a1, quần b0c6 và kính d0. Cô bán bánh mì dùng m0, a2, t6c1. Người chuyển nhà cầm p3 hoặc p7.
- Kiểm tra phụ kiện che nhau. Khi cầm kiện hàng p3, tạm ẩn túi trước ngực nếu chồng hình. Khi đội mũ bảo hiểm, ưu tiên tóc gọn. Không đặt đồng thời hai đồ cùng slot. Thêm nút Đổi đồ và Phối ngẫu nhiên, vẫn cho chỉnh từng phần.
- Hãy lập trình thêm pose ngồi, nằm, nghiêng, bước cầu thang, nấu ăn, quét nhà, dắt xe, ôm đồ và animation tay phù hợp. Bộ này mới có bước đơn giản nhìn chính diện. Đừng dùng dịch sprite đứng làm toàn bộ animation. Phát triển pose bằng lớp cùng tọa độ hoặc rig mới có bảng ánh xạ từng slot. Giữ nguyên API hiện có nếu mở rộng.

## Phòng và nâng cấp

Phòng 192×112, gốc trái trên. kit.room vẽ theo manifest.room.order, mỗi lần đổi 1 slot phải giữ các món khác nguyên trạng. 78 file cho 15 vị trí, có 8 tường và 5 mẫu mỗi vị trí còn lại. Chuyển tọa độ phòng cũ 128×96 sang hệ mới bằng layout và tỉ lệ đồng nhất, không kéo méo. Tách actor khỏi room. Mốc sleep và work là gợi ý cục bộ của sprite, cần căn lại khi có pose mới.

- Các mã v0–v4 là biến thể. Không gán giá v4 cao nhất một cách máy móc. Ví dụ tủ lạnh và giá sách đều dùng storage trong bố cục mẫu, khác chức năng. Trong game cho phép đặt khác ô ở phòng rộng, lưu instanceId, assetId, vị trí và chủ sở hữu của từng món. Không tự bán mất món cũ khi đổi đồ.
- Tạo danh mục bằng dữ liệu, thêm loại, giá, điều kiện, vị trí hợp lệ, hiệu ứng gameplay, độ bền. Tách nâng cấp công năng và đổi màu trang trí. Vật dụng của người thuê đi theo họ. Đồ của chủ phòng ở lại. Tính giá thuê đề xuất dựa trên tiện nghi dùng được, không tăng vô hạn nhờ đổi màu hay đặt trùng.
- Cho xem hình trước/sau ngay trong phòng, tổng tiền và nút xác nhận. Hủy phải hoàn nguyên, không trừ tiền. Khi mua thì trừ đúng một lần, cập nhật đồ thật, lưu ID, khôi phục sau reload. Hỗ trợ mua từng món, bộ gợi ý và gộp hai phòng trống. Bếp có trong street/kitchen, dùng như module rời đặt theo mốc đáy giữa, ưu tiên khu bếp căn hộ gộp hoặc thay chỗ bàn khi đủ diện tích.
- 25 file street chia 5 nhóm. stall và sign đi theo cặp v0 bánh mì, v1 cà phê, v2 trà tắc, v3 hoa, v4 giặt. Vùng trống trên biển để vẽ tên quán bằng chữ Việt HTML hoặc lớp chữ riêng. awning và balcony dài 64px có thể lặp 3 lần cho một mặt phòng. Thêm bảng quảng cáo, thang máy và các nâng cấp khác của game bằng cùng phong cách. Đổi quầy đúng giờ thuê sân.
- Đưa tranh mèo vào tuyến truyện họa sĩ. Cho phép mở khóa và treo như đồ trang trí, không cần tạo tệp ảnh mới.

## Nghiệm thu

Kiểm thử trên điện thoại dọc 360×800, 390×844 và desktop. Chọn đồ bằng chạm, không phụ thuộc hover. Dùng image-rendering:pixelated, imageSmoothingEnabled=false, cache nền từng phòng, cắt vùng ngoài camera và tránh tải 570 request. Kiểm tra NPC có tóc dài đổi áo, mang đồ bước qua phòng, dừng đi và chớp mắt. Kiểm tra thay nệm, rèm, sàn, bếp, quầy, biển và tranh riêng lẻ. Dùng save cũ và save mới. Chạy test, build và báo những gì thực sự đã triển khai, phần còn thiếu, các tệp đã sửa. Không tự deploy công khai.
