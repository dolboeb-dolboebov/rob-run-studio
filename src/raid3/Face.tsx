import React from 'react'
import {Img,staticFile} from 'remotion'
import {sat} from './Cast'
import levels from './lips.json'
export type Keys=number[][]
// Shape-preserving Hermite splines. A zero tangent at a direction reversal
// prevents overshoot without stopping the motion at intermediate keys.
export function tween(f:number,k:Keys){
 let j=k.findIndex(q=>q[0]>f)
 if(j===0)return k[0].slice(1)
 if(j<0)return k[k.length-1].slice(1)
 const i=j-1,h=k[j][0]-k[i][0],u=(f-k[i][0])/h
 return k[i].slice(1).map((v,n)=>{
 const slope=(a:number)=>(k[a+1][n+1]-k[a][n+1])/(k[a+1][0]-k[a][0])
 function tangent(a:number){
 if(!a||a===k.length-1)return 0
 const p=slope(a-1),q=slope(a)
 return p*q<=0?0:2*p*q/(p+q)}
 return v+(k[j][n+1]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangent(i)-u*tangent(j))
 })
}
export const art=(name:string,width:number,box:number[],origin:number[],x:number,y:number,scale:number,angle=0,flip=false,sy=scale,child?:React.ReactNode)=>{
 const [l,t,w,h]=box,[ax,ay]=origin
 return <div style={{position:'absolute',left:x,top:y,width:0,height:0,transform:'rotate('+angle+'deg) scale('+(flip?-scale:scale)+','+sy+')'}}>
 <div style={{position:'absolute',left:l-ax,top:t-ay,width:w,height:h,overflow:'hidden'}}><Img src={staticFile('raid3/'+name+'.png')} style={{position:'absolute',width,left:-l,top:-t}}/></div>
 <div style={{position:'absolute',left:-ax,top:-ay}}>{child}</div>
 </div>
}
// Openness, horizontal spread, upper-teeth exposure, lower-teeth exposure.
// Timings are in the original 30 fps time base, evaluated at 60 fps.
const shapes:Record<string,number[]>={
 rest:[0,.84,0,0],seal:[0,.71,0,0],F:[.15,.84,.83,0],S:[.2,1.05,.64,.34],D:[.29,.94,.71,.18],
 A:[1,1,.25,.16],E:[.68,1.06,.31,.16],I:[.43,1.07,.45,.2],O:[.88,.75,.13,.06],U:[.53,.54,.04,0],
 gasp:[.32,.81,.09,0],grit:[.29,.99,.54,.46],sigh:[.24,.76,.03,0]}
const cues:[number,string][]=[
 [196,'rest'],[199,'D'],[201,'F'],[204,'A'],[207,'S'],[210,'E'],[212,'S'],[214,'D'],[216,'E'],[219,'D'],[221,'gasp'],[224,'O'],[226,'D'],[228,'E'],[231,'A'],[233,'F'],[235,'grit'],[241,'rest'],
 [256,'rest'],[259,'S'],[262,'A'],[264,'E'],[266,'seal'],[267,'seal'],[270,'A'],[273,'D'],[275,'gasp'],[277,'U'],[279,'seal'],[281,'seal'],[284,'I'],[286,'F'],[289,'A'],[291,'A'],[294,'grit'],
 [295,'rest'],[300,'U'],[307,'seal'],[309,'seal'],[311,'D'],[314,'A'],[318,'E'],[324,'sigh'],[331,'gasp'],[337,'sigh'],[346,'rest'],[362,'rest'],[367,'A'],[370,'D'],[373,'O'],[376,'I'],[379,'S'],[382,'O'],[385,'I'],[387,'D'],[390,'O'],[392,'U'],[393,'seal'],[395,'seal'],[396,'D'],[399,'O'],[402,'E'],[406,'sigh'],[410,'rest']]
