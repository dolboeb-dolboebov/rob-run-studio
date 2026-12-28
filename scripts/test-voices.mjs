// Offline regression tests. No weights or Python required.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const folder=fs.mkdtempSync(join(tmpdir(),'rob-run-'))
const voices=JSON.parse(fs.readFileSync('scripts/voices.json','utf8').trim())
const say=(...args)=>spawnSync(process.execPath,['scripts/voice.mjs',...args],{encoding:'utf8'})
assert.deepEqual(Object.keys(voices),['01','02'])
for(const [id,v] of Object.entries(voices)){
 const dest=join(folder,id+'.wav')
 const r=say(id,v.text,dest)
 assert.equal(r.status,0,r.stderr)
 assert(fs.readFileSync(dest).equals(fs.readFileSync(v.file)))
 assert.notEqual(say(id,v.text,dest).status,0)
 fs.unlinkSync(dest)
}
assert.equal(say('03','Тест',join(folder,'03.wav')).status,2)
fs.rmdirSync(folder)
console.log('OK: both V3 originals identical, overwrite blocked, pilot silent')
