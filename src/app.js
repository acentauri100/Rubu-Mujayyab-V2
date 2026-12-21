'use strict';
(()=>{
const M=RubuMath,V=RubuVector,U=RubuModules,L=RubuLessons,$=id=>document.getElementById(id),esc=V.esc;
const colorNames={bg:'Bidang',ink:'Angka',grid:'Grid kecil',majorColor:'Grid utama',tajib:'Setengah lingkaran',mail:'Deklinasi',asr:'Asar',shadow:'Rasio bayangan',thread:'Benang & bandul'};
const layerNames={tajib:'Dua setengah lingkaran',mail:'Busur deklinasi',asr:'Kurva Asar',shadow:'Rasio bayangan 7/12',clock:'Busur jam'};
let module='basic',view='assembly',design=V.defaults,parts={},result=null,selectedStep=-1,searchTimer,axis='both',motion=0,autoTimer=0,playing=false;
const buttons=['frontSVG','backSVG','sightSVG','printFront','printBack','printSight','specCSV','saveJSON'];
const allFieldIDs=['location','lat','lon','date','elev','tzMode','tz','offset','a','b','lambda','basicMarker','klat','klon','gnomon','decMode','dec','fajr','isha','asr','event','iSubuh','iZuhur','iAsar','iMaghrib','iIsya','eclipse','atmos','A1','obl','R','minor','palette','font','size','stroke','major','eps','bold','angle','muri','muri2',...Object.keys(colorNames).map(k=>'c_'+k),...Object.keys(layerNames).map(k=>'l_'+k)];
const n=(id,min=-Infinity,max=Infinity)=>{let v=Number($(id).value);if($(id).value===''||!Number.isFinite(v)||v<min||v>max)throw Error('Nilai '+id+' harus antara '+min+' dan '+max+'.');return v;};
const setStatus=(id,msg,error=false)=>{$(id).textContent=msg;$(id).classList.toggle('err',error)};
function markDirty(msg){stopPlayback();cancelMotion();result=null;selectedStep=-1;showLesson();$('moduleCSV').disabled=true;$('resultNote').textContent=msg;$('steps').textContent='';$('eventTable').textContent='';$('results').textContent='';$('supplement').textContent='';$('resultValue').textContent='—';setStatus('computeStatus',msg)}
function getLoc(){let tz=$('tzMode').value==='iana'?$('tz').value.trim():null;if($('tzMode').value==='iana'&&!tz)throw Error('Isi zona IANA.');if(tz)M.offset(Date.now(),tz);
 let date=$('date').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'2000-01-01'||date>'2050-12-31')throw Error('Rentang tanggal 2000–2050.');
 return {p:{name:$('location').value.trim()||'Lokasi',lat:M.parseDMS($('lat').value,90),lon:M.parseDMS($('lon').value,180),elev:n('elev',0,6000),tz,offset:n('offset',-14,14)},date};}
function getDesign(){
 let c={R:n('R',150,400),minor:n('minor'),palette:$('palette').value,font:$('font').value,size:n('size',2.3,5),stroke:n('stroke',.08,.5),major:n('major',.12,.9),eps:n('eps',22,25),bold:$('bold').checked,show:{}};
 for(let k of Object.keys(colorNames))c[k]=$('c_'+k).value;
 for(let k of Object.keys(layerNames))c.show[k]=$('l_'+k).checked;
 return V.clean(c);
}
function moduleCfg(){let c={a:n('a',0,90),b:n('b',0,90),lambda:n('lambda',0,360),eps:n('eps',22,25),muri:n('basicMarker',0,60)};
 if(['qibla','rashdul'].includes(module)){c.klat=M.parseDMS($('klat').value,90);c.klon=M.parseDMS($('klon').value,180);}
 if(['rashdul','prayer'].includes(module)){c.manual=$('decMode').value==='manual';c.dec=c.manual?M.parseDMS($('dec').value,90):0;if(c.manual&&Math.abs(c.dec)>30)throw Error('Deklinasi Matahari harus sekitar ±23,5° (batas input ±30°).');}
 if(module==='rashdul')c.gnomon=n('gnomon',10,2000);
 if(module==='prayer'){c.fajr=n('fajr',-30,-5);c.isha=n('isha',-30,-5);c.asr=n('asr',1,2);c.event=$('event').value;c.offsets={};for(let k of ['Subuh','Zuhur','Asar','Maghrib','Isya'])c.offsets[k]=n('i'+k,-30,30);}
 if(module==='eclipse'){c.eclipse=$('eclipse').value;c.atmos=n('atmos',1,1.04);c.A1=n('A1',0,360);c.obl=n('obl',22,25);}
 return c;
}
function geometry(){
 cancelMotion();stopPlayback();
 if(result&&selectedStep>=0){$('lessonStatus').textContent='Desain diubah; klik langkah aktif untuk mengulang gerakan.';}
 try{design=getDesign();parts={front:V.front(design),back:V.back(design),sights:V.bracket(design)};renderPreview();renderSpecs();
 for(let b of buttons)$(b).disabled=false;
 setStatus('designStatus',`R grid ${design.R} mm; radius busur ${parts.front.outer} mm; jarak 1 unit ${(design.R/60).toFixed(2)} mm. Master bersih tanpa benang virtual. Font perangkat: cek sebelum cetak.`);
 }catch(e){parts={};$('preview').textContent='—';$('specs').textContent='';for(let b of buttons)$(b).disabled=true;setStatus('designStatus',e.message,true);}
}
function setupGeometryInputs(){
 $('colors').innerHTML=Object.entries(colorNames).map(([key,label])=>`<label>${label}<input type="color" id="c_${key}" value="${V.defaults[key]}"></label>`).join('');
 $('layers').innerHTML=Object.entries(layerNames).map(([key,label])=>`<label><input type="checkbox" id="l_${key}" checked> ${label}</label>`).join('');
 for(let k of Object.keys(colorNames))$('c_'+k).addEventListener('input',()=>{$('palette').value='custom';geometry()});
 for(let k of Object.keys(layerNames))$('l_'+k).addEventListener('change',geometry);
 $('palette').addEventListener('change',()=>{let p=V.palette[$('palette').value];if(p)for(let k of Object.keys(p))$('c_'+k).value=p[k];geometry()});
 $('preset').addEventListener('change',()=>{if($('preset').value!=='custom'){$('R').value=$('preset').value;geometry()}});
 for(let id of ['R','minor','font','size','stroke','major','eps','bold']){
 $(id).addEventListener('input',()=>{if(id==='R')$('preset').value=['180','240','300','360'].includes($('R').value)?$('R').value:'custom';geometry();if(id==='eps')markDirty('ε berubah; hitung ulang modul.')});
 }
 $('resetDesign').addEventListener('click',()=>{for(let k of ['R','minor','font','size','stroke','major','eps','palette'])$(k).value=V.defaults[k];$('minor').value='.5';$('preset').value='240';$('bold').checked=true;for(let k of Object.keys(colorNames))$('c_'+k).value=V.defaults[k];for(let k of Object.keys(layerNames))$('l_'+k).checked=true;geometry();markDirty('Desain dikembalikan; hitung ulang modul.')});
}
function renderPreview(){
 if(!parts.front)return;
 let a=n('angle',0,90),m=n('muri',0,60),m2=n('muri2',0,60);
 let p=view==='back'?parts.back:view==='sights'?parts.sights:parts.front;
 $('preview').innerHTML=view==='sheet'?V.sheet(p):V.preview(p,design,a,m,m2,view==='assembly',axis);
 renderMotion();
 document.querySelectorAll('.legend i').forEach((e,i)=>e.style.background=[design.tajib,design.mail,design.asr,design.shadow][i]);
 $('preview').classList.toggle('drag',view==='assembly');
}
function renderMotion(){
 let a=n('angle',0,90),m=n('muri',0,60),m2=n('muri2',0,60);
 let g=$('preview').querySelector('#SIM_LAYER');if(g&&parts.front)g.innerHTML=V.overlay(parts.front,design,a,m,m2,true,axis);
 $('angleOut').textContent=M.dms(a,1);$('muriOut').textContent=m.toFixed(2).replace('.',',');$('muri2Out').textContent=m2.toFixed(2).replace('.',',');
 let cards=[['Sudut benang (°)',a],['Jarak penanda 1 (0–60)',m],['Angka atas (X)',m*M.sin(a)],['Angka kiri (Y)',m*M.cos(a)]];
 $('readings').innerHTML=cards.map(([l,v])=>`<div class="reading"><small>${l}</small><strong>${v.toFixed(3).replace('.',',')}</strong></div>`).join('');
}
function cancelMotion(){if(motion)cancelAnimationFrame(motion);motion=0;}
function stopPlayback(){clearTimeout(autoTimer);autoTimer=0;playing=false;if($('playSteps'))$('playSteps').textContent='▶ Putar otomatis';}
function manualMotion(){stopPlayback();cancelMotion();axis='both';renderMotion();$('lessonStatus').textContent='Gerakan manual. Klik Ulang atau pilih langkah untuk kembali ke panduan.';}
function showLesson(){
 let s=result?.steps?.[selectedStep],len=result?.steps?.length||0;
 $('lessonProgress').textContent=s?`Langkah ${selectedStep+1} dari ${len}`:'Panduan praktik';
 $('lessonKind').textContent=s?.kind||'—';$('lessonBar').max=Math.max(1,len);$('lessonBar').value=s?selectedStep+1:0;
 $('lessonTitle').textContent=s?.title||'Hitung modul terlebih dahulu';
 $('lessonBody').textContent=s?.body||'Pilih contoh atau ubah parameter, lalu hitung.';
 $('lessonRead').textContent=s?.read||'';$('prevStep').disabled=!s||selectedStep===0;$('nextStep').disabled=!s||selectedStep===len-1;$('playSteps').disabled=!s;$('restartStep').disabled=!s;
 $('steps').querySelectorAll('[data-step]').forEach(el=>el.classList.toggle('active',+el.dataset.step===selectedStep));
}
function animateTo(s){
 cancelMotion();axis=s.axis||'none';if(view!=='assembly')selectView('assembly');
 if(s.angle===null){renderMotion();$('lessonStatus').textContent='Langkah ini tidak memerlukan gerakan alat.';return;}
 const from=['angle','muri','muri2'].map(id=>Number($(id).value)),target=[s.angle,s.muri,s.muri2],speed=Number($('lessonSpeed').value),duration=(matchMedia('(prefers-reduced-motion: reduce)').matches?0:950*speed),t0=performance.now();
 $('lessonStatus').textContent='Benang dan penanda sedang bergerak…';$('lessonRead').textContent='Perhatikan garis baca saat gerakan selesai.';
 function tick(now){let t=duration?Math.min(1,(now-t0)/duration):1,k=t*t*(3-2*t);['angle','muri','muri2'].forEach((id,i)=>{$(id).value=from[i]+(target[i]-from[i])*k;});renderMotion();
 if(t<1)motion=requestAnimationFrame(tick);else{motion=0;$('lessonStatus').textContent='Posisi tercapai. Baca angka hasil.';$('lessonRead').textContent=s.read;}}
 motion=requestAnimationFrame(tick);
}
function applyStep(i,scroll=false){if(!result||i<0||i>=result.steps.length)return;selectedStep=i;showLesson();animateTo(result.steps[i]);if(scroll)$('lessonCard').scrollIntoView({behavior:'smooth',block:'start'});}
function scheduleNext(){if(!playing||!result)return;let s=result.steps[selectedStep];clearTimeout(autoTimer);autoTimer=setTimeout(()=>{if(!playing||!result)return;if(selectedStep>=result.steps.length-1){stopPlayback();$('lessonStatus').textContent='Selesai. Anda dapat mengulang atau memilih langkah tertentu.';return;}applyStep(selectedStep+1);scheduleNext();},Math.max(3300,Math.min(11500,(s.body.length+s.read.length)*32))*Number($('lessonSpeed').value));}
function play(){if(!result)return;if(playing){stopPlayback();$('lessonStatus').textContent='Pemutaran otomatis dijeda.';return;}playing=true;$('playSteps').textContent='Ⅱ Jeda';if(selectedStep===result.steps.length-1)applyStep(0);scheduleNext();}
function renderSpecs(){$('specs').innerHTML='<table><tbody>'+V.specs(design).map(row=>'<tr>'+row.map((v,i)=>'<td>'+esc(i===1?Number(v.toFixed(4)):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function selectView(v){view=v;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===v));renderPreview()}
function showModule(v,doCalc=true){stopPlayback();cancelMotion();module=v;selectedStep=-1;$('lessonEventWrap').hidden=v!=='prayer';$('exampleBtn').textContent=({basic:'Contoh sinus 30° × 60°',qibla:'Contoh kiblat · Semarang',rashdul:'Contoh bayangan · Semarang',prayer:'Contoh waktu sholat · Semarang',hilal:'Contoh hilal · 19 Mar 2026',eclipse:'Contoh gerhana · Dallas'})[v];document.querySelectorAll('[data-module]').forEach(b=>b.classList.toggle('active',b.dataset.module===v));document.querySelectorAll('[data-param]').forEach(el=>el.hidden=!el.dataset.param.split(' ').includes(v));
 $('decLabel').hidden=$('decMode').value!=='manual';if(doCalc)calculate();}
function supplemental(r){
 if(Number.isFinite(r.qiblaAz)){
  let pt=(a,r=55)=>[75+r*M.sin(a),75-r*M.cos(a)],q=pt(r.qiblaAz),s=Number.isFinite(r.shadowAz)?pt(r.shadowAz,48):null;
  let body=`<svg viewBox="0 0 240 150" role="img" aria-label="Azimut kiblat"><circle cx="75" cy="75" r="56" fill="#fff" stroke="#8ca99b"/><path d="M75 19V131M19 75H131" stroke="#cad9cf"/><path d="M75 75L${q.join(' ')}" stroke="#166d50" stroke-width="4"/><circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#166d50"/>${s?`<path d="M75 75L${s.join(' ')}" stroke="#d04632" stroke-width="3"/>`:''}<g font-family="Arial" font-size="10" text-anchor="middle" fill="#3d5b53"><text x="75" y="13">U</text><text x="139" y="78">T</text><text x="75" y="144">S</text><text x="10" y="78">B</text></g><g font-family="Arial" font-size="10" fill="#365e52"><text x="147" y="54">Kiblat</text><text x="147" y="69" font-weight="bold">${esc(M.dms(r.qiblaAz,1,true))}</text>${s?'<text x="147" y="101" fill="#c34d38">Merah: bayangan</text>':''}</g></svg>`;return body;
 }
 if(r.sky){
  let {sun,moon}=r.sky,d=M.signed(moon.az-sun.az),K=Math.max(10,Math.abs(d)+3,Math.abs(moon.alt)+3),x=130+d*90/K,y=83-moon.alt*68/K;
  return `<svg viewBox="0 0 260 145" role="img" aria-label="Posisi Bulan terhadap Matahari"><rect x="8" y="8" width="244" height="75" rx="4" fill="#e6eff1"/><path d="M8 83H252" stroke="#798b82"/><circle cx="130" cy="${83-sun.alt*68/K}" r="6" fill="#dd9e38"/><circle cx="${x}" cy="${y}" r="5" fill="#395f70"/><g font-size="10" fill="#2b4b46" font-family="Arial"><text x="10" y="78">Ufuk 0°</text><text x="130" y="115" text-anchor="middle">Δ azimut ${esc(M.dms(d,1))}</text><text x="130" y="129" text-anchor="middle">h Bulan ${esc(M.dms(moon.alt,1))}</text><text x="145" y="17">Sketsa relatif, tidak berskala disk</text></g></svg>`;
 }
 if(r.eclipseModel){
  let {solar,q}=r.eclipseModel;if(!q.contacts.length)return '';
  if(solar){let max=Math.max(q.z.sr,q.z.mr,q.z.sep)*1.5,K=47/max,dx=q.z.sep*K;
   return `<svg viewBox="0 0 240 130" role="img" aria-label="Sketsa gerhana Matahari"><circle cx="115" cy="57" r="${q.z.sr*K}" fill="#eab34e" stroke="#b88625"/><circle cx="${115+dx}" cy="57" r="${q.z.mr*K}" fill="#263a3b" opacity=".85"/><text x="120" y="119" text-anchor="middle" font-size="10" font-family="Arial" fill="#355b55">Geometri disk pada maksimum (arah relatif)</text></svg>`;
  }else{let K=51/Math.max(q.z.pen,q.z.d+1737.4),dx=q.z.d*K;return `<svg viewBox="0 0 240 133" role="img" aria-label="Sketsa gerhana Bulan"><circle cx="110" cy="58" r="${q.z.pen*K}" fill="#d5dad6" stroke="#8c9c92"/><circle cx="110" cy="58" r="${q.z.u*K}" fill="#5f7772"/><circle cx="${110+dx}" cy="58" r="${1737.4*K}" fill="#c88662" stroke="#b2734b"/><text x="120" y="123" text-anchor="middle" font-size="10" font-family="Arial" fill="#355b55">Umbra, penumbra dan Bulan (jarak relatif)</text></svg>`;}
 }
 return '';
}
function calculate(){
 stopPlayback();cancelMotion();
 try{let c=moduleCfg(),r,p,date;
 if(module==='basic')r=U.baseModule(c);else{({p,date}=getLoc());r=module==='qibla'?U.qiblaModule(p,c):module==='rashdul'?U.rashModule(p,date,c):module==='prayer'?U.prayerModule(p,date,c):module==='hilal'?U.hilalModule(p,date,c):U.eclipseModule(p,date,c);}
 r=L.decorate(r,module,p,date,c);result=r;selectedStep=0;
 $('resultTitle').textContent=r.headline;$('resultValue').textContent=r.value;$('resultNote').textContent=r.note;
 $('results').innerHTML='<tbody>'+r.rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody>';
 $('eventTable').innerHTML=r.table?'<table><thead><tr>'+r.table.head.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+r.table.rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'';
 $('supplement').innerHTML=supplemental(r);$('supplement').classList.toggle('supplement',!!$('supplement').innerHTML);
 $('steps').innerHTML=r.steps.map((s,i)=>`<article class="step" data-step="${i}"><button aria-label="Simulasikan langkah ${i+1}">${i+1}</button><div><h3>${esc(s.title)}</h3><small>${esc(s.kind)}</small><p>${esc(s.body)}</p><p class="read-text">${esc(s.read)}</p></div></article>`).join('');
 $('steps').querySelectorAll('[data-step]').forEach(el=>el.addEventListener('click',()=>{stopPlayback();applyStep(+el.dataset.step,true)}));
 $('lessonEvent').value=$('event').value;axis='both';$('angle').value=30;$('muri').value=60;$('muri2').value=0;showLesson();selectView('assembly');applyStep(0);
 $('moduleCSV').disabled=false;setStatus('computeStatus','Hasil diperbarui. Gunakan tombol Berikutnya atau Putar otomatis.');
 }catch(e){result=null;selectedStep=-1;showLesson();$('resultTitle').textContent='Periksa parameter';$('resultValue').textContent='—';$('resultNote').textContent=e.message;$('results').textContent='';$('eventTable').textContent='';$('supplement').textContent='';$('steps').textContent='';$('moduleCSV').disabled=true;setStatus('computeStatus',e.message,true);}
}
function csv(rows){return '\ufeff'+rows.map(row=>row.map(v=>{let t=String(v??'');if(typeof v==='string'&&/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}).join(',')).join('\r\n')}
function download(name,text,type){let u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function downloadPart(id,sheet=false){if(parts[id])download('Rubu_'+id+'_R'+design.R+(sheet?'_1-1':'')+'.svg',sheet?V.sheet(parts[id]):V.component(parts[id]),'image/svg+xml')}
function writeSettings(){return Object.fromEntries(allFieldIDs.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]))}
function setSettings(vals){for(let id of allFieldIDs){if(!Object.hasOwn(vals,id))continue;let el=$(id),v=vals[id];if(el.type==='checkbox'){if(typeof v!=='boolean')throw Error('Checkbox invalid');el.checked=v;}else{if(typeof v!=='string'&&typeof v!=='number')throw Error('Nilai invalid');el.value=v;}}}
function locationVisibility(){$('tzBadge').hidden=$('tzMode').value!=='iana';$('offsetBadge').hidden=$('tzMode').value!=='fixed';}
const cityRows=CITY_DB.rows;
let countryNames;try{countryNames=new Intl.DisplayNames(['id'],{type:'region'})}catch{}
const nameCountry=c=>{try{return countryNames?.of(c)||CITY_DB.countries[c]||c}catch{return CITY_DB.countries[c]||c}};
const normalize=t=>String(t??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
function searchCities(){let q=normalize($('citySearch').value),cc=$('country').value;
 let p=cityRows.filter(r=>(!cc||r[3]===cc)&&(!q||[r[1],r[2],r[8],r[10],nameCountry(r[3])].some(x=>normalize(x).includes(q))));
 p.sort((a,b)=>((normalize(b[1]).startsWith(q)?1:0)-(normalize(a[1]).startsWith(q)?1:0))||b[7]-a[7]);
 $('cityList').innerHTML=p.slice(0,80).map(r=>`<option value="${esc(r[0])}">${esc(r[1]+' · '+nameCountry(r[3])+(r[8]?' · '+r[8]:''))}</option>`).join('');
 if(p.length)$('cityList').selectedIndex=0;setStatus('locationStatus',p.length+' lokasi cocok · tampil '+Math.min(80,p.length)+'.');
}
function selectLocation(name,lat,lon,tz,elev=0){$('location').value=name;$('lat').value=M.coord(lat,true);$('lon').value=M.coord(lon,false);$('elev').value=elev;$('tzMode').value='iana';$('tz').value=tz||'UTC';locationVisibility();}
function example(kind){if(kind==='hilal'){selectLocation('Semarang, Indonesia',-6.9925,110.4225,'Asia/Jakarta');$('date').value='2026-03-19'}else{selectLocation('Dallas, Texas',32.7767,-96.797,'America/Chicago');$('date').value=kind==='solar'?'2024-04-08':'2025-03-13';$('eclipse').value=kind;}calculate();}
function loadLessonExample(){
 stopPlayback();cancelMotion();
 if(module==='hilal')return example('hilal');
 if(module==='eclipse')return example($('eclipse').value);
 if(module==='basic'){$('a').value=30;$('b').value=60;$('basicMarker').value=60;$('lambda').value=40;}
 else{selectLocation('Semarang, Indonesia (contoh)',-6.9925,110.4225,'Asia/Jakarta');$('date').value=module==='rashdul'?'2019-02-03':'2026-12-20';$('klat').value='21°25′20,95″ LU';$('klon').value='39°49′34,34″ BT';$('decMode').value='de421';$('decLabel').hidden=true;if(module==='prayer'){$('fajr').value=-20;$('isha').value=-18;$('asr').value=1;for(let k of ['Subuh','Zuhur','Asar','Maghrib','Isya'])$('i'+k).value=2;}}
 calculate();setStatus('locationStatus','Contoh latihan dimuat. Anda dapat mengganti tempat, tanggal, dan kriteria.');
}
function init(){
 setupGeometryInputs();
 $('exampleBtn').addEventListener('click',loadLessonExample);$('jumpInputs').addEventListener('click',()=>$('inputPanel').scrollIntoView({behavior:'smooth',block:'start'}));
 $('prevStep').addEventListener('click',()=>{stopPlayback();applyStep(selectedStep-1)});$('nextStep').addEventListener('click',()=>{stopPlayback();applyStep(selectedStep+1)});$('restartStep').addEventListener('click',()=>{stopPlayback();applyStep(0)});$('playSteps').addEventListener('click',play);$('lessonEvent').addEventListener('change',()=>{$('event').value=$('lessonEvent').value;calculate()});
 let opt=Object.keys(CITY_DB.countries).sort((a,b)=>nameCountry(a).localeCompare(nameCountry(b),'id'));
 $('country').innerHTML+=[...opt].map(c=>`<option value="${esc(c)}">${esc(nameCountry(c))}</option>`).join('');
 $('citySearch').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(searchCities,180)});$('country').addEventListener('change',searchCities);
 $('useCity').addEventListener('click',()=>{let r=cityRows.find(r=>String(r[0])===$('cityList').value);if(r){selectLocation(r[1]+', '+nameCountry(r[3]),r[4],r[5],r[6]);setStatus('locationStatus','Preset kota dipilih. Periksa elevasi dan lokasi aktual.');calculate()}});
 $('gps').addEventListener('click',()=>{if(!navigator.geolocation){setStatus('locationStatus','GPS tidak tersedia; isi manual.',true);return}navigator.geolocation.getCurrentPosition(x=>{let z=x.coords;selectLocation('GPS perangkat',z.latitude,z.longitude,Intl.DateTimeFormat().resolvedOptions().timeZone,0);setStatus('locationStatus','GPS ±'+Math.round(z.accuracy)+' m; zona perangkat, elevasi 0 m. Periksa zona/elevasi.');calculate()},e=>setStatus('locationStatus','GPS tidak berhasil; pakai manual atau preset. '+e.message,true),{enableHighAccuracy:true,timeout:15000})});
 $('tzMode').addEventListener('change',()=>{locationVisibility();markDirty('Zona diubah; hitung ulang.')});$('decMode').addEventListener('change',()=>{$('decLabel').hidden=$('decMode').value!=='manual';markDirty('Deklinasi diubah; hitung ulang.')});
 document.querySelectorAll('[data-module]').forEach(b=>b.addEventListener('click',()=>showModule(b.dataset.module)));
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{stopPlayback();cancelMotion();selectView(b.dataset.view)}));
 for(let id of ['angle','muri','muri2'])$(id).addEventListener('input',manualMotion);
 let moving=false,host=$('preview');function pointer(e){if(!moving||view!=='assembly')return;let svg=host.querySelector('svg'),ctm=svg?.getScreenCTM();if(!ctm)return;let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(ctm.inverse());let a=M.atan2(p.x,p.y);$('angle').value=Math.min(90,Math.max(0,a));manualMotion();}
 host.addEventListener('pointerdown',e=>{if(view==='assembly'){stopPlayback();cancelMotion();moving=true;host.setPointerCapture(e.pointerId);pointer(e)}});
 host.addEventListener('pointermove',pointer);host.addEventListener('pointerup',()=>moving=false);host.addEventListener('pointercancel',()=>moving=false);
 $('calculate').addEventListener('click',()=>{calculate();if(result&&innerWidth<851)$('lessonCard').scrollIntoView({behavior:'smooth',block:'start'})});
 for(let id of ['location','lat','lon','date','elev','tz','offset','a','b','lambda','basicMarker','klat','klon','gnomon','dec','fajr','isha','asr','event','iSubuh','iZuhur','iAsar','iMaghrib','iIsya','eclipse','atmos','A1','obl'])$(id).addEventListener('change',()=>markDirty('Parameter berubah; klik Hitung modul.'));
 $('exampleHilal').addEventListener('click',()=>example('hilal'));$('exampleSolar').addEventListener('click',()=>example('solar'));$('exampleLunar').addEventListener('click',()=>example('lunar'));
 for(let [btn,id,s] of [['frontSVG','front',false],['backSVG','back',false],['sightSVG','sights',false],['printFront','front',true],['printBack','back',true],['printSight','sights',true]])$(btn).addEventListener('click',()=>downloadPart(id,s));
 $('specCSV').addEventListener('click',()=>download('Rubu_spesifikasi_R'+design.R+'.csv',csv([['Parameter','Nilai','Unit'],...V.specs(design)]),'text/csv;charset=utf-8'));
 $('moduleCSV').addEventListener('click',()=>{if(result)download('Rubu_'+module+'_'+$('date').value+'.csv',csv([['Modul',result.headline],['Lokasi',$('location').value],...result.rows,[],...(result.table?[result.table.head,...result.table.rows]:[]),[],['Langkah','Gerakan / tindakan','Pembacaan'],...result.steps.map(x=>[x.title,x.body,x.read]),['Batas',result.note]]),'text/csv;charset=utf-8')});
 $('saveJSON').addEventListener('click',()=>download('Rubu_settings_V2.json',JSON.stringify({schema:1,module,values:writeSettings()},null,2),'application/json'));
 $('loadJSON').addEventListener('click',()=>$('jsonFile').click());$('jsonFile').addEventListener('change',async()=>{let old=writeSettings(),oldmodule=module;try{let f=$('jsonFile').files[0];if(!f)return;if(f.size>100000)throw Error('File terlalu besar.');let a=JSON.parse(await f.text());if(a.schema!==1||!['basic','qibla','rashdul','prayer','hilal','eclipse'].includes(a.module)||!a.values||typeof a.values!=='object')throw Error('Skema JSON tidak dikenal.');setSettings(a.values);getDesign();getLoc();module=a.module;moduleCfg();locationVisibility();showModule(module,false);geometry();calculate();if(!result)throw Error('Parameter modul hasil impor tidak valid.');}catch(e){setSettings(old);locationVisibility();showModule(oldmodule,false);geometry();calculate();setStatus('computeStatus','Import gagal: '+e.message,true)}finally{$('jsonFile').value=''}});
 $('citySearch').value='Semarang';searchCities();$('citySearch').value='';locationVisibility();geometry();showModule('basic');
}
init();
})();