const track=cues.map(([f,v])=>[f,...shapes[v]])
export const level=(f:number)=>{const a=Math.floor(f),p=f-a;return (levels[a]||0)*(1-p)+(levels[a+1]||0)*p}
function Mouth({f,r}:{f:number,r:boolean}){
 const [o,spread,teeth,lower]=tween(f,track)
 const open=o*(.84+.16*level(f))*(r?1:.8)
 const w=143*spread,h=226*open,top=-40-h*.18,bottom=top+h
 const rim='M'+(-w-31)+' '+(top+58)+' Q'+(-w-15)+' '+(top-69)+' 0 '+(top-67)+' Q'+(w+22)+' '+(top-72)+' '+(w+26)+' '+(top+59)+' L'+(w+39)+' '+(bottom+41)+' Q'+(w+42)+' '+(bottom+100)+' '+(w-7)+' '+(bottom+83)+' Q0 '+(bottom+43)+' '+(-w+11)+' '+(bottom+85)+' Q'+(-w-45)+' '+(bottom+102)+' '+(-w-39)+' '+(bottom+44)+'Z'
 const aperture='M'+(-w)+' '+(top+43)+'Q'+(-w*.86)+' '+(top-35)+' 0 '+(top-33)+'Q'+(w*.82)+' '+(top-34)+' '+w+' '+(top+43)+'L'+(w+7)+' '+(bottom+38)+'Q0 '+(bottom+4)+' '+(-w-7)+' '+(bottom+38)+'Z'
 const id=(r?'first':'second')+'Lip'
 const closed=1-sat(open*8)
 return <g transform={r?'translate(558 535) rotate(17)':'translate(1205 617) rotate(-17) scale(.8)'}>
 <defs>
 <clipPath id={id}><path d={aperture}/></clipPath>
 <linearGradient id={id+'skin'} x2=".95" y2="1"><stop stopColor="#ffc28e"/><stop offset=".5" stopColor="#fa9268"/><stop offset="1" stopColor="#a44232"/></linearGradient>
 </defs>
 <g transform={'scale(1 '+(1-.27*closed)+')'} strokeLinejoin="round">
 <path d={rim} stroke="#100c13" strokeWidth="30" fill={'url(#'+id+'skin)'}/>
 <path d={rim} stroke="#482024" strokeWidth="5" fill="none"/>
 <path d={'M'+(-w-17)+' '+(top+37)+'Q'+(-w+13)+' '+(top-50)+' -19 '+(top-55)} stroke="#ffd99b" strokeWidth="9" strokeLinecap="round" fill="none"/>
 {open>.015&&<g clipPath={'url(#'+id+')'} opacity={sat(open*9)}>
 <rect x="-220" y="-180" width="440" height="510" fill="#250f19"/>
 <ellipse cx="-16" cy={bottom-73} rx={w*.77} ry={h*.39} fill="#100c12"/>
 {open>.28&&<><ellipse cx="-19" cy={bottom+15} rx={w*.9} ry={h*.33} fill="#ab3735" stroke="#47191b" strokeWidth="6"/>
 <path d={'M-98 '+(bottom-11)+'Q-73 '+(bottom-50)+' -18 '+(bottom-34)+'Q-23 '+(bottom-14)+' -98 '+(bottom-11)} fill="#f1745c"/></>}
 {teeth>.02&&<g transform={'translate(0 '+(top-26+teeth*(h+62))+')'}>
 <path d={'M-185 -180H185V42Q0 -32 -185 42Z'} fill="#f8d7b1" stroke="#512723" strokeWidth="6"/>
 {[-3,-2,-1,0,1,2,3].map(i=><path key={i} d={'M'+(i*40)+' '+(3+i*i*1.7)+'l-4 -14l11 15'} fill="#602f26"/>)}
 <path d="M-91 -20Q-21 -48 104 -20Q-36 -30 -91 -20" fill="#fffdf3"/></g>}
 {lower>.02&&<path d={'M-180 '+(bottom+62-lower*(h+70))+'q170 -75 360 0v180h-360Z'} fill="#ffe5c4" stroke="#703727" strokeWidth="6"/>}
 </g>}
 <path d={'M'+(-w)+' '+(top+43)+'Q0 '+(top-47)+' '+w+' '+(top+43)} fill="none" stroke="#32151c" strokeWidth={8+closed*4} opacity={Math.max(.18,closed)}/>
 <path d={'M'+(-w)+' '+(bottom+37)+'Q0 '+(bottom-5)+' '+w+' '+(bottom+37)} fill="none" stroke="#521c18" strokeWidth="6" opacity={1-closed}/>
 </g></g>
}
const eyes=[
 ['M442 301Q497 205 560 341L548 350Q506 321 442 301Z','M657 384L726 361Q766 368 739 421Q689 406 657 384Z'],
 ['M1049 462L1144 409Q1147 481 1104 491Q1070 499 1049 462Z','M1226 381Q1320 379 1397 355Q1383 435 1299 422Q1247 416 1226 381Z']]
export function Head({f,r,x,y,a,s,speaking=true}:{f:number,r:boolean,x:number,y:number,a:number,s:number,speaking?:boolean}){
 const blink=Math.max(0,...(r?[58,178,211,239,283]:[71,184,304,327,344,402]).map(t=>1-Math.abs(t-f)/(t===327||t===402?6:2.1)))
 const glance=r?tween(f,[[166,-5,2],[188,2,10],[198,0,1],[212,-2,1],[231,0,1],[243,-22,13],[251,0,-1],[285,-4,2]]):tween(f,[[170,0,2],[301,0,0],[312,24,-15],[321,1,0],[361,0,0],[368,-6,-16],[387,2,0]])
 const pupil=r?[[531,320,12],[689,390,10]]:[[1119,469,18],[1283,412,21]]
 return art('heads',1774,[r?0:890,0,880,887],r?[438,779]:[1345,782],x,y,s,a,false,s,
 <svg width="1774" height="887" style={{position:'absolute',left:0,top:0,overflow:'visible'}}>
 {eyes[r?0:1].map((path,i)=>{
 const id='eyes'+(r?'r':'s')+i,[px,py,rad]=pupil[i]
 return <g key={id}><defs><clipPath id={id}><path d={path}/></clipPath></defs>
 <g clipPath={'url(#'+id+')'}>
 <path d={path} fill="#ffead2"/>
 <circle cx={px+glance[0]} cy={py+glance[1]} r={rad} fill="#291711" stroke="#170e14" strokeWidth="5"/>
 <circle cx={px+glance[0]-4} cy={py+glance[1]-4} r="3" fill="white"/>
 <path d={'M'+(px-150)+' '+(py-200)+'h300v'+(105+blink*173)+'l-300 8Z'} fill="#e99165" stroke="#35151b" strokeWidth="8"/>
 </g><path d={path} stroke="#2b141b" fill="none" strokeWidth="5"/></g>})}
 <Mouth f={speaking?f:196} r={r}/></svg>)
}
