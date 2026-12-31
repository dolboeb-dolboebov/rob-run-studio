import assert from 'node:assert/strict'
import {fleet,names,motion,brakes,hub} from '../assets/rob-run/motion/fleet.mjs'
assert.equal(fleet.length,19)
assert.equal(names.length,fleet.length)
for(const [sheet,[l,t,r,b],rear,front,lamp] of fleet){
 assert([1,2,3].includes(sheet)&&rear[0]<front[0])
 for(const [x,y,a,z,R] of [rear,front]){
  assert(a<z&&z<R&&x-a>=l&&x+a<=r&&y-R>=t&&y+R<=b)
 }
 assert(lamp[0]>=l&&lamp[1]>t)
}
for(const reverse of [true,false])for(const hard of [true,false]){
 let last=0
 for(let f=0;f<180;f++){
  const t=f/60,{phase,omega,brake}=motion(t,reverse,hard)
  assert((phase-last)*(reverse?-1:1)>=0)
  assert(brake>=0&&brake<=1)
  const derivative=(motion(t+1e-5,reverse,hard).phase-motion(t-1e-5,reverse,hard).phase)/2e-5
  assert(Math.abs(derivative-omega)<1e-6)
  if(t>2.31){assert.equal(Math.abs(omega),0);assert.equal(last,phase)}
  last=phase
 }
}
// Record rotation at the instant of the caliper fill and every spoke stroke.
let tested=0
for(const [key,pair] of Object.entries(brakes))for(const [i,brake] of pair.entries()){
 if(!brake)continue
 tested++
 for(const phase of [0,.83,2.1,-.4]){
  let rot=0,stack=[],fixed=[],spokes=[]
  const c=new Proxy({save(){stack.push(rot)},restore(){rot=stack.pop()},rotate(x){rot+=x},
    createLinearGradient(){return {addColorStop(){}}},
    fill(){if(this.fillStyle===brake[1])fixed.push(rot)},
    stroke(){if(this.strokeStyle==='#100e15'){assert.equal(fixed.length,1);spokes.push(rot)}}
  },{get(o,k){return o[k]??(()=>{})}})
  hub(c,Number(key),i,phase,4,null)
  assert.deepEqual(fixed,[brake[0]])
  assert.equal(spokes[0],phase+.14)
  assert.equal(stack.length,0)
 }
}
assert.equal(tested,8)
console.log('OK: 19 variants, 38 hubs, 8 independent calipers, forward/reverse, coasting and hard braking')

// A light island surrounded by dark body pixels must be transparent below
// the van but preserved inside the door. Run without browser globals.
const {paintCar}=await import('../assets/rob-run/motion/fleet.mjs')
const sample=(x,y)=>4*((y-47)*306+(x-11))
const points=[sample(107,201),sample(100,125)]
const pixels=new Uint8ClampedArray(306*192*4)
for(let i=3;i<pixels.length;i+=4)pixels[i]=255
for(const i of points)pixels.set([255,248,237,255],i)
let mask
const context=new Proxy({
 getImageData(){return {data:pixels}},
 putImageData(d){mask=d.data}
},{get(o,k){return o[k]??(()=>{})}})
globalThis.document={createElement(){return {getContext:()=>context}}}
try{
 paintCar(context,{naturalWidth:960},9,0,{surface:'off'})
 assert.equal(mask[points[0]+3],0)
 assert.equal(mask[points[1]+3],255)
}finally{delete globalThis.document}
console.log('OK: enclosed paper removed, body highlight retained')
