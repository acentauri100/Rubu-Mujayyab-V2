require('../src/ephemeris.js');require('../src/math.js');const M=RubuMath;
const cities=[
 ['Semarang',-6.9925,110.4225,'Asia/Jakarta','2026-12-20'],
 ['Makkah',21.4225,39.8262,'Asia/Riyadh','2026-03-19'],
 ['London',51.5074,-.1278,'Europe/London','2026-06-21'],
 ['Tromso',69.6492,18.9553,'Europe/Oslo','2026-06-21'],
 ['Tromso',69.6492,18.9553,'Europe/Oslo','2026-12-21'],
 ['Sydney',-33.8688,151.2093,'Australia/Sydney','2026-12-20'],
 ['New York',40.7128,-74.006,'America/New_York','2026-03-08']
];
let out=cities.map(([name,lat,lon,tz,date])=>{let p={name,lat,lon,tz,elev:0};let q=M.prayer(p,date,{fajr:-20,isha:-18,k:1});return{p,date,a:q.start,b:q.end,noon:q.noon,dec:q.dec,rows:q.events.map(e=>({name:e.name,t:e.t,h:e.h}))}});
console.log(JSON.stringify(out));
