/** Truyện mở đầu. Dòng: ai|lời. Bỏ trống phần "ai" là lời kể. */
export interface Page { art: string; n: string; l: [string, string][] }
const T = `phong104|Hai mươi năm trước
|Hồi nhỏ, bạn với má thuê phòng 104 ở Hẻm 123. Má may đồ gia công, bạn làm bài dưới sàn, cạnh máy may.
|Có tháng má chưa đủ tiền phòng. Dì May chủ trọ đứng ngoài cửa, tay cầm ổ bánh mì chứ không cầm sổ nợ.
Dì May|Chừng nào có thì đưa. Con nít phải ăn sáng đã rồi mới học được.
#cong|Ngày dọn đi
|Năm bạn mười tuổi, má xin được việc ở tỉnh khác. Hai má con ra cổng với một cái vali và hai thùng đồ.
Dì May|Chừng nào muốn về thì về. Cổng hẻm này Dì không khoá.
|Bạn hứa sẽ về thăm. Rồi hai mươi năm trôi qua, bạn chưa về lần nào.
#vanphong|Một tối ở thành phố
|Bạn ba mươi tuổi. Công ty vừa cho nghỉ việc, cả phòng về hết, còn mình bạn ngồi dọn bàn.
|Trong tài khoản có 38 triệu, là toàn bộ tiền để dành. Tiền nhà tháng sau chưa biết lấy đâu ra.
|Điện thoại reo. Số lạ, đầu số ở quê cũ.
#goi|Cuộc gọi
Dì May|Phải {ten} ở phòng 104 hồi đó không? Dì May nè. Dì té ngoài sân, giờ đi phải chống gậy.
Dì May|Dì không có con. Con về coi hẻm giùm Dì được không?
Bạn|Sao Dì lại gọi con?
Dì May|Hồi sáu tuổi, con đi gõ cửa từng phòng nhắc người ta khoá nước. Dì nhớ hoài.
#mua|Về lại Hẻm 123
|Sáng hôm sau bạn xách vali về. Trời mưa. Cổng hẻm vẫn mở, đúng như Dì hứa.
|Hai bên đã mọc lên nhà cao tầng. Giữa hẻm còn đúng một dãy trọ một tầng, bốn phòng, mái tôn vá chằng vá đụp.
#nguoi|Những người còn ở lại
|Phòng 101 là chú Bảy, thợ khoá, ở đây từ hồi Dì May còn trẻ. Phòng 102 là Hân và Duy, đang để dành tiền cưới.
Chú Bảy Khoá|Phòng nào chú cũng giữ một chìa dự phòng. Giữ giùm thôi nghen.
Hân|Người khác dọn đi hết rồi. Tụi em ở lại vì ở đây ai cũng biết tên nhau.
#dot|Phòng 104
|Phòng cũ của bạn bỏ trống, nước dột xuống cái xô giữa nhà. Phòng 103 bên cạnh cũng chưa ai thuê.
|Trên khung cửa còn sáu vạch bút chì. Mỗi năm sinh nhật, má gạch một vạch đo bạn cao tới đâu.
|Bạn đứng thử vào. Vạch cao nhất giờ chỉ tới ngang bụng.
#chiakhoa|Chùm chìa khoá
Dì May|Dì giao chìa cho con. Tiền thuê con giữ mà sửa nhà, xây thêm. Dì chỉ xin một điều: đừng để ai ở đây phải dọn đi vì hết chỗ.
|Bạn nhận chùm chìa khoá. Ngoài cổng có chiếc xe đen đậu nãy giờ. Người trong xe hạ kính, chụp hình cả dãy trọ, rồi chạy đi.
Bạn|Ai vậy Dì?
Dì May|Dì không biết. Mà tuần này là lần thứ ba rồi.
#nguoi|Việc của bạn
|Từ hôm nay, dãy trọ này là của bạn trông coi.
Bạn|Con đặt tên chỗ mình là {tro} nha Dì.
Dì May|Nghe được đó. {ten} đặt là Dì ưng.`;
export const INTRO: Page[] = T.split('\n#').map((b) => { const [h, ...L] = b.split('\n'), [art, n] = h.split('|'); return { art, n, l: L.map((x) => { const i = x.indexOf('|'); return [x.slice(0, i), x.slice(i + 1)] as [string, string]; }) }; });
/** Việc phải làm, hiện ở trang cuối */
export const AIM = ['Cho thuê phòng, thu tiền, sửa dãy trọ cũ.', 'Xây {tro} cao dần, để ai cũng có chỗ ở.', 'Tìm ra ai đang muốn mua hẻm và giữ lấy nơi này.'];
