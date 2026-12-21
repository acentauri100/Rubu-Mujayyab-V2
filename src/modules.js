/* Teaching modules: every step describes the actual angular/linear move. */
((G)=>{
const M=G.RubuMath,V=G.RubuVector;
const {sin,cos,tan,atan,asin,acos,atan2,wrap,signed,dms,coord,finite}=M;
const num=(v,d=3)=>finite(v)?v.toFixed(d).replace('.',','):'—';
const deg=(v,az=false)=>dms(v,1,az);
const time=(v,p)=>M.localTime(v,p,true);
const ist=h=>{if(!finite(h))return '—';let n=Math.round((12+h/15)*3600),s=n<0?'-':'';n=Math.abs(n);return s+String(Math.floor(n/3600)).padStart(2,'0')+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const fold=a=>{let v=Math.abs(signed(a));return v>90?180-v:v};
const step=(title,body,a=null,m=60,m2=30)=>({title,body,angle:a===null?null:Math.max(0,Math.min(90,fold(a))),muri:Math.max(0,Math.min(60,Math.abs(m))),muri2:Math.max(0,Math.min(60,Math.abs(m2)))});
const product=(title,a,b,modeA='sin',modeB='sin')=>{
 let fn={sin,cos},n=60*fn[modeA](a),result=n*fn[modeB](b),ang=modeB==='sin'?b:90-b;
 return [step(title+' · faktor pertama',`Baca ${modeA}(${deg(a)}). Pindahkan muri ke |jaib| = ${num(Math.abs(n))} dari pusat pada sisi linear. Simpan tanda ${n<0?'negatif':'positif'}.`,modeA==='sin'?a:90-a,60,Math.abs(n)),step(title+' · perkalian',`Muri tetap ${num(Math.abs(n))}; tarik khaith ke sudut ${deg(fold(ang))}. Baca proyeksi sittini. Dengan tanda kuadran hasil jaib = ${num(result)}; bagi 60 = ${num(result/60,6)}.`,ang,Math.abs(n))];
};
function baseModule(c){
 let a=c.a,b=c.b,n=c.muri,ratio=sin(a)*sin(b),decl=asin(sin(c.eps)*sin(c.lambda));
 let rows=[['Sudut khaith',deg(a)],['Muri awal (r/R × 60)',num(n)],['Jaib penuh = 60 sin α',num(60*sin(a))],['Tamam penuh = 60 cos α',num(60*cos(a))],['Proyeksi sittini pada muri',num(n*sin(a))],['Proyeksi tamam pada muri',num(n*cos(a))],['sin α × sin β',num(ratio,7)],['Tanjakan / tan α',a===90?'∞ / tak terdefinisi':num(tan(a),6)],['Mail awal (λ, ε)',deg(decl)]];
 let steps=[step('Baca nilai jaib dan tamam',`Tarik khaith ${deg(a)}. Muri pada ${num(n)}. Sittini (x) = ${num(n*sin(a))}; tamam (y) = ${num(n*cos(a))}. Bila muri 60, bagi pembacaan dengan 60 untuk sinus/kosinus.`,a,n),...product('Perkalian sinus',a,b),step('Mail / deklinasi taqribi',`Letakkan muri pada da’irah al-mail: 60 sin ε = ${num(60*sin(c.eps))}. Tarik khaith ke bu’d al-darajah ${deg(fold(c.lambda))}; x = |60 sin ε sin λ|. Qaus-kan x menjadi |δ|; beri tanda sesuai bujur ekliptika. δ = ${deg(decl)}.`,c.lambda,60*sin(c.eps))];
 return {headline:'Jaib, tamam dan operasi rubu’',value:num(60*sin(a))+' jaib',rows,steps,note:'Dasar konstruksi: Rujab; Panduan Rubu’ Bab I–IV, XI; Setiadi (2012) Bab IV hlm. 98–105. Sudut lebih dari 90° dilipat dengan tanda dipelihara di luar papan.'};
}
function qiblaModule(p,c){
 let q=M.qibla(p.lat,p.lon,c.klat,c.klon),a=atan2(Math.abs(q.E),Math.abs(q.N)),r=60*Math.hypot(q.E,q.N);
 let direction=(q.N>=0?'U':'S')+' '+deg(a)+' '+(q.E>=0?'T':'B');
 let rows=[['Azimut dari utara sejati',deg(q.az,true)],['Kuadran',direction],['Jarak sudut bola',deg(q.distance)],['Selisih bujur λK − λ',deg(q.L)],['60 E',num(60*q.E)],['60 N',num(60*q.N)],['Acuan Kakbah',coord(c.klat,true)+' / '+coord(c.klon,false)]];
 let steps=[...product('Komponen E',c.klat,q.L,'cos','sin'),...product('Komponen N pertama',p.lat,c.klat,'cos','sin'),
 ...product('Komponen N kedua · faktor φ dan φK',p.lat,c.klat,'sin','cos'),
 step('Komponen N kedua · cos Δλ',`Pertahankan muri pada |60 sin φ × cos φK| = ${num(Math.abs(60*sin(p.lat)*cos(c.klat)))}. Untuk cos Δλ, tarik khaith ke komplemen sudut lipat Δλ dan baca x. Dengan tanda, 60 sin φ × cos φK × cos Δλ = ${num(60*q.n2)}. Kurangi dari N pertama: 60 N = ${num(60*q.N)}.`,90-fold(q.L),Math.abs(60*sin(p.lat)*cos(c.klat))),
 step('Bentuk rasio arah',`Dari markaz cari titik (|60E|, |60N|) yaitu (${num(60*Math.abs(q.E))}, ${num(60*Math.abs(q.N))}). Arah khaith β = ${deg(a)}. Tentukan sisi U/S dan T/B dari tanda E,N.`,a,r),
 step('Pindahkan ke bidang horizontal',`Setel utara sejati dengan metode astronomis atau referensi terkalibrasi, lalu rotasi ${deg(q.az,true)} searah jarum jam. Rubu’ mengukur sudut kuadran; tidak menghasilkan utara sendiri.`,a,r)];
 return {headline:'Azimut kiblat',value:deg(q.az,true),rows,steps,qiblaAz:q.az,note:'Rumus segitiga bola dengan atan2 sebagai adaptasi kuadran global; Panduan Rubu’ Bab X dan Fadhilah & Indraswati (2020) hlm. 76–77 membahas cara konvensional. Kompas magnetik bukan acuan utara sejati.'};
}
function rashModule(p,date,c){
 let q=M.qibla(p.lat,p.lon,c.klat,c.klon),[a,b]=M.dayBounds(date,p),noon=M.transit(a,b,p),sun=M.position(noon,p).sun,dec=c.manual?c.dec:sun.dec;
 let fixed=M.fixedRashdul(p.lat,dec,q.az),events=M.rashdul(p,date,q.az);
 let rows=[['Azimut kiblat',deg(q.az,true)],['Deklinasi untuk hitung rubu’',deg(dec)],['Sumber δ',c.manual?'manual':'DE421 saat zawal'],['Koefisien a / b / c',[fixed.a,fixed.b,fixed.c].map(x=>num(x,6)).join(' / ')]];
 for(let i=0;i<fixed.roots.length;i++){let x=fixed.roots[i];rows.push(['Rubu’ / istiwa’ '+(i+1),ist(x.H)+' · '+x.kind],['Estimasi jam sipil δ tetap '+(i+1),time(noon+x.H/15*M.HOUR,p)])}
 if(!fixed.roots.length)rows.push(['Rubu’ δ tetap','Tidak ada solusi siang']);
 events.forEach((x,i)=>rows.push(['DE421 lokal '+(i+1),time(x.t,p)+' · '+x.kind],['Tinggi / azimut bayangan '+(i+1),deg(x.alt)+' / '+deg(x.shadow,true)],['Bayangan H='+c.gnomon+' mm',x.alt>0?num(c.gnomon/tan(x.alt),1)+' mm':'—']));
 if(!events.length)rows.push(['DE421','Tidak ada perpotongan garis kiblat ketika Matahari di atas ufuk']);
 let steps=[...product('Komponen deklinasi-lintang',dec,p.lat,'sin','cos'),step('Sudut bantu (adaptasi)',`Persamaan a sin H + b cos H = c. a = −cos δ cos B, b = cos δ sin φ sin B, c = sin δ cos φ sin B. M = √(a²+b²) = ${num(fixed.M,6)}. Gunakan jaib untuk membentuk produknya dan jaga tanda.`,dec,60*Math.abs(sin(dec))),step('Qaus-kan c/M',`Sin(H+U) = ${num(fixed.ratio,6)} dengan U=atan2(b,a). Qaus-kan nilai mutlak; uji kedua cabang serta tanda. Hasil disaring agar Matahari di atas ufuk.`,finite(fixed.ratio)&&Math.abs(fixed.ratio)<=1?asin(fixed.ratio):null,60)];
 for(let x of fixed.roots)steps.push(step('Sudut waktu (istiwa’)',`H = ${deg(x.H)}, waktu Matahari = ${ist(x.H)}. Jika |H| > 90°, baca komplemen ke 180°; pertahankan tanda. Tinggi Matahari ${deg(x.alt)}; ${x.kind}.`,x.H,60));
 if(events.length)steps.push(step('Praktik bayangan',`Pada ${time(events[0].t,p)}, gunakan bidang rata dan tongkat vertikal ${c.gnomon} mm. Panjang ideal ${num(c.gnomon/tan(events[0].alt),1)} mm; hindari cahaya terhalang. Jika bayangan berlawanan arah, balik garis 180°.`,events[0].alt,60));
 return {headline:'Rashdul kiblat lokal',value:events.length?time(events[0].t,p):'Tidak ada kejadian',rows,steps,qiblaAz:q.az,shadowAz:events[0]?.shadow,note:'Fadhilah & Indraswati (2020) hlm. 77–83: prosedur klasik menghasilkan waktu istiwa’; di sini persamaan kolinear vektor adalah adaptasi matematis dengan δ tetap. Pembanding DE421 mencari perpotongan aktual sambil menguji sisi bayangan. Selisih bukan kesalahan skala semata.'};
}
function prayerModule(p,date,c){
 let q=M.prayer(p,date,{k:c.asr,fajr:c.fajr,isha:c.isha,offsets:c.offsets}),dec=c.manual?c.dec:q.dec,asr=M.fixedAsr(p.lat,dec,c.asr);
 let h0=90-Math.abs(p.lat-dec),e=new Date(q.noon),utc=e.getUTCHours()+e.getUTCMinutes()/60+e.getUTCSeconds()/3600+e.getUTCMilliseconds()/M.HOUR;
 let eot=60*(((12-(utc+p.lon/15)+12)%24+24)%24-12);
 let rows=[['Lintang',coord(p.lat,true)],['δ rubu’',deg(dec)],['Deklinasi DE421 pada transit',deg(q.dec)],['Zawal (DE421)',time(q.noon,p)],['E waktu (estimasi, menit)',num(eot,3)],['Altitude meridian δ tetap',deg(h0)],['Asar h (δ tetap)',deg(asr)]];
 let table=q.events.map(ev=>{
  let h=ev.name==='Asar'?asr:ev.h,F=finite(h)?M.fixedHour(p.lat,dec,h):null,H=F&&finite(F.H)?(['Subuh','Terbit'].includes(ev.name)?-F.H:F.H):null;
  let ftime=ev.name==='Zuhur'?q.noon:(H===null?null:q.noon+H/15*M.HOUR);
  return {name:ev.name,h,H,F,ftime,raw:ev.t,result:ev.result,nameIstiwa:ev.name==='Zuhur'?'12:00:00':ist(H)};
 });
 let event=table.find(t=>t.name===c.event)||table[0],F=event.F;
 let A=60*sin(p.lat)*sin(dec),B=60*cos(p.lat)*cos(dec),steps=[...product('Bu’d al-qutr (A)',p.lat,dec),...product('Asl al-mutlaq (B)',p.lat,dec,'cos','cos')];
 if(event.name==='Asar'){
  steps.push(step('Ghayah dan bayangan',`h₀ = ${deg(h0)}; bayangan tengah hari per tinggi tongkat = cot h₀ = ${h0>0?num(1/tan(h0),5):'tidak layak'}. Tambahkan k = ${c.asr}. Pada kurva Asar adaptasi, set muri 60 sin h₀ dan putar sampai bersinggungan kurva A${c.asr}; h Asar = ${deg(asr)}.`,asr,h0>0?60*sin(h0):0));
 }
 if(F){
  steps.push(step('Jaib irtifa’ dan asl mu‘addal',`60 sin h = ${num(60*F.C)}; kurangi A=${num(A)} sehingga C−A = ${num(60*(F.C-F.A))}. Untuk Subuh/Isya gunakan tanda negatif di luar papan.`,event.h,60));
  steps.push(step('Pembagian dan qaus sudut waktu',`cos H = (C−A)/B = ${num(F.ratio,6)}. ${finite(F.H)?'Baca qaus |H| dengan komplemen bila >90°; H/15 dalam jam. Istiwa’ '+event.nameIstiwa:'Tidak ada kejadian geometris karena nilai berada di luar domain atau singular.'}`,F.H,60));
 }else steps.push(step('Zawal','Saat Matahari transit meridian atas, H ≈ 0°, waktu istiwa’ 12:00. Tambahkan ihtiyat yang ditetapkan.',0,60));
 let trows=table.map(x=>[x.name,deg(x.h),deg(x.H),x.nameIstiwa,time(x.ftime,p),time(x.raw,p),time(x.result,p)]);
 return {headline:'Waktu shalat · '+date,value:time(table.find(x=>x.name==='Zuhur').result,p),rows,steps,table:{head:['Waktu','h δ tetap','H','Istiwa’','Rubu’ δ tetap (sipil)','DE421 mentah','+ Ihtiyat'],rows:trows},note:'Zaki dkk. (2014) hlm. 102–109; Ardliansyah (2015) hlm. 9–15; Panduan Rubu’ Bab V–XIII; Fahamsyah dkk. (2023). Istilah A/B/C adalah nilai sinus ternormalisasi (×60 untuk rubu’). Waktu DE421 dicari dari tinggi geometris; ambang ufuk −0,8333° dengan dip ideal. Tidak ada estimasi lintang tinggi otomatis; nol lintasan ditandai —. Asar menggunakan δ pada transit; ihtiyat hanya pada kolom akhir; tidak mengklaim jadwal resmi lembaga.'};
}
function hilalModule(p,date,c){
 let h=M.hilal(p,date);
 if(h.t===null)return {headline:'Hilal saat terbenam',value:'Matahari tidak terbenam',rows:[['Tanggal',date]],steps:[step('Tidak ada ufuk terbenam','Tidak tersedia waktu acuan hilal pada tanggal lokal ini; pilih tanggal/tempat lain.')],note:'Hisab geometri membutuhkan kejadian terbenam.'};
 let m=h.z.moon,s=h.z.sun,rows=[['Matahari terbenam',time(h.t,p)],['Tinggi Bulan pusat, toposentris geometris',deg(m.alt)],['Azimut Bulan (utara sejati)',deg(m.az,true)],['Azimut Matahari',deg(s.az,true)],['Selisih azimut B−M',deg(h.deltaAz)],['Elongasi toposentris',deg(h.z.elong)],['Elongasi geosentris',deg(h.z.elongGeo)],['Ijtimak terdekat (aproksimasi)',time(h.conj,p)],['Umur terhadap ijtimak terdekat',num(h.age,2)+' jam'],['Bulan terbenam terdekat',time(h.moonset,p)],['Lag Bulan−Matahari',num(h.lag,2)+' menit'],['Fraksi iluminasi pendekatan',num(100*h.illum,2)+' %'],['Fase',h.waxing?'Membesar (sesudah konjungsi secara bujur)':'Mengecil / sebelum konjungsi']];
 let steps=[step('Siapkan arah pengamatan',`Ketika Matahari terbenam ${time(h.t,p)}, arah prediksi Bulan = ${deg(m.az,true)}, selisih azimut dari Matahari = ${deg(h.deltaAz)}. Gunakan arah sejati dari instrumen lain; rubu’ vertikal tidak menentukan azimut sendirian.`,h.deltaAz,60),step('Baca tinggi Bulan',`Tarik khaith ke |h| = ${deg(Math.abs(m.alt))}. ${m.alt<0?'Bulan di bawah ufuk, jangan menyatakan hasil teramati.':'Untuk observasi Bulan setelah Matahari terbenam, arahkan sisi bidik ke Bulan, biarkan syaqul bebas, baca qaus.'} Tinggi geometris pusat = ${deg(m.alt)}; refraksi/cuaca memengaruhi observasi.`,m.alt,60),step('Elongasi sebagai jarak sudut',`Sep = ${deg(h.z.elong)} dari vektor Matahari/Bulan. Ini hasil hisab, bukan jarak yang otomatis diketahui hanya dengan mengukur tinggi masing-masing. Rubu’ dapat membaca sudut yang telah dihitung.`,h.z.elong,60)];
 return {headline:'Posisi hilal saat terbenam',value:deg(m.alt),rows,steps,sky:{sun:s,moon:m},note:'Musliatin dkk. (2026), hlm. 118–119 membedakan hisab dan pengamatan. Posisi DE421 diolah dengan koreksi parallax WGS84, altitude geometris tanpa refraksi aktual. Ijtimak via bujur ekliptika mean obliquity; umur dan iluminasi pendekatan. Tidak menentukan awal bulan atau memastikan visibilitas.'};
}
function eclipseModule(p,date,c){
 let solar=c.eclipse==='solar',q=solar?M.solarEclipse(p,date):M.lunarEclipse(p,date,c.atmos);
 let rows=[['Jenis',q.type],['Maksimum gerhana geometris',q.contacts.length?time(q.max,p):'—']],steps=[];
 if(solar&&q.contacts.length){
  rows.push(['Separasi pusat',deg(q.z.sep)],['Semidiameter Matahari',deg(q.z.sr)],['Semidiameter Bulan',deg(q.z.mr)],['Tinggi Matahari maksimum',deg(q.z.sunAlt)]);
  if(finite(q.mag))rows.push(['Magnitudo diameter (aproksimasi)',num(q.mag,5)]);
  if(q.contacts.length)steps.push(step('Kontak disk',`Jarak pusat pada maksimum = ${deg(q.z.sep)}. Kontak luar jika d = r☉+r☾, dalam jika d = |r☉−r☾|. Skala rubu’ 0–90° terlalu kasar untuk pembacaan kontak presisi; gunakan angka DE421.`,q.z.sep,60));
 }else if(!solar&&q.contacts.length){
  rows.push(['Jarak sumbu bayangan',num(q.z.d,1)+' km'],['Radius umbra',num(q.z.u,1)+' km'],['Radius penumbra',num(q.z.pen,1)+' km'],['Pembesar radius Bumi',num(c.atmos,3)]);
  if(finite(q.mag))rows.push(['Magnitudo umbra',num(q.mag,5)]);
  if(q.contacts.length)steps.push(step('Perpotongan bayangan',`Jarak sumbu = ${num(q.z.d,1)} km. P1/P4: d = rP+rB; U1/U4: d = rU+rB; U2/U3: d = rU−rB. Radius bayangan dihitung dengan pendekatan kerucut; rubu’ sebagai alat perkalian trig.`,q.z.a,60));
 }
 let val=asin(sin(c.A1)*sin(c.obl));
 steps.push(...product('Mail Asyir I (contoh Setiadi)',c.obl,c.A1),step('Qaus-kan MA1',`sin MA1 = sin A1 × sin Obl = ${num(sin(c.A1)*sin(c.obl),7)}; balik melalui busur, MA1 = ${deg(val)}. Ini latihan satu komponen rumus gerhana, BUKAN prediksi seluruh kontak dari MA1 saja.`,val,60));
 rows.push(['Latihan MA1',deg(val)]);
 let table=q.contacts.length?{head:['Kontak','Waktu lokal','Altitude pusat','Ufuk geometris'],rows:q.contacts.map(x=>[x.id,time(x.t,p),deg(x.alt),x.t===null?'Tidak terjadi':x.alt>0?'Di atas':'Di/bawah ufuk'])}:null;
 return {headline:solar?'Gerhana Matahari lokal':'Gerhana Bulan global · visibilitas lokal',value:q.type,rows,steps,table,eclipseModel:{solar,q},note:'Setiadi (2012), Bab IV hlm. 98–105: rubu’ menyelesaikan operasi trigonometri pada rumus gerhana, termasuk MA1. Kontak pada aplikasi adalah tambahan modern DE421: cakram topocentric (Matahari) atau kerucut bayangan geosentris dengan parameter atmosfer (Bulan). Tidak merupakan replika lengkap metode Khazin, efemeris kontak resmi, atau peta jalur gerhana. Untuk observasi Matahari diperlukan perlindungan khusus; jangan melihat langsung atau melalui pinhole/alat bidik.'};
}
G.RubuModules={baseModule,qiblaModule,rashModule,prayerModule,hilalModule,eclipseModule,num,deg,fold,ist};
})(globalThis);
