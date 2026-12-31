/** Biển quảng cáo: 5 cấp chỗ treo và 36 đối tác, chia 10/10/6/5/5. */
export interface Partner { id: string; n: string; ten: string; lv: number; nhay: boolean; col: string; sat: number; g: string; say: string; perk: string }
/** id|tên trên biển|tên gọi|cấp|nhạy cảm|màu|hài lòng|nhóm|khẩu hiệu|quyền lợi hoặc điều phiền */
const T = `vay|TIỀN ĐÂU RA|Vay tiền online Tiền Đâu Ra|1|1|Y|-4|vay|Không cần gặp mặt, gặp nhau lúc đòi.|Người lạ hay ghé hỏi vay
hamcau|ANH THÔNG|Hút hầm cầu Anh Thông|1|1|G|-3|hamcau|Gọi là thông, không thông không về.|Bớt 20% tiền thông nghẹt
senoi|SEN ƠI|Tìm chó mèo Sen Ơi|1||C|1|thu|Lạc chủ chứ chưa chắc lạc đường.|Người nuôi thú cưng thích
comma|CƠM MÁ LA|Cơm bình dân Má La|1||R|2|com|Ăn đi rồi tính.|Cả nhà trọ được giảm 10% tiền cơm
giat|SẠCH NỢ|Giặt ủi Sạch Nợ|1||c|2|giat|Quần áo sạch, chuyện đời tính sau.|Cả nhà trọ được giảm 15% giặt ủi
suaxe|CỨU NET|Sửa xe Cứu Net|1||B|1|xe|Xe hết chạy, người hết tiền.|Người có xe được vá xe rẻ
chuyen|CHẠY NGAY ĐI|Chuyển trọ Chạy Ngay Đi|1||C|-2|doitro|Chuyển nhà trong ngày, chủ trọ không hay.|Khách đang buồn dễ nghĩ tới chuyện dọn đi
angiac|AN GIẤC|Trại hòm An Giấc|1|1|D|-5|tang|Khách hàng chưa từng quay lại phàn nàn.|Sáng mở cửa sổ hơi rén
dietgian|BIỆT ĐỘI 6 CHÂN|Diệt gián Biệt Đội 6 Chân|1|1|g|-4|gian|Nhà bạn có thể đang đông hơn bạn nghĩ.|Bớt 20% tiền diệt gián, chuột
banhmi|KẸP GÌ CŨNG ĐƯỢC|Bánh mì Kẹp Gì Cũng Được|1||Y|1|banhmi|Trừ kẹp người yêu cũ.|Bữa sáng rẻ hơn chút
gym|MÚI ĐÂU|Gym Múi Đâu|2||D|1|gym|Đóng tiền hôm nay, tập từ thứ Hai.|Cho cư dân vé tập, dân thể thao thích
karaoke|HÁT RỒI VỀ|Karaoke Hát Rồi Về|2||v|-2|karaoke|Không hay bằng người yêu cũ nhưng hát được.|Có người về khuya còn hát tiếp
trasua|ĐƯỜNG AI NẤY UỐNG|Trà sữa Đường Ai Nấy Uống|2||P|2|trasua|100% đường, 0% hy vọng quay lại.|Người trẻ thích
banlinh|BẢN LĨNH|Phòng khám Bản Lĩnh|2|1|B|-5|phongkham|Chuyện khó nói, để bảng chúng tôi nói.|Đi ngang ai cũng nhìn chỗ khác
nhanghi|TRƯA NAY RẢNH|Nhà nghỉ Trưa Nay Rảnh|2|1|p|-5|nhanghi|Phòng máy lạnh, tính tiền theo giờ.|Có khách vô hỏi nhầm
cuoi|CHỐT ĐƠN|Cưới hỏi Chốt Đơn|2||p|1|cuoi|Một lần chốt, trả góp cả đời.|Cặp đôi thích, người mới chia tay né
quamon|QUA MÔN|Luyện thi Qua Môn|2||B|2|hoc|Học hôm nay, khỏi học lại ngày mai.|Sinh viên thích
lyhon|AI VỀ NHÀ NẤY|Tư vấn ly hôn Ai Về Nhà Nấy|2||q|-3|lyhon|Ngày cưới có đôi, ngày về có luật sư.|Các cặp đôi khó chịu
thucung|BỐN CHÂN MỘT NỢ|Thú cưng Bốn Chân Một Nợ|2||C|2|thu|Sen đi làm, boss đi spa.|Nhà nuôi thú cưng được ưu đãi
datoi|ĐẤT ƠI|Môi giới Đất Ơi|2||R|-2|nha|Lương tám triệu, sở hữu nhà ba tỷ.|Người đang để dành tiền thấy chạnh lòng
nhakhoa|RĂNG XINH|Nha khoa Răng Xinh|3||W|1|nhakhoa|Cười trước đi, tính tiền sau.|Khám răng miễn phí một lần
sieuthi|ĐỦ THỨ|Siêu thị mini Đủ Thứ|3||G|3|sieuthi|Cái gì cũng có, trừ chỗ gửi xe.|Cả nhà trọ mua đồ tiện hơn
cafe|TỈNH ĐI|Cà phê Tỉnh Đi|3||n|2|cafe|Uống xong nhớ hết nợ nần.|Dân văn phòng, làm đêm thích
haohao|HẢO HẢO HỌC|Tiếng Trung Hảo Hảo Học|3||R|1|hoc|Học ba tháng, gọi món không cần chỉ.|Sinh viên được học thử
manhnho|MÀN ẢNH NHỎ|Rạp phim Màn Ảnh Nhỏ|3||v|2|phim|Phim hay ngồi trước, phim dở ngồi gần cửa.|Mỗi tháng có vài vé cho cư dân
bengoan|BÉ NGOAN|Mẹ và bé Bé Ngoan|3||c|2|be|Bé ngoan có quà, mẹ ngoan có giảm giá.|Nhà có con nhỏ thích
mobeauty|MƠ BEAUTY|Mỹ phẩm Mơ Beauty|4||P|1|mypham|Dậy trễ vẫn đẹp, đó mới là mơ.|Có quà mẫu thử cho cư dân
gagion|GÀ GIÒN|Gà rán Gà Giòn|4||R|2|garan|Giòn tới mức phòng bên nghe được.|Thơm quá, khó ăn kiêng
songmanh|SÓNG MẠNH|Nhà mạng Sóng Mạnh|4||B|3|mang|Vạch đầy như tình cảm ban đầu.|Giảm 300.000 đ tiền mạng mỗi tháng
nhanhtay|NHANH TAY|Điện máy Nhanh Tay|4||Y|3|dienmay|Giảm giá thật, nhanh tay cũng thật.|Bớt 15% tiền sửa máy lạnh, quạt, điện
doichua|ĐÓI CHƯA|Đặt đồ ăn Đói Chưa|4||G|3|doan|Câu hỏi khó nhất trong ngày, có đáp án rồi.|Mã giảm giá cho cả nhà trọ
vuonxa|VƯƠN XA|Hãng xe Vươn Xa|5||D|0|oto|Đi xa hơn cả kế hoạch trả góp.|Bảng đẹp, không phiền ai
novi|NOVI|Điện tử Novi|5||K|2|dientu|Mỗi năm một đời, đời nào cũng mới.|Dân công nghệ thích
mayviet|MÂY VIỆT|Hàng không Mây Việt|5||c|2|maybay|Bay về nhà, nhanh hơn nỗi nhớ.|Người xa quê được mã giảm vé Tết
vietmart|VIETMART|Bán lẻ Vietmart|5||R|4|banle|Đi mua chai nước mắm, về một xe đồ.|Cả nhà trọ được thẻ giảm giá
anhkim|ÁNH KIM|Trang sức Ánh Kim|5||Y|0|trangsuc|Lấp lánh vừa đủ, trả góp vừa vừa.|Cặp đôi hay đứng ngắm`;
export const PARTNER: Partner[] = T.split('\n').map((l) => { const [id, ten, n, lv, nh, col, sat, g, say, perk] = l.split('|'); return { id, n, ten, lv: +lv, nhay: !!nh, col, sat: +sat, g, say, perk }; });
/** Biển của Dì Sáu bên kia đường, chỉ có qua chuyện riêng */
export const DISAU: Partner = { id: 'disau', n: 'Nhà trọ Dì Sáu', ten: 'NHÀ TRỌ DÌ SÁU', lv: 1, nhay: false, col: 'm', sat: 0, g: 'disau', say: 'Rẻ hơn bên này 300 ngàn, qua đường là tới.', perk: 'Khách hỏi phòng ít hơn' };
/** Đối tác của bản trước, giữ tên để hợp đồng cũ chạy tới hết hạn */
const CU: Record<string, string> = Object.fromEntries('toc:Tóc Anh Tẹo|com:Cơm Nhà Bếp Trưởng|ngoaingu:Ngoại ngữ Hé Lô|dt:Điện thoại Hai Sim|nha:Nha khoa Cười Đi|tra:Trà sữa Mây Lười|xe:Xe điện Vọt|phim:Rạp Bắp Bơ|banhkeo:Kẹo Dẻo Dai|nuocngot:Nước Ngọt Sủi Bọt|migoi:Mì Gói Một Giờ Sáng|caphe:Cà phê Thức Trắng|vetinh:Internet Nhanh Như Chớp|app:App Giao Hàng Tới Liền|nganhang:Ngân hàng Heo Đất|baohiem:Bảo hiểm Lo Xa|noithat:Nội thất Vừa Khít|son:Sơn Không Tróc|nem:Nệm Ngủ Quên|thuoc:Nhà thuốc Khoẻ Re|mat:Mắt kính Thấy Rồi|yoga:Yoga Từ Từ|bongda:Sân bóng Hết Hơi|trungtam:Toán Cô Hiền|daylai:Dạy lái xe Bình Tĩnh|dulich:Du lịch Đi Đại|chuyennha:Chuyển nhà Nhẹ Tênh'.split('|').map((x) => x.split(':')));
const M = Object.fromEntries([...PARTNER, DISAU].map((p) => [p.id, p]));
export const partnerOf = (id: string): Partner => M[id] ?? { id, n: CU[id] ?? 'Biển cũ', ten: (CU[id] ?? 'Biển cũ').toUpperCase(), lv: 2, nhay: false, col: 'B', sat: 0, g: 'cu', say: '', perk: '' };
/** Năm cấp chỗ treo: khoảng giá một tháng, khoảng giá riêng cho quảng cáo nhạy cảm, độ sáng ban đêm */
export const BIENLV = [
  { n: 'Bạt vỉa hè', lo: 150e3, hi: 600e3, nlo: 800e3, nhi: 1200e3, sang: 0, d: 'Tấm bạt buộc dây trước cổng, hơi nhăn, hơi xéo.' },
  { n: 'Khung sắt', lo: 450e3, hi: 1500e3, nlo: 1500e3, nhi: 2500e3, sang: 0, d: 'Khung chắc, bảng phẳng, nhìn từ đầu hẻm là thấy.' },
  { n: 'Hộp đèn', lo: 1000e3, hi: 3000e3, nlo: 1500e3, nhi: 3000e3, sang: 1, d: 'Sáng đều ban đêm, hắt nhẹ vô phòng tầng trệt.' },
  { n: 'Màn LED lớn', lo: 2500e3, hi: 7000e3, nlo: 2500e3, nhi: 5000e3, sang: 3, d: 'Hình chạy, đèn đổi màu. Phòng gần đó có thể chói.' },
  { n: 'Màn hình cao cấp', lo: 5000e3, hi: 15000e3, nlo: 5000e3, nhi: 9000e3, sang: 1, d: 'Gắn vách nhà, chuyển hình êm, ít chói.' },
];
