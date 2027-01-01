# Tiến độ HẺM 123

## Đã có
- Mời khách dọn đi (4 cách), đề nghị đổi phòng, chỉnh giá thuê ngay trong bảng phòng (`src/core/hopdong.ts`, `src/ui/hopdong.tsx`). Khách sắp đi thì rao phòng trước được.
- An ninh 5 cấp, 15 kiểu mất đồ, khách bùng tiền trọ (`src/core/anninh.ts`, `src/content/trom.ts`).
- Biển quảng cáo một chỗ trước nhà, 5 cấp, 36 đối tác (`src/core/bien.ts`, `src/content/bien.ts`, vẽ ở `src/render/bien.ts`).
- Đồ hỏng: hình cờ lê trên phòng, gọi thợ, đặt lịch, nhờ hàng xóm, tự sửa, thay mới (`src/core/hong.ts`, `src/content/hong.ts`). Tối đa 3 món một tháng.
- Bảng tự bật cách nhau ít nhất 25 giây game chạy, đóng xong chạy tiếp tốc độ cũ, khoá máy mở lại cũng vậy.
- Lõi: giờ thật, hoá đơn theo tháng, cọc xài được liền và trả lại khi khách ở đủ hạn, hợp đồng 0, 6, 12 tháng, xin khất, bỏ cọc, sổ khớp từng đồng.
- Hướng dẫn 3 việc bắt buộc khi vào game (cho thuê phòng, sửa phòng dột, cho thời gian chạy), chỉ chỗ cần chạm sáng lên (`Den` trong `src/ui/guide.tsx`). Có thể bỏ qua, xem lại trong Cài đặt, Cách chơi.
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
- Phòng gần như luôn kín khách trong mô phỏng, độ khó về sau còn nhẹ.

## Cốt truyện rõ mạch, tiện ích ghi rõ lợi ích

- Mười chương nối thành một mạch quanh số điện thoại đuôi 99, cô Lành và câu hỏi của Dì May. Mỗi hồi có tên, nhắc hồi trước, nêu tình huống và kết quả lựa chọn.
- Ba nhà thuê đầu tiên có truyện riêng: chú Bảy Khoá, Hân và Duy, Hạ Vy.
- Màn Cốt truyện (trong Tin nhắn). Xây tầng không khoá theo chương, truyện chỉ giúp xây rẻ hơn.
- Bảng Xây dựng chia ba nhóm lợi ích, có số tiền mỗi phòng, thu chung mỗi tháng, thời gian hoàn vốn và hình pixel.
- Bỏ Nội quy chung. Khách mới thì chọn cọc và thời hạn lúc ký; hết hợp đồng hay trễ tiền thì game nhắn tin hỏi lúc xảy ra.
- Mỗi món trong Xây dựng là một dãy 3 đến 4 bậc (`CHAINS` trong `src/content/house.ts`), 21 dãy, mỗi bậc một hình pixel.
- Cuối game khó hơn: thuế doanh thu theo bậc (`CFG.tax`), món tăng giá thuê đắt theo số phòng (`sysCost`), tầng cao đắt hơn, nhà trên 12 phòng tốn thêm người phụ việc.
- Vay ngân hàng trong Tài chính (`src/core/bank.ts`, thông số ở `CFG.bank`): vay lúc nào cũng được, số tiền theo số phòng và mức lời, trả cố định mùng 1, trả thêm tuỳ ý.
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

## V5

- Đồ riêng của khách (`src/core/baytri.ts`): mới tới có vali, thùng đồ, rồi bày dần theo nghề, sở thích và thời gian ở. Dọn đi thì mang theo, không tính vào vốn của chủ trọ.
- Thế giới bên ngoài (`src/render/canh.ts`): nền xa, dãy nhà, dây điện, cây, sân, người và xe qua lại theo giờ. Sáu khu có nền khác nhau.
- Khách tự xin đổi phòng (`src/core/doiphong.ts`): 13 lý do, giới thiệu tối đa ba phòng, báo giá ba lượt, hứa nâng cấp, ghi nhận, từ chối. Tiền tháng, cọc, hợp đồng, đồ đạc tự chuyển.
- Khu trọ thứ hai (`src/core/khu.ts`): đủ 10 tầng thì mua được năm nơi. Mỗi khu là một ván đầy đủ nằm trong `g.lo`, chung ví, chạy ngầm mỗi giờ game. Người trông coi lo thu tiền, cho thuê, sửa đồ.
- Album và thành tựu (`src/core/album.ts`, `src/render/anh.ts`) trong Tin nhắn, mục Kỷ niệm.
- Điện thoại: lớp đệm cho nền và toà nhà khi nhìn xa, người ngoài khung nhìn cập nhật 4 lần mỗi giây, tự giảm độ nét khi dưới 25 khung mỗi giây.

