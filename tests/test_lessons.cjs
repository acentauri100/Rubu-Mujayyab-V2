const assert=require('node:assert/strict');
for(const f of ['ephemeris','math','vector','modules','lessons'])require('../src/'+f+'.js');
const M=RubuMath,U=RubuModules,L=RubuLessons;
const p={name:'Semarang',lat:-6.9925,lon:110.4225,tz:'Asia/Jakarta',elev:0,offset:7};
const c={a:30,b:60,muri:60,lambda:40,eps:23.45,klat:21.4224861111,klon:39.8262055556,manual:false,gnomon:100,fajr:-20,isha:-18,asr:1,offsets:{Subuh:2,Zuhur:2,Asar:2,Maghrib:2,Isya:2},event:'Asar',eclipse:'solar',atmos:1.01,A1:30,obl:23.45};
let n=0;function verify(r,m,p,d,c){const a=L.decorate(r,m,p,d,c);assert(a.steps.length);a.steps.forEach(s=>{assert(s.title&&s.body&&typeof s.read==='string');assert(!/NaN|undefined/.test(s.body+s.read));if(s.angle!==null){assert(s.angle>=0&&s.angle<=90&&s.muri>=0&&s.muri<=60);n++;}});return a}
verify(U.baseModule(c),'basic',p,'2026-12-20',c);
let q=verify(U.qiblaModule(p,c),'qibla',p,'2026-12-20',c);let s=q.steps.find(s=>s.title.includes('perpotongan dua angka')),ref=M.qibla(p.lat,p.lon,c.klat,c.klon);
assert(Math.abs(s.muri*M.sin(s.angle)-60*Math.abs(ref.E))<1e-9);assert(Math.abs(s.muri*M.cos(s.angle)-60*Math.abs(ref.N))<1e-9);
verify(U.rashModule(p,'2019-02-03',c),'rashdul',p,'2019-02-03',c);
for(let event of ['Subuh','Terbit','Zuhur','Asar','Maghrib','Isya']){let cfg={...c,event};let r=verify(U.prayerModule(p,'2026-12-20',cfg),'prayer',p,'2026-12-20',cfg);assert(r.headline.includes(event));}
let polar={...p,name:'Tromsø',lat:69.65,lon:18.96,tz:'Europe/Oslo'};
for(let event of ['Subuh','Asar','Terbit']){let cfg={...c,event};verify(U.prayerModule(polar,'2026-06-21',cfg),'prayer',polar,'2026-06-21',cfg);}
verify(U.hilalModule(p,'2026-03-19',c),'hilal',p,'2026-03-19',c);
const dal={...p,name:'Dallas',lat:32.7767,lon:-96.797,tz:'America/Chicago'};
verify(U.eclipseModule(dal,'2024-04-08',c),'eclipse',dal,'2024-04-08',c);
let cfg={...c,eclipse:'lunar'};verify(U.eclipseModule(dal,'2025-03-13',cfg),'eclipse',dal,'2025-03-13',cfg);
for(let a of [-170,-91,-45,0,30,90,130,180])for(let b of [-180,-120,-45,0,30,90,150])for(let m of ['sin','cos'])for(let k of ['sin','cos']){
 let s=L.product('uji',a,b,m,k).at(-1);assert(Math.abs(s.muri*M.sin(s.angle)-60*Math.abs(M[m](a)*M[k](b)))<1e-8)}
console.log('PASS: '+n+' target gerakan, enam waktu sholat, kasus polar, koordinat kiblat, 224 perkalian lintas kuadran; tidak ada nilai NaN.');
