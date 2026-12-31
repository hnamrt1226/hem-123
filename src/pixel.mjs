// Native canvas 128 × 96. Draw in integer pixels. Scale via CSS image-rendering:pixelated.
const ink='#302a40',paper='#fff2cf',teal='#297575',dark='#194b58',gold='#fdb651',red='#db5748'
function pen(c){
 return (x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
}
export function actor(c,x,y,id=0,t=0){
 const r=pen(c),s=['#efaf7d','#ffcf9c','#cc8660','#f3b68a'][id%4],a=[red,teal,gold,'#9077b7','#679ace','#86a952','#f18793'][Math.floor(id/4)%7],h=[ink,'#684139','#837272','#402c32'][Math.floor(id/28)%4]
 const style=Math.floor(id/7)%4
 r(x,y+23,16,2,'#0003')
 r(x+4,y+17,8,6,ink)
 for(let i=0;i<2;i++)r(x+3+i*6,y+22-((t+i)%2),5,2,dark)
 r(x+2,y+11,12,9,ink);r(x+3,y+12,10,7,a);r(x+4,y+13,2,5,'#fff3')
 for(let i of [1,13])r(x+i,y+16,2,3,s)
 r(x+2,y+1,12,style===1?15:9,h);r(x+4,y,8,2,h)
 if(style===2)r(x+10,y-2,5,5,h)
 r(x+4,y+4,9,7,s);r(x+5,y+10,7,2,s);r(x+3,y+3,5,3,h)
 if(style===3){r(x+2,y+1,12,3,a);r(x+7,y+4,10,1,a)}
 if(id%5===0)r(x+4,y+7,10,1,ink)
 for(let i of [6,11])r(x+i,y+6,1,2,ink)
 r(x+8,y+9,2,1,'#a4524a')
}
export function room(c,{state='let',id=0,ac=false,plant=false,loft=false,night=false,t=0}={}){
 const r=pen(c)
 r(0,0,128,96,night?'#595375':'#9ed5ce')
 r(0,74,128,22,'#b77b68')
 for(let j=0;j<3;j++){r(0,75+j*7,128,1,'#864e50');for(let i=0;i<128;i+=16)r(i+j%2*8,76+j*7,1,6,'#dc9976')}
 if(['lot','build'].includes(state)){
 for(let x of [8,110])r(x,40,5,40,ink)
 for(let i=0;i<26;i++)r(8+i*4,52,4,6,i%2?gold:ink)
 if(state==='build')for(let i=0;i<4;i++)for(let j=i;j<6;j++)r(18+j*13,76-i*6,12,5,red)
 return
 }
 r(0,10,128,66,'#eeb577');r(0,14,128,6,'#bd7956');r(0,67,128,8,'#ba765a')
 r(0,0,128,15,dark);r(0,1,128,10,teal)
 for(let i=0;i<128;i+=8){r(i,1,2,11,'#65aca0');r(i+6,1,2,12,dark)}
 r(0,12,128,1,'#95ccc0')
 r(9,26,50,50,ink);r(12,28,44,46,night?'#ffce78':'#986050')
 r(12,62,44,12,'#724847');r(16,56,29,9,ink);r(16,54,29,6,'#6ea4ac');r(16,52,11,4,paper)
 if(loft){r(12,40,44,4,ink);for(let x of [41,49])r(x,41,2,32,gold);for(let y=45;y<73;y+=5)r(41,y,10,1,gold)}
 for(let i=0;i<(state==='let'?3:11);i++){r(11+4*i,28,4,46,dark);r(11+4*i,28,2,45,teal);r(11+4*i,29,1,42,'#7eb5a0')}
 r(71,35,40,26,ink);r(73,37,36,22,night?gold:'#7bb6bd')
 for(let i=75;i<110;i+=6)r(i,36,2,24,dark)
 r(69,60,44,3,paper)
 if(ac){r(73,20,34,12,ink);r(74,21,32,9,paper);r(76,27,27,2,'#758696');r(102,23,2,1,teal)}
 if(plant){r(102,70,12,10,red);r(100,69,16,3,'#ff9760');for(let i=0;i<7;i++){r(106+i%3,57,2,12,dark);r(98+i*3,57+(i%3)*4,6,6,i%2?'#42825b':'#86ad52')}}
 if(state==='let'){actor(c,42+t%2,58,id,t);r(76,73,14,4,red);for(let i of [77,86])r(i,77,3,7,'#a83736')}
 if(night)r(0,0,128,96,'#38245238')
}
