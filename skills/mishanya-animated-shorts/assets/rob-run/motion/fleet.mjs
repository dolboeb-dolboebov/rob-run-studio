// Coordinates measured on the approved sheets at width 960.
// ID follows array order. Sheet, crop, rear/front [hub X/Y, rim X/Y, tire radius], tail lamp.
export const fleet = [
[1,[17,31,312,197],[41,116,10,26,30],[146,149,16,29,34],[28,89]],
[1,[326,29,628,198],[346.5,116,10.5,24,29],[455,150,15.5,29,34],[334,91]],
[1,[636,29,950,201],[660,117,11,26,30],[772,151,16,29,34],[644,91]],
[1,[17,225,309,391],[49,327,10.7,22,27],[158,349,14,24.6,31],[33,278]],
[1,[321,225,635,394],[351,326,11.7,24,29],[463.5,350,15.5,27,34],[332,275]],
[1,[8,423,311,617],[42,540,8.5,18.5,29],[166.4,572,12.7,24,35],[18,485]],
[1,[315,415,628,630],[342,541,9,20,34],[462,579,13.2,23,39],[323,479]],
[1,[631,403,955,632],[666,554,7.6,16.3,30],[794,584,12.5,19,35],[643,491]],
[2,[11,47,317,239],[57,188.4,8.6,16.3,27],[183,205.6,10.7,18.1,31],[22,143]],
[2,[320,30,629,247],[355,188,8.5,15.6,27],[478.5,210,10.8,19.5,31],[327,149]],
[2,[630,16,953,251],[674,191,8.4,15.8,26],[801,214.5,10.7,19,30],[638,144]],
[2,[10,271,312,434],[40,371,9.5,22,27],[161,393,14.4,26.8,32],[23,327]],
[2,[315,271,626,438],[343.5,372,10,23.5,29],[465.4,396,15.4,29.3,35],[326,325]],
[2,[629,270,947,442],[657,372,10.5,23,29],[783.6,399,16,28,34],[639,324]],
[3,[17,50,470,280],[81,190,13,31.5,42],[246,222,20,35.7,46],[38,157]],
[3,[477,50,949,288],[521,191,15,32,43],[717.5,228,13.7,28.7,49],[488,135]],
[3,[15,326,465,586],[60,500,18.5,38,46],[237.5,523,25,42,52],[31,415]],
[3,[470,325,947,601],[509,496,17,37,44],[698,534,25,44,52],[481,411]],
[1,[641,225,955,399],[669,328,10.5,22,27],[792,355,15,26,32],[654,287]]
]
export const names=['Soltempra','Soltempra · Corsa','Soltempra · Проводник','Tensa','Tensa · Дитя улиц','Titan','Titan · Патруль','Titan · Рейнджер','Longhorn Van','Van · Химик','Van · Путешествие','Royal E','Royal E · Пробег','Royal E · Слиток','Longhorn Wild','Wild · Кровавая линия','Royal J','Royal J · Полировка','Хэтчбек · Акина']
const tau=2*Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const disc=(c,x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau)}
const sheetCache=new WeakMap()
function prepare(img,id){
 if(!sheetCache.has(img))sheetCache.set(img,new Map())
 const cache=sheetCache.get(img)
 if(cache.has(id))return cache.get(id)
 const [,[l,t,r,b],rear,front]=fleet[id-1],s=img.naturalWidth/960
 const layer=document.createElement('canvas'),w=layer.width=Math.round((r-l)*s),h=layer.height=Math.round((b-t)*s)
 const c=layer.getContext('2d',{willReadFrequently:true})
 c.drawImage(img,l*s,t*s,(r-l)*s,(b-t)*s,0,0,w,h)
 // Key the cream paper only where it connects to the sheet boundary.
 const data=c.getImageData(0,0,w,h),a=data.data,queue=new Int32Array(w*h),seen=new Uint8Array(w*h)
 let n=0
 function enter(i){
 if(i<0||i>=w*h||seen[i])return
 seen[i]=1;const k=i*4,min=Math.min(a[k],a[k+1],a[k+2])
 if(min<187||Math.max(a[k],a[k+1],a[k+2])-min>46)return
 a[k+3]=Math.min(a[k+3],Math.round(255*clamp((221-min)/34)));queue[n++]=i
 }
 for(let x=0;x<w;x++){enter(x);enter((h-1)*w+x)}
 for(let y=0;y<h;y++){enter(y*w);enter(y*w+w-1)}
 for(let j=0;j<n;j++){const i=queue[j];enter(i-w);enter(i+w);if(i%w)enter(i-1);if(i%w<w-1)enter(i+1)}
 // Enclosed paper underneath high chassis and between wing supports.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=y*w+x,k=i*4,px=l+x/s,py=t+y/s
 const below=py>rear[1]+(front[1]-rear[1])*(px-rear[0])/(front[0]-rear[0])+.45*rear[4]
 const gap=id<=3&&py<64&&px<rear[0]+101
 if(id>=6&&id<=11){
 const axle=rear[1]+(front[1]-rear[1])*(px-rear[0])/(front[0]-rear[0])
 const open=(px>rear[0]+rear[4]*.83&&px<front[0]-front[4]*.76&&py>axle-.09*rear[4])||
 (px>front[0]+front[4]*.94&&py>front[1]+front[4]*.08)
 if(open)a[k+3]*=clamp((178-Math.min(a[k],a[k+1],a[k+2]))/85)
 }
 if((gap||below&&id>=6&&id<=11&&px>rear[0]+rear[4]&&px<front[0]-front[4])&&Math.min(a[k],a[k+1],a[k+2])>218&&Math.max(a[k],a[k+1],a[k+2])-Math.min(a[k],a[k+1],a[k+2])<38)a[k+3]=0
 if(x>0&&x<w-1&&y>0&&y<h-1&&[i-w,i+w,i-1,i+1].some(j=>seen[j]&&a[j*4+3]<25)){
 const v=clamp((200-Math.min(a[k],a[k+1],a[k+2]))/155)
 for(let j=0;j<3;j++)a[k+j]*=v
 a[k+3]*=v
 }
 }
 // Capture the approved wheel face in a circular coordinate system.
 const discs=[rear,front].map(([x,y,rx,ry])=>{
 const dial=document.createElement('canvas');dial.width=dial.height=160
 const g=dial.getContext('2d');g.translate(80,80);g.scale(80/rx,80/ry);g.rotate(.075)
 g.drawImage(layer,l-x,t-y,r-l,b-t)
 return dial
 })
 c.putImageData(data,0,0)
 const result={layer,discs};cache.set(id,result);return result
}
// Units: seconds, signed road distance in tire radii, speed in rad/s.
export function motion(t,reverse=false,hard=true){
 const u=clamp((t-.12)/2.16),sign=reverse?-1:1
 const progress=u**3*(10+u*(-15+6*u))
 const turns=hard?1.52:.92
 const phase=sign*progress*tau*turns
 const omega=sign*tau*turns*30*u*u*(1-u)**2/2.16
 const pitch=-sign*10*u*(1-u)*(1-2*u)
 const rest=Math.max(0,t-2.28)
 return {phase,omega,pitch:(hard?1:.52)*pitch+sign*.21*Math.sin(rest*20)*Math.exp(-rest*8),brake:smooth((u-.51)*8)*(1-smooth((t-2.36)*6)),progress}
}
function plume(c,x,y,age,rad,color,strength){
 const alpha=clamp(age*9)*(1-clamp(age))**2*strength
 if(alpha<=0)return
 c.save();c.globalAlpha=alpha
 const g=c.createRadialGradient(x,y,0,x,y,rad)
 g.addColorStop(0,color);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);c.restore()
}
// Angle is measured in the non-rotating hub frame, independently per axle.
// Only visible brake hardware is specified. The recessed lip of 16 stays outside this mask.
export const brakes={
 13:[null,[.02,'#df3022']],14:[null,[3.32,'#994731']],
 16:[null,[3.39,'#c71a17']],17:[[2.94,'#ae2519'],[3.32,'#ff7919']],
 18:[[3.26,'#9b2518'],[3.4,'#e4291f']],19:[null,[-.12,'#dc3023']]
}
function circle(c,r,color){disc(c,0,0,r,r);c.fillStyle=color;c.fill()}
export function hub(c,id,i,phase,omega,dial){
 const brake=brakes[id]?.[i]
 const samples=Math.abs(omega)>3?3:1
 if(!brake){
 c.fillStyle='#24232a';c.fillRect(-1,-1,2,2)
 for(let k=0;k<samples;k++){
 c.save();c.rotate(phase+omega/60*.55*((k+.5)/samples-.5))
 c.globalAlpha=1/(k+1);c.drawImage(dial,-1,-1,2,2);c.restore()
 }
 return
 }
 const bright=id===16,slotted=[13,14,17,18,19].includes(id)
 const rim=c.createLinearGradient(-.7,-.9,.8,.9)
 ;['#292332','#e0c3a9','#644f49','#f1dfca','#4d3e40'].forEach((col,k)=>rim.addColorStop(k/4,col))
 circle(c,1.04,'#100e15');circle(c,.99,rim);circle(c,.946,'#191721')
 circle(c,.81,'#39333a');circle(c,.76,'#27242a')
 c.save();c.rotate(phase)
 for(let j=0;j<20;j++){c.rotate(tau/20);disc(c,.66,0,.026,.026);c.fillStyle='#100d18';c.fill()}
 c.restore()
 // The caliper is attached to the upright and must be occluded by each passing spoke.
 c.save();c.rotate(brake[0]);c.beginPath()
 c.arc(0,0,.854,-.61,.61);c.arc(0,0,.47,.54,-.54,true);c.closePath()
 c.strokeStyle='#120e17';c.lineWidth=.072;c.stroke();c.fillStyle=brake[1];c.fill()
 c.beginPath();c.arc(0,0,.77,-.49,.42);c.strokeStyle='#ffdda46e';c.lineWidth=.052;c.stroke()
 c.fillStyle='#430f1885';c.fillRect(.53,-.075,.245,.15)
 c.restore()
 const metal=c.createLinearGradient(0,-1,.38,.96)
 const shades=bright?['#fbe8cd','#86706a','#eadfd1','#57474a','#eabda1']:['#927a6c','#353038','#675659','#211e26','#81695d']
 shades.forEach((v,k)=>metal.addColorStop(k/4,v))
 for(let k=0;k<5;k++){
 c.save();c.rotate(phase+k*tau/5+.14)
 c.lineJoin='round'
 for(const side of slotted?[-1,1]:[0]){
 c.beginPath();c.moveTo(.13,-.08);c.lineTo(.4,side*.032-.052)
 c.lineTo(.952,side*.159-(slotted ? .056 : .117));c.lineTo(.952,side*.159+(slotted ? .056 : .117))
 c.lineTo(.4,side*.032+.052);c.lineTo(.13,.08);c.closePath()
 c.lineWidth=.049;c.strokeStyle='#100e15';c.stroke();c.fillStyle=metal;c.fill()
 c.beginPath();c.moveTo(.23,-.047);c.lineTo(.44,side*.037-.029);c.lineTo(.92,side*.159-(slotted ? .039 : .09))
 c.lineWidth=.019;c.strokeStyle=bright?'#ffecca':'#be9985';c.stroke()
 }
 c.restore()
 }
 circle(c,.23,'#16121a');circle(c,.188,metal);circle(c,.101,'#201d24');circle(c,.067,rim)
 c.save();c.rotate(phase);for(let n=0;n<5;n++){c.rotate(tau/5);disc(c,.148,0,.028,.028);c.fillStyle='#18141a';c.fill()}c.restore()
}
export function paintCar(c,img,id,t,{reverse=false,surface='asphalt',hard=true,state=motion(t,reverse,hard)}={}){
 const [,[l,top,r,b],rear,front,lamp]=fleet[id-1],{layer,discs}=prepare(img,id)
 const {phase,omega,pitch,brake}=state,dir=reverse?-1:1
 const cx=(rear[0]+front[0])/2,cy=(rear[1]+front[1])/2
 const paint=()=>c.drawImage(layer,l,top,r-l,b-top)
 c.save()
 // Suspension acts only on the shell. Tires and contact patches stay on their axles.
 c.save();c.beginPath();c.rect(l-5,top-5,r-l+10,b-top+10)
 for(const [x,y,rx,ry,R] of [rear,front]){
 c.moveTo(x+rx+R*.24+R*.16,y);c.ellipse(x+R*.16,y,rx+R*.24,R*.99,-.07,0,tau)
 }
 c.clip('evenodd');c.translate(cx,cy);c.rotate(pitch*.008);c.translate(-cx,-cy);paint()
 if(brake>0){
 const [x,y]=lamp;const g=c.createRadialGradient(x,y,0,x,y,front[4]*.36)
 g.addColorStop(0,'#ffb187');g.addColorStop(.24,'#fe2917');g.addColorStop(1,'#ff100000')
 c.globalAlpha=brake;c.fillStyle=g;c.fillRect(x-30,y-30,60,60)
 }
 c.restore()
 for(const [i,[x,y,rx,ry,R]] of [rear,front].entries()){
 c.save();c.beginPath();c.ellipse(x+R*.16,y,rx+R*.24+.85,R*.99+.85,-.07,0,tau);c.clip();paint();c.restore()
 c.save();c.translate(x,y);c.rotate(-.075);c.scale(rx,ry)
 disc(c,0,0,1,1);c.clip()
 hub(c,id,i,phase,omega,discs[i]);c.restore()
 if(surface==='off')continue
 const dust=surface==='dirt'
 if(!dust&&!hard)continue
 for(let j=0;j<28;j++){
 const birth=(dust ? .25 : 1.41)+j*(dust ? .067 : .027)
 const age=(t-birth)/(dust ? .75 : .83)
 if(age<0||age>1)continue
 const seed=Math.sin(j*73+i*19),power=.38
 const drift=dir*R*age*(2.5+.72*seed)
 plume(c,x+R*(.1+seed*.26)-drift,y+R*(.91-age*(1.4+.46*Math.cos(j*8))),age,R*(.25+age*1.48),dust?'#dca571':'#e0e6f4',power*(i ? .62 : 1))
 }
 }
 c.restore()
}
// 960 × 540 neutral test stage. Distance is shared by the road, camera and wheel hubs.
export function preview(c,images,id,t,options={}){
 const [sheet,[l,top,r,b],rear,front]=fleet[id-1],s=motion(t,options.reverse,options.hard)
 const scale=Math.min(676/(r-l),345/(b-top)),dir=options.reverse?-1:1
 const projected=(rear[4]*rear[2]/rear[3]+front[4]*front[2]/front[3])*.5*scale
 const range=projected*(options.hard===false ? .92 : 1.52)*tau,shift=dir*range*.37*(s.progress-.5),track=dir*range*.63*s.progress
 const h=(front[1]-rear[1])/(front[0]-rear[0])
 const x=480+shift,y=460+shift*h
 c.save();c.scale(c.canvas.width/960,c.canvas.height/540)
 const gradient=c.createLinearGradient(0,0,0,540)
 gradient.addColorStop(0,'#111722');gradient.addColorStop(.51,'#33445a');gradient.addColorStop(.52,'#242f41');gradient.addColorStop(1,options.surface==='dirt'?'#875e46':'#465462')
 c.fillStyle=gradient;c.fillRect(0,0,960,540)
 c.fillStyle='#ffffff0a'
 for(let i=-1;i<13;i++)c.fillRect(i*105-track*.39,95,2,184)
 c.save();c.translate(480,436);c.transform(1,h,0,1,-480-track,0)
 c.fillStyle='#a8bbce3c'
 for(let j=-1;j<11;j++)c.fillRect(j*150,53,88,4)
 for(let j=-1;j<48;j++)c.fillRect(j*34,Math.cos(j*16)*58,10,1.4)
 c.restore()
 c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-(l+r)/2,-front[1]-front[4])
 paintCar(c,images[sheet-1],id,t,{...options,state:s});c.restore()
 c.fillStyle='#ffdb68';c.font='bold 25px Arial';c.fillText(String(id).padStart(2,'0')+'   /   ROB RUN',32,40)
 c.fillStyle='#fff';c.font='bold 32px Arial';c.fillText(names[id-1],30,81)
 c.textAlign='right';c.fillStyle=s.brake>.1?'#ff957c':'#94e4c4';c.font='bold 22px Arial'
 c.fillText(Math.abs(s.omega)<.01?'СТОП':s.brake>.1?'ТОРМОЖЕНИЕ':options.reverse?'ЗАДНИЙ ХОД':'РАЗГОН',925,49)
 c.fillStyle='#ffdb68';c.fillRect(0,535,960*clamp(t/3),5)
 c.restore()
}


// Six synchronized previews, cropped from the actual car pass.
export function brakeStudy(c,images,t){
 c.save();c.scale(c.canvas.width/1080,c.canvas.height/720)
 c.fillStyle='#171c27';c.fillRect(0,0,1080,720)
 const ids=Object.keys(brakes).map(Number)
 ids.forEach((id,j)=>{
 const [sheet,,, [x,y,rx,ry]]=fleet[id-1],s=motion(t)
 c.save();c.translate((j%3)*360,Math.floor(j/3)*360)
 c.beginPath();c.rect(4,4,352,352);c.clip()
 c.fillStyle='#3d4353';c.fillRect(0,0,360,360)
 c.save();c.translate(180,198);c.scale(116/ry,116/ry);c.translate(-x,-y)
 paintCar(c,images[sheet-1],id,t,{surface:'off',state:s})
 c.restore();c.fillStyle='#131724ec';c.fillRect(0,0,360,43)
 c.fillStyle='#ffe2a1';c.font='bold 18px Arial';c.fillText(id+'   /   '+names[id-1],14,28)
 c.restore()
 })
 c.restore()
}
