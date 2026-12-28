// Node built-ins only. No global installation and no shell interpolation.
import fs from 'node:fs'
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const args=process.argv.slice(2)
const win=process.platform==='win32'
const cache='.cache/voice', env=cache+'/env'
const py=env+(win?'/Scripts/python.exe':'/bin/python')
function run(bin,argv,extra={}){
 const r=spawnSync(bin,argv,{stdio:'inherit',env:{...process.env,...extra}})
 if(r.error) throw r.error
 if(r.status!==0) process.exit(r.status||1)
}
const works=(b,a=['--version'])=>spawnSync(b,a,{stdio:'ignore'}).status===0
if(!(args.length===1&&args[0]==='setup')&&!(args.length===3&&['01','02'].includes(args[0])&&args[1].trim()&&args[2].endsWith('.wav'))){
 console.error('Use: node scripts/voice.mjs setup | 01|02 "Текст" build/line.wav. 03 is silent.')
 process.exit(2)
}
if(args.length===3&&fs.existsSync(args[2]))throw Error('Choose an unused WAV filename')
if(args.length===3){
 const role=JSON.parse(fs.readFileSync('scripts/voices.json','utf8').trim())[args[0]]
 const bytes=fs.readFileSync(role.file)
 if(createHash('sha256').update(bytes).digest('hex')!==role.sha256)throw Error('Restore '+role.file+' from Git')
 if(args[1].trim()===role.text){
  fs.mkdirSync(resolve(args[2],'..'),{recursive:true})
  fs.writeFileSync(args[2],bytes,{flag:'wx'})
  console.log('Original V3 take:',args[2])
  process.exit(0)
 }
}
fs.mkdirSync(cache,{recursive:true})
process.env.UV_CACHE_DIR??=resolve(cache,'uv-cache')
process.env.UV_PYTHON_INSTALL_DIR??=resolve(cache,'python')
process.env.PIP_CACHE_DIR??=resolve(cache,'pip-cache')
process.env.NUMBA_CACHE_DIR??=resolve(cache,'numba')
process.env.TMPDIR=process.env.TEMP=process.env.TMP=resolve(cache,'tmp')
fs.mkdirSync(process.env.TMPDIR,{recursive:true})
const stamp=cache+'/dependencies',req='scripts/voice-requirements.txt'
const digest=createHash('sha256').update(fs.readFileSync(req)).digest('hex')
if(!works(py)||!fs.existsSync(stamp)||fs.readFileSync(stamp,'utf8')!==digest){
 let uv=process.env.UV_BIN||'uv'
 if(!works(uv)){
  const bins=['bin/uv','bin/uv.exe','Scripts/uv.exe','uv-0.14.0.data/scripts/uv.exe'].map(p=>cache+'/uv-pkg/'+p)
  uv=bins.find(p=>works(p))||bins[0]
  if(!works(uv)){
   const python=['python3','python','py'].find(p=>works(p,['-m','pip','--version']))
   if(!python)throw Error('Install uv or Python 3 with pip, then retry')
   run(python,['-m','pip','install','--only-binary=:all:','--target',cache+'/uv-pkg','uv==0.14.0'])
   uv=bins.find(p=>works(p))||bins[0]
  }
 }
 if(!works(py))run(uv,['venv','--python','3.12',env])
 const options=process.platform==='linux'?['--torch-backend','cpu']:[]
 run(uv,['pip','install','--python',py,...options,'-r',req])
 fs.writeFileSync(stamp,digest)
}
run(py,['scripts/voice.py',...args],{PYTHONUTF8:'1',PYTHONNOUSERSITE:'1',PYTHONPATH:''})