Chưa kiểm: điện thoại thật; cân bằng giá các khu trọ mới khi chơi lâu dài; 9 ván mô phỏng 10 năm chưa chạy lại sau V5.

## Âm thanh

- `src/ui/am.ts` tự tạo nhạc nền ngày và đêm, 9 tiếng động, mưa, chim, dế, xe bằng Web Audio, không có tệp nhạc. Nút loa ở góc phải và màn đầu, hai thanh âm lượng trong Cài đặt.

## Giá nâng cấp

- Món trong phòng đặt giá theo thời gian lấy lại vốn: cấp 1 khoảng 5 tới 9 tháng, cấp 5 khoảng 26 tới 28 tháng (căn hộ tới 42 tháng với món làm theo diện tích, tiền thuê cũng cộng gấp rưỡi). Tiện ích chung bậc cao rẻ hơn. Mái và thang máy có giá cố định, không nhân theo số phòng.
- Bảng nâng cấp ghi số tháng lấy lại vốn. Phần tăng tính trước khi làm tròn nên không còn hiện +0 đ.
- Truyện mở đầu có bố cục riêng cho máy tính và máy tính bảng.

## Hướng dẫn gọn, điểm hài lòng, tiệm trong hẻm

- Điểm hài lòng: một lý do về chỗ ở không còn trừ hay cộng quá 12 điểm (`mood()` trong `src/core/home.ts`). Tiếng ồn nặng nhất trước đây trừ 25, nay 11.
- Dãy phố (`dayPho` trong `src/render/canh.ts`): mỗi tiệm chỉ có một chỗ trong cả khu, các nhà còn lại là nhà ở với 4 kiểu cửa, 5 kiểu mái. Cây chỉ trồng ở khoảng trống.
- 34 tiệm ở 6 khu (`src/content/tiem.ts`), mở cửa theo giờ, mỗi tuần nghỉ một ngày, có chủ tiệm đứng trước cửa.
- Làm quen (`src/core/tiem.ts`): hỏi thăm 3 ngày một lần thêm 8 điểm, mua ủng hộ 7 ngày một lần thêm 15 điểm. 30 điểm là quen mặt, 70 là thân thiết.
- Lợi ích: nấu bữa chung, giới thiệu khách, bớt tiền sửa đồ, giặt chăn mền, khen giùm, cho cây. Quen mặt nhờ được 60 ngày một lần, thân thiết 30 ngày.
- Chưa chạy lại mô phỏng 10 năm sau các thay đổi này.

## Chuyện mới, thoại trên đầu khách, cảnh phố

- `src/content/moi.txt`: 80 chuyện, gồm 15 chuyện biển quảng cáo (qc), 46 chuyện hàng xóm, tiền phòng và chuyện vui (n), 16 chuyện theo mùa (m), 3 chuyện an ninh (a). Chuyện đúng mùa và chuyện về biển đang treo được ưu tiên khi chọn.
- `src/content/thoai.txt`: 350 câu ngắn và 72 đoạn đối đáp. `src/core/loi.ts` gom hoàn cảnh thật của từng khách (phòng, đồ hỏng, tiền, nghề, trời, biển, quan hệ, trí nhớ) rồi mới chọn câu. Câu vừa nói thì nghỉ, không lặp gần.
- Bong bóng đổi màu theo tâm trạng, có loại chỉ hiện biểu tượng. Tối đa 3 trên điện thoại, 5 trên máy tính, mỗi người nghỉ 20 tới 45 giây, nhà dưới sáu người thì nghỉ 9 tới 18 giây.
- `src/render/nho.ts`: 18 cảnh nhỏ ngoài phố chỉ để ngắm. Thêm bốn kiểu người đi đường, trời mưa thì mặc áo mưa.
- Nâng cấp trong phòng có ngay khi mua, không cần thợ, không cần phòng trống. Bản lưu cũ đang chờ thợ thì qua một ngày là xong.
- Màn hình dọc: mép dưới dừng ở mặt đường, phần dư để cho trời.
- Lịch trong game bắt đầu 1/1 năm 1. Bên trong vẫn tính bằng năm 2026 để có Tết đúng ngày, chỉ đổi cách hiện (`namThu`, `fmtDay` trong `src/core/cal.ts`). Bản lưu cũ hiện theo năm 1 và giữ nguyên ngày tháng.
- Góc phải chỉ còn tốc độ, bánh răng và nút loa nhỏ. Nút lên xuống tầng hiện từ 4 tầng. Ngắm nhà nằm trong Cài đặt.
- Hợp đồng hàng quán chỉ còn tiền cố định hoặc phần trăm doanh thu. Bản lưu cũ có "sàn cộng %" tự đổi thành tiền cố định, bằng mức trung bình họ đã trả (`chuan` trong `src/core/save.ts`).
- Danh hiệu sáu bậc từ Dãy trọ nhỏ tới Chung cư mini cao cấp (`src/core/danh.ts`), xét mỗi tối 20 giờ, lên bậc có popup, cộng 3 tiếng lành mỗi bậc và cho đổi bảng hiệu. Điều kiện xem ở đầu bảng Xây dựng.

