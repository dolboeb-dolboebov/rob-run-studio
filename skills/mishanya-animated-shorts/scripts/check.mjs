import fs from "node:fs";
const {fps,frames,shots}=JSON.parse(fs.readFileSync(process.argv[2],"utf8").replace(/^\uFEFF/,""));
if(!(Number.isFinite(fps)&&fps>0&&Number.isSafeInteger(frames)&&frames>0&&Array.isArray(shots))) throw Error("Invalid metadata");
let cursor=0; const ids=new Set();
for(const shot of shots){
 if(shot.start!==cursor||!Number.isSafeInteger(shot.end)||shot.end<=cursor||ids.has(shot.id)||!shot.id||!shot.action||!shot.camera) throw Error("Invalid shot at frame "+cursor);
 ids.add(shot.id); cursor=shot.end;
}
if(cursor!==frames) throw Error("Wrong duration");
console.log(shots.length+" shots, "+frames/fps+" s");
