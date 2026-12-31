export async function loadKit(base='/hem47/'){
 const res=await fetch(base+'manifest.json')
 if(!res.ok)throw Error('Missing manifest')
 const atlas=new Image();atlas.src=base+'atlas.png';await atlas.decode()
 return makeKit(await res.json(),atlas)
}
export function makeKit(manifest,atlas){
 const map=new Map(manifest.assets.map(a=>[a.id,a]))
 const options=slot=>manifest.assets.filter(a=>a.slot===slot&&!a.frame)
 function draw(ctx,id,x,y,s=1,frame=0){
  const a=map.get(id+'_'+frame)||map.get(id)
  if(!a)throw Error('Unknown sprite '+id)
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(atlas,...a.rect,Math.round(x-a.anchor[0]*s),Math.round(y-a.anchor[1]*s),a.w*s,a.h*s)
 }
 function actor(ctx,state,x,y,{frame=0,blink=false,flip=false,scale=1}={}){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1)
  for(const slot of manifest.actor.order){
   let key=state[slot==='back'?'hair':slot]
   if(slot==='face'&&blink)key='e6'
   if(key)draw(ctx,'actor/'+slot+'/'+key,0,0,scale,frame)
  }
  ctx.restore()
 }
 function room(ctx,state,x=0,y=0,s=1){
  for(const slot of manifest.room.order){
   if(!state[slot])continue
   const id='room/'+slot+'/'+state[slot],a=map.get(id)
   draw(ctx,id,x+a.place[0]*s,y+a.place[1]*s,s)
  }
 }
 return {draw,actor,room,options,map}
}
