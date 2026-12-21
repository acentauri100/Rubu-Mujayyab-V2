const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const x of ['ephemeris','math','vector','modules'])require('../src/'+x+'.js');
const M=RubuMath,V=RubuVector,U=RubuModules;
const near=(a,b,t)=>assert(Math.abs(a-b)<t,`${a} vs ${b}`);
let p={name:'Semarang',lat:-6.9925,lon:110.4225,tz:'Asia/Jakarta',elev:0,offset:7};
let cfg={a:30,b:45,muri:60,lambda:90,eps:23.45,klat:21.4224861111,klon:39.8262055556,manual:false,gnomon:100,fajr:-20,isha:-18,asr:1,offsets:{Subuh:2,Zuhur:2,Asar:2,Maghrib:2,Isya:2},event:'Asar',eclipse:'solar',atmos:1.01,A1:30,obl:23.45};
near(M.parseDMS('6°59′33″ LS',90),-6.9925,1e-10);near(M.parseDMS('39:49:34,34 BT',180),cfg.klon,1e-9);assert.throws(()=>M.parseDMS('5°60′0″ LU',90));assert.throws(()=>M.parseDMS('10° BB',90));assert.throws(()=>M.parseDMS('91° LU',90));
near(M.qibla(0,0,0,20).az,90,1e-10);near(M.qibla(0,0,20,0).az,0,1e-10);near(M.qibla(0,0,0,-20).az,270,1e-10);assert.throws(()=>M.qibla(0,0,0,180));near(M.qibla(p.lat,p.lon,cfg.klat,cfg.klon).az,294.50167,.0001);
near(M.fixedHour(0,0,0).H,90,1e-9);assert.equal(M.fixedHour(69.65,23,-20).H,null);
let pr=M.prayer(p,'2026-12-20',{k:1,fajr:-20,isha:-18,offsets:cfg.offsets});assert(pr.events.every(r=>r.t!==null));assert(pr.events.every((r,i)=>!i||r.t>pr.events[i-1].t));assert.equal(pr.events[1].result,pr.events[1].t);assert.equal(pr.events[0].result-pr.events[0].t,120000);
const polar={lat:69.65,lon:18.96,tz:'Europe/Oslo',elev:0};const pp=M.prayer(polar,'2026-06-21',{k:1,fajr:-20,isha:-18});assert.equal(pp.events[1].t,null);assert.equal(pp.events[4].t,null);assert.equal(pp.events[0].t,null);
const ny={lat:40.7128,lon:-74.006,tz:'America/New_York',elev:0};assert.equal(M.dayBounds('2026-03-08',ny)[1]-M.dayBounds('2026-03-08',ny)[0],23*M.HOUR);
const r=M.rashdul(p,'2019-02-03',M.qibla(p.lat,p.lon,cfg.klat,cfg.klon).az);assert(r.length);assert(Math.abs(M.sin(r[0].shadow-M.qibla(p.lat,p.lon,cfg.klat,cfg.klon).az))<1e-5);
const hi=M.hilal(p,'2026-03-19');assert(hi.z.moon.alt>0&&hi.z.moon.alt<4);assert(hi.age>0&&hi.age<24);
const dal={name:'Dallas',lat:32.7767,lon:-96.797,tz:'America/Chicago',elev:0};const se=M.solarEclipse(dal,'2024-04-08');assert(se.type.startsWith('Total'));assert(se.contacts.length>=5);
const la=M.lunarEclipse(dal,'2025-03-13',1.01);assert.equal(la.type,'Total');assert.equal(la.contacts.length,7);
const ref=[Date.UTC(2025,2,14,3,57,24),Date.UTC(2025,2,14,5,9,33),Date.UTC(2025,2,14,6,25,59),Date.UTC(2025,2,14,6,58,41,700),Date.UTC(2025,2,14,7,31,23),Date.UTC(2025,2,14,8,47,48),Date.UTC(2025,2,14,10,0,1)];
for(let i=0;i<7;i++)near(la.contacts[i].t,ref[i],12000);
assert(!M.solarEclipse(p,'2026-12-20').contacts.length);
const mods=[U.baseModule(cfg),U.qiblaModule(p,cfg),U.rashModule(p,'2019-02-03',cfg),U.prayerModule(p,'2026-12-20',cfg),U.hilalModule(p,'2026-03-19',cfg),U.eclipseModule(dal,'2024-04-08',cfg),U.eclipseModule(dal,'2025-03-13',{...cfg,eclipse:'lunar'})];
for(const m of mods){assert(m.rows.length&&m.steps.length);assert(!/NaN|undefined/.test(JSON.stringify(m.rows)));assert(m.steps.every(x=>x.angle===null||(x.angle>=0&&x.angle<=90&&x.muri>=0&&x.muri<=60)));}
const od=path.join(__dirname,'svg_cases');fs.mkdirSync(od,{recursive:true});
for(const R of [150,180,240,300,360,400]){let d=V.clean({...V.defaults,R,minor:.25});for(const v of [V.front(d),V.back(d),V.bracket(d)]){const raw=V.sheet(v);assert(!/NaN|Infinity/.test(raw));fs.writeFileSync(path.join(od,`${v.id}_${R}.svg`),raw);}near(V.specs(d)[4][1],R/60,1e-9);}
console.log('PASS: DMS, qibla 4 kuadran/singularitas, formula H, shalat normal/polar, hari DST 23 jam, rashdul, hilal, kontak gerhana, 7 modul, 18 lembar SVG.');
console.log('Semarang hari 20 Dec 2026:',pr.events.map(e=>[e.name,M.localTime(e.t,p),M.localTime(e.result,p)]));console.log('Rashdul:',r.map(e=>M.localTime(e.t,p)));console.log('Hilal:',hi.z.moon.alt,hi.z.elong,hi.age,hi.lag);console.log('Dallas:',se.contacts.map(e=>[e.id,M.localTime(e.t,dal)]));console.log('Lunar residual seconds:',la.contacts.map((e,i)=>(e.t-ref[i])/1000));
