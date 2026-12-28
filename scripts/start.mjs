import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const run=(bin,args)=>spawnSync(bin,args,{cwd:root,env:{...process.env,PYTHONUTF8:'1'},stdio:'inherit'})
const command=['.cache/voice/env/Scripts/python.exe','.cache/voice/env/bin/python','python3','python','py'].find(x=>spawnSync(x,['-c','import sys;sys.exit(sys.version_info<(3,10))'],{cwd:root,stdio:'ignore'}).status===0)
if(command)process.exit(run(command,['scripts/intake.py',...process.argv.slice(2)]).status??1)
if(spawnSync('uv',['--version'],{stdio:'ignore'}).status===0)process.exit(run('uv',['run','--no-project','--python','3.12','scripts/intake.py',...process.argv.slice(2)]).status??1)
console.log('Проверь вложения и рабочую папку вручную. Для автоматического поиска нужен Python 3.10+ или uv.')
console.log('Есть свой сценарий или придумать три идеи для ролика?')
