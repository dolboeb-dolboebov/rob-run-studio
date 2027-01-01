import {readFileSync as read} from "node:fs"
import {fileURLToPath} from "node:url"
import assert from "node:assert/strict"
const root=new URL("../assets/rob-run/items/",import.meta.url)
const rows=JSON.parse(read(new URL("catalog.json",root)))
const file=x=>fileURLToPath(new URL(x.file,root))
const q=process.argv.slice(2).join(" ").trim().toLowerCase()
if(q==="--check"){
  assert.equal(rows.length,598)
  assert.equal(new Set(rows.map(x=>x.id)).size,598)
  for(const x of rows){
    assert.match(x.id,/^[a-z0-9_-]+$/i)
    assert.equal(x.file,"png/"+x.id+".png")
    const b=read(file(x))
    assert.equal(b.toString("hex",0,8),"89504e470d0a1a0a")
    assert.equal(b.readUInt32BE(16),512)
    assert.equal(b.readUInt32BE(20),512)
    assert.equal(b[25],6)
  }
  console.log("OK",rows.length)
}else{
  const exact=rows.find(x=>x.id.toLowerCase()===q)
  const hits=exact?[exact]:rows.filter(x=>q&&x.name.toLowerCase().includes(q))
  for(const x of hits)console.log(x.id,x.name,x.rare,file(x))
  if(hits.length!==1){console.error("Укажи точный ID из каталога");process.exitCode=1}
}
