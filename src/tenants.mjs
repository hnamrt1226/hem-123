// Persist seed, batch and resulting applicants. Values in VND, per household.
const words=s=>s.split('|')
const names=words('Hân|Trí|Phúc|Hồng|Tài|Quyên|Đạt|Linh|Bích|Nga|Huy|Duy|Hải|Loan|Minh|Ngân|Sương|Thảo|Quốc|Nhi|Long|Lộc|Kim|Khánh|Trang|Khang|Vân|Thi|Thanh|An|Đức|Uyên|Bình|Hà|Tâm|Sơn|Dương|Tuấn|Trâm|Thư')
const jobs=words('sinh viên năm cuối|thợ làm bánh|nhân viên kho|kỹ thuật viên âm thanh|điều dưỡng|bán hàng online|nhân viên lưu trữ|tài xế công nghệ|thợ may|lập trình viên|nhân viên quán ăn|giáo viên dạy kèm|học viên nghề tóc|nhân viên rạp phim|thợ sửa xe|biên tập video|nhân viên văn phòng|pha chế|thợ chụp ảnh|kế toán|thợ điện lạnh|nhân viên bảo vệ|nhân viên siêu thị|phụ bếp')
const needs=[
 ['dry','Phòng có dột không ạ? Đợt trước em phơi luôn cả giấy tờ.'],
 ['net','Cho em thử gọi video ở góc trong cùng được không?'],
 ['quiet','Bức tường này bên kia là phòng ngủ hay chỗ để máy giặt vậy?'],
 ['parking','Xe về sau cùng có phải dậy sớm dắt cho cả xóm ra không?'],
 ['loft','Em có sáu thùng đồ. Mẹ em nói đem lên từ từ, tức là còn nữa.'],
 ['ac','Máy lạnh có sẵn hay mình chỉ có cái lỗ chờ thôi ạ?'],
 ['light','Chỗ này buổi sáng có nắng không? Em nuôi húng quế.'],
 ['laundry','Mưa ba ngày thì ở đây mọi người phơi đồ ở đâu?']]
const types=words('ở một mình|hai bạn ở ghép|hai anh em|cặp đôi|ba bạn ở ghép|hai chị em')
const habits=words('hay nấu khuya|nhận hàng hộ hàng xóm|thích trồng rau|rủ bạn xem bóng đá|hay quên lấy đồ phơi|giặt đồ lúc sáng sớm|đeo tai nghe cả ngày|mê hát nhưng ngại hàng xóm|hay cho mượn đồ nghề|tập thể dục ngoài sân|mua đồ theo thùng|thường về quê cuối tuần')
const goals=words('dành tiền mua xe|chờ bàn giao căn hộ|thi lấy chứng chỉ|mở tiệm nhỏ|chuyển về gần nhà|tìm phòng lâu dài|trả góp laptop|đón người thân lên ở')
export function applicants(seed,batch,count=4){
 if(!Number.isInteger(count)||count<1||count>40)throw Error('count 1..40')
 let x=(seed+Math.imul(batch,2654435761))>>>0
 function roll(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
 const pick=a=>a[roll(a.length)],pool=[...names],looks=Array.from({length:112},(_,i)=>i)
 return Array.from({length:count},(_,i)=>{
 const group=pick([0,0,0,0,1,1,2,3,4,5]),size=[1,2,2,2,3,2][group],bikes=roll(size+1)
 const [need,line]=pick(needs.filter(([k])=>k!=='parking'||bikes))
 return {id:seed+'-'+batch+'-'+i,name:pool.splice(roll(pool.length),1)[0],look:looks.splice(roll(looks.length),1)[0],job:pick(jobs),household:types[group],size,bikes,need,line,budget:(17+roll(16)+4*(size-1))*100000,months:pick([3,6,9,12]),hidden:{habit:pick(habits),goal:pick(goals),buffer:roll(4),temper:pick(words('nói thẳng|ngại va chạm|thích bàn bạc|hay pha trò')),payday:pick([1,5,10,15,25])}}
 })
}
