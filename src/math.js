/* Geometric + astronomical engine. All internal angular calculations use radians
   through explicit helpers. Public angles degrees; UTC epoch milliseconds. */
((G)=>{
const R=Math.PI/180, rad=x=>x*R,deg=x=>x/R,sin=x=>Math.sin(rad(x)),cos=x=>Math.cos(rad(x)),tan=x=>Math.tan(rad(x)),asin=x=>deg(Math.asin(Math.max(-1,Math.min(1,x)))),acos=x=>deg(Math.acos(Math.max(-1,Math.min(1,x)))),atan=x=>deg(Math.atan(x)),atan2=(y,x)=>deg(Math.atan2(y,x)),wrap=x=>(x%360+360)%360,signed=x=>wrap(x+180)-180;
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>Math.hypot(...a),scale=(a,s)=>a.map(x=>x*s),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],angle=(a,b)=>atan2(norm(cross(a,b)),dot(a,b));
const HOUR=3600000,DAY=86400000,AU=149597870.7;
const finite=x=>Number.isFinite(x);
function dms(v,prec=1,az=false){
 if(!finite(v))return '—';
 if(az)v=wrap(v);
 let m=10**prec,total=Math.round(Math.abs(v)*3600*m);
 if(az)total%=360*3600*m;
 let d=Math.floor(total/(3600*m)),min=Math.floor(total/(60*m))%60,sec=total%(60*m)/m;
 return (v<0?'−':'')+d+'°'+String(min).padStart(2,'0')+'′'+sec.toFixed(prec).padStart(prec?3+prec:2,'0').replace('.',',')+'″';
}
function parseDMS(input,limit){
 const str=String(input).trim().replace(/−/g,'-').replace(/,/g,'.');
 let hem=str.match(/\s*(LU|LS|BT|BB|[NSEW])$/i),txt=hem?str.slice(0,hem.index).trim():str;
 let parts=txt.replace(/[°º′’'″":]/g,' ').trim().split(/\s+/);if(parts.length>3||parts.some(x=>!/^[-+]?\d+(?:\.\d+)?$/.test(x)))throw Error('Format koordinat: 6°59′33″ LS atau −6.9925');
 let d=Number(parts[0]),m=Number(parts[1]||0),s=Number(parts[2]||0);
 if(![d,m,s].every(finite)||m<0||m>=60||s<0||s>=60||parts.length>1&&!Number.isInteger(d))throw Error('Menit dan detik harus 0 sampai <60.');
 let sign=txt.startsWith('-')?-1:1;
 if(hem){
  const dir=hem[1].toUpperCase(),valid=limit===90?['LU','LS','N','S']:['BT','BB','E','W'];
  if(!valid.includes(dir))throw Error('Hemisfer tidak sesuai koordinat.');
  let hsign=['LS','BB','S','W'].includes(dir)?-1:1;
  if(txt.startsWith('-')&&hsign>0||txt.startsWith('+')&&hsign<0)throw Error('Tanda dan hemisfer bertentangan.');
  sign=hsign;
 }
 let v=sign*(Math.abs(d)+m/60+s/3600);if(Math.abs(v)>limit)throw Error('Koordinat di luar ±'+limit+'°.');
 return v;
}
function coord(v,lat){return dms(Math.abs(v),2)+' '+(lat?(v<0?'LS':'LU'):(v<0?'BB':'BT'));}
function qibla(phi,lon,kphi=21.422487,klon=39.826206){
 let L=signed(klon-lon),E=cos(kphi)*sin(L),N=cos(phi)*sin(kphi)-sin(phi)*cos(kphi)*cos(L);
 if(Math.hypot(E,N)<1e-9)throw Error('Arah kiblat tidak unik (titik sama/antipoda).');
 return {L,E,N,az:wrap(atan2(E,N)),distance:acos(sin(phi)*sin(kphi)+cos(phi)*cos(kphi)*cos(L)),e1:cos(kphi)*sin(L),n1:cos(phi)*sin(kphi),n2:sin(phi)*cos(kphi)*cos(L)};
}
function horFixed(phi,dec,H){
 let east=-cos(dec)*sin(H),north=sin(dec)*cos(phi)-cos(dec)*cos(H)*sin(phi),up=sin(phi)*sin(dec)+cos(phi)*cos(dec)*cos(H);
 return {east,north,up,alt:asin(up),az:wrap(atan2(east,north))};
}
function fixedHour(phi,dec,h){
 let A=sin(phi)*sin(dec),B=cos(phi)*cos(dec),C=sin(h);
 if(Math.abs(B)<1e-12)return {A,B,C,H:null,ratio:null};
 let ratio=(C-A)/B;
 return {A,B,C,ratio,H:Math.abs(ratio)>1+1e-10?null:acos(ratio)};
}
function fixedRashdul(phi,dec,B){
 let a=-cos(dec)*cos(B),b=cos(dec)*sin(phi)*sin(B),c=sin(dec)*cos(phi)*sin(B),M=Math.hypot(a,b);
 if(M<1e-12||Math.abs(c/M)>1+1e-10)return {a,b,c,M,roots:[]};
 let phase=atan2(b,a),s=asin(c/M),hs=[signed(s-phase),signed(180-s-phase)];
 return {a,b,c,M,phase,ratio:c/M,roots:hs.filter((x,i)=>!i||Math.abs(signed(x-hs[0]))>1e-7).map(H=>({H,...horFixed(phi,dec,H)})).filter(x=>x.alt>0.001&&Math.hypot(x.east,x.north)>1e-5).map(x=>({...x,kind:Math.abs(signed(x.az+180-B))<90?'Bayangan menuju kiblat':'Bayangan berlawanan kiblat',solarHour:12+x.H/15}))};
}
function fixedAsr(phi,dec,k){let h=90-Math.abs(phi-dec);return h<=0?null:atan(1/(k+tan(90-h)));}
let arr=null;
function ephemArray(){
 if(arr)return arr;
 if(typeof G.EPH_B64!=='string')throw Error('Data DE421 tidak tersedia.');
 let bytes=Uint8Array.from(atob(G.EPH_B64),c=>c.charCodeAt(0));
 if(bytes.byteLength!==G.EPH_META.count*7*8)throw Error('Data ephemeris rusak.');
 arr=new Float64Array(bytes.buffer);return arr;
}
function sample(t){
 let a=ephemArray(),z=(t-G.EPH_META.start_ms)/G.EPH_META.step_ms,i=Math.floor(z),f=z-i;
 if(i<1||i>=G.EPH_META.count-2)throw Error('Tanggal di luar interval DE421 2000–2050.');
 let q=k=>{let p0=a[(i-1)*7+k],p1=a[i*7+k],p2=a[(i+1)*7+k],p3=a[(i+2)*7+k];
 if(k===6){p0=p1+signed(p0-p1);p2=p1+signed(p2-p1);p3=p2+signed(p3-p2);}
 return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f);};
 return {sun:[q(0),q(1),q(2)],moon:[q(3),q(4),q(5)],gast:wrap(q(6))};
}
function observerVector(phi,lon,h,gast){
 const re=6378.137,e2=0.00669437999014,s=sin(phi),c=cos(phi),N=re/Math.sqrt(1-e2*s*s),theta=gast+lon;
 return [(N+h/1000)*c*cos(theta),(N+h/1000)*c*sin(theta),(N*(1-e2)+h/1000)*s];
}
function horizontal(v,theta,phi){
 let [x,y,z]=v,east=-sin(theta)*x+cos(theta)*y,north=-sin(phi)*cos(theta)*x-sin(phi)*sin(theta)*y+cos(phi)*z,up=cos(phi)*cos(theta)*x+cos(phi)*sin(theta)*y+sin(phi)*z;
 return {alt:atan2(up,Math.hypot(east,north)),az:wrap(atan2(east,north)),east,north,up};
}
function position(t,p){
 let e=sample(t),obs=observerVector(p.lat,p.lon,p.elev,e.gast),theta=e.gast+p.lon;
 let one=v=>{let top=sub(v,obs),d=norm(top),ra=wrap(atan2(v[1],v[0])),dec=atan2(v[2],Math.hypot(v[0],v[1]));return {...horizontal(top,theta,p.lat),vec:top,geo:v,distance:d,geoDistance:norm(v),ra,dec,ha:signed(theta-ra)}};
 let sun=one(e.sun),moon=one(e.moon);
 return {sun,moon,elong:angle(sun.vec,moon.vec),elongGeo:angle(e.sun,e.moon),gast:e.gast};
}
function offset(t,tz){
 let parts=new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t));
 let o=Object.fromEntries(parts.map(a=>[a.type,a.value]));
 return (Date.UTC(+o.year,+o.month-1,+o.day,+o.hour,+o.minute,+o.second)-Math.floor(t/1000)*1000)/HOUR;
}
function localMidnight(date,p){
 let t=Date.parse(date+'T00:00:00Z');if(!finite(t))throw Error('Tanggal tidak valid.');
 if(!p.tz)return t-p.offset*HOUR;
 let x=t-offset(t,p.tz)*HOUR;
 for(let i=0;i<4;i++)x=t-offset(x,p.tz)*HOUR;
 return x;
}
function nextDate(date){return new Date(Date.parse(date+'T00:00:00Z')+DAY).toISOString().slice(0,10)}
function dayBounds(date,p){let check=new Date(date+'T00:00:00Z');if(!finite(+check)||check.toISOString().slice(0,10)!==date)throw Error('Tanggal kalender tidak valid.');let a=localMidnight(date,p),b=localMidnight(nextDate(date),p);if(!(b>a)||b-a<20*HOUR||b-a>28*HOUR)throw Error('Hari sipil dilewati atau perubahan zona ekstrem; pilih tanggal/zona lain.');return [a,b]}
function localTime(t,p,seconds=false){
 if(!finite(t))return '—';
 if(p.tz)return new Intl.DateTimeFormat('sv-SE',{timeZone:p.tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',...(seconds?{second:'2-digit'}:{}),hourCycle:'h23'}).format(new Date(t));
 return new Date(t+p.offset*HOUR).toISOString().replace('T',' ').slice(0,seconds?19:16);
}
function bisect(fn,a,b){
 let fa=fn(a),fb=fn(b);if(!finite(fa)||!finite(fb)||fa*fb>0)return null;
 if(fa===0)return a;if(fb===0)return b;
 for(let k=0;k<38&&b-a>250;k++){let m=(a+b)/2,f=fn(m);if(!finite(f))return null;if(f===0)return m;if(fa*f>0){a=m;fa=f}else b=m}
 return (a+b)/2;
}
function roots(fn,a,b,step=10*60000){
 let out=[],prev=a,fp=fn(a);
 for(let t=Math.min(a+step,b);prev<b;t=Math.min(t+step,b)){
  let f=fn(t);
  if(finite(fp)&&finite(f)&&(fp===0||fp*f<0||f===0)){
   let r=bisect(fn,prev,t);if(r!==null&&!out.some(x=>Math.abs(x-r)<2000))out.push(r);
  }
  prev=t;fp=f;
 }
 return out;
}
function crossings(fn,a,b,step=10*60000){
 return roots(fn,a,b,step).map(t=>({t,rising:fn(t+1000)>fn(t-1000)}));
}
function minAround(fn,a,b,step=15*60000){
 if(!(b>a))return null;
 let m=a,v=fn(a);
 for(let t=Math.min(a+step,b);t<=b;){let n=fn(t);if(n<v){v=n;m=t}if(t===b)break;t=Math.min(t+step,b)}
 let l=Math.max(a,m-step),r=Math.min(b,m+step);
 for(let k=0;k<38&&r-l>250;k++){let x=l+(r-l)/3,y=r-(r-l)/3;if(fn(x)<fn(y))r=y;else l=x}
 return (l+r)/2;
}
function transit(a,b,p){return minAround(t=>Math.abs(position(t,p).sun.ha),a,b,30*60000)}
function dip(elev){return elev>0?acos(6371000/(6371000+elev)):0}
function sunset(a,b,p,h=-.8333-dip(p.elev)){return crossings(t=>position(t,p).sun.alt-h,a,b).filter(x=>!x.rising).at(-1)?.t??null}
function prayer(p,date,opts){
 let [start,end]=dayBounds(date,p);let noon=transit(start,end,p),noonPos=position(noon,p).sun;
 let dec=noonPos.dec,asr=opts.k,asrAlt=fixedAsr(p.lat,dec,asr),horizon=-.8333-dip(p.elev);
 let rules=[['Subuh',opts.fajr,true],['Terbit',horizon,true],['Zuhur',null,false],['Asar',asrAlt,false],['Maghrib',horizon,false],['Isya',opts.isha,false]];
 let events=rules.map(([name,h,rising])=>{
  let t=null;if(name==='Zuhur')t=noon;
  else if(finite(h))t=crossings(x=>position(x,p).sun.alt-h,start,end).filter(x=>x.rising===rising).sort((x,y)=>Math.abs(x.t-noon)-Math.abs(y.t-noon))[0]?.t??null;
  let F=finite(h)?fixedHour(p.lat,dec,h):null;
  let H=F?.H===null||!F?null:(rising?-F.H:F.H);
  let result=t===null?null:t+(opts.offsets?.[name]||0)*60000;
  return {name,h,t,result,H,F};
 });
 return {start,end,noon,dec,horizon,asrAlt,events,noonAlt:noonPos.alt};
}
function rashdul(p,date,B){
 let [a,b]=dayBounds(date,p);
 let ts=roots(t=>{let s=position(t,p).sun;return s.east*cos(B)-s.north*sin(B)},a,b,5*60000);
 return ts.map(t=>({t,...position(t,p).sun})).filter(x=>x.alt>0.01&&Math.hypot(x.east,x.north)>1e-4).map(x=>({...x,shadow:wrap(x.az+180),kind:Math.abs(signed(x.az+180-B))<90?'Bayangan menuju kiblat':'Bayangan berlawanan kiblat'}));
}
function eclipLon(v,t){
 let T=(t-Date.UTC(2000,0,1,12))/DAY/36525,eps=23.43929111-0.013004167*T;
 return wrap(atan2(v[1]*cos(eps)+v[2]*sin(eps),v[0]));
}
function phase(t){let s=sample(t);return signed(eclipLon(s.moon,t)-eclipLon(s.sun,t));}
function conjunctionNear(t){
 let a=t-16*DAY,b=t+16*DAY;
 // constrain at data edges; reject phase opposition wrapping via cos.
 let min=G.EPH_META.start_ms+2*G.EPH_META.step_ms,max=G.EPH_META.start_ms+(G.EPH_META.count-3)*G.EPH_META.step_ms;
 let rr=roots(x=>Math.sin(rad(phase(x))),Math.max(a,min),Math.min(b,max),3*HOUR).filter(x=>Math.abs(phase(x))<10);
 return rr.sort((x,y)=>Math.abs(x-t)-Math.abs(y-t))[0]??null;
}
function hilal(p,date){
 let [a,b]=dayBounds(date,p),t=sunset(a,b,p);if(t===null)return {t:null};
 let z=position(t,p),moonRadius=asin(1737.4/z.moon.distance),threshold=-(.5667+moonRadius)-dip(p.elev);
 let set=crossings(x=>position(x,p).moon.alt-threshold,t-12*HOUR,t+18*HOUR).filter(x=>!x.rising).sort((x,y)=>Math.abs(x.t-t)-Math.abs(y.t-t))[0]?.t??null;
 let conj=conjunctionNear(t);
 let P=phase(t),waxing=P>0&&P<180;
 return {t,z,moonRadius,threshold,moonset:set,lag:set===null?null:(set-t)/60000,conj,age:conj===null?null:(t-conj)/HOUR,phase:P,waxing,deltaAz:signed(z.moon.az-z.sun.az),illum:(1-cos(z.elongGeo))/2};
}
const SUN_R=695700,MOON_R=1737.4,EARTH_R=6378.137;
function solarMetric(t,p){let z=position(t,p),sr=asin(SUN_R/z.sun.distance),mr=asin(MOON_R/z.moon.distance),sep=z.elong;return {sep,sr,mr,gap:sep-sr-mr,inner:sep-Math.abs(sr-mr),sunAlt:z.sun.alt,moonAlt:z.moon.alt,z};}
function contactPair(fn,a,m,b){
 if(fn(m)>=0)return [null,null];
 // Min is inside; search outward using root scan and choose adjacent crossing.
 let left=roots(fn,a,m,5*60000).at(-1)??null;
 let right=roots(fn,m,b,5*60000)[0]??null;
 return [left,right];
}
function solarEclipse(p,date){
 let [a,b]=dayBounds(date,p),max=minAround(t=>solarMetric(t,p).gap,a,b,15*60000);
 let z=solarMetric(max,p);
 if(z.gap>=0)return {max,z,type:'Tidak ada tumpang tindih lokal pada tanggal ini',contacts:[]};
 // continue across midnight for contact if event overlaps requested day
 let lo=max-8*HOUR,hi=max+8*HOUR;
 max=minAround(t=>solarMetric(t,p).gap,lo,hi);z=solarMetric(max,p);
 let [c1,c4]=contactPair(t=>solarMetric(t,p).gap,lo,max,hi);
 let [c2,c3]=contactPair(t=>solarMetric(t,p).inner,lo,max,hi);
 let type=z.inner<0?(z.mr>z.sr?'Total (lokal, geometris)':'Cincin (lokal, geometris)'):'Sebagian (lokal, geometris)';
 let contacts=[['C1',c1],['C2',c2],['Maksimum',max],['C3',c3],['C4',c4]].map(([id,t])=>({id,t,alt:t===null?null:position(t,p).sun.alt}));
 return {max,z,type,contacts,mag:Math.max(0,(z.sr+z.mr-z.sep)/(2*z.sr))};
}
function lunarMetric(t,atmos=1.01){
 let s=sample(t),sunDist=norm(s.sun),moonDist=norm(s.moon),a=angle(scale(s.sun,-1),s.moon),ax=moonDist*cos(a),d=moonDist*sin(a),er=EARTH_R*atmos;
 let u=er-ax*(SUN_R-er)/sunDist,pen=er+ax*(SUN_R+er)/sunDist;
 return {a,ax,d,u,pen,pgap:ax>0?d-pen-MOON_R:1e8,ugap:ax>0?d-u-MOON_R:1e8,inner:ax>0?d-u+MOON_R:1e8,moonDist};
}
function lunarEclipse(p,date,atmos=1.01){
 let [a,b]=dayBounds(date,p),max=minAround(t=>lunarMetric(t,atmos).pgap,a,b,15*60000);let z=lunarMetric(max,atmos);
 if(z.pgap>=0)return {max,z,type:'Tidak ada gerhana Bulan pada rentang tanggal lokal ini',contacts:[]};
 let lo=max-10*HOUR,hi=max+10*HOUR;
 max=minAround(t=>lunarMetric(t,atmos).d,lo,hi,15*60000);z=lunarMetric(max,atmos);
 let [p1,p4]=contactPair(t=>lunarMetric(t,atmos).pgap,lo,max,hi),[u1,u4]=contactPair(t=>lunarMetric(t,atmos).ugap,lo,max,hi),[u2,u3]=contactPair(t=>lunarMetric(t,atmos).inner,lo,max,hi);
 let type=z.inner<0?'Total':z.ugap<0?'Sebagian':'Penumbral';
 let contacts=[['P1',p1],['U1',u1],['U2',u2],['Maksimum',max],['U3',u3],['U4',u4],['P4',p4]].map(([id,t])=>({id,t,alt:t===null?null:position(t,p).moon.alt}));
 return {max,z,type,contacts,mag:(z.u+MOON_R-z.d)/(2*MOON_R),atmos};
}
G.RubuMath={rad,deg,sin,cos,tan,asin,acos,atan,atan2,wrap,signed,dms,coord,parseDMS,qibla,horFixed,fixedHour,fixedRashdul,fixedAsr,sample,position,offset,dayBounds,localTime,transit,dip,sunset,prayer,rashdul,phase,conjunctionNear,hilal,solarEclipse,lunarEclipse,solarMetric,lunarMetric,roots,crossings,angle,norm,HOUR,DAY,finite};
})(globalThis);
