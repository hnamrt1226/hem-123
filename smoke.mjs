import {applicants} from './src/tenants.mjs'
import {room} from './src/pixel.mjs'
import assert from 'node:assert/strict'
for(let i=0;i<100;i++){
 const a=applicants(47,i,5);assert.deepEqual(a,applicants(47,i,5));assert.equal(new Set(a.map(t=>t.name)).size,5)
 for(let t of a){assert(t.size>=t.bikes && (t.need!=='parking'||t.bikes));room({fillRect(...args){assert(args.every(Number.isFinite))}},{id:t.look,ac:true,plant:true,loft:true})}
}
console.log('500 profiles OK')
