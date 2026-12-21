require('../src/math.js');require('../src/vector.js');
const fs=require('fs'),path=require('path'),V=RubuVector;
const out=path.resolve(process.argv[2]||path.join(__dirname,'../production'));
fs.mkdirSync(out,{recursive:true});
let c={...V.defaults,R:Number(process.argv[3]||240)};let parts=[V.front(c),V.back(c),V.bracket(c)];
for(let p of parts){fs.writeFileSync(path.join(out,'Rubu_'+p.id+'_R'+c.R+'.svg'),V.component(p));fs.writeFileSync(path.join(out,'Rubu_'+p.id+'_R'+c.R+'_1-1.svg'),V.sheet(p));}
fs.writeFileSync(path.join(out,'Rubu_assembly_R'+c.R+'.svg'),V.preview(parts[0],c,30,60,30,true));
fs.writeFileSync(path.join(out,'Rubu_spec_R'+c.R+'.csv'),'Parameter,Nilai,Unit\n'+V.specs(c).map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n'));
console.log('Master:',out);
