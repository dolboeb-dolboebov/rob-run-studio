import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const [op='check',id='v3',arg]=process.argv.slice(2)
assert(/^[a-z][a-z0-9-]{0,40}$/.test(id),'Use a short lowercase slug')
const base=id==='v3', dir=base?'episode-v3':'episodes/'+id
const entry=base?'src/raid3/index.tsx':dir+'/src/index.tsx'
const audio=dir+'/approved.m4a', out='build/'+id
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const json=p=>JSON.parse(read(p))
function run(bin,args,capture=false){
 const r=spawnSync(bin,args,{stdio:capture?'pipe':'inherit',maxBuffer:32*1024*1024})
 if(r.error) throw r.error
 if(r.status!==0) throw Error(bin+' failed '+(r.stderr||''))
 return r.stdout
}
const node=(...args)=>run(process.execPath,args)
function tool(name){
 const folders=['node_modules/@'+name+'-installer/win32-x64',...fs.readdirSync('node_modules/@remotion').filter(x=>x.startsWith('compositor-'+process.platform+'-'+process.arch)).map(x=>'node_modules/@remotion/'+x)]
 return process.env[name.toUpperCase()]||folders.map(x=>x+'/'+name+(process.platform==='win32'?'.exe':'')).find(p=>fs.existsSync(p))||name
}
if(op==='new'){
 assert(!base&&!fs.existsSync(dir)&&!fs.existsSync('public/'+id),'Specify an unused episode slug')
 fs.mkdirSync(dir,{recursive:true})
 fs.cpSync('src/raid3',dir+'/src',{recursive:true})
 for(const f of ['brief.md','script.md','shots.json','speech.json','QA.md']) fs.copyFileSync('templates/'+f,dir+'/'+f)
 fs.mkdirSync('public/'+id,{recursive:true})
 fs.writeFileSync('public/'+id+'/.gitkeep','')
 console.log(dir+' created. Replace the sample scene code and supply approved.m4a before final render.')
 process.exit(0)
}
const m=json(dir+'/shots.json')
assert(m.fps===60&&m.frames>0&&Number.isInteger(m.frames))
const seconds=m.frames/m.fps
function check(){
 node('skills/mishanya-animated-shorts/scripts/check.mjs',dir+'/shots.json')
 for(const s of m.shots) for(const k of ['voice','sfx','camera','action']) assert.equal(typeof s[k],'string',s.id+' '+k)
 const cars=read('skills/mishanya-animated-shorts/references/rob-run-cars.md')
 for(let n=1;n<=19;n++) assert(cars.includes('| '+String(n).padStart(2,'0')+' |'))
 for(const p of ['renders/RobRun-cast.png','episode15/qvoice13.wav','episode15/qvoice1.wav',...[1,2,3].map(n=>'skills/mishanya-animated-shorts/assets/rob-run/cars/'+n+'.png')]) assert(fs.statSync(p).size>1000)
 node('node_modules/typescript/bin/tsc','--noEmit','--jsx','react','--resolveJsonModule','--esModuleInterop','--moduleResolution','node','--target','es2020','--skipLibCheck',entry)
 console.log('OK: timeline, references, TypeScript')
}
function probe(p){return JSON.parse(run(tool('ffprobe'),['-v','error','-show_streams','-of','json',p],true)).streams}
function verify(p){
 const streams=probe(p),v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio')
 assert(v&&a&&v.codec_name==='h264'&&a.codec_name==='aac')
 assert(v.width===1080&&v.height===1920&&v.avg_frame_rate==='60/1'&&+v.nb_frames===m.frames)
 for(const s of [v,a]) assert(Math.abs(+s.duration-seconds)<.04&&Math.abs(+s.start_time)<.04)
 const packets=f=>run(tool('ffmpeg'),['-v','error','-i',f,'-map','0:a:0','-c:a','copy','-f','adts','-'],true)
 assert(packets(p).equals(packets(audio)),'AAC mismatch')
 console.log('OK',p,v.width,v.height,m.frames,'frames, 60fps, AAC identical')
}
fs.mkdirSync('build',{recursive:true})
if(op==='verify'){verify(arg||(base?'renders/RobRun-v3.mp4':out+'.mp4'));process.exit(0)}
if(op==='check'){check();process.exit(0)}
assert(['preview','render','mux'].includes(op))
const browser=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p))
const cli=(mode,file,...flags)=>node('node_modules/@remotion/cli/remotion-cli.js',mode,entry,'MishanyaShort',file,...(browser?['--browser-executable='+browser]:[]),...flags)
if(op==='preview'){
 const frame=Number(arg??Math.floor(m.frames/2))
 assert(Number.isInteger(frame)&&frame>=0&&frame<m.frames)
 cli('still',out+'-'+frame+'.png','--frame='+frame)
}else{
 check()
 assert(probe(audio).some(s=>s.codec_name==='aac'&&Math.abs(s.duration-seconds)<.04),'Need full-length approved AAC')
 if(op==='render')cli('render',out+'-video.mp4','--concurrency='+(process.env.JOBS||4),'--codec=h264','--crf=16','--muted')
 run(tool('ffmpeg'),['-v','error','-y','-i',out+'-video.mp4','-i',audio,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',out+'.mp4'])
 verify(out+'.mp4')
}
