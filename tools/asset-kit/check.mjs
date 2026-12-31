import fs from 'node:fs'
import assert from 'node:assert/strict'
import {inflateSync} from 'node:zlib'
import {makeKit} from '../public/hem47/renderer.mjs'
const root='public/hem47/',m=JSON.parse(fs.readFileSync(root+'manifest.json'))
// Decoder for the simple unfiltered RGBA files written by build.mjs.
function read(f){let b=fs.readFileSync(root+f),w=b.readUInt32BE(16),h=b.readUInt32BE(20),raw=inflateSync(b.subarray(41,41+b.readUInt32BE(33)));assert.equal(raw.length,h*(w*4+1));return {w,h,row:y=>raw.subarray(y*(w*4+1)+1,(y+1)*(w*4+1))}}
let atlas=read('atlas.png'),kit=makeKit(m,atlas)
assert.equal(kit.map.size,m.assets.length)
for(let a of m.assets){let p=read(a.file),[x,y,w,h]=a.rect;assert.equal(p.w,w);assert.equal(p.h,h);let nz=0
for(let j=0;j<h;j++){let row=p.row(j);assert(row.equals(atlas.row(y+j).subarray(x*4,(x+w)*4)));for(let i=3;i<row.length;i+=4)nz+=!!row[i]}
assert(nz>0)
if(a.slot==='actor/hair')assert(kit.map.has('actor/back/'+a.key))
}
let count=0;const ctx={drawImage(_, ...args){assert(args.every(Number.isFinite));count++},save(){},restore(){},scale(){},translate(){}}
for(let i=0;i<1000;i++){
 let a={},room={};for(const slot of ['actor','room'])for(let key of m[slot].order){let items=kit.options(slot+'/'+key);(slot==='actor'?a:room)[key]=items[(i*17+key.length)%items.length].key}
 kit.actor(ctx,a,16,46,{frame:i%4,blink:i%29===0,flip:i%2===0});kit.room(ctx,room)
}
console.log('Verified',m.assets.length,'sprites and',count,'draw calls')