## Điều kiện ở, giá điện nước, máy giặt và sân phơi

- `src/core/song.ts`: mỗi phòng có nhiệt độ, mạng, nước, điện, ngập, trộm, đèn, cháy, giặt phơi, lên xuống, chỗ xe. Món xây dựng đổi thẳng các chỉ số này. Tuỳ kiểu khách mà khó chịu, bỏ qua hoặc thích.
- Hồ sơ khách ghi kiểu người, Thích và Ghét. Lý do có gạch chân là liên kết tới đúng món cần làm. Phần ẩm đã bỏ hẳn.
- Bỏ mở rộng ngang, tối đa 4 phòng mỗi tầng. Bản lưu cũ rộng hơn vẫn giữ phòng đang có.
- Tiền quán, biển, tiện ích tự vào quỹ mỗi tháng. Điện nước có hai mức giá: đúng giá hoặc lãi gấp đôi nhưng khách bực. Tiền phòng và điện nước tách riêng khi thu.
- Bỏ tủ nước, đồ ăn vặt, trò chơi. Thay bằng Máy giặt và Sân phơi, mỗi món ba bậc, hình riêng. Bản lưu cũ đổi tủ nước thành máy giặt, đồ ăn vặt thành sân phơi, trò chơi hoàn tiền (`chuan` trong `src/core/save.ts`).
- Sân trước: mỗi bậc thêm một chỗ cho thuê, tối đa 5 chỗ.
- Bảng trên điện thoại chia mục, món chưa nâng nằm trên. Bong bóng thoại co theo mức phóng. Sửa lỗi thừa tay khi cử động.
- Chưa chạy lại mô phỏng 10 năm sau khi đổi Máy giặt, Sân phơi và chỗ thuê ở sân.
- Tốc độ: một ngày trong game là 60 giây ở ×1, 30 giây ở ×2, 15 giây ở ×3 (`secondsPerDay` trong `src/core/config.ts`).

## Sảnh, bãi xe, gác lửng, nhu cầu cá nhân

- Sảnh dịch vụ tầng trệt (`src/core/sanh.ts`, `src/render/sanhve.ts`): máy bán nước, bán mì, gắp thú, ghế massage. Người ở xuống dùng xong thì tiền mới vào. Máy giặt thu theo tháng như cũ, vẫn thấy người ở xuống giặt.
- Ngập sảnh (`src/core/ngap.ts`, `ngapGio` trong `src/core/hong.ts`): mưa lớn thì 25% ngập, có cống bậc 1, 2, 3 còn 8%, 3%, 0%. Lúc ngập máy ngừng. Thuê bơm, lắp cống hoặc chờ 3 ngày nước tự rút. Hai trận cách nhau ít nhất 15 ngày.
- Bãi xe 5 cấp (`src/core/guixe.ts`, `src/render/baixe.ts`): chạm vào bãi để chỉnh phí tháng 0 tới 200k và phí một lượt. Người ở giữ chỗ riêng, khách ngoài chỉ gửi chỗ còn dư.
- Gộp căn hộ làm 1 tháng, xây tầng làm 2 tháng. Tách hoặc huỷ gộp thì hai phòng về cấp 2 và trả phí tách.
- Gác lửng cho phòng thường: thêm 1 người ở, giá thêm 15 tới 25%, giường lên gác, có cầu thang và cảnh leo gác. Cặp đôi, ở ghép, nhà 2, 3 người tìm phòng có gác hoặc căn hộ trước.
- Bảng phòng cao không quá nửa màn hình dọc. Chỉ số Thoát nước đổi thành Nhu cầu cá nhân (`nhuCau` trong `src/core/song.ts`), tính theo từng người ở.
- Trẻ nhỏ vẽ thu nhỏ từ hình người lớn (`BE` trong `src/render/people.ts`).
- Nâng món chung xong thì đóng bảng, khung nhìn bay tới món đó (`toi` trong `src/render/scene.ts`).
- Mọi sự kiện ghi "Kết quả", thêm nhiều kết quả phụ khác nhau (`src/core/ketqua.ts`).
- Chưa thử trên iPhone thật.

