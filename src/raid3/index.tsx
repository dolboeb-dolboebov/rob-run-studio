import React from 'react'
import {AbsoluteFill,Img,getInputProps,Composition,registerRoot,staticFile,useCurrentFrame} from 'remotion'
import {Defs,pose,ease,sat,gold,dark} from './Cast'
import {Safe,Bag,text,runCost} from './Set'
import {Cel} from './Cels'
import {Dash,Acting} from './Rig'
const Layer=({children}:{children:React.ReactNode})=><svg width={540} height={960} style={{position:'absolute',inset:0,overflow:'hidden'}}>{children}</svg>
const rotor=(f:number,x:number,y:number,s:number,tilt:number)=><g transform={pose(x,y,s,tilt)}>
 <g transform="scale(1 .107)"><ellipse rx="376" ry="376" fill="#ffffcd" opacity=".12"/>
 {[0,1,2,3].map(i=><g key={i} transform={'rotate('+(f*31-i*6)+')'} opacity={i===0?.9:.15}>{[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+')'} d="M12 -5L379 -14V11L12 4Z" fill="#171526"/>)}</g>)}</g></g>
function Fly({f}:{f:number}){
 const t=f/46,s=.484-.208*ease(t),a=12*Math.sin(t*5+.62),x=269+60*Math.sin(t*5.7),y=404-72*t+Math.sin(f*.14)*9
 return <><Layer><ellipse cx={x-48} cy={858-t*188} rx={114-t*28} ry="38" fill="#2b10264a" style={{filter:'blur(8px)'}}/></Layer>
 <Cel sheet="heli" n={0} ax={770} ay={42} x={x} y={y} s={s} a={a}/>
 <Layer>{rotor(f,x,y,s*3,a)}
 {Array.from({length:29},(_,i)=><path key={i} transform={'translate(270 351) rotate('+i*137+')'} d={'M0 '+(220+(i*137+f*15)%350)+'L-10 760H5Z'} fill="#fff5dc" opacity=".47"/>)}
 {f<41&&<g transform={pose(0,-35*(1-ease(f/4)),1,-2)}>{text('РЕЙД НА МИЛЛИОН',170,36,gold,262)}</g>}</Layer></>
}
function Porch({f}:{f:number}){
 const tap=f>=94,paid=runCost(f),open=f>=131
 const push=ease((f-93)/24),s=1+.43*push
 const kick=tap&&!open?Math.sin(f*1.35)*.8:0
 const move=ease((f-84)/10)
 return <>
 <AbsoluteFill style={{transformOrigin:'161px 415px',transform:'translate('+(kick+push*20)+'px,'+(-52*push)+'px) scale('+s+')'}}>
 <Img src={staticFile('raid2/porch.png')} style={{width:540,height:960}}/>
 <Layer><g transform={pose(151,316,1.04)}>
 <path d="M-21 -20L0 -27L21 -20V0Q19 15 0 23Q-18 17 -21 0Z" fill={open?'#168255':'#271923'} stroke="#ffe0a2" strokeWidth="2"/>
 <path d="M-12 -4L0 -14L12 -4H9V7H3V0H-3V7H-9V-4Z" fill="#fff6de"/></g>
 <circle cx="161" cy="406" r="10" fill={open?'#61ff8c':'#ff4500'} opacity=".65" style={{filter:'blur(4px)'}}/>
 <circle cx="161" cy="406" r={open?5:3} fill={open?'#baffcf':'#ffd89c'}/>
 {tap&&[0,1].map(i=><circle key={i} cx="161" cy="435" r={13+(f+i*5)%10*3.4} fill="none" stroke={open?'#69ff99':'#ffe6a1'} strokeWidth="2" opacity={1-((f+i*5)%10)/10}/>)}</Layer>
 <Cel sheet="crew" n={3} x={163+108*(1-move)+(open?ease((f-130)/7)*88:0)} y={442+152*(1-move)+kick+(open?ease((f-130)/7)*95:0)} s={1.04} ax={673} ay={685} a={-6*(1-move)}/>
 </AbsoluteFill>
 <Layer><g transform={pose(270,175,1)}>
 <rect x="-198" y="-58" width="396" height="128" rx="9" stroke="#fdc461" strokeWidth="2" fill="#15111ceb"/>
 {text(open?'ДОМ ОТКРЫТ':'ВЗЛОМ ДОМА',-21,26,open?'#86ffac':'#fff4d2',0)}
 {text(paid?'−'+paid+' ЭНКОДЕРОВ':'20 ЭНКОДЕРОВ',25,34,open?'#ff7851':gold,0)}
 {Array.from({length:20},(_,i)=><rect key={i} x={-168+i*17} y="43" width="14" height="10" fill={i<paid?open?'#70ec94':gold:'#5a4b49'}/>)}
 </g></Layer>
 </>
}
function Pilot({f}:{f:number}){
 const show=f>=411,pop=Math.max(0,f-421),h=Math.exp(-pop*.19)*Math.sin(pop*.45),lift=ease((f-411)/10)
 return <>
 <Cel sheet="crew" n={0} ax={324} ay={385} x={270} y={643+ease((f-411)/7)*9} s={1.44}/><AbsoluteFill style={{clipPath:"inset("+(483+472*(1-lift)-24*h)+"px 0 0 0)"}}><Cel sheet="crew" n={show?1:0} x={270} y={show?635+472*(1-lift)-24*h:643+ease((f-411)/6)*18} ax={show?950:332} ay={385} s={1.44} a={0}>
 {show&&<div style={{position:'absolute',left:815,top:304,width:270,color:'#281825',fontFamily:'Arial Black',fontWeight:900,textAlign:'center'}}>
 <div style={{fontSize:20,borderBottom:'2px dashed #956f54',paddingBottom:8}}>АРЕНДА ВЕРТОЛЁТА</div>
 <div style={{color:'#a62215',fontSize:51,whiteSpace:'nowrap',letterSpacing:-2}}>$10 000</div>
 <div style={{borderTop:'2px dashed #956f54',paddingTop:6,fontSize:21,opacity:ease((f-424)/3)}}>ОСТАТОК　$0</div>
 </div>}</Cel></AbsoluteFill>
 <Layer>{f>420&&f<433&&[0,1,2].map(i=><path key={i} transform={'translate(458 450) rotate('+(i*31-50)+')'} d="M0 0L42 -7V5Z" fill={gold} opacity={1-sat(pop/15)}/>)}</Layer></>
}
function Talk({f}:{f:number}){
 const red=f<295
 const phrase=f<200?'':f<212?'ДВАДЦАТЬ':f<238?'ЭНКОДЕРОВ?!':f<258?'':f<280?'ЗА БАНКУ':f<295?'ПИВА?!':f<309?'':f<345?'БЛЯ…':f<363?'':f<389?'ОНО ЕЩЁ И':'ТЁПЛОЕ…'
 return <>
 {red&&<Layer>{Array.from({length:38},(_,i)=><path key={i} transform={'translate(243 353) rotate('+i*137+')'} d={'M0 '+(157+(i*137+f*10)%160)+'L-21 760H13Z'} fill={i%3?'#ffc653':'#fff4c4'} opacity={f>=235&&f<258?.08:.48}/>)}</Layer>}
 <Acting f={f}/>
 {red&&f>=281&&f<293&&<Layer>{[0,1,2,3,4].map(i=><path key={i} transform={pose(240,291,1,205+i*31)} d={'M'+(142+(f-281)*8)+' 0l82 -9v17Z'} fill="#ffe696" opacity={1-sat((f-286)/7)}/>)}</Layer>}
 {!red&&f>=317&&f<330&&<Layer>{[0,1,2].map(i=><path key={i} transform={pose(127+i*15,369+12*i-(f-318)*4,1,-17)} d="M0 30q-9 -10 0 -18t0 -20" stroke="#fef0c2" strokeWidth="3" strokeLinecap="round" fill="none" opacity={Math.sin((f-318)*Math.PI/12)*.82}/>)}</Layer>}
 <Layer>{!red&&f>=308&&f<319&&[0,1,2].map(i=><path key={i} transform={'translate(209 363) rotate('+(144+i*21)+')'} d={'M'+((f-308)*12+33)+' 0l32 -5v10Z'} fill="#fee69f"/>)}</Layer>
 <div style={{position:'absolute',bottom:0,width:540,height:222,background:'linear-gradient(transparent,#14101aec 72%,#15101b)'}}/>
 {phrase&&<Layer><g transform={pose(270,737,1,red?-3:1)}>{text(phrase,0,phrase.length>10?49:phrase==='ПИВА?!'?75:58,phrase==='ЭНКОДЕРОВ?!'||phrase==='БЛЯ…'||phrase==='ОНО ЕЩЁ И'?'#fffae5':gold,0)}</g></Layer>}
 </>
}
function Film(){
 const tick=useCurrentFrame(),f=(getInputProps() as {at?:number[]}).at?.[tick]??tick/2,flying=f<46,arrival=f>=46&&f<85,porch=f>=85&&f<137,safe=f>=137&&f<196,bill=f>=411
 const panel=arrival||bill?0:safe?1:2
 const zoom=flying?1.04+f*f*.00067:safe?1.05:1.02
 const move=flying?'translate('+(-143*(zoom-1))+'px,'+(192*(zoom-1))+'px) scale('+zoom+')':'scale('+zoom+')'
 return <AbsoluteFill style={{background:dark,overflow:'hidden'}}>
 <div style={{position:'absolute',width:540,height:960,transformOrigin:'0 0',transform:'scale(2)',overflow:'hidden'}}>
 {!porch&&<AbsoluteFill style={{transform:move,filter:panel===2&&!flying?'blur(3px) brightness(.77)':bill?'blur(2px) brightness(.84)':'none'}}>
 <Img src={staticFile(flying?'raid/air.png':'raid/garage.png')} style={{position:'absolute',width:flying?540:1620,top:flying?0:-60,left:flying?0:-540*panel}}/>
 </AbsoluteFill>}
 {flying&&<Fly f={f}/>}
 {arrival&&<>
 <Layer>{rotor(f,294,296,.95,0)}</Layer>
 <AbsoluteFill style={{clipPath:'polygon(66% 39%,75% 40%,83% 44%,88% 49%,89% 53%,75% 52%)'}}>
 <Cel sheet="crew" n={0} ax={327} ay={112} x={420} y={435+2*Math.sin(f*.4)} s={.33} a={-9}/></AbsoluteFill>
 <Dash f={f} id={2}/><Dash f={f} id={1}/></>}
 {porch&&<Porch f={f}/>}
 {safe&&<><Layer><Defs/><ellipse cx={276} cy={716} rx={260} ry={23} fill="#201323" opacity=".58"/>
 <Safe f={f} side={-1}/><Safe f={f} side={1}/>{f>=146&&<rect width={540} height={960} fill="#160e17" opacity=".46"/>}</Layer>
 {f>=146&&<>
 <div style={{transform:'scale(.5)',transformOrigin:'0 0'}}><Bag f={f}/></div>
 <Cel sheet="rage" n={0} ax={239} ay={96} x={126} y={1060-362*ease((f-161)/16)+5*Math.sin(f*.18)} s={1.1} a={-12+ease((f-170)/11)*14}/>
 <Cel sheet="sad" n={0} ax={201} ay={103} x={387} y={1100-427*ease((f-170)/12)} s={1.08} a={5+ease((f-172)/11)*9}/>
 </>}</>}
 {f>=196&&!bill&&<Talk f={f}/>}
 {bill&&<Pilot f={f}/>}
 <Layer>{Array.from({length:32},(_,i)=><circle key={i} cx={(i*173+f*(.18+i%4*.2))%560} cy={(i*237-f*.45+960)%960} r={i%3+.45} fill="#ffe89a" opacity={.22+.15*Math.sin(i+f*.08)}/>)}</Layer>
 {[46,85,137,146,196,295,411].map(n=>f>=n&&f<n+3?<AbsoluteFill key={n} style={{opacity:(1-(f-n)/3)*.48,background:'#ffe7a2'}}/>:null)}
 </div></AbsoluteFill>
}
registerRoot(()=> <Composition id="MishanyaShort" component={Film} durationInFrames={900} fps={60} width={1080} height={1920}/>)



