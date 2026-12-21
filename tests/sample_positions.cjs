require('../src/ephemeris.js');require('../src/math.js');const M=RubuMath;
let s=20261220;const rnd=()=>{s=(1664525*s+1013904223)>>>0;return s/2**32;};
let out=[];for(let i=0;i<120;i++){let t=Date.UTC(2000,0,2)+rnd()*(Date.UTC(2050,11,29)-Date.UTC(2000,0,2)),p={lat:-80+160*rnd(),lon:-180+360*rnd(),elev:rnd()*2500},z=M.position(t,p);out.push({t,p,sun:[z.sun.alt,z.sun.az,z.sun.dec],moon:[z.moon.alt,z.moon.az,z.moon.dec],elong:z.elong});}
console.log(JSON.stringify(out));