## Nhân viên, phá sản, tua tháng

- Nhân viên (`src/core/nv.ts`, `src/core/nhanvien.ts`): mở ở danh hiệu Nhà trọ khang trang. Quản lý tự cho thuê và thu tiền, thợ sửa đồ hỏng trong ngày và giảm nửa số lần hỏng, người lau dọn cộng 5 hài lòng. Lương mùng 5, thiếu tiền thì họ nghỉ. Thay cho ô bảo trì hằng tháng cũ; ván cũ đang bật ô đó thì đổi thành có sẵn thợ.
- Két được phép âm (`src/core/phasan.ts`). Âm liền 2 tháng là phá sản, làm lại được 3 lần, lần thứ tư là thua. Dì May không tự ứng tiền nữa mà phải chọn mượn.
- Điện còn một dãy: nâng tải, rồi ba bậc pin mặt trời. Pin vừa thêm tải vừa bán điện dư. Trạm điện lớn chỉ tự thêm khi xây cao.
- Cảnh và người chạy theo tốc độ game: dừng thì đứng yên (`clock.toc`). Bong bóng lời nói vẫn theo giờ thật để kịp đọc.
- Tua tới mùng 1 (`src/core/tua.ts`): hỏi lại trước khi chạy, việc gấp mới thì dừng, chuyện chưa trả lời được giữ lại.
- Cho thuê chỗ bán hàng theo % hiện khoảng tiền thấp nhất tới cao nhất; bỏ ô bày gọn.
- Hai chỉ số của khách mua ở hàng quán (`src/core/suchut.ts`), hiện trong bảng cho thuê chỗ bán và bảng quầy. Đông khách nhân vào số khách mỗi ngày (0,85 tới 1,35), Chịu chi nhân vào tiền mỗi khách mua (0,9 tới 1,23). Giá người bán đưa ra cũng theo hai số này.
- Giá thuê phòng: `market()` là giá hợp lý, chỉ theo phòng và món đã nâng, không theo thị trường hay uy tín. Chủ trọ ra giá trước (điền sẵn giá hợp lý, gõ số nào cũng được). Khách quyết bằng `chiuTra()`: giá hợp lý nhân độ hợp nhu cầu (0,78 tới 1,12), dư ngân sách thì thêm tối đa 15%, không quá khả năng.
- Tiền cọc: `post()` cộng cả `e` vào `cash`, `esc` chỉ nhớ phần còn phải trả. Trả cọc mà thiếu tiền thì két âm. Bản lưu cũ nhập quỹ cọc vào tiền xài một lần (`cx`).
- Trang trí sảnh ba bậc (`sanhdep`), đổi tường, sàn, đèn, ghế (`KIEU` trong `src/render/sanhve.ts`), song song với máy ở sảnh.
- Mọi món nâng cấp đều có hình cố định trong cảnh (`src/render/nangcap.ts`): cổng năm bậc bên trái nhà, mái ba bậc, bình chữa cháy, báo khói, vòi phun, hành lang, sổ thu tiền, ô sân. Biển quảng cáo bậc 1 tới 4 gác trên cổng.
- Kiểm tra phòng cháy (`src/core/chay.ts`): nhà từ 2 tầng chưa có `pccc`, sau 45 ngày đầu, mỗi tháng 10% cộng 2% mỗi tầng bị công an phạt 1 tr cộng 0,5 tr mỗi tầng, lần sau nặng hơn (tối đa gấp đôi), hai lần cách nhau ít nhất 90 ngày.
- Nhà hàng xóm: mỗi nghề một hình bên trong và một bảng trên cửa cuốn (`NGHE` trong `src/render/canh.ts`, dò theo chữ trên bảng hiệu). Cổng dời ra x = -242 nên sân phơi, cống, chốt bảo vệ đều nằm trong sân nhà mình.
- Khách hỏi thuê (`src/core/hoithue.ts`): đếm số người hỏi theo tháng (`flags.hoi<tháng>`), ước chừng mỗi tháng, đăng quảng cáo khoảng 10% tiền một phòng thì có thêm 1 tới 2 khách trong vài ngày, mỗi lần cách 7 ngày. Khách đợi tới hết tháng (`hanKhach`, tới trong 3 ngày cuối thì đợi hết tháng sau), hết phòng trống thì đi.
- Bỏ hẳn Tin quanh đây (`g.news`). Nhóm hẻm có câu vu vơ mỗi ngày (`src/core/nhom.ts`, `src/content/nhom.ts`), tin mới nằm trên.
- Khu nhận hàng bốn bậc (`hang1` tới `hang4`, chứa 10, 18, 25, 36 gói, chưa có kệ thì 6; số này chỉ để vẽ, bậc càng cao cả nhà càng hài lòng, `HANGSAT`), hàng gom về một góc sân, nhiều ít theo giờ, theo ngày, ngày trùng tháng thì đầy hơn. Bỏ đồ lặt vặt rải ngoài sân.
- Chạy ×2, ×3 thì khách dùng tiện ích đứng ngắn lại (`NGAN` trong `src/render/sanhve.ts`).
- Điểm hài lòng (`mood` trong `src/core/home.ts`): mức thường 60, khen và chê ghìm chung một thước 40 điểm (`THUOC`), giá rẻ cộng tối đa 10, chuyện trong hẻm cộng hoặc trừ tối đa 14. Đo 5 ván: nhà trống trơn giữa khoảng 47, nâng đủ khoảng 79. Uy tín đích tính lại là (trung bình - 15) x 1,2.
- Danh sách khách hỏi hiện luôn kiểu khách, số người, phòng muốn hỏi và túi tiền.
- Bỏ hẳn Đổi công dụng phòng. Khung trống (và phòng tiện ích, mặt bằng của ván cũ) chỉ còn nút Làm phòng trọ ở đây (`lamPhong`). Hai lời hứa mở phòng trong truyện đổi sang món còn mua được.
- Gác lửng nằm trong bảng Nâng cấp phòng, năm bậc (`GAC` trong `src/content/house.ts`): 9, 14, 20, 28, 38 triệu, giá thuê tăng 15, 23, 31, 40, 50%. Ván cũ có gác thì tự xếp bậc 1 tới 3 theo giường, giá phòng không tụt.
- Bếp chung năm bậc ở sảnh (`bep1` tới `bep5`, `BEPSAT` trong `home.ts`, vẽ thành phòng riêng ở góc phải sảnh, `bepX` trong `agents.ts`), người ở xuống nấu vào giờ cơm. Máy giặt chuyển về bảng Sảnh (nhóm `dep`, `mucCua`).
- Món trong phòng và gác lửng phải nâng lần lượt từng bậc (`slotBlock`, `gacDuoc`). Bảng nâng cấp ghi tiền nâng, tiền phòng tăng cho từng bậc (`buocO`, `buocGac`), bậc sau có ổ khoá. Gác cũ trừ lại 50%.
- Giá hợp lý (`marketRaw`) chỉ còn loại phòng, món trong phòng, gác lửng. Đồ dùng chung thu riêng ở mục Tiện ích (`tienIchThang`, sổ `dv`), chỉ tính phòng có người, vào quỹ mỗi tối. Ván cũ tách một lần khi mở (`tachTienIch`, cờ `tienich`).
- Người ở sẵn (101, 102): không cọc, không hợp đồng. Chuyện riêng của họ xong thì mời dọn đi được, không đền (`dangChuyen`). Ván cũ đổi một lần khi mở (`boCocCu`, cờ `nguoicu`).
- Tiền biển và tiền chỗ bán dồn theo ngày vào `cho`, tối cuối tháng vào quỹ một lần (`traDon`), nằm trong tổng kết của đúng tháng đó. Dừng giữa chừng thì nhận đủ tới hôm đó. Tổng kết tháng có dòng Gửi xe, sạc xe riêng.
- Mời dọn đi: lúc nào cũng dọn vào cuối chính tháng đó, kể cả mời sát ngày (`cuoiThang`, `tronThang`), kể cả khi đền hợp đồng (`moiDen`) hay mời vì nợ.
- Tiện ích chỉ thu ba thứ (`THUTIEN`): mạng theo nhà, thang máy từ tầng 3, căn hộ ×1,4; máy giặt theo số người ở và có trần (`tiMon`, `tiThang`, `chuTi`). Món còn lại là nhu cầu cơ bản, không thu, lợi cho cư dân ghi trong `ICHLOI`, số nhà vui hơn tính thử bằng đúng `mood` (`doiSong`).
- Tiếng ồn từng phòng tính bằng dB (`onDB` trong `src/core/song.ts`): tầng thấp, cầu thang, hàng ăn, công trình, nhà bên. Cải tạo phòng chặn 3, 8, 14, 20 dB (`CACHAM`). Từ 50 dB khách than, từ 40 dB trở xuống khách thích.
- Diện tích cố định: phòng thường 20 m², căn hộ 45 m² (`dienTich`), gác hay nâng cấp không làm rộng ra.
- Trạm sạc xe điện đứng cạnh bãi xe (`sacX`, `veSac`), nằm mục Khác, tiền vào dòng Gửi xe, sạc xe.

