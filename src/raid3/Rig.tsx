import React from 'react'
import {art,Head,tween,level} from './Face'
import {sat,ease} from './Cast'
const deg=180/Math.PI
type Point=[number,number]
type Hand='fist'|'can'|'palm'|'point'|'face'|'card'
const hands:Record<Hand,number[]>={
 fist:[65,4,383,438,237,394,.42],can:[70,460,380,550,221,943,.442],
 palm:[1054,16,480,425,1204,390,.39],point:[535,25,472,413,649,388,.41],
 face:[528,451,452,560,719,930,.36],card:[1067,470,445,543,1206,933,.33]}
function hand(kind:Hand,x:number,y:number,a:number,side:number,scale:number){
 const h=hands[kind]
 return art('hands',1536,h.slice(0,4),h.slice(4,6),x,y,scale*h[6],a,(kind==='fist'&&side===1)||(kind==='palm'&&side===1))
}
function joint(r:boolean,side:number,upper:boolean,p:Point,q:Point,z:number){
 const len=Math.hypot(q[0]-p[0],q[1]-p[1]),a=-deg*Math.atan2(q[0]-p[0],q[1]-p[1])
 const i=(r?0:2)+(upper?0:1)
 return art('coats',1254,[[0,647,323,595],[326,649,282,590],[630,647,289,595],[935,648,312,591]][i],
 [[171,788],[462,789],[772,788],[1070,789]][i],p[0],p[1],(r?.71:.63)*z,a,side===1,len/(upper?337:400))
}
function sleeve(r:boolean,side:number,shoulder:Point,elbow:Point,wrist:Point,kind:Hand,a:number,z=1){
 return <>{joint(r,side,true,shoulder,elbow,z)}{joint(r,side,false,elbow,wrist,z)}
 {hand(kind,wrist[0],wrist[1],a,side,z)}</>
}
function shirt(r:boolean,x:number,y:number,a:number){
 return art('coats',1254,[r?100:690,0,r?551:502,640],r?[389,130]:[925,130],x,y,1,a,!r)
}
function bag(r:boolean,x:number,y:number,a:number){
 return art('legs',1536,[1080,r?130:650,451,349],[1295,r?209:724],x,y,.78,a)
}
const angle=(p:Point,q:Point)=>-deg*Math.atan2(q[0]-p[0],q[1]-p[1])
function leg(r:boolean,d:number,t:number,leap:number){
 // Hip, knee and shoe follow staggered arcs in camera space.
 const run=Math.sin(t)*d,up=(1-leap)*(.5+.5*run),reach=Math.cos(t)*d
 const lift=leap*.8+up
 const w=.85+reach*.12
 const hip:Point=[d*91,404]
 const knee:Point=[d*(128+leap*78-25*up),682-229*lift-22*reach]
 const foot:Point=[d*(121+30*reach-21*lift),921-182*lift-123*Math.max(0,-reach)*(1-leap)-106*leap]
 const offset=r?0:512
 const shin=art('legs',1536,[410,offset,287,505],[554,offset+89],...knee,.78*w,angle(knee,foot),d===-1,(foot[1]-knee[1]+24)/360)
 const thigh=art('legs',1536,[20,offset,343,507],[198,offset+93],...hip,.81*w,angle(hip,knee),d===1,(knee[1]-hip[1]+35)/310)
 const boot=art('legs',1536,[719,offset+153,352,315],[919,offset+255],...foot,.69*w,reach*18+leap*d*10,d===1)
 return reach<0?<>{boot}{shin}{thigh}</>:<>{thigh}{shin}{boot}</>
}
export function Dash({f,id}:{f:number,id:number}){
 const r=id===1,u=f-(r?46:52)
 if(u<0)return null
 const v=sat(u/(r?40:34)),p=ease(u/13),leap=1-ease((u-6)/6)
 const t=(u-10)*.51+(r?0:.9)
 const x=298+(r?-1:1)*(ease(v*1.65)*(r?157:100)+v**4*47)+Math.sin(t)*7
 const floor=546+p*105+v**3*418
 const s=.097+.097*p+.265*v*v
 const y=floor-1040*s-72*Math.sin(Math.PI*p)+s*(Math.cos(2*t)*19+41*Math.exp(-((u-11)**2)/7))
 function arm(d:number){
 const k=Math.sin(t)*d
 return sleeve(r,d,[d*(r?194:154),83],[d*(300+63*leap),212-42*k],
 [d*(187+228*leap+45*k),171+154*k+94*leap],'fist',d*(13+25*leap),1-.14*k)}
 return <>
 <div style={{position:'absolute',left:x-331*s,top:floor-28*s,width:662*s,height:68*s,background:'#210d1c98',borderRadius:'100%',filter:'blur(6px)'}}/>
 <div style={{position:'absolute',left:x,top:y,transform:'rotate('+(Math.sin(t)*4+(r?-8:7)*leap)+'deg) scale('+s+')'}}>
 {leg(r,-1,t,leap)}{leg(r,1,t,leap)}{shirt(r,0,0,0)}
 {bag(r,r?-217:205,389+Math.sin(2*t-1)*23,12*Math.sin(t-.5))}
 {arm(-1)}{arm(1)}<Head r={r} f={f} x={r?-7:4} y={18+13*Math.cos(t*2-1)} a={(r?-14:15)+5*Math.sin(t)} s={.44} speaking={false}/>
 </div></>
}
export function Acting({f}:{f:number}){
 const r=f<295
 const energy=level(f),sigh=ease((f-322)/24),snap=ease((f-397)/10)
 // Neck path in screen coordinates, shoulder tilt, head tilt, and lens framing.
 const [x,y,a,b,z]=tween(f,r?[
 [196,240,500,-4,5,.9],[200,229,520,-6,9,.93],[205,251,477,4,-9,1.04],[210,257,493,5,-5,1.02],
 [217,218,464,-5,-22,1.09],[224,258,507,6,6,1.11],[231,269,513,8,7,1.13],
 [239,242,504,1,1,1],[247,217,530,-4,10,.94],[253,192,509,-9,1,.95],[262,179,487,-7,-13,1.04],[268,188,500,-6,-5,1.08],
 [275,208,503,0,-8,1.04],[281,246,531,5,11,.98],[287,246,468,1,-29,1.1],[294,244,475,-3,-23,1.09]]:
 [[295,337,489,3,-7,.99],[301,350,479,7,6,1.03],[306,354,462,8,24,1.06],[310,375,467,13,22,1.08],
 [315,374,480,12,16,1.08],[322,361,491,8,3,1.03],[335,331,526,-3,-10,1.01],[349,323,547,-6,-15,1.02],
 [362,339,531,-3,-10,1.05],[374,336,504,0,1,1.08],[383,341,515,-2,-4,1.09],[393,354,489,3,6,1.12],[401,339,525,-6,-8,1.1],[407,319,557,-10,-14,1.08],[411,320,553,-8,-12,1.08]])
 const hY=y-7*energy+2*Math.sin(f*.24)
 const shoulderY=hY+(r?70:61)+14*sigh
 const flex=(v:number)=>Math.sin(Math.PI*sat(v))
 const thrust=flex((f-201)/34),blast=ease((f-277)/9),point=ease((f-244)/14)-ease((f-269)/11)
 const [lx,ly,rot]=tween(f,r?[[196,148,886,21],[204,84,612,21],[213,110,672,25],[219,93,522,6],[228,102,631,28],[236,72,685,18],[245,70,874,27],[256,73,735,31],[264,95,641,25],[276,65,737,5],[281,62,699,-7],[287,66,424,-11],[294,62,440,-5]]:
 [[295,119,756,-9],[299,111,622,5],[302,119,508,25],[305,146,431,72],[307,148,421,79],[311,87,501,13],[316,87,569,-3],[327,130,608,-1],[348,139,748,-8],[361,130,696,2],[374,93,569,3],[385,99,618,-7],[392,113,585,-4],[402,118,698,2],[411,122,740,-6]])
 const [rx,ry,angleR]=tween(f,r?[[196,455,884,-20],[204,452,596,-18],[211,433,660,-20],[220,465,501,-7],[228,458,641,-27],[237,458,664,-18],[244,438,834,-12],[251,346,655,-25],[259,369,493,8],[266,365,493,7],[274,429,653,-7],[280,453,709,12],[287,485,409,21],[294,469,442,16]]:
 [[295,532,924,0],[336,510,965,0],[389,505,988,0],[397,486,768,-18],[401,466,512,-28],[406,409,347,-44],[411,405,342,-43]])
 const sL:Point=[x-(r?182:143)*z,shoulderY-2*a],sR:Point=[x+(r?182:144)*z,shoulderY+2*a]
 const eL:Point=[r?19-56*blast:69,Math.min(834,ly+(r?175:189))]
 const eR:Point=[r?524-124*point+57*blast:524,Math.min(825,ry+(r?183:208))]
 const left=sleeve(r,-1,sL,eL,[lx,ly],!r?'can':f>=278?'palm':'fist',rot,.95)
 const right=sleeve(r,1,sR,eR,[rx,ry],!r?'face':f>=249&&f<274?'point':f>=278?'palm':'fist',angleR,.95)
 return <><div style={{position:'absolute',left:x,top:shoulderY-78,transform:'scale('+z+')'}}>{shirt(r,0,0,a)}</div>
 {right&&(!r&&f<399||r)&&right}
 <Head r={r} f={f} x={x+(r?2:-4)} y={hY+8} a={b+energy*(r?2:-1)} s={(r?.449:.428)*z}/>
 {left}{!r&&f>=399&&right}
 </>
}

