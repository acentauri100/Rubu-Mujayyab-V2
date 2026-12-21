/* Rubu' geometry: physical mm. Markaz (0,0), sittini +x; tamam +y;
   qaus angle 0° at tamam, 90° at sittini. */
((G)=>{
const {sin,cos,tan,atan,rad,asin}=G.RubuMath;
const f=x=>{if(!Number.isFinite(x))throw Error('Koordinat SVG tidak finite');return Number(x.toFixed(5));};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const line=(x1,y1,x2,y2,c,w,d='')=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${esc(c)}" stroke-width="${f(w)}"${d?' stroke-dasharray="'+d+'"':''}/>`;
const rect=(x,y,w,h,fill,stroke='none',sw=.2)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const circle=(x,y,r,fill,stroke='none',w=.2)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(w)}"/>`;
const path=(d,c,w,fill='none',dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${f(w)}" fill="${fill}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const grp=(id,b)=>`<g id="${id}">${b}</g>`;
const pt=(r,a)=>[r*sin(a),r*cos(a)];
const text=(x,y,t,c,size,font='Arial',anchor='middle',bold=false,rot=0)=>`<text x="${f(x)}" y="${f(y)}" fill="${c}" font-family="${esc(font)}" font-size="${f(size)}" font-weight="${bold?'700':'400'}" text-anchor="${anchor}" dominant-baseline="central"${rot?' transform="rotate('+f(rot)+' '+f(x)+' '+f(y)+')"':''}>${esc(t)}</text>`;
const arc=(r)=>`M 0 ${f(r)} A ${f(r)} ${f(r)} 0 0 0 ${f(r)} 0`;
const outline=(cut,m)=>`M ${-m} ${-m} H ${f(cut)} V 0 A ${f(cut)} ${f(cut)} 0 0 1 0 ${f(cut)} H ${-m} Z`;
const poly=pts=>pts.map((p,i)=>(i?'L ':'M ')+p.map(f).join(' ')).join(' ');
const palette={
 paper:{bg:'#fffdf3',ink:'#141d20',grid:'#7c8a8e',majorColor:'#283d42',tajib:'#174a8b',mail:'#ab222b',asr:'#14744a',shadow:'#714c12',thread:'#d02325'},
 white:{bg:'#ffffff',ink:'#101010',grid:'#919191',majorColor:'#3e3e3e',tajib:'#00489a',mail:'#a12424',asr:'#006638',shadow:'#6e4817',thread:'#c00028'},
 lemon:{bg:'#fff3bc',ink:'#1a1914',grid:'#95875b',majorColor:'#524721',tajib:'#0c3f78',mail:'#9b201c',asr:'#005738',shadow:'#764511',thread:'#b30020'},
 navy:{bg:'#102a43',ink:'#fffdf4',grid:'#617991',majorColor:'#a9bdd0',tajib:'#78c8ff',mail:'#ff9f9a',asr:'#8ee0ae',shadow:'#f3d38d',thread:'#ffbd5c'},
 mono:{bg:'#fff',ink:'#151515',grid:'#9c9c9c',majorColor:'#545454',tajib:'#202020',mail:'#202020',asr:'#202020',shadow:'#555555',thread:'#ba1717'}
};
const defaults={R:240,minor:.5,font:'Arial',size:3.5,stroke:.16,major:.30,bold:true,eps:23.45,palette:'paper',show:{tajib:true,mail:true,asr:true,shadow:true,clock:true},...palette.paper};
function clean(c){
 let a={...defaults,...c,show:{...defaults.show,...c.show}};
 if(!Number.isFinite(a.R)||a.R<150||a.R>400||![.25,.5,1].includes(a.minor)||!Number.isFinite(a.size)||a.size<2.3||a.size>5||!Number.isFinite(a.stroke)||a.stroke<.08||a.stroke>.5||!Number.isFinite(a.major)||a.major<.12||a.major>.9||!Number.isFinite(a.eps)||a.eps<22||a.eps>25)throw Error('Parameter geometri di luar batas: radius 150–400 mm, font 2,3–5 mm.');
 if(!['Arial','Georgia','Verdana','Tahoma','Courier New','Liberation Sans'].includes(a.font))throw Error('Font tidak dikenal.');
 for(let k of Object.keys(palette.paper))if(!/^#[a-f0-9]{6}$/i.test(a[k]))throw Error('Warna tidak valid.');
 return a;
}
function front(raw){
 let c=clean(raw),R=c.R,outer=R+30,cut=R+34,m=18,txt=(x,y,t,size=c.size,a='middle',b=c.bold,rot=0)=>text(x,y,t,c.ink,size,c.font,a,b,rot);
 let body=grp('CUT_OUTLINE',path(outline(cut,m),c.ink,.28,c.bg));
 let minor='',major='',nums='',axes='',ticks='',angleLabels='',time='',sight='';
 for(let i=1;i<60;i++){
  let u=i*R/60,v=Math.sqrt(R*R-u*u),is=i%5===0;
  let col=is?c.majorColor||c.ink:c.grid,w=is?c.major:c.stroke;
  let seg=line(u,0,u,v,col,w)+line(0,u,v,u,col,w);
  if(is)major+=seg;else minor+=seg;
 }
 // style field major is stroke width; major line color is explicit.
 for(let i=0;i<=60;i++){
  let u=i*R/60,k=i%5===0?2.1:1.1;
  axes+=line(u,0,u,-k,c.ink,c.stroke)+line(0,u,-k,u,c.ink,c.stroke);
  if(i%5===0&&i){nums+=txt(u,-4,i,c.size*.88,'middle',false)+txt(-4,u,i,c.size*.88,'middle',false);}
 }
 body+=grp('GRID_MINOR',minor)+grp('GRID_MAJOR',major)+grp('AXES',line(0,0,R,0,c.ink,c.major)+line(0,0,0,R,c.ink,c.major)+axes+nums+txt(-4,-4,'0',c.size*.85,'middle',false));
 if(c.show.tajib)body+=grp('TAJIB',path(`M 0 0 A ${R/2} ${R/2} 0 0 0 ${R} 0`,c.tajib,c.major+.08,'none')+path(`M 0 0 A ${R/2} ${R/2} 0 0 1 0 ${R}`,c.tajib,c.major+.08,'none','2 1'));
 if(c.show.mail)body+=grp('DAIRAH_MAIL',path(arc(R*sin(c.eps)),c.mail,c.major+.12,'none','4 1'));
 if(c.show.shadow){
  let sh='';
  for(let n of [7,12]){
   let u=R*n/60,v=Math.sqrt(R*R-u*u);
   sh+=line(u,0,u,v,c.shadow,c.major+.03,n===7?'1 1':'4 1')+line(0,u,v,u,c.shadow,c.major+.03,n===7?'1 1':'4 1');
   sh+=txt(u+1,Math.min(v-7,R*.68),n+'',c.size*.77,'start',false)+txt(Math.min(v-5,R*.66),u-2,n+'',c.size*.77,'middle',false);
  }
  body+=grp('QAMAH_SHADOW',sh);
 }
 if(c.show.asr){
  let asr='';
  for(let k of [1,2]){
   let ps=[];for(let h=0;h<=90;h+=.5){let r=R*sin(h),a=h===0?0:atan(1/(k+1/Math.max(1e-12,tan(h))));ps.push(pt(r,a))}
   asr+=path(poly(ps),c.asr,c.major+.13,'none',k===1?'5 1.5':'1.2 1.2');
   let a=atan(1/k),[x,y]=pt(R-8,a);asr+=text(x,y,'A'+k,c.asr,c.size*.85,c.font,'middle',true);
  }
  body+=grp('ASR_CURVES_ADAPTASI',asr);
 }
 for(let a=0;a<=90+1e-6;a+=c.minor){
  let major=Math.abs(a%5)<1e-6,one=Math.abs(a%1)<1e-6;
  let len=major?10.5:one?6:3;
  ticks+=line(...pt(R+1,a),...pt(R+1+len,a),c.ink,major?c.major:c.stroke);
  if(major){let [x,y]=pt(R+15.5,a);angleLabels+=txt(x,y,a+'°',c.size*1.05,'middle',true);}
 }
 body+=grp('QAUS_IRTIFA',path(arc(R),c.ink,c.major)+path(arc(R+20),c.ink,c.stroke)+ticks+angleLabels);
 if(c.show.clock){
  for(let a=0;a<=90;a+=2.5){
   let main=a%15===0;time+=line(...pt(R+21,a),...pt(R+(main?24:23),a),c.ink,c.stroke);
   if(main){let [x,y]=pt(R+27,a);time+=txt(x,y,(a/15)+'h',c.size*.83,'middle',false)}
  }
  body+=grp('TIME_SCALE',time+path(arc(outer),c.ink,c.major));
 }
 for(let x of [14,R-14]){
  sight+=rect(x-5,-15,10,10,'none',c.ink,.15)+circle(x,-12,1.25,'none',c.ink,.2)+circle(x,-6,1.25,'none',c.ink,.2);
 }
 body+=grp('HADAFATAIN_MOUNT',sight);
 body+=grp('IDENTITY',txt(R/2,-12.3,'RUBU’ MUJAYYAB  •  V2  •  R '+R+' mm',Math.min(c.size*1.2,R/29))+txt(R/2,-8.3,'SUMBU X / SINUS (0–60)',c.size*.77,'middle',false)+txt(-12,R/2,'SUMBU Y / KOSINUS (0–60)',c.size*.88,'middle',true,-90));
 body+=grp('MARKAZ',circle(0,0,2.5,c.bg,c.ink,.24)+circle(0,0,.7,'#fff',c.ink,.22)+line(-3.5,0,-1.1,0,c.ink,.15)+line(0,-3.5,0,-1.1,c.ink,.15)+line(1.1,0,3.5,0,c.ink,.15)+line(0,1.1,0,3.5,c.ink,.15));
 return {id:'front',title:'Rubu Mujayyab — muka',box:[-m,-m,cut+m,cut+m],body,R,outer,cut,m};
}
function back(raw){
 let c=clean(raw),p=front(c),R=c.R,cut=p.cut,m=p.m;
 let b=grp('BACK_CUT',`<g transform="scale(-1 1)">${path(outline(cut,m),c.ink,.28,c.bg)}</g>`);
 let x=-cut+14,y=23,sz=Math.min(4.5,c.size*(R/240)**.25),t=(xx,yy,s,size=sz,bold=false,anchor='start')=>text(xx,yy,s,c.ink,size,c.font,anchor,bold);
 b+=t(x,4,'RUBU’ MUJAYYAB V2 / SAMAWATLAB',sz*1.45,true)+t(x,11,'Panduan ringkas — sisi belakang',sz*.95);
 let groups=[
 ['01  BENANG & PENANDA',['Sudut dari Y; sin = x/r; cos = y/r.','Penanda m: jarak dari pusat = R × m/60.']],
 ['02  KIBLAT & BAYANGAN',['Azimut = atan2(E,N), dari utara sejati.','Bayangan = az. Matahari + 180°.']],
 ['03  WAKTU SHALAT',['A = sin φ sin δ; B = cos φ cos δ.','cos H = (sin h − A)/B; H/15 = jam.','Asar: h = atan[1/(k + cot h₀)].']],
 ['04  HILAL',['Baca tinggi; arah mendatar perlu alat lain.','Hitungan posisi ≠ bukti hilal terlihat.']],
 ['05  GERHANA',['Alat hitung sudut; perlu data langit.','Jangan melihat Matahari langsung.']]
 ];
 for(let [heading,lines] of groups){
  let minX=-Math.sqrt(Math.max(0,cut*cut-(y+lines.length*5+4)**2))+9;
  let xx=Math.max(x,minX);
  b+=t(xx,y,heading,sz,true);y+=6.2;
  for(let l of lines){b+=t(xx,y,l,sz*.86);y+=5.3;}
  y+=4.3;
 }
 b+=grp('BACK_PIVOT',circle(0,0,.7,'white',c.ink,.22));
 for(let cx of [14,R-14]){b+=circle(-cx,-12,1.25,'none',c.ink,.18)+circle(-cx,-6,1.25,'none',c.ink,.18)}
 return {id:'back',title:'Rubu Mujayyab — belakang',box:[-cut,-m,cut+m,cut+m],body:b,R,cut};
}
function bracket(raw){
 let c=clean(raw);let b='';const black='#151515';
 for(let i=0;i<2;i++){
  let x=12+i*43,y=12;
  b+=grp('HADAF_'+i,rect(x,y,16,30,'#fff',black,.22)+line(x,y+10,x+16,y+10,black,.2,'1 1')+circle(x+5,y+5,1.25,'none',black,.2)+circle(x+11,y+5,1.25,'none',black,.2)+(i===0?circle(x+8,y+22,.5,'none',black,.2):line(x+3,y+22,x+13,y+22,black,.2)+line(x+8,y+17,x+8,y+27,black,.2)+circle(x+8,y+22,2.5,'none',black,.18))+text(x+8,y-3,i?'Target':'Lubang Ø1',black,3.1,'Arial','middle',true));
 }
 b+=text(12,52,'Potong 16 × 30 mm; tekuk di garis putus (90°).',black,3,'Arial','start')+text(12,58,'Pasang kedua tab sejajar sumbu X.',black,3,'Arial','start')+text(12,64,'Matahari: hanya proyeksi pada target buram.',black,3,'Arial','start');
 return {id:'sights',title:'Tab pengamatan — pola',box:[0,0,115,75],body:b};
}
function overlay(p,c,angle,muri1,muri2,projection=true,axis='both'){
 let R=p.R,r1=R*muri1/60,r2=R*muri2/60,[x,y]=pt(r1,angle),[x2,y2]=pt(r2,angle),[tx,ty]=pt(p.cut+14,angle);
 const hot=c.thread, X=axis==='both'||axis==='x',Y=axis==='both'||axis==='y';
 let b=grp('SIM_THREAD',line(0,0,tx,ty,hot,.75)+circle(tx,ty,4,hot,c.ink,.35));
 if(projection&&(X||Y))b+=grp('SIM_PROJECTION',(X?line(x,y,x,0,hot,.7,'2 1')+circle(x,0,2.2,hot):'')+(Y?line(x,y,0,y,hot,.7,'2 1')+circle(0,y,2.2,hot):''));
 b+=grp('SIM_MARKERS',circle(x,y,3,c.bg,hot,1)+circle(x2,y2,2,hot,c.bg,.45));
 if(projection&&(X||Y)){
   const tag=(xx,yy,v,anchor='middle')=>`<text x="${f(xx)}" y="${f(yy)}" text-anchor="${anchor}" font-family="Arial" font-size="${f(Math.max(4,R/58))}" font-weight="700" fill="${hot}" stroke="${c.bg}" stroke-width="1.25" paint-order="stroke" dominant-baseline="central">${esc(v)}</text>`;
   b+=grp('SIM_READ_LABELS',(X?tag(Math.max(12,Math.min(R-12,x)),8,'X '+(muri1*sin(angle)).toFixed(2).replace('.',',')):'')+(Y?tag(5,Math.max(16,Math.min(R-6,y+3)),'Y '+(muri1*cos(angle)).toFixed(2).replace('.',','),'start'):''));
 }
 if(axis==='angle'){let [ax,ay]=pt(R+4,angle);b+=grp('SIM_ANGLE',circle(ax,ay,3.1,c.bg,hot,1));}
 return b;
}
function svgRoot(box,body,title){
 let [x,y,w,h]=box;return `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}mm" height="${f(h)}mm" viewBox="${box.map(f).join(' ')}"><title>${esc(title)}</title>${body}</svg>`;
}
function component(p,margin=2){let [x,y,w,h]=p.box;return svgRoot([x-margin,y-margin,w+2*margin,h+2*margin],p.body,p.title);}
function sheet(p){
 let [x,y,w,h]=p.box,W=Math.max(150,w+44),H=Math.max(150,h+46),t=(x,y,s,a='start')=>text(x,y,s,'#111',3,'Arial',a,false);
 let b=`<g transform="translate(${f(10-x)} ${f(10-y)})">${p.body}</g>`;
 b+=grp('CALIBRATION_X',line(10,H-19,110,H-19,'#111',.25)+line(10,H-22,10,H-16,'#111',.25)+line(110,H-22,110,H-16,'#111',.25)+t(10,H-11,'100 mm X  •  Cetak actual size 100%'));
 b+=grp('CALIBRATION_Y',line(W-12,10,W-12,110,'#111',.25)+line(W-15,10,W-9,10,'#111',.25)+line(W-15,110,W-9,110,'#111',.25)+`<g transform="rotate(-90 ${W-6} 60)">${t(W-6,60,'100 mm Y','middle')}</g>`);
 b+=t(10,H-5,p.title+' — '+(p.R?'R '+p.R+' mm':'pola komponen'));
 return svgRoot([0,0,W,H],b,p.title+' — 1:1');
}
function preview(p,c,a,m1,m2,withOverlay,axis){let [x,y,w,h]=p.box;return svgRoot([x-3,y-3,w+22,h+22],p.body+(withOverlay?grp('SIM_LAYER',overlay(p,c,a,m1,m2,true,axis)):''),p.title+' — preview');}
function specs(raw){
 let c=clean(raw),R=c.R,outer=R+30,cut=R+34,p=front(c);
 return [['Radius grid (R)',R,'mm'],['Radius busur terluar',outer,'mm'],['Radius kontur',cut,'mm'],['Panjang sisi papan (bounding)',p.box[2],'mm'],['Jarak 1 unit skala',R/60,'mm'],['Jarak 1° pada R',rad(1)*R,'mm'],['Jarak garis sudut '+c.minor+'°',rad(c.minor)*(R+1),'mm'],['Radius busur deklinasi',R*sin(c.eps),'mm'],['Jarak antar tab',R-28,'mm'],['Lubang pusat nominal',1.4,'mm'],['Benang saran',.4,'mm'],['Galat jika meleset 0,5 mm (ideal)',atan(.5/R),'°']];
}
G.RubuVector={defaults,palette,clean,front,back,bracket,component,sheet,preview,specs,pt,svgRoot,esc,overlay};
})(globalThis);
