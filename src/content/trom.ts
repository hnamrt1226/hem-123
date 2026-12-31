/** 15 món hay mất. gia là giá trị món đồ để tính phần hỗ trợ, ly là các nguyên do có thể */
export interface Trom { id: string; nhom: 'nho' | 'gia' | 'xe'; n: string; sat: number; gia: number; ly: string[]; say: string }
export const TROM: Trom[] = `dep|nho|đôi dép|2|60|nham,meo,quen,trom|Dép em để trước cửa, giờ còn một chiếc. Ai lấy một chiếc làm gì vậy trời?
non|nho|nón bảo hiểm|4|200|nham,quen,trom|Nón em treo trên xe, xuống thấy treo cái nón khác. Mà cái đó màu hồng.
phoi|nho|mớ đồ đang phơi|3|180|gio,nham,trom|Em phơi năm cái áo, giờ còn năm cái móc.
kienhang|nho|kiện hàng|4|250|shipper,nham,nguoinha,trom|Shipper nói giao rồi, chụp hình luôn. Mà em có thấy gì đâu.
xedap|gia|chiếc xe đạp|7|1500|nguoinha,quen,trom|Xe đạp em dựng ngay chỗ này. Giờ chỉ còn cái chỗ này.
dienthoai|gia|cái điện thoại|6|4000|quen,nguoinha,trom|Em để điện thoại ở bàn ngoài sân có hai phút. Gọi vô thì tắt máy rồi.
laptop|gia|cái laptop|8|9000|nguoinha,quen,trom|Laptop em mất rồi. Bài làm ba tháng nằm trong đó.
quay|gia|tiền bán hàng|5|800|quen,nguoinha,trom|Hộp tiền ngoài quầy nhẹ hều. Em phụ bán có một buổi mà mất tiền người ta.
xemay|xe|chiếc xe máy|15|15000|trom|Xe em mất rồi. Sáng xuống chỉ còn vệt nhớt dưới đất.
cay|nho|chậu cây quý|4|500|gio,nham,trom|Chậu cây em chăm hai năm, tối qua còn đứng đây mà.
dungcu|gia|bộ đồ nghề|6|1800|nham,quen,trom|Bộ đồ nghề của em đâu mất rồi, mai em lấy gì đi làm?
hang|gia|thùng hàng bán online|6|1200|shipper,nham,trom|Thùng hàng em gói sẵn chờ giao, giờ thiếu nguyên một thùng.
maychoi|nho|máy chơi game cầm tay|4|900|nguoinha,quen,nham,trom|Máy chơi game của em biến mất, đang đánh tới màn cuối.
vi|nho|cái ví để quên ở sân|4|500|quen,nham,trom|Em ngồi ngoài sân đứng lên là quên cái ví. Quay lại thì trống trơn.
gas|gia|bình gas của quầy|5|700|shipper,nham,trom|Bình gas ngoài quầy đâu mất, đang chiên dở mẻ trứng.`.split('\n').map((l) => { const [id, nhom, n, sat, gia, ly, say] = l.split('|'); return { id, nhom: nhom as Trom['nhom'], n, sat: +sat, gia: +gia * 1000, ly: ly.split(','), say }; });
export const NGUYEN: Record<string, string> = { nham: 'Thì ra phòng bên cầm nhầm, tưởng của mình.', quen: 'Thì ra để quên ở kệ dưới cầu thang.', shipper: 'Shipper giao nhầm qua nhà số 132, người ta giữ giùm.', nguoinha: 'Thì ra người nhà cầm đi mà quên nói.', meo: 'Thủ phạm là con mèo, tha về gầm xe nằm ngủ.', gio: 'Gió thổi bay qua mái nhà bên, còn mắc trên dây điện.' };