## Trả giá rõ ràng, logic công trình, thú cưng
- Khách trả giá, từ chối hay đồng ý đều có bảng kết quả kèm lý do (`KetQua` trong `rooms.tsx`, `react` trong `guest.ts`). Không cọc thì khách chịu giá cao hơn, cọc hai tháng thì thấp hơn (`COCGIA`).
- Bỏ hẳn cảnh dẫn khách đi xem phòng, bấm là vào bàn giá.
- Máy giặt, sân phơi, bếp chung chỉ đủ cho một số người (`GIATCHUA`, `PHOICHUA`, `BEPCHUA`). Căn hộ có bếp riêng nên ít cần bếp chung. Tầng cao chưa có thang máy thì khách trả thấp hơn.
- Người đang ngủ, đi làm, tắm không hiện ở chỗ khác (`banRon`). Mưa thì không ai ngồi ngoài trời, máy có sấy đông khách hơn. Đang giận nhau phải làm hoà mới thân lại.
- Thú cưng: lõi ở `src/core/thu.ts` (loài, tên, chủ), hình động ở `src/render/thu.ts`, hình gốc và `pets.json` ở `src/assets/pets`. Chừng 15% hộ mới có thú. Chỉ để ngắm, không có nhu cầu.
- Trạm sạc ba bậc rộng ra theo bậc: 1, 3, 5 chỗ (`sacW`).
- Chạy thử trên máy: mở `http://localhost:5190/?tien=1000000000` thì ván có ít nhất 1 tỷ. Bản thật không có.
- Mọi dãy ở mục Tiện ích và Thu thêm đủ 5 bậc, bậc cao cần nhiều tầng hơn (cột cuối của `SYS`, `ROOF`). Hình vẽ bằng mã ở `src/render/tang5.ts`, đăng ký qua `VE` trong `px.ts`, hình trong bảng cắt từ đúng hình trong cảnh.
- Mất trộm: chưa có an ninh thì 75% mỗi tháng (`TROMGOC`, `GIAM`, `tromPc` trong `src/content/trom.ts`), bậc 1 tới 5 còn 56, 41, 26, 11, 1,5%. Mất đồ nhỏ, đồ đáng tiền hoặc xe máy. Khách đòi đền: đền đủ, đền một nửa, báo công an, nâng an ninh, từ chối (khách buồn, phòng khác lo). Quá hạn tính là từ chối. Tháng đầu không bị.
- Mưa lớn ngập sảnh: 60, 30, 12, 4, 1, 0% theo bậc thoát nước (`NGAP`).
- Giấy phép phòng cháy và bình chữa cháy mua được từ nhà một tầng. Công an vẫn chỉ kiểm tra nhà từ hai tầng.
- Người giữ xe đổi theo cấp bãi (`BV` trong `src/core/guixe.ts`), bảng ghi lương từng cấp. Trần ẩn: tổng lương trong tháng không quá nửa tiền gửi xe (`BVTRAN`).
- Cổng, bàn ghế, làm mát vẽ lại từng bậc (`veCong` trong `nangcap.ts`, `dovat.ts`).
