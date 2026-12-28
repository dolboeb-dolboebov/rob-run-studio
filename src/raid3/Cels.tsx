import React from 'react'
import {Img,staticFile} from 'remotion'
import lips from './lips.json'
import {sat,ease} from './Cast'
type Sheet='rage'|'sad'|'crew'|'sprint'|'heli'
const rect=(sheet:Sheet,n:number)=>{
 if(sheet==='heli')return [0,0,1536,1024]
 if(sheet==='crew')return [n%2*627,Math.floor(n/2)*627,627,627]
 if(sheet==='sprint'){const x=[0,426,764,1146,1536],i=n%4;return [x[i],n<4?0:512,x[i+1]-x[i],512]}
 const x=sheet==='rage'?[0,409,826,1254]:[0,415,837,1254],i=n%3
 const y=[0,418,830,1254],j=Math.floor(n/3)
 return [x[i],y[j],x[i+1]-x[i],y[j+1]-y[j]]
}
// Positions in the sheet are the anchor points of each individual drawing.
export function Cel({sheet,n,x,y,ax,ay,s=1,a=0,flip=false,children}:{sheet:Sheet,n:number,x:number,y:number,ax:number,ay:number,s?:number,a?:number,flip?:boolean,children?:React.ReactNode}){
 const [u,v,w,h]=rect(sheet,n)
 return <div style={{position:'absolute',top:y,left:x,width:0,height:0,transform:'rotate('+a+'deg) scale('+(flip?-s:s)+','+s+')'}}>
 <div style={{position:'absolute',left:u-ax,top:v-ay,width:w,height:h,overflow:'hidden'}}><Img src={staticFile('raid2/'+sheet+'.png')} style={{position:'absolute',left:-u,top:-v,width:sheet==='heli'||sheet==='sprint'?1536:1254}}/></div>
 <div style={{position:'absolute',left:-ax,top:-ay}}>{children}</div>
 </div>
}

