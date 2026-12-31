/** Lời chào của người tới hỏi thuê, và mùa của hàng thời vụ (tháng dương lịch). Thiếu lời chào thì test sẽ báo. */
export const SEASON: Record<string, number[]> = { hoatet: [1, 2], banhmut: [1, 2], longden: [8, 9], noelx: [11, 12], kemxe: [3, 4, 5, 6], duahau: [4, 5, 6, 7], aomua: [6, 7, 8, 9, 10], khoailang: [10, 11, 12, 1] };
export const SHOPSAY: Record<string, string> = Object.fromEntries(`banhmi|Bánh mì tui giòn tới mức phòng 101 nghe được tiếng cắn.
xoi|Xôi bán từ năm giờ, chín giờ là tui về ngủ. Không ồn ai hết.
nuocmia|Máy ép của tui kêu như xe tăng, mà nước ngọt lắm.
cavien|Cá viên chiên, nước chấm nhà làm, con nít xếp hàng.
banhtrang|Tui trộn bằng cả hai tay và một trái tim.
tratac|Một ly trà tắc giải được mọi cuộc cãi nhau.
cafe|Ai uống cà phê tui là khỏi cần báo thức.
traicay|Trái nào không ngọt, tui ăn trước mặt khách luôn.
chuoinuong|Chuối nướng than, mùi bay tới đâu khách theo tới đó.
hutieu|Tui gõ hai thanh tre, cả hẻm biết là có hủ tiếu.
goicuon|Gỏi cuốn, không khói, không ồn, chỉ có bát nước chấm là nhiều chuyện.
bapxao|Bắp xào bơ tỏi. Thơm vầy mà ai nỡ từ chối.
trungnuong|Trứng nướng chín trong hai phút, khách kể chuyện mười phút.
sinhto|Máy xay của tui có tắt tiếng được… một chút.
chedau|Chè mười hai loại. Dì May chắc biết loại thứ mười ba.
bunrieu|Bún riêu buổi sáng, mười giờ là sạch nồi.
banhcuon|Bánh cuốn tráng tại chỗ, hơi nước bay như trong phim.
takoyaki|Bánh bạch tuộc tròn vo, tui lật nhanh hơn chớp mắt.
suachua|Sữa chua nếp cẩm. Người ăn kiêng ăn hai hũ.
nuocep|Nước ép rau. Uống xong ai cũng nói tốt, chưa ai nói ngon.
sachcu|Sách cũ, cho đọc thử miễn phí tới trang cuối.
dochoi|Đồ chơi bong bóng, chỉ sợ con nít nằm lăn ra đất đòi mua.
caycanh|Cây nhỏ, khó chết. Tui bảo hành ba lần quên tưới.
phukien|Ốp lưng, dây sạc, và lời khuyên miễn phí.
vaquan|Vá quần, lên lai, thay dây kéo. Chờ mười phút là xong.
khoa|Làm chìa khoá. Dân ở trọ quên chìa nhiều lắm, tui biết.
hoatet|Tui bán hoa Tết thôi, hết Tết là dọn sạch, chỉ để lại cánh hoa.
banhmut|Mứt gừng, mứt dừa, cho nếm tới khi chịu mua.
longden|Lồng đèn trung thu. Có cái chạy pin, có cái chạy bằng nến và niềm tin.
noelx|Đồ Giáng sinh. Tuyết giả, ấm thiệt.
kemxe|Xe kem mùa nóng. Tui có bài nhạc, nghe hơi nhiều sẽ thuộc.
duahau|Dưa hấu nguyên xe tải. Gõ bộp bộp là biết ngọt.
aomua|Áo mưa mùa mưa. Trời càng xấu tui càng vui, xin lỗi trước.
khoailang|Khoai lang nướng, cầm là ấm tay.
comtam|Khói sườn nướng của tui là bảng hiệu tốt nhất.
bunbo|Nồi nước lèo của tui lớn tuổi hơn con trai tui.
pho|Phở năm giờ sáng. Ai thức đêm về cũng ghé.
trasua|Tiệm nhỏ, trân châu lớn.
taphoa|Thiếu gì cứ chạy xuống, có khi tui bán cả thứ con chưa biết là cần.
tienloi|Mở suốt đêm. Mười hai giờ khuya vẫn mua được cây viết.
nail|Tiệm nail nhẹ nhàng, chỉ có chuyện phiếm là hơi dày.
toc|Cắt tóc kèm tư vấn tình cảm, không tính thêm tiền.
giatui|Cả nhà mang đồ xuống là xong, khỏi canh nắng.
suaxe|Ồn thì có ồn, mà xe hư là có người cứu liền.
photo|Mùa thi là tui thành người nổi tiếng nhất hẻm.
hoa|Tiệm hoa thơm cả hành lang, không ai than mùi này đâu.
banh|Bốn giờ sáng tui nướng bánh. Ai ngủ được trong mùi đó tui chịu.
petshop|Mèo Cam đã qua xem mặt bằng rồi, nó gật.
dienthoai|Dán màn hình không bọt. Có bọt tui ăn cái màn hình.
quanao|Đồ đẹp giá mềm, có gương nói thật và gương nói dối.
andem|Khách ăn đêm nói hơi lớn, tui sẽ nhắc. Nhắc nhiều lần.
nhathuoc|Có tiệm thuốc dưới nhà thì nửa đêm khỏi hoảng.
matkinh|Đo mắt miễn phí. Coi chừng thấy rõ bụi trong phòng.
spa|Gội đầu dưỡng sinh. Khách hay ngủ quên, tui để ngủ luôn.
netcafe|Phòng máy hai mươi dàn. La hét tui đã cách âm… một nửa.
lau|Quán lẩu, đông là vui, vui là ồn, nói trước cho rõ.
chay|Quán chay, yên tĩnh, mùi nấm nhẹ thôi.
tranhve|Lớp vẽ cho người mới. Ai cũng vẽ mèo, không ai giống mèo.
vanphongpham|Bút thử bao nhiêu cũng được, miễn đừng vẽ lên tường.`.split('\n').map((l) => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1)]; }));
/** id|tên|ngành|màu|giá k|lời chào */
export const ADS = `toc|Tóc Anh Tẹo|làm đẹp|P|1300|Tóc trên biển là tóc thật của ảnh, hồi còn nhiều.
com|Cơm Nhà Bếp Trưởng|ăn uống|r|1100|Biển có hình đĩa cơm to bằng cái xe. Ai đi qua cũng đói.
ngoaingu|Ngoại ngữ Hé Lô|giáo dục|b|1500|Chữ trên biển đã kiểm tra chính tả ba lần. Sai lần thứ tư.
gym|Gym Bắp Chuối|thể thao|k|1450|Người mẫu trên biển là trái chuối có cơ bắp.
dt|Điện thoại Hai Sim|công nghệ|c|1700|Tụi em cần chỗ sáng để thấy rõ chữ “giảm giá”.
nha|Nha khoa Cười Đi|sức khoẻ|W|1800|Hàm răng trên biển dài hai mét, ban đêm hơi đáng sợ.
giat|Giặt là Thơm Phức|dịch vụ|t|1000|Biển trắng tinh. Dơ là tụi em mang về giặt.
tra|Trà sữa Mây Lười|ăn uống|p|1550|Linh vật là cục mây đang ngủ, treo lên thấy buồn ngủ liền.
xe|Xe điện Vọt|xe cộ|l|2000|Xe chạy êm nên biển phải nói to giùm.
phim|Rạp Bắp Bơ|giải trí|y|1750|Mỗi tháng đổi hình phim mới, tháng này phim ma.
banhkeo|Kẹo Dẻo Dai|ăn uống|p|1200|Kẹo nhai từ đầu hẻm tới cuối hẻm chưa hết.
nuocngot|Nước Ngọt Sủi Bọt|ăn uống|r|1900|Hãng lớn, trả tiền đúng ngày, đòi biển thật to.
migoi|Mì Gói Một Giờ Sáng|ăn uống|o|1650|Khách hàng của tụi em đang ở ngay trong nhà mình đó.
caphe|Cà phê Thức Trắng|ăn uống|n|1400|Biển ghi: “Ngủ đi rồi mai uống”.
vetinh|Internet Nhanh Như Chớp|công nghệ|b|1850|Mạng nhanh, chỉ có thợ lắp là tới chậm.
app|App Giao Hàng Tới Liền|công nghệ|l|2100|Tụi em hứa “tới liền”, còn liền là bao lâu thì tuỳ hẻm.
nganhang|Ngân hàng Heo Đất|tài chính|t|2300|Con heo trên biển to, bụng còn trống, ý nghĩa vậy thôi.
baohiem|Bảo hiểm Lo Xa|tài chính|b|1950|Tụi em đã mua bảo hiểm cho chính cái biển này.
noithat|Nội thất Vừa Khít|nhà cửa|n|1600|Sofa trong hình bỏ vừa phòng trọ, đã đo.
son|Sơn Không Tróc|nhà cửa|c|1500|Tụi em sơn luôn mảng tường sau biển, khỏi tính tiền.
nem|Nệm Ngủ Quên|nhà cửa|v|1700|Đèn biển xin tắt sớm, chớ bán nệm mà làm người ta mất ngủ.
thuoc|Nhà thuốc Khoẻ Re|sức khoẻ|l|1350|Biển xanh, chữ trắng, không có hình viên thuốc biết cười.
mat|Mắt kính Thấy Rồi|sức khoẻ|c|1300|Chữ trên biển cố tình hơi mờ. Ai thấy mờ thì ghé.
yoga|Yoga Từ Từ|thể thao|m|1150|Người trên biển đang gập người. Từ từ rồi sẽ thẳng.
bongda|Sân bóng Hết Hơi|thể thao|g|1250|Thuê sân một tiếng, chạy mười phút, thở năm chục phút.
trungtam|Toán Cô Hiền|giáo dục|y|1200|Cô tên Hiền. Chỉ tên thôi.
daylai|Dạy lái xe Bình Tĩnh|xe cộ|r|1450|Học viên tụi em đã đậu. Đậu vô lề.
dulich|Du lịch Đi Đại|giải trí|b|1800|Hình biển xanh cát trắng, treo ở đây ai kẹt xe cũng muốn nghỉ việc.
karaoke|Karaoke Lạc Tông|giải trí|v|1650|Đèn biển nhiều màu, xin phép sáng tới khuya được không?
thucung|Spa Thú Cưng Lông Xù|dịch vụ|o|1100|Mẫu ảnh là Mèo Cam. Cát-xê hai hộp pate.
chuyennha|Chuyển nhà Nhẹ Tênh|dịch vụ|k|1250|Treo ở nhà trọ là đúng khách nhất, nói nhỏ vậy thôi.
cuoi|Áo cưới Gật Đầu|làm đẹp|P|1750|Tháng nào đẹp ngày là biển này có người đứng ngắm lâu lắm.`;
export const ADSAY: Record<string, string> = Object.fromEntries(ADS.split('\n').map((l) => [l.split('|')[0], l.split('|')[5]]));
