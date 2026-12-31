import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const root=new URL('../assets/rob-run/',import.meta.url)
const src=readFileSync(new URL('motion/fleet.mjs',root),'utf8')
const data=[1,2,3].map(n=>'data:image/png;base64,'+readFileSync(new URL('cars/'+n+'.png',root)).toString('base64'))
const out=resolve(process.argv[2]||'Garage-motion.html')
writeFileSync(out,`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rob Run • Испытания автомобилей</title>
<style>
*{box-sizing:border-box}body{background:#0d1017;color:#f6f2e8;font:16px Arial;margin:0 auto;padding:24px;max-width:1070px}
header,section,footer{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header{margin-bottom:20px}strong{font-size:23px;margin-right:auto}b{color:#ffda69}
canvas{width:100%;display:block;border-radius:12px;background:#171c27;max-height:68vh;object-fit:contain}
section,footer{margin-top:16px}select,button{font:inherit;padding:10px;border:1px solid #454857;border-radius:8px;color:inherit;background:#202733;max-width:100%;cursor:pointer}
button{color:#161820;font-weight:bold;background:#ffda69}input[type=range]{accent-color:#ffda69;flex:1;min-width:100px}
input[type=checkbox]{accent-color:#ffda69}output{font-variant-numeric:tabular-nums}p{color:#b4bdcb;line-height:1.55}
</style><header><strong><b>ROB RUN</b> / Гараж</strong><select id="car" aria-label="Автомобиль"></select>
<select id="view" aria-label="Вид"><option>Общий план</option><option>Передние суппорты ×6</option><option>Переднее колесо</option><option>Заднее колесо</option></select></header>
<canvas id="screen" width="960" height="540"></canvas>
<section><button id="pause">Пауза</button><input id="frame" aria-label="Кадр" type="range" min="0" max="179" value="0"><output id="num"></output><select id="speed" aria-label="Темп"><option value="1">1×</option><option value=".5">0,5×</option><option value=".25">0,25×</option></select></section>
<footer><select id="surface" aria-label="Покрытие"><option value="asphalt">Асфальт</option><option value="dirt">Грунт</option><option value="off">Без частиц</option></select>
<label><input id="hard" type="checkbox" checked> Резкое торможение</label><label><input id="rev" type="checkbox"> Задний ход</label></footer>
<p>Пробел — пауза. Стрелки ← → — по одному кадру. В режиме «Передние суппорты ×6» показывается отдельный тест вперёд без дыма.</p>
<script type="module">
${src}
const el=id=>document.getElementById(id)
const images=await Promise.all(${JSON.stringify(data)}.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}))
const car=el('car'),view=el('view'),screen=el('screen'),ctx=screen.getContext('2d')
names.forEach((s,i)=>car.add(new Option(String(i+1).padStart(2,'0')+'   '+s,i+1)))
let running=true,f=0,prev=performance.now()
function play(b){running=b;el('pause').textContent=b?'Пауза':'Пуск'}
function draw(){
 const t=Math.floor(f)/60,id=+car.value,mode=view.selectedIndex
 const opts={surface:el('surface').value,hard:el('hard').checked,reverse:el('rev').checked}
 if(mode===0)preview(ctx,images,id,t,opts)
 else if(mode===1)brakeStudy(ctx,images,t)
 else{
 const item=fleet[id-1],[x,y,rx,ry]=item[mode===2?3:2]
 ctx.save();ctx.fillStyle='#37404e';ctx.fillRect(0,0,960,540)
 ctx.translate(480,270);ctx.scale(166/ry,166/ry);ctx.translate(-x,-y)
 paintCar(ctx,images[item[0]-1],id,t,opts);ctx.restore()
 }
 el('frame').value=Math.floor(f);el('num').textContent=String(1+Math.floor(f)).padStart(3,'0')+' / 180'
}
view.onchange=()=>{screen.width=view.selectedIndex===1?1080:960;screen.height=view.selectedIndex===1?720:540;car.disabled=view.selectedIndex===1;draw()}
el('pause').onclick=()=>play(!running)
el('frame').oninput=e=>{play(false);f=+e.target.value;draw()}
car.onchange=()=>{f=0;draw()}
document.onchange=draw
document.onkeydown=e=>{
 if(e.target.tagName==='SELECT')return
 if(e.key===' '){e.preventDefault();play(!running)}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();play(false);f=(Math.floor(f)+180+(e.key==='ArrowRight'?1:-1))%180;draw()}
}
function tick(now){if(running){f=(f+(now-prev)*.06*Number(el('speed').value))%180;draw()}prev=now;requestAnimationFrame(tick)}
draw();requestAnimationFrame(tick)
</script></html>`)
console.log(out)
