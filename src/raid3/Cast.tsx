import React from 'react'
import {Img,staticFile} from 'remotion'
import lips from './lips.json'
export const dark='#151323',gold='#ffc556', skin='#fbab70'
export const sat=(n:number)=>Math.max(0,Math.min(1,n))
export const ease=(n:number)=>sat(n)**2*(3-2*sat(n))
export const pose=(x:number,y:number,s=1,a=0)=>'translate('+x+' '+y+') rotate('+a+') scale('+s+')'
export const Defs=()=> <defs>
 {Object.entries({black:['#484353','#161524'],gray:['#b79f93','#504859'],red:['#ff6641','#991e2d'],purple:['#765ac0','#301f65'],olive:['#a19652','#3a4236'],metal:['#565c61','#1c1c2b'],blue:['#40edee','#036295'],glass:['#487386','#131a2d'],ink:['#292639','#0f0d17'],leg:['#484879','#1e213d'],skin:['#ffd192','#ee8055']}).map(([id,c])=><linearGradient key={id} id={id} x1="0" x2=".8" y2="1"><stop stopColor={c[0]}/><stop offset="1" stopColor={c[1]}/></linearGradient>)}
 <pattern id="rib" width="4" height="4" patternTransform="rotate(-9)" patternUnits="userSpaceOnUse"><path d="M1 0V4" stroke="#151122" opacity=".29" strokeWidth=".8"/></pattern>
 </defs>

