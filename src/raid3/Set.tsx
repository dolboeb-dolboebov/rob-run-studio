import React from 'react'
import {PerspectiveCamera,Vector3} from 'three'
import {dark,ease,pose,gold,sat} from './Cast'
import {Img,staticFile} from 'remotion'
export const text=(s:string,y:number,size:number,color='#fff3d5',x=270)=><text x={x} y={y} textAnchor="middle" fill={color} fontFamily="Arial Black,Arial" fontWeight="900" fontSize={size} stroke={dark} strokeWidth={size*.18} strokeLinejoin="round" paintOrder="stroke">{s}</text>
export const runCost=(f:number)=>Math.round(sat((f-93)/38)*20)
export function Safe({f,side}:{f:number,side:number}){
 const left=side===-1,o=ease((f-(left?137:140))/8),angle=o*1.82
 const k=new PerspectiveCamera(50,1,1,2200)
 k.position.z=1050;k.updateMatrixWorld()
 const outer=side*226
 const proj=(x:number,y:number)=>{
 const p=new Vector3(outer-side*x*Math.cos(angle),y,x*Math.sin(angle)).project(k)
 return [p.x*490,-p.y*490]}
 const pts=[[0,207],[205,207],[205,-207],[0,-207]].map(([x,y])=>proj(x,y).join(',')).join(' ')
 return <g transform="translate(270 483)" stroke={dark} strokeWidth="4" strokeLinejoin="round">
 <g transform={pose(116*side,0)}>
 <rect x="-114" y="-221" width="228" height="454" rx="8" fill="#22222b"/>
 <rect x="-111" y="-225" width="224" height="446" rx="8" fill="url(#metal)"/>
 <rect x="-96" y="-204" width="193" height="408" fill="#0f1019"/>
 {[-97,14,118].map(y=><g key={y}><path d={'M-95 '+y+'h190l-16 -23h-160Z'} fill="#46424a"/><path d={'M-95 '+y+'h190'} stroke="#ac8355"/></g>)}
 {left?<g transform="translate(0 -51)"><rect x="-15" y="-33" width="31" height="58" rx="6" fill="#247748" stroke="#c5cd92"/><path d="M-12 8L12 -7" stroke="#f9f4d0" strokeWidth="9"/></g>:<>{[-68,44].map(y=><path key={y} d={'M-38 '+y+'l58 -7 17 10v10l-71 4Z'} fill="#a5b478" stroke="#dbdbac"/>)}</>}
 </g>
 <polygon points={pts} fill="url(#metal)"/>
 {o<.81&&<g transform={'translate('+outer+' 0) scale('+(-side*Math.cos(angle))+' 1)'}>
 <rect x="10" y="-197" width="185" height="394" rx="5" stroke="#b48b64" strokeWidth="2" fill="none"/>
 <path d="M12 -194H193L11 -52Z" fill="#f3a448" stroke="none" opacity=".11"/>
 {[-168,142].map(y=><rect key={y} x="-13" y={y} width="25" height="48" rx="4" fill="url(#metal)"/>)}
 <g transform={'translate(102 -128) scale('+(-side)+' 1)'}>{text(left?'01':'02',12,33,'#c5ad8f',0)}</g>
 <rect x="33" y="-49" width="144" height="94" rx="9" fill="#222334"/>
 <g transform={'translate(129 0) rotate('+(o*67)+')'}><circle r="39" fill="#928b82"/><circle r="30" fill="#393948"/>
 {[0,120,240].map(a=><path key={a} transform={'rotate('+a+')'} d="M0 0V-29" stroke="#dcd1b0" strokeWidth="6"/>)}</g>
 <rect x="45" y="-37" width="42" height="15" rx="3" fill={'#72ff92'}/>
 {Array.from({length:9},(_,i)=><rect key={i} x={47+i%3*14} y={-13+Math.floor(i/3)*15} width="9" height="10" fill="#999588" strokeWidth="1"/>)}
 <path d="M31 134H160M31 144H160M31 154H160" stroke="#23212c" strokeWidth="6"/>
 </g>}</g>
}
export function Bag({f}:{f:number}){
 const b=ease((f-146)/6)
 return <div style={{position:'absolute',top:320,left:54,width:972,background:'#2b2926f5',color:'white',font:'italic 51px Impact',transform:'scale('+(.82+.18*b)+')',opacity:b,boxShadow:'0 25px 55px #160e1ed0'}}>
 <div style={{margin:'17px 24px'}}>CABINET <span style={{float:'right',font:'bold 45px Arial',color:'#f8eabd'}}>{f<154?'$0':f<161?'$5 000':'$10 000'}</span></div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(6,154px)',marginLeft:24}}>
 {Array.from({length:24},(_,i)=>{
 const cash=(i===0&&f>=154)||(i===4&&f>=161),beer=i===8&&f>=171&&f<183
 return <div key={i} style={{width:154,height:154,boxSizing:'border-box',border:beer?'5px solid #e7fb4f':'2px solid #ffffff19',background:beer?'linear-gradient(#252623,#987c17)':cash?'linear-gradient(#21221f,#26431e)':'#222321',position:'relative',overflow:'hidden'}}>
 {cash?<><Img src={staticFile('raid/bag.png')} style={{position:'absolute',width:1002,left:-211,top:-297,clipPath:'inset(300px 650px 307px 222px)'}}/><div style={{position:'absolute',bottom:1,right:8,font:'bold 32px Arial'}}>$5 000</div></>:beer?<Img src={staticFile('raid/beer.png')} style={{height:136,marginLeft:35}}/>:i>=12?<div style={{textAlign:'center',color:'#ffffff17',font:'80px/145px Arial'}}>×</div>:null}</div>})}
 </div><div style={{margin:'24px',font:'bold 31px Arial',textAlign:'right'}}>E　 TAKE ALL</div>
 </div>
}


