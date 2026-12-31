import fs from 'node:fs'
import {crc32,deflateSync} from 'node:zlib'
const root='public/hem47/', assets=[], data={}, u=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(id,...a){let b=Buffer.concat([Buffer.from(id),...a]);return Buffer.concat([u(b.length-4),b,u(crc32(b))])}
function png({w,h,b}){let raw=Buffer.alloc(h*(4*w+1));for(let y=0;y<h;y++)b.copy(raw,y*(4*w+1)+1,y*w*4,(y+1)*w*4)
return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',u(w),u(h),Buffer.from([8,6,0,0,0])),chunk('IDAT',deflateSync(raw)),chunk('IEND')])}
let img, I='32263c',W='fff5d9',Y='ffc15d',R='db5650',G='409986',B='4485a4',D='234258',A='a65b48',C='ed9961',L='ffdb99'
function start(w=32,h=48){img={w,h,b:Buffer.alloc(w*h*4)}}
function r(x,y,w,h,c=I){let k=parseInt(c+'ff',16);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||j<0||i>=img.w||j>=img.h)throw Error([i,j,img.w,img.h]);img.b.writeUInt32BE(k,(j*img.w+i)*4)}}
function box(x,y,w,h,c,d=I){r(x,y,w,h,d);r(x+1,y+1,w-2,h-2,c)}
function round(x,y,w,h,c,d=I){r(x+2,y,w-4,h,d);r(x,y+2,w,h-4,d);r(x+1,y+1,w-2,h-2,d);r(x+2,y+1,w-4,h-2,c);r(x+1,y+2,w-2,h-4,c)}
function line(x,y,a,b,c=I,t=1){let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let j=0;j<=n;j++)r(Math.round(x+(a-x)*j/n),Math.round(y+(b-y)*j/n),t,t,c)}
function put(p,x,y,scale=1){for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){let n=p.b.readUInt32BE((j*p.w+i)*4);if(n&255)r(x+i*scale,y+j*scale,scale,scale,(n>>>8).toString(16).padStart(6,'0'))}}
function save(slot,key,label,extra={}){let id=slot+'/'+key,file=id+'.png';if(data[id])throw Error(id);fs.mkdirSync(root+slot,{recursive:true});fs.writeFileSync(root+file,png(img));assets.push({id,slot,key,label,file,w:img.w,h:img.h,...extra});data[id]=img}
const skin=['ffdeb4 ca825b','ffc795 c87954','efa36e b76049','d18758 8f4c41','ab6547 723745','84483d 522e38']
const dyes=['332c41 57485f','673d40 9f5650','9a5444 cf8059','99909b ccc2ba','475470 7287aa','9e546b e7868a']
const tones=['eb5d55 a5374b','418c8c 255d70','ffbe51 dc7440','92aad8 59639e','f99bb0 bd5475','fff3d4 c9a292','48506d 313044','8fac60 487359']
function char(slot,k,label,fn,frames=[0]){for(let f of frames){start();fn(f);save('actor/'+slot,k+(f?'_'+f:''),label,{base:k,frame:f,anchor:[16,46]})}}
const walk=[0,1,2,3]
skin.forEach((s,i)=>{let [a,b]=s.split(' ')
char('skin','s'+i,'Da '+(i+1),f=>{
 for(let j=0;j<2;j++){let dy=j?(f===1?2:0):(f===3?2:0),x=10+7*j;box(x,33-dy,6,12,a);r(x+1,34-dy,1,10,b)}
 for(let j of [6,21]){box(j,26,5,10,a);r(j+1,33,1,2,b)}
 round(9,22,14,14,a);r(14,20,4,5,b);round(6,12,20,7,b);round(8,7,16,16,a);r(10,20,2,1,b);r(12,21,9,1,b)
},walk)})
let faces=['Bình thản','Cười tít','Ngái ngủ','Ngạc nhiên','Cáu','Hớn hở','Chớp mắt','Buồn','Nháy mắt','Đỏ mặt','Mếu','Lạnh lùng']
faces.forEach((label,i)=>char('face','e'+i,label,()=>{
 for(let j=0;j<2;j++){let x=12+j*8
 if([1,5].includes(i)||i===8&&j){r(x-1,16,4,1);r(x,15,2,1)}
 else if([2,6,11].includes(i))r(x-1,16,4,1)
 else{r(x,14,2,3);r(x,14,1,1,W)}
 if([4,7,10].includes(i))line(x-1,12+(j^(i===4)?0:1),x+2,12+(j^(i===4)?1:0))
 r(x-1,17,3,1,'ed816a');if(i===10)r(x,17,1,3,'8cd3e2')
 }
 if(i===3||i===5)box(15,18,4,3,'fa8480')
 else{r(16,19,2,1,'793841');if([1,8,9].includes(i)){r(15,18,1,1);r(18,18,1,1)}if([7,10].includes(i))r(15,20,4,1)}
 if(i===9)for(let x of [10,12,20,22])line(x,18,x+1,17,'d55959')
}))
let styles=['Tóc ngắn','Bob','Tóc dài','Cột cao','Hai búi','Tóc xoăn','Mái ngố','Đầu đinh','Búi thấp','Hai bím','Rẽ ngôi','Tóc layer']
dyes.forEach((s,d)=>styles.forEach((label,j)=>{
 let [a,b]=s.split(' '),k='h'+j+'c'+d,n=label+' · '+['đen','nâu','đồng','bạc','khói','hồng'][d]
 char('back',k,n,()=>{
 round(7,6,18,14,a)
 if([1,2,6,11].includes(j)){let h=[0,14,24,0,0,0,12,0,0,0,0,19][j];round(5,9,21,h,a);r(7,12,1,h-6,b);r(23,12,1,h-7,b)}
 if(j===3){round(3,4,9,19,a);r(4,18,4,8,a);r(4,7,1,9,b);box(7,5,5,4,R)}
 if(j===8)round(3,14,10,10,a)
 if(j===4||j===9)for(let x of [3,21]){round(x,2,8,9,a);r(x+2,3,3,1,b);if(j===9){for(let u=0;u<5;u++)round(x+1,9+u*4,6,7,a);r(x+2,29,4,2,R)}}
 })
 char('hair',k,n,()=>{
 let y=j===7?7:5;round(7,y,18,8,a);r(8,10,16,2,a)
 if(j!==7){r(7,10,3,6,a);r(23,10,2,5,a)}
 if([1,2,6].includes(j)){r(7,10,3,10,a);r(23,10,2,10,a)}
 if(j===6){r(9,10,15,3,a);r(18,12,1,1,b)}
 else if(j===5){for(let x=6;x<23;x+=4){round(x,4+x%3,6,7,a);r(x+2,6+x%3,2,1,b)}}
 else if(j===10){r(15,10,3,2,'bd7655');line(12,9,9,13,a,2);line(19,9,22,12,a,2)}
 else if(j!==7){line(17,8,12,12,a,2);line(14,9,10,12,a,2);r(20,11,2,2,a)}
 r(10,y+2,4,1,b);r(15,y+1,2,1,b);r(8,y+3,2,1,b)
 if(j===0)line(15,7,20,3,a,2);if(j===1)r(8,10,15,2,a);if(j===2)line(21,9,22,15,a,2);if(j===8)r(8,12,3,1,Y);if(j===9)r(9,11,5,2,a)
 if(j===11)r(9,11,4,1,Y)
 })
}))
const colors=['đỏ','xanh ngọc','vàng','xanh lam','hồng','kem','than','rêu']
tones.forEach((s,i)=>{let [a,b]=s.split(' ')
 ;['Áo thun','Sơ mi','Hoodie','Áo sọc','Áo khoác','Áo hoa','Áo bà ba','Áo đồng phục'].forEach((n,j)=>char('top','t'+j+'c'+i,n+' '+colors[i],()=>{
 let h=[5,5,9,5,9,5,9,6][j];for(let x of [6,20]){box(x,24,6,h,a);r(x+1,24+h-2,4,1,b)}
 box(9,23,14,12,a);r(10,25,1,9,b);r(21,26,1,8,b);r(10,33,12,1,b);r(14,23,4,2,b)
 if([1,6,7].includes(j)){r(16,25,1,8,b);for(let y of [26,29,32])r(16,y,1,1,I);if(j!==6){line(12,23,15,26,W);line(19,23,17,26,W);box(18,27,3,3,W,b)}}
 if(j===2){line(10,23,15,26,b,2);line(20,23,16,26,b,2);r(14,26,1,4,W);r(18,26,1,3,W);r(13,31,7,2,b)}
 if(j===3)for(let y=26;y<33;y+=3)r(11,y,10,1,W)
 if(j===4){r(14,24,4,10,W);r(13,25,1,9,b);r(18,25,1,9,b)}
 if(j===5)for(let [x,y] of [[12,27],[19,26],[16,31]]){r(x-1,y,3,1,W);r(x,y-1,1,3,W);r(x,y,1,1,R)}
 if(j===7)r(10,30,12,2,Y)
 }))
 ;['Quần dài','Quần lửng','Váy xếp ly','Quần ống rộng'].forEach((n,j)=>char('bottom','b'+j+'c'+i,n+' '+colors[i],f=>{
 box(9,33,14,5,a);r(10,34,12,1,b)
 if(j===2){box(8,35,16,6,a);r(9,35,14,3,a);for(let x=10;x<23;x+=3)r(x,36,1,4,b);return}
 for(let v=0;v<2;v++){let x=9+7*v,dy=f===(v?1:3)?2:0,h=j===1?4:9
 box(x,35-dy,7,h,a);r(x+1,35-dy,5,2,a);r(x+1,36-dy,1,h-2,b);if(j===3)box(x,39-dy,7,5,a)}
 },walk))
 ;['Giày','Dép'].forEach((n,j)=>char('shoes','q'+j+'c'+i,n+' '+colors[i],f=>{for(let v=0;v<2;v++){let x=9+7*v,dy=f===(v?1:3)?2:0;box(x,42+j-dy,8,5-j,a);r(x+1,45-dy,6,1,j?b:W);if(!j)r(x+3,43-dy,2,1,W)}},walk))
})
;['Kính tròn','Kính râm','Khẩu trang','Băng cá nhân','Râu mép','Tàn nhang','Má hồng'].forEach((n,j)=>char('detail','d'+j,n,()=>{
 if(j<2){for(let x of [10,18]){if(j)round(x,13,6,5,D);else{r(x,13,6,1);r(x,17,6,1);r(x,14,1,3);r(x+5,14,1,3)}}r(16,15,2,1)}
 if(j===2){line(8,15,14,20,W);line(24,15,18,20,W);box(11,17,11,5,'bde2de',D);r(13,19,7,1,W)}
 if(j===3)line(11,19,13,17,W,2)
 if(j===4)r(14,18,6,1)
 if(j===5)for(let x of [11,13,15,18,20,22])r(x,17+x%3%2,1,1,A)
 if(j===6)for(let x of [10,20])r(x,17,3,2,'ed8876')
}))
;['Nón lá','Nón kết','Mũ bảo hiểm','Nơ đỏ','Tai nghe','Kẹp hoa','Mũ len','Băng đô'].forEach((n,j)=>char('hat','m'+j,n,()=>{
 if(j===0){for(let i=0;i<10;i++){r(15-i*1- Math.floor(i/2),i,2+i*2+2*Math.floor(i/2),1,I);if(i>0)r(16-i-Math.floor(i/2),i,2*i+2*Math.floor(i/2),1,i%3?L:C)}r(1,10,30,1);line(15,2,11,9,W)}
 if(j===1||j===2||j===6){round(6,2,20,9,[0,R,G,0,0,0,'b787aa'][j]);r(10,4,5,1,W)
 if(j===1)box(14,8,16,3,R)
 if(j===2){r(7,7,18,2,W);box(5,9,4,8,G);box(23,9,4,8,G)}
 if(j===6){box(5,8,22,4,'eca3af');box(13,0,6,4,W)}}
 if(j===3){box(6,4,5,6,R);box(12,4,5,6,R);box(10,5,4,4,Y)}
 if(j===4){r(9,3,14,2);for(let x of [5,23]){r(x+1,6,2,10);box(x,12,4,7,B)}}
 if(j===5){r(7,8,7,3,W);r(9,6,3,7,W);r(9,8,3,3,Y)}
 if(j===7){r(7,7,18,2,R);r(10,7,2,1,W)}
}))
;['Túi đeo chéo','Thẻ nhân viên','Tạp dề','Túi vải','Máy ảnh','Khăn quàng','Cà vạt','Dây chuyền'].forEach((n,j)=>char('extra','a'+j,n,()=>{
 if(j===0||j===3){line(21,24,9,33,I,2);round(5,31,11,9,j?W:A);r(7,34,7,1,C);r(10,35,2,1,Y)}
 if([1,4,7].includes(j)){line(12,24,16,29,j===7?Y:D);line(20,24,16,29,j===7?Y:D);if(j!==7){box(13,28,7,6,j===1?W:D);if(j===1)r(14,29,5,1,B);else box(15,29,4,4,B)}}
 if(j===2){for(let x of [12,19])r(x,24,1,6,W);box(10,28,12,11,G);box(12,33,8,4,'7bbd96')}
 if(j===5){r(10,23,12,3,R);r(18,24,3,9,R);r(18,30,3,1,Y)}
 if(j===6){r(15,24,3,2,R);r(16,26,2,6,R)}
}))
;['Trà sữa','Túi đồ ăn','Điện thoại','Bưu kiện','Bó hoa','Ly cà phê','Sách','Vali kéo'].forEach((n,j)=>char('hand','p'+j,n,()=>{
 if(j===0||j===5){box(21,30,7,9,j?A:L);r(20,30,9,2,W);if(!j){line(25,30,27,26,R);r(22,36,5,2,D)}}
 if(j===1){round(20,32,9,11,'b7e1ce');box(22,30,5,4,W)}
 if(j===2){box(21,28,6,9,B);r(22,29,4,2,'99ebdb')}
 if(j===3){box(7,29,18,11,C);r(14,30,3,9,L);box(19,34,4,4,W)}
 if(j===4){r(23,29,2,9,G);for(let x of [20,24,27])round(x,24+x%3,5,6,x===24?Y:R);box(21,31,6,4,L)}
 if(j===6){box(19,29,9,11,G);r(21,31,5,1,W);r(21,37,6,2,W)}
 if(j===7){box(23,31,5,7,D);round(21,35,10,11,R);for(let x of [22,28])r(x,45,2,2)}
}))
// Room layers are cropped to the object's footprint, with center-bottom pivot.
const pos={wall:[96,91],floor:[96,112],window:[75,58],door:[170,94],cool:[122,22],light:[25,22],bed:[32,99],desk:[94,96],seat:[123,102],storage:[143,95],plant:[178,108],rug:[78,111],art:[28,49],side:[62,106],shelf:[122,48]}
function item(slot,key,label,w,h,draw,more={}){start(w,h);draw();save('room/'+slot,key,label,{anchor:[w/2,h],place:pos[slot],...more})}
const timber=['a75e48','c88258','efaf77','fbd399'],white=['677a93','a1b6c2','d1e1dd','fff9eb'],mint=['285063','387782','62ada1','abe1be'],rose=['99415b','cf6673','f59991','ffd6b5'],royal=['483657','6a5075','a67d9b','f8cd91']
const themes=[timber,white,mint,rose,royal]
const theme=['Gỗ mật ong','Kem sữa','Ngọc bích','Đào','Mận']
const woods=(x,y,w,h,[a,b,c,d])=>{box(x,y,w,h,b);r(x+1,y+1,w-2,2,d);r(x+1,y+h-3,w-2,2,a);r(x+2,y+3,w-4,1,c)}
const wall=['e4b17a','f4d4a2','acd2be','eeb9b2','a6bed6','bea9ce','43767b','525276']
wall.forEach((a,j)=>{
 let b=['bd8160','e3b980','8bb69b','e0a09b','8aa7c8','ac8eba','35636e','454367'][j]
 item('wall','wall'+j,['Vôi cũ','Vàng bơ','Xanh mint','Hồng phấn','Trời','Tử đinh hương','Ngọc trầm','Chàm'][j],192,91,()=>{
 r(0,0,192,91,a);r(0,0,192,6,b)
 if(j===0){for(let [x,y] of [[7,65],[102,20],[57,6],[77,75]]){line(x,y,x+4,y+4,b);line(x+4,y+4,x,y+10,b);r(x+4,y+6,3,1,b)}}
 else if(j%2)for(let x=7;x<191;x+=10)r(x,5,1,81,b)
 else for(let x=5;x<190;x+=10)for(let y=9;y<83;y+=11){r(x,y,3,1,b);r(x+1,y-1,1,3,b)}
 r(0,69,192,21,b);for(let x=0;x<192;x+=8)r(x,70,1,17,a)
 r(0,68,192,2,j>5?C:W);r(0,86,192,5,D);r(0,86,192,1,C)
 r(0,0,192,3,I);r(0,0,3,91,I);r(189,0,3,91,I)
 })
})
themes.forEach((p,j)=>{
 let [a,b,c,d]=p,k='v'+j,n=theme[j]
 item('floor',k,'Sàn '+n,192,21,()=>{r(0,0,192,21,a);for(let y=0;y<18;y+=6)for(let x=0;x<192;x++){let l=(x+(y%12)*2)%(j%2?16:32);if(l)r(x,y,1,5,b);if(l>2&&l<12)r(x,y+1,1,1,c)}r(0,18,192,3)})
 item('window',k,'Cửa sổ '+n,42,34,()=>{
 box(2,2,38,30,'81c9d5');r(3,4,36,8,'75aed5');r(3,13,36,4,'ffcf9e');round(26,7,7,7,W,Y)
 for(let x=4;x<37;x+=5){let y=15+(x*3)%10;r(x,y,5,30-y,x%2?'628fa8':'49748d');r(x+1,y+2,2,2,L)}
 for(let x of [4,20,36])r(x,3,2,28,D);r(3,20,36,1,D)
 if(j>0){for(let i=0;i<30;i++){let w=4+Math.floor(Math.abs(i-19)/3);r(1,i+1,w,1,b);r(41-w,i+1,w,1,b)}
 for(let x of [3,38]){r(x,3,1,26,c);r(x-2,20,5,2,Y)}}
 box(0,0,42,4,c);box(0,30,42,4,d)
 })
 item('door',k,'Cửa '+n,30,64,()=>{
 woods(0,0,30,64,p);box(3,4,24,59,a);box(5,6,20,54,b,a)
 if(j===2){for(let x=5;x<25;x+=5){r(x,7,1,52,D);for(let y=9;y<54;y+=10){line(x,y,x+4,y+5,c);line(x+4,y+5,x,y+10,c)}}}
 else{box(7,9,16,18,j===1?'98d5dc':c,a);box(7,32,16,25,c,a);r(9,34,1,20,d)}
 box(20,28,5,4,Y);r(0,62,30,2)
 })
 item('bed',k,['Nệm trải sàn','Giường đơn','Giường hộc kéo','Giường bọc nệm','Giường khách sạn'][j],56,32,()=>{
 if(j){round(0,1,10,29,b);r(2,4,2,18,c);for(let x of [3,47])box(x,26,5,6,a);woods(0,19,56,10,p)}
 let y=j?13:21
 round(2,y,52,10,W);round(5,y-4,18,7,'f8ddb2');r(8,y-3,10,1,W)
 round(19,y-2,36,12,c);r(21,y+6,32,3,b);r(23,y-1,4,10,d)
 for(let x=31;x<52;x+=6){r(x,y+2,2,2,d);r(x+2,y+5,1,1,d)}
 if(j>1){for(let x of [8,29]){box(x,23,20,6,b,a);r(x+7,24,6,1,Y)}}
 if(j>=3){round(11,4,11,10,b);r(14,6,4,1,d)}
 if(j===4){r(0,0,2,30,Y);r(53,2,2,25,Y);r(0,0,55,3,a);r(2,2,51,1,Y)}
 },{interact:{sleep:[28,14]}})
 item('desk',k,['Bàn gỗ','Bàn học','Bàn laptop','Bàn trang điểm','Bàn PC đôi'][j],44,43,()=>{
 for(let x of [2,38])box(x,26,4,17,b)
 woods(0,22,44,6,p);if(j){woods(30,27,12,15,p);r(33,33,6,1,d)}
 if(j===1){for(let i=0;i<3;i++)box(21+i,19-i*3,16,4,[R,G,Y][i]);r(7,20,9,2);line(12,20,8,11,D,2);line(8,11,14,7,D,2);round(12,6,8,7,Y)}
 if(j===2){box(8,9,23,12,D);r(5,21,28,1,I);for(let i=0;i<4;i++)r(10,11+i*2,6+i*3,1,i%2?Y:c);box(34,15,6,7,W)}
 if(j===3){round(8,0,26,22,'a0c7df',a);line(13,14,21,6,W,2);for(let x of [8,32])for(let y of [4,9,14])r(x,y,2,2,W);for(let x of [2,6,34,38])box(x,15+x%3,4,6,x%4?R:Y)}
 if(j===4){for(let x of [1,22]){r(x+9,14,3,7);box(x,4,20,14,D);r(x+2,6,16,10,'6655ac');line(x+2,14,x+13,7,'d582be',2);r(x+3,8,4,1,'88faf6')}r(8,20,18,2,'69f6e5');r(31,20,4,2,R)}
 },{interact:{work:[22,22]}})
 item('seat',k,['Ghế đẩu đỏ','Ghế gỗ','Ghế tựa','Ghế xoay','Ghế gaming'][j],20,32,()=>{
 if(!j){for(let x of [3,14])box(x,21,4,11,R);box(1,19,18,5,R);r(3,20,13,1,'ff9f68');return}
 if(j<3)for(let x of [3,14])box(x,21,4,11,b)
 else{box(8,21,4,9,D);r(2,29,16,2,D);r(3,31,3,1);r(14,31,3,1)}
 round(3,j===4?0:5,14,j===4?20:15,b);r(5,8,2,10,c);round(1,17,18,6,c);if(j===4){r(7,4,6,2,Y);r(1,16,2,5);r(17,16,2,5)}
 })
 item('storage',k,['Tủ gỗ','Tủ lạnh','Tủ đôi','Tủ váy','Kệ sách'][j],24,48,()=>{
 woods(0,0,24,48,p)
 if(j===1){r(1,17,22,2,a);r(3,9,2,7,I);r(3,20,2,10,I);r(15,9,4,4,R);r(14,25,6,5,Y)}
 else if(j===4){for(let y=4;y<43;y+=10){r(2,y,20,9,I);for(let x=3;x<21;x+=3)r(x,y+(x+y)%3,2,9-(x+y)%3,[R,Y,G,C,W][(x+y)%5])}}
 else{for(let x of [2,12]){box(x,5,10,33,j===3?'a4c7cd':c,a);r(x+2,7,1,26,d)}r(9,22,2,5,I);r(13,22,2,5,I);box(2,38,20,7,c,a);r(9,40,6,1,a)}
 })
 item('rug',k,'Thảm '+n,54,10,()=>{round(1,0,52,10,b,a);r(5,2,44,6,c);for(let x=7;x<50;x+=5)r(x,4,3,2,d);for(let y=1;y<10;y+=2){r(0,y,3,1,d);r(51,y,3,1,d)}})
 item('plant',k,['Sen đá','Hoa cúc','Trầu bà','Hoa giấy','Cây cảnh'][j],24,39,()=>{
 round(5,26,14,13,b);box(3,25,18,5,c);r(7,30,2,6,d)
 for(let z=0;z<5+j;z++){let x=1+(z*7)%16,y=20-(z*11)%(6+j*3)
 line(11,24,x+2,y+2,'2c7456');round(x,y,7,6,z%2?G:'99ba59','275754');r(x+2,y+1,2,1,'cce08a')
 if(j===1||j===3){round(x,y-3,6,5,j===1?Y:'ec618a',j===1?C:R);r(x+2,y-1,2,1,W)}}
 })
 item('cool',k,['Quạt treo','Máy lạnh cũ','Điều hòa','Điều hòa Inverter','Điều hòa thông minh'][j],34,16,()=>{
 if(!j){round(9,0,16,16,'9dc7cc',D);for(let [x,y] of [[11,6],[17,2],[18,10]])line(16,7,x,y,D,3);r(16,7,3,3,W)}
 else{round(0,1,34,14,j<3?W:d);r(2,9,30,3,D);r(3,10,28,1,c);r(27,6,4,1,G);if(j>2)r(4,5,6,1,a);if(j===4)r(6,14,23,1,'7deada')}
 })
 item('light',k,'Đèn '+n,24,19,()=>{
 r(11,0,2,9);if(j===0){round(8,8,8,9,W,A);r(9,6,6,3,D)}
 else if(j===4){r(2,10,20,2,Y);for(let x of [2,10,18]){r(x+1,6,1,8,Y);round(x,13,4,5,W,Y)}}
 else{round(8,12,8,7,W,Y);for(let i=0;i<8;i++)r(9-i,7+i,6+i*2,1,i<6?b:a);r(6,10,5,1,d)}})
 item('side',k,['Thùng hàng','Máy giặt','Bể cá','Nhà mèo','Loa'][j],18,23,()=>{
 if(j===0){box(0,9,18,14,C);r(7,10,4,12,W);box(11,15,5,4,L)}
 if(j===1){box(0,0,18,23,c);r(2,2,8,2,D);r(14,2,2,2,G);round(2,6,14,14,D,a);round(5,9,8,8,B);r(6,12,3,1,W)}
 if(j===2){woods(0,15,18,8,p);box(0,2,18,14,'83d6cf');r(1,3,16,2,D);r(5,9,5,3,R);r(10,8,2,4,Y);r(3,11,1,4,G);r(12,6,1,1,W)}
 if(j===3){round(0,8,18,15,b);round(4,11,10,11,I);for(let x of [1,12])box(x,5,5,6,c)}
 if(j===4){box(0,0,18,23,D);round(4,2,10,8,b);round(3,10,12,12,a);r(7,14,4,4,c)}
 })
 item('art',k,['Lịch tường','Núi xa','Tranh hình học','Hoa nhỏ','Thành phố đêm'][j],26,20,()=>{
 woods(0,0,26,20,p);r(2,2,22,16,j===4?D:W)
 if(!j){r(2,2,22,4,R);r(9,8,2,7,R);box(13,8,5,7,W,R)}
 if(j===1||j===2){round(13,4,8,8,Y);for(let y=0;y<9;y++){r(10-y,9+y,y*2+1,1,G);r(14-y,11+Math.floor(y*.75),y+8,1,j===2?R:B)}}
 if(j===3){r(13,6,1,10,G);round(9,4,9,8,R);r(12,7,3,2,Y);r(10,13,3,2,G)}
 if(j===4){round(15,3,6,6,Y);for(let x=2;x<22;x+=4){r(x,8+x%6,4,10-x%6,I);r(x+1,10+x%6,2,1,L)}}
 })
 item('shelf',k,'Kệ '+n,32,14,()=>{woods(0,9,32,5,p);for(let i=0;i<4;i++)box(2+i*4,i%2+1,5,9-i%2,[B,Y,R,G][(i+j)%4]);round(22,4,7,6,c);r(25,1,1,4,G);r(22,1,6,2,G)})
})
themes.forEach((p,j)=>{
 let [a,b,c,d]=p
 const ext=(slot,n,w,h,fn)=>{start(w,h);fn();save('street/'+slot,'v'+j,n,{anchor:[w/2,h]})}
 ext('sign',['Bánh mì','Cà phê','Trà tắc','Tiệm hoa','Giặt sấy'][j],54,22,()=>{
 round(0,0,54,22,a);box(2,2,50,18,b,c);r(21,5,28,12,d)
 if(!j){round(4,7,15,8,L,A);r(5,11,12,2,G);r(6,10,10,1,R)}
 if(j===1){round(11,8,8,7,A);round(5,7,10,9,W);r(6,8,8,2,A);r(4,16,14,1,I)}
 if(j===2){box(7,6,10,12,L);r(7,9,10,4,C);line(11,10,15,3,W);round(4,6,6,6,'cbea69',G)}
 if(j===3){r(10,10,2,7,G);round(5,5,12,9,R);round(8,7,6,5,Y)}
 if(j===4){box(5,4,13,14,W);round(7,8,9,8,B);r(7,6,5,1,D)}
 })
 ext('stall',['Xe bánh mì','Xe cà phê','Quầy trà tắc','Quầy hoa','Xe đồ giặt'][j],56,48,()=>{
 for(let x of [6,40]){round(x,37,10,11,D);r(x+3,41,4,4,W);r(x+2,7,3,25,a)}
 woods(4,26,48,15,p);box(2,24,52,5,d);box(10,31,36,7,c,a)
 for(let i=0;i<3;i++)r(19+i*7,33,4,2,a)
 if(j===0){box(9,8,25,17,'96c6ca');for(let v=0;v<2;v++)for(let u=0;u<2;u++)round(10+u*11,12+v*6,11,6,L,A);box(38,16,5,9,R)}
 if(j===1){woods(10,11,17,14,royal);r(12,17,13,6,I);box(15,18,6,6,W);for(let x of [30,38])box(x,16,7,9,A)}
 if(j===2){for(let x of [12,22,32]){box(x,14,9,11,L);r(x+1,18,7,3,C);line(x+4,16,x+7,11,R)}}
 if(j===3){for(let x of [13,24,35]){box(x,17,9,8,G);for(let y of [0,4,8])round(x-2+y,10+y%3,7,7,[R,Y,W][y/4])}}
 if(j===4){for(let v=0;v<4;v++)round(10+v*2,21-v*4,23,5,[W,Y,R,B][v]);round(36,15,10,10,W)}
 for(let x=0;x<56;x+=7){r(x,1,7,6,x%2?W:c);round(x,4,7,6,x%2?W:b)}
 r(0,0,56,1)
 })
 ext('balcony','Ban công '+theme[j],64,24,()=>{if(j>0)for(let x=2;x<56;x+=11){box(x,10,9,9,b);round(x,4+x%3,9,9,G);if(j>1)round(x+2,x%5,6,6,j===3?R:Y)}
 for(let x=1;x<64;x+=5)r(x,8,2,14,a);box(0,6,64,4,c);woods(0,18,64,6,p)})
 ext('awning','Mái hiên '+theme[j],64,16,()=>{r(0,0,64,12,a);for(let x=0;x<64;x+=8){r(x+1,1,6,10,b);r(x+2,1,1,10,c);round(x,9,8,7,c,a)}})
 ext('kitchen',['Bếp mini','Bếp có bồn rửa','Bếp gỗ','Bếp gia đình','Bếp hiện đại'][j],48,32,()=>{woods(0,13,48,19,p);for(let x of [2,17,32]){box(x,17,14,14,c,a);r(x+4,19,6,1,d)}
 box(2,10,20,5,D);round(5,4,14,8,j?c:W);r(4,4,16,2);r(10,2,4,2)
 if(j){box(26,12,18,4,B);r(40,3,2,10,D);r(34,3,7,2,D);r(34,4,2,3,D)}
 if(j>1){box(17,18,14,13,D);r(19,20,10,2,W);r(20,25,8,3,B)}
 if(j>2){r(2,1,21,1,Y);box(22,6,5,8,R)}
 })
})
const order=['back','skin','face','bottom','top','shoes','detail','hair','extra','hat','hand']
let x=1,y=1,m=0;for(let a of assets){if(x+a.w>=1024){x=1;y+=m+2;m=0}a.rect=[x,y,a.w,a.h];x+=a.w+2;m=Math.max(m,a.h)}
start(1024,y+m+1);for(let a of assets)put(data[a.id],...a.rect.slice(0,2));fs.writeFileSync(root+'atlas.png',png(img))
let manifest={version:1,actor:{size:[32,48],anchor:[16,46],order,walk:[0,1,2,3],blink:'e6',pair:['hair','back']},room:{size:[192,112],order:Object.keys(pos)},assets}
fs.writeFileSync(root+'manifest.json',JSON.stringify(manifest,null,1));console.log(assets.length,assets.filter(a=>a.slot.startsWith('room')).length,img.w,img.h)
function scene(j){start(192,112);for(let slot in pos){let a=assets.find(a=>a.slot==='room/'+slot&&a.key===(slot==='wall'?'wall'+[0,1,2,3,7][j]:'v'+j));put(data[a.id],a.place[0]-a.anchor[0],a.place[1]-a.anchor[1])}return img}
function person(i,f=0){start();let h='h'+i%12+'c'+[0,1,2,0,4,3,1,5][i%8]
let p=[h,'s'+i%5,'e'+[0,1,5,8,9,3,0,7][i%8],'b'+i%4+'c'+(i+3)%8,'t'+i%8+'c'+(i*3)%8,'q'+i%2+'c'+(i+5)%8,[null,'d0',null,null,'d2',null,'d5',null][i%8],h,i%3?'a'+i%8:null,i%2===0?'m'+(i/2)%8:null,i%3===0?'p'+i%8:null]
 order.forEach((s,j)=>{if(p[j]){let id='actor/'+s+'/'+p[j];put(data[id+'_'+f]||data[id],0,0)}});return img}
let rooms=Array.from({length:5},(_,i)=>scene(i)),people=Array.from({length:16},(_,i)=>person(i,i%4))
start(800,722);r(0,0,800,722,'193540')
for(let i=0;i<16;i++){let x=8+i*49;r(x,7,47,65,i%2?'e8b786':'f7daab');put(people[i],x+7,15)}
for(let i=0;i<4;i++){let x=10+i%2*392,y=82+Math.floor(i/2)*232;put(rooms[[0,2,3,4][i]],x,y,2);put(people[[1,7,10,12][i]],x+152,y+110,2)}
for(let i=0;i<5;i++){put(data["street/sign/v"+i],26+i*158,558,2);put(data["street/stall/v"+i],24+i*158,610,2)}
fs.writeFileSync('sample.png',png(img))
