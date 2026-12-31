/** Tiệm hàng xóm. Mỗi dòng: bảng hiệu|loại|mở|đóng|chủ tiệm|số mặt|món mua ủng hộ~giá nghìn|ba câu nói, cách nhau bằng dấu / (lạ / quen / thân).
 *  Loại: an nấu bữa chung, gt giới thiệu khách, sua thợ sửa giá mềm, giat giặt giùm, tin khen giùm, cay cho cây */
export type Loai = 'an' | 'gt' | 'sua' | 'giat' | 'tin' | 'cay';
export interface Tiem { id: string; b: string; k: Loai; from: number; to: number; n: string; look: number; mon: string; gia: number; say: string[] }
const T: Record<string, string> = {
  hem: `TẠP HOÁ CÔ SÁU|gt|6|22|Cô Sáu|71|Thùng mì, nước ngọt~120|Mua gì cứ lấy, tính tiền sau cũng được./Bữa nay có người hỏi phòng trọ đó con./Nhà con còn phòng không, cô chỉ người tới cho.
CƠM TẤM|an|6|14|Chị Hoa|33|Năm phần cơm sườn~175|Ăn sườn hay bì chả em?/Chị để dành miếng cháy cho em nè./Hôm nào nấu cho cả xóm trọ ăn một bữa, chị lo.
HỚT TÓC NAM|tin|8|20|Anh Tuấn|18|Cắt tóc gội đầu~80|Ngồi đi, cắt kiểu cũ hay kiểu mới?/Ngồi ghế này nghe đủ chuyện trong hẻm./Khách nào tới anh cũng khen nhà trọ của em.
SỬA XE TƯ|sua|7|19|Chú Tư|90|Vá xe, thay nhớt~100|Xe kêu lạch cạch vậy là khô dầu đó./Đồ trong phòng hư gì, đem qua chú coi cho./Thợ quen của chú lấy con giá người nhà.
GIẶT ỦI|giat|7|21|Chị Nga|52|Giặt chăn mền~90|Đồ trắng để riêng nha em./Chị giặt xong phơi nắng, thơm lắm./Gom chăn mền cả xóm đây, chị giặt một lượt.
MAY VÁ|giat|8|18|Bà Năm|88|Lên lai, vá đồ~70|Lên lai hay bóp eo hả con?/Màn cửa cũ đem đây bà may lại cho./Bà may áo gối tặng mấy đứa bên nhà con.
CÀ PHÊ CÓC|tin|5|18|Anh Dũng|27|Bốn ly cà phê sữa~80|Đá hay nóng?/Vẫn sữa đá ít đường đúng không?/Ngồi đây ai hỏi nhà trọ, anh chỉ qua em liền.
CÂY KIỂNG|cay|7|18|Chú Bình|86|Hai chậu cây nhỏ~110|Cây này chịu nắng, dễ sống lắm./Rảnh chú qua chỉ con cắt cành./Chú có mấy chậu dư, đem qua để hành lang cho mát.`,
  dat: `CÂY KIỂNG|cay|6|18|Ông Chín|92|Hai chậu mai con~120|Vườn này ông trồng từ hồi chưa có điện./Tưới sáng thôi, đừng tưới trưa./Lấy mấy chậu về trồng, khỏi tiền bạc.
NƯỚC MÍA|tin|9|21|Bé Thảo|12|Sáu ly nước mía~60|Ép thêm tắc nha anh chị?/Dân đi đường hay hỏi khu trọ đó./Em chỉ khách qua nhà mình hoài luôn.
TẠP HOÁ|gt|6|21|Cô Bảy|76|Gạo, nước mắm~150|Ở đây xa chợ, cần gì ghé cô./Có mấy đứa công nhân đang kiếm phòng./Để cô nói tụi nó qua coi phòng của con.
VỰA TRÁI CÂY|an|5|17|Chú Hai|84|Thùng xoài~160|Xoài mới hái còn mủ nè./Trái dập chú cho con nấu chè./Mai chú gánh cho cả xóm một bữa.`,
  tro: `BÚN RIÊU|an|6|13|Dì Út|73|Năm tô bún riêu~175|Ăn thêm rau không con?/Dì chan thêm riêu cho con đó./Để dì nấu một nồi cho cả nhà trọ.
TẠP HOÁ|gt|6|22|Anh Phúc|22|Dầu ăn, bột giặt~130|Thiếu gì nhắn anh giao qua./Hồi trước dãy này đông lắm./Có người hỏi phòng, anh gửi qua em nha.
GIẶT SẤY|giat|7|22|Chị Lan|47|Giặt chăn mền~90|Máy số ba hơi rung, đừng lo./Trời mưa thì đem qua đây sấy./Chị giặt giùm chăn cho cả dãy trọ.
SỬA ĐIỆN|sua|8|19|Chú Khánh|85|Thay bóng, ổ cắm~100|Dây cũ quá rồi, coi chừng chập./Hư gì gọi chú trước nha./Đồ nhà con chú sửa lấy tiền linh kiện thôi.
HỚT TÓC|tin|8|20|Anh Vũ|15|Cắt tóc~70|Cắt ngắn cho mát nha?/Khách nào cũng hỏi anh về dãy trọ./Anh nói tốt cho nhà em hoài đó.`,
  matien: `NHÀ THUỐC|gt|7|22|Cô Hạnh|60|Hộp thuốc gia đình~200|Đau đầu hay đau bụng?/Nhân viên cô đang kiếm chỗ ở gần./Cô giới thiệu mấy bạn dược sĩ qua nhà con.
ĐIỆN THOẠI|sua|9|21|Anh Quân|20|Cáp sạc, đèn bàn~180|Máy vô nước hả, đưa em coi./Đồ điện trong phòng hư em coi luôn cho./Bên em sửa cho nhà anh chị giá vốn.
THỜI TRANG|tin|9|22|Chị My|31|Áo thun đồng phục~220|Mẫu này mới về sáng nay./Khách em hay hỏi thuê phòng mặt tiền./Em đăng nhà mình lên trang của tiệm rồi đó.
TRÀ SỮA|tin|10|23|Bé Ngân|10|Sáu ly trà sữa~210|Bảy phần đường đúng không ạ?/Tụi em có dán tờ rơi giùm nè./Khách ngồi quán em biết nhà trọ mình hết rồi.
PHỞ|an|5|13|Chú Thành|87|Năm tô phở~275|Tái hay chín?/Nước lèo hầm từ hai giờ sáng đó./Chủ nhật chú đãi cả nhà trọ một nồi.
GIẶT HẤP|giat|8|20|Chị Tâm|45|Giặt rèm cửa~200|Áo vest lấy liền hay mai?/Rèm nhà em đem đây chị hấp cho./Chị giặt hết rèm cho nhà em một lượt.`,
  daihoc: `PHOTOCOPY|gt|7|21|Anh Tài|19|In tờ rơi~100|In một mặt hay hai mặt?/Sinh viên dán tin tìm phòng đầy tường nè./Đứa nào kiếm phòng anh chỉ qua em.
NHÀ SÁCH|tin|8|21|Cô Mai|64|Sách cũ, bút vở~150|Sách cũ nằm kệ trong nha./Sinh viên hay hỏi cô chỗ trọ yên tĩnh./Cô viết giấy giới thiệu nhà con dán ở quầy.
TRÀ SỮA|tin|10|23|Bé Vy|11|Sáu ly trà sữa~180|Size lớn thêm năm ngàn nha./Bàn góc để dành cho anh chị đó./Em kể cho cả lớp nghe nhà trọ mình.
CƠM SINH VIÊN|an|10|20|Cô Tám|78|Sáu phần cơm~150|Cơm thêm miễn phí nha con./Cuối tháng tụi nó ăn mì, thương lắm./Cô nấu cho tụi nhỏ bên con một bữa.
SỬA LAPTOP|sua|8|21|Anh Hải|24|Chuột, ổ cắm~160|Lại đổ cà phê vô máy hả?/Quạt, đèn hư em sửa luôn./Đồ nhà anh em lấy tiền công tượng trưng thôi.
GIẶT SẤY|giat|7|23|Chị Yến|49|Giặt chăn mền~90|Mùa thi tụi nó gom đồ cả tuần./Đem mền qua đây chị sấy cho./Chị giặt chăn cho cả nhà trọ luôn.`,
  khucn: `CƠM CÔNG NHÂN|an|10|21|Dì Tư|75|Sáu phần cơm~150|Canh múc thoải mái nha con./Ca đêm về dì vẫn chừa phần./Dì nấu dư một nồi cho nhà trọ con.
BẢO HỘ LAO ĐỘNG|giat|7|18|Chú Sang|83|Găng tay, áo mưa~120|Giày size mấy?/Đồ bảo hộ giặt riêng nha con./Tiệm có máy giặt lớn, chú giặt giùm cho.
VẬT TƯ|sua|7|18|Anh Đạt|21|Ống nước, keo~140|Ống phi hai mốt hay hai bảy?/Mua ít cũng tính giá thợ cho em./Thợ của anh qua sửa, em trả nửa công thôi.
CÀ PHÊ VÕNG|gt|5|22|Chị Bích|38|Bốn ly cà phê~70|Võng trong còn trống đó./Công nhân nằm đây toàn hỏi phòng trọ./Chị chỉ tụi nó qua nhà em.
SỬA MÁY|sua|8|19|Chú Lợi|89|Dầu máy, dây curoa~130|Máy này còn chạy được mười năm./Quạt, máy bơm hư đem qua đây./Đồ nhà con chú sửa trước, lấy giá mềm.` };
export const TIEM: Record<string, Tiem[]> = Object.fromEntries(Object.entries(T).map(([k, s]) => [k, s.split('\n').map((l) => { const [b, kk, f, t, n, look, m, say] = l.trim().split('|'), [mon, gia] = m.split('~'); return { id: b, b, k: kk as Loai, from: +f, to: +t, n, look: +look, mon, gia: +gia * 1000, say: say.split('/') }; })]));
/** Nhờ được gì khi quen, ghi rõ trước khi thân */
export const NHO: Record<Loai, { t: string; d: string }> = {
  an: { t: 'Nhờ nấu bữa cơm chung', d: 'Cả xóm trọ vui hơn 4 điểm trong 30 ngày' }, gt: { t: 'Nhờ giới thiệu khách', d: 'Một khách mới tới hỏi phòng trống' }, sua: { t: 'Thợ quen', d: 'Sửa đồ hư rẻ hơn 10%, thân thì 20%' },
  giat: { t: 'Nhờ giặt chăn mền', d: 'Phòng nào cũng sạch sẽ hơn trong 30 ngày' }, tin: { t: 'Nhờ khen giùm', d: 'Tiếng lành của nhà trọ tăng 2 điểm' }, cay: { t: 'Xin mấy chậu cây', d: 'Phòng nào cũng nhiều cây xanh hơn trong 30 ngày' } };
