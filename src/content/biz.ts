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
