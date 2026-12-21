/* Guided lessons use the SAME math model as the result tables; the plate only
   represents a quadrant (0–90°). Signed arithmetic and civil-time corrections
   are explicitly external to the physical instrument. */
((G)=>{
const M=G.RubuMath,{sin,cos,tan,atan2,asin,acos,wrap,signed,finite}=M;
const num=(v,d=3)=>finite(v)?v.toFixed(d).replace('.',','):'—';
const ang=v=>M.dms(v,1),az=v=>M.dms(v,1,true),time=(v,p)=>M.localTime(v,p,true);
const fold=v=>{let a=Math.abs(signed(v));return a>90?180-a:a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const step=(title,body,read,a=null,m=60,axis='none',kind='Gerakkan alat',m2=0)=>({title,body,read,angle:finite(a)?clamp(a,0,90):null,muri:clamp(Math.abs(m),0,60),muri2:clamp(Math.abs(m2),0,60),axis,kind:finite(a)?kind:'Catat / hitung di luar alat'});
const note=(title,body,read='')=>step(title,body,read);
function factor(title,v,mode='sin',m=60){
 const a=mode==='sin'?fold(v):90-fold(v),f=mode==='sin'?sin(v):cos(v),q=m*f;
 return step(title,`Setel benang ke ${ang(a)} dari sumbu Y (vertikal papan). Geser penanda 1 ke ${num(m)} pada panjang benang. Ikuti garis putus-putus dari penanda ke sumbu X (angka atas). ${mode==='cos'?'Untuk kosinus, gunakan sudut pelengkap. ':''}${q<0?'Sumbu hanya positif; catat tanda minus di kertas.':''}`,
 `X = ${num(Math.abs(q))}; nilai bertanda = ${num(q)}.`,a,m,'x');
}
function product(title,a,b,ma='sin',mb='sin'){
 const av=ma==='sin'?sin(a):cos(a),bv=mb==='sin'?sin(b):cos(b),n=60*av,q=n*bv;
 let one=factor(title+' — faktor 1',a,ma);
 let aa=mb==='sin'?fold(b):90-fold(b),pre=Math.abs(n);
 return [one,step(title+' — pindahkan penanda',`Pertahankan sudut benang. Geser penanda 1 dari 60 ke ${num(pre)} unit. Pada alat nyata pakai penggaris bantu sepanjang benang atau pindahkan terlebih dahulu ke sumbu lurus. ${n<0?'Catat tanda negatif faktor pertama.':''}`,`Jarak penanda dari pusat = R × ${num(pre)}/60.`,one.angle,pre,'none','Geser penanda'),step(title+' — faktor 2',`Jaga posisi penanda di ${num(pre)}. Putar benang ke ${ang(aa)}. Baca angka X. Gabungkan tanda kedua faktor, lalu bagi 60 untuk nilai trigonometri biasa.`,`X = ${num(Math.abs(q))}; hasil bertanda = ${num(q)}; dibagi 60 = ${num(q/60,6)}.`,aa,pre,'x')];
}
function inverse(title,ratio,mode='cos'){
 if(!finite(ratio)||Math.abs(ratio)>1+1e-10)return note(title,'Nilai di luar rentang −1 sampai +1, atau pembagi nol. Tidak ada sudut yang dapat dibaca pada kuadran.','Tidak ada solusi.');
 let f=clamp(ratio,-1,1),a=mode==='cos'?acos(Math.abs(f)):asin(Math.abs(f)),trueA=mode==='cos'?acos(f):asin(f),axis=mode==='cos'?'y':'x';
 return step(title,`Letakkan penanda 1 di angka 60 (ujung grid). Putar benang sampai proyeksi pada sumbu ${axis.toUpperCase()} tepat ${num(60*Math.abs(f))}. Baca sudut pada busur luar. ${f<0?(mode==='cos'?'Karena kosinus negatif, sudut sebenarnya = 180° − sudut baca.':'Karena sinus negatif, simpan tanda minus; cabang sudut lain perlu diperiksa.'):'Nilai ini berada dalam rentang kuadran.'}`,`Sudut pada papan = ${ang(a)}; sudut hasil = ${ang(trueA)}.`,a,60,axis);
}
function basic(c){
 let a=c.a,b=c.b,m=c.muri;
 return [note('Kenali bagian alat','Pusat benang ada di sudut kiri atas. Sumbu X adalah angka mendatar; sumbu Y adalah angka menurun. Busur luar menunjukkan 0°–90°. Penanda 1 menempel pada benang; bandul adalah pemberat di ujung.','0° = sumbu Y, 90° = sumbu X.'),
 step('Setel sudut dan baca garis','Putar benang sampai busur menunjukkan '+ang(a)+'. Letakkan penanda 1 pada '+num(m)+' unit. Ikuti garis putus-putus ke atas dan ke kiri.','X = '+num(m*sin(a))+', Y = '+num(m*cos(a))+'.',a,m,'both'),
 ...product('Contoh perkalian sinus',a,b),
 inverse('Ubah angka sinus menjadi sudut',sin(a)*sin(b),'sin'),
 ...product('Contoh deklinasi Matahari',c.eps,c.lambda),inverse('Baca sudut deklinasi',sin(c.eps)*sin(c.lambda),'sin')];
}
function qibla(p,c){
 let q=M.qibla(p.lat,p.lon,c.klat,c.klon),a=atan2(Math.abs(q.E),Math.abs(q.N)),r=60*Math.hypot(q.E,q.N);
 const east=q.E>=0?'timur':'barat',north=q.N>=0?'utara':'selatan';
 let n12=60*sin(p.lat)*cos(c.klat);
 return [note('Siapkan koordinat tempat dan Kakbah',`Tempat: ${M.coord(p.lat,true)} / ${M.coord(p.lon,false)}. Kakbah: ${M.coord(c.klat,true)} / ${M.coord(c.klon,false)}. Kurangi bujur Kakbah dengan bujur tempat, dalam rentang −180° sampai +180°.`,`Selisih bujur = ${ang(q.L)}.`),
 ...product('Hitung komponen timur–barat',c.klat,q.L,'cos','sin'),
 ...product('Hitung komponen utara–selatan, bagian 1',p.lat,c.klat,'cos','sin'),
 ...product('Hitung komponen utara–selatan, bagian 2',p.lat,c.klat,'sin','cos'),
 step('Lanjutkan perkalian bagian 2',`Penanda 1 tetap ${num(Math.abs(n12))}. Putar ke ${ang(90-fold(q.L))}, gunakan X sebagai kosinus selisih bujur. Catat tanda sesuai faktor. Kurangkan hasil ini dari bagian 1 di kertas.`,`Bagian 2 = ${num(60*q.n2)}. Komponen utara–selatan akhir = ${num(60*q.N)}.`,90-fold(q.L),Math.abs(n12),'x'),
 note('Catat dua angka akhir','Tanda plus pada komponen X berarti timur, minus berarti barat. Tanda plus pada komponen Y berarti utara, minus berarti selatan.',`X = ${num(60*q.E)} (${east}); Y = ${num(60*q.N)} (${north}).`),
 step('Cari titik perpotongan dua angka','Cari angka X = '+num(Math.abs(60*q.E))+' di atas dan Y = '+num(Math.abs(60*q.N))+' di kiri. Arahkan benang dari pusat melewati perpotongan kedua garis. Baca busur sudut dari sumbu Y.','Sudut baca = '+ang(a)+'; arah '+north+' menuju '+east+'.',a,r,'both'),
 note('Tandai arah kiblat pada lantai',`Gunakan utara SEJATI yang sudah ditentukan dengan metode terpisah, bukan utara magnet begitu saja. Dari utara sejati, putar searah jarum jam sebesar azimut hasil. Rubu’ membantu mendapatkan sudut, bukan menemukan utara secara mandiri.`,`Arah kiblat = ${az(q.az)} (${north} ke ${east} sebesar ${ang(a)}).`)];
}
function prayer(p,date,c){
 const q=M.prayer(p,date,{k:c.asr,fajr:c.fajr,isha:c.isha,offsets:c.offsets}),dec=c.manual?c.dec:q.dec,ev=q.events.find(x=>x.name===c.event)||q.events[0],h0=90-Math.abs(p.lat-dec),h=ev.name==='Asar'?M.fixedAsr(p.lat,dec,c.asr):ev.h;
 const a=60*sin(p.lat)*sin(dec),b=60*cos(p.lat)*cos(dec);
 let out=[note('Pilih waktu yang ingin dipelajari',`Contoh ${ev.name}, ${p.name}, ${date}. Lintang ${M.coord(p.lat,true)}. Deklinasi Matahari (sudut posisi Matahari terhadap ekuator) = ${ang(dec)}; waktu tengah hari setempat dari DE421 = ${time(q.noon,p)}.`)];
 if(ev.name==='Zuhur')return [...out,step('Tengah hari: sudut waktu nol','Matahari melewati meridian atas. Setel busur ke 0° untuk memperlihatkan sudut waktu nol, bukan tinggi Matahari. Jam lokal tengah hari tidak selalu pukul 12.00.','Sudut waktu = 0°.',0,60,'angle'),note('Baca jam lokal dan tambahkan koreksi','Ambil waktu tengah hari dari data astronomi. Tambahkan menit pengaman sesuai kriteria.',time(ev.result,p))];
 out.push(...product('Hitung angka A',p.lat,dec),...product('Hitung angka B',p.lat,dec,'cos','cos'));
 if(ev.name==='Asar'&&finite(h))out.push(step('Baca kurva Asar '+c.asr+'×',`Tinggi tengah hari = ${ang(h0)}. Penanda 1 di ${num(60*sin(h0))}. Putar benang sampai penanda menyentuh kurva A${c.asr} (hijau pada palet standar). Baca tinggi pada busur luar.`,`Tinggi Matahari Asar = ${ang(h)}.`,h,60*sin(h0),'angle'));
 if(!finite(h))return [...out,note('Tinggi target tidak tersedia','Pada kondisi ini tinggi tengah hari tidak mendukung kriteria Asar. Tidak ada sudut target manual yang dapat dibaca.')];
 let F=M.fixedHour(p.lat,dec,h);
 out.push(factor('Hitung angka C dari tinggi Matahari',h),note('Kurangkan lalu bagi','Gunakan angka bertanda yang tadi dicatat. Operasi pengurangan dan pembagian dilakukan di kertas atau kalkulator, bukan dengan mengarang sudut pada papan.',`A = ${num(a)}, B = ${num(b)}, C = ${num(60*F.C)}. (C − A) / B = ${num(F.ratio,6)}.`),inverse('Temukan sudut waktu dari kosinus',F.ratio,'cos'));
 if(finite(F.H)){
 let sign=['Subuh','Terbit'].includes(ev.name)?-1:1,H=sign*F.H,approx=q.noon+H/15*M.HOUR;
 out.push(note('Ubah sudut waktu menjadi jam',`Bagi ${ang(F.H)} dengan 15° per jam. ${sign<0?'Kurangi':'Tambahkan'} durasi tersebut dari waktu tengah hari lokal. Ini contoh dengan deklinasi tetap, bukan jadwal resmi.`,`Durasi = ${num(F.H/15,5)} jam; hasil kuadran ≈ ${time(approx,p)}.`));
 }else out.push(note('Tidak ada waktu dari model manual','Tidak ada perpotongan tinggi target pada hari ini. Jangan memaksakan angka dari busur.'));
 out.push(note('Bandingkan dengan waktu digital','Kolom tabel membedakan hitungan kuadran (deklinasi tetap) dan DE421. Tambahan menit hanya diterapkan ke hasil digital; Terbit tanpa tambahan.','DE421: '+time(ev.t,p)+' · dengan koreksi: '+time(ev.result,p)));
 return out;
}
function rash(p,date,c){
 let q=M.qibla(p.lat,p.lon,c.klat,c.klon),[start,end]=M.dayBounds(date,p),noon=M.transit(start,end,p),dec=c.manual?c.dec:M.position(noon,p).sun.dec,F=M.fixedRashdul(p.lat,dec,q.az),ev=M.rashdul(p,date,q.az);
 let out=[note('Tentukan arah kiblat dan data Matahari',`Gunakan hasil modul Arah kiblat, lalu catat lintang tempat dan deklinasi Matahari hari ini. Kita mencari waktu saat garis bayangan tongkat sejajar arah kiblat.`,`Kiblat = ${az(q.az)}; deklinasi = ${ang(dec)}.`),...product('Bentuk komponen c (dua faktor)',dec,p.lat,'sin','cos'),step('Lengkapi komponen c',`Penanda 1 tetap pada hasil mutlak perkalian tadi. Putar ke sudut sinus arah kiblat yang dilipat ke 0–90°. Catat tanda sesuai kuadran.`,`c = ${num(F.c,6)}.`,fold(q.az),60*Math.abs(sin(dec)*cos(p.lat)),'x'),note('Hitung dua koefisien lain dan rasio','Gunakan perkalian sinus/kosinus yang sama untuk a = −cos δ cos B dan b = cos δ sin lintang sin B. Hitung M = √(a²+b²), U = atan2(b,a), lalu c/M di kertas.',`a = ${num(F.a,6)}; b = ${num(F.b,6)}; c = ${num(F.c,6)}; c/M = ${num(F.ratio,6)}.`),inverse('Baca sudut bantu',F.ratio,'sin')];
 F.roots.forEach((r,i)=>out.push(step('Sudut waktu '+(i+1),`Uji cabang persamaan H = sudut bantu − U atau 180° − sudut bantu − U, normalisasi dan pilih saat Matahari di atas cakrawala. Baca nilai lipat |H| pada busur; H negatif berarti sebelum tengah hari. Jam sipil diperoleh dari tengah hari + H/15.`,`H = ${ang(r.H)}; perkiraan = ${time(noon+r.H/15*M.HOUR,p)}.`,fold(r.H),60,'angle')));
 if(!F.roots.length)out.push(note('Tidak ada solusi siang model manual','Tidak ada sudut waktu yang cocok saat Matahari berada di atas cakrawala.'));
 if(ev.length){let r=ev[0],len=c.gnomon/tan(r.alt);out.push(step('Simulasikan tinggi Matahari','Pada waktu DE421, posisi benang memperagakan ketinggian Matahari dari cakrawala. Untuk pengamatan nyata gunakan proyeksi tidak langsung, bukan melihat Matahari.',`Tinggi = ${ang(r.alt)}.`,r.alt,60,'angle'),note('Praktik dengan tongkat dan bayangan',`Letakkan tongkat ${c.gnomon} mm secara vertikal pada bidang rata. Tandai garis bayangan pada waktu yang tertera. Jika bayangan berlawanan dengan kiblat, balik arah garis 180°.`,`${time(r.t,p)} · bayangan ideal ${num(len,1)} mm · ${r.kind}.`));}else out.push(note('Tidak ada kejadian DE421','Tidak ditemukan bayangan sejajar kiblat saat Matahari di atas cakrawala.'));
 return out;
}
function hilal(p,date){
 let h=M.hilal(p,date);if(h.t===null)return [note('Matahari tidak terbenam','Tidak ada acuan pengamatan hilal saat terbenam pada tanggal ini.')];
 let m=h.z.moon,s=h.z.sun;
 let out=[note('Tentukan waktu dan arah mencari Bulan','Data DE421 memberikan posisi Bulan saat Matahari terbenam. Arah mendatar harus dicari dengan alat/acuan lain; kuadran vertikal tidak mengukur azimut mandiri.',`Terbenam: ${time(h.t,p)} · Bulan ${az(m.az)} · Matahari ${az(s.az)}.`)];
 if(m.alt>=0&&m.alt<=90)out.push(step('Peragakan cara mengukur tinggi Bulan','Di dunia nyata, tegakkan papan dan arahkan sisi X ke Bulan setelah Matahari terbenam. Biarkan gravitasi menarik bandul, tunggu sampai tenang, lalu baca busur. Di layar, benang bergerak relatif terhadap papan tetap.','Tinggi Bulan = '+ang(m.alt)+'.',m.alt,60,'angle','Contoh pengamatan'));
 else out.push(note('Bulan berada di bawah cakrawala','Tidak boleh menyatakan Bulan teramati. Rubu’ hanya memperagakan sudut mutlak sebagai ilustrasi matematika, bukan bidikan nyata.',ang(m.alt)));
 out.push(note('Baca jarak sudut Matahari–Bulan','Jarak sudut kedua benda berasal dari vektor posisi DE421. Tidak sama dengan selisih dua ketinggian.','Elongasi = '+ang(h.z.elong)+'.'));
 if(h.z.elong<=90)out.push(step('Peragakan besar jarak sudut','Putar benang ke besar sudut yang sudah dihitung. Ini demonstrasi skala, bukan cara memperoleh elongasi hanya dari bandul.',ang(h.z.elong),h.z.elong,60,'angle'));
 out.push(note('Periksa hasil lain','Lihat tabel umur Bulan, selang terbenam, dan posisi. Hisab posisi saja tidak menjamin hilal terlihat.'));return out;
}
function eclipse(p,date,c){
 const solar=c.eclipse==='solar',q=solar?M.solarEclipse(p,date):M.lunarEclipse(p,date,c.atmos),v=sin(c.A1)*sin(c.obl);
 let out=[note('Pahami peran rubu’ dalam gerhana','Rubu’ adalah alat bantu menghitung sudut. Waktu mulai dan akhir gerhana membutuhkan posisi Matahari/Bulan dan ukuran piringan atau bayangan; bandul tidak menentukan semuanya sendiri.',q.type),...product('Latihan perkalian komponen sudut',c.obl,c.A1),inverse('Baca sudut hasil perkalian',v,'sin')];
 if(q.contacts.length&&solar){
  out.push(step('Peragakan separasi piringan','Putar benang ke jarak sudut pusat Matahari–Bulan dari DE421 pada maksimum. Sudut sangat kecil, sehingga skala cetak terbatas; jangan gunakan ini untuk menentukan kontak secara presisi.',ang(q.z.sep),q.z.sep,60,'angle'));
  out.push(note('Bandingkan waktu kontak','Kontak luar terjadi saat jarak pusat sama dengan jumlah radius sudut. Untuk gerhana total/cincin, kontak dalam saat sama dengan selisih mutlak radius. Lihat tabel hasil; jangan pernah melihat Matahari langsung atau melalui alat bidik.',time(q.max,p)));
 }else if(q.contacts.length)out.push(note('Periksa bayangan Bumi','Gerhana Bulan terjadi saat piringan Bulan berpotongan dengan daerah bayangan Bumi (umbra/penumbra). Jam kontak dihitung dari model DE421 dan kerucut bayangan, bukan langsung dibaca dari kuadran.',time(q.max,p)));
 else out.push(note('Tidak ada gerhana pada pilihan ini','Coba contoh tanggal gerhana atau lokasi lainnya. Jangan menebak kontak dari angka latihan.'));
 return out;
}
const titleMap={'Jaib, tamam dan operasi rubu’':'Dasar kuadran sinus','Azimut kiblat':'Arah kiblat dari utara sejati','Rashdul kiblat lokal':'Waktu bayangan sejajar kiblat'};
const labels=[
 ['Sudut khaith','Sudut benang'],['Muri awal (r/R × 60)','Penanda awal (skala 0–60)'],['Jaib penuh','Sumbu X (sinus)'],['Tamam penuh','Sumbu Y (kosinus)'],['Proyeksi sittini pada muri','Angka atas dari penanda'],['Proyeksi tamam pada muri','Angka kiri dari penanda'],['Mail awal','Deklinasi pendekatan'],['60 E','Komponen timur–barat (×60)'],['60 N','Komponen utara–selatan (×60)'],['Deklinasi untuk hitung rubu’','Deklinasi hitungan kuadran'],['DE421 saat zawal','DE421 saat tengah hari'],['Rubu’ / istiwa’','Kuadran / waktu Matahari'],['Rubu’ δ tetap','Kuadran, deklinasi tetap'],['δ rubu’','Deklinasi kuadran'],['Zawal (DE421)','Tengah hari Matahari (DE421)'],['E waktu','Koreksi waktu Matahari'],['Altitude meridian δ tetap','Tinggi tengah hari (deklinasi tetap)'],['Asar h (δ tetap)','Tinggi Asar (deklinasi tetap)'],['Istiwa’','Waktu Matahari'],['h δ tetap','Tinggi target'],['Rubu’ δ tetap (sipil)','Kuadran (jam lokal, deklinasi tetap)'],['+ Ihtiyat','+ koreksi menit'],['DE421 mentah','DE421 tanpa koreksi'],['Altitude pusat','Tinggi pusat'],['Ufuk geometris','Cakrawala geometris'],['Ijtimak terdekat (aproksimasi)','Konjungsi terdekat (perkiraan)'],['Umur terhadap ijtimak terdekat','Umur sejak konjungsi terdekat'],['Lag Bulan−Matahari','Selang terbenam Bulan−Matahari'],['Semidiameter','Radius sudut'],['Separasi pusat','Jarak sudut pusat'],['Latihan MA1','Latihan komponen sudut MA1'],['Tinggi Bulan pusat, toposentris geometris','Tinggi pusat Bulan dari tempat pengamat']];
function translate(v){if(typeof v!=='string')return v;for(let [a,b] of labels)v=v.replaceAll(a,b);return v}
function decorate(r,module,p,date,c){
 r.steps=({basic:()=>basic(c),qibla:()=>qibla(p,c),rashdul:()=>rash(p,date,c),prayer:()=>prayer(p,date,c),hilal:()=>hilal(p,date),eclipse:()=>eclipse(p,date,c)})[module]();
 r.headline=titleMap[r.headline]||r.headline;r.value=r.value.replace(' jaib',' unit');
 if(module==='prayer'){let q=M.prayer(p,date,{k:c.asr,fajr:c.fajr,isha:c.isha,offsets:c.offsets}),ev=q.events.find(e=>e.name===c.event)||q.events[0];r.headline='Waktu '+ev.name+' (dengan koreksi)';r.value=time(ev.result,p);}
 r.rows=r.rows.map(row=>row.map(translate));if(r.table){r.table.head=r.table.head.map(v=>v==='H'?'Sudut waktu H':translate(v));r.table.rows=r.table.rows.map(row=>row.map(translate));}
 r.note=({basic:'Skala papan 0–60, bukan 0–60 derajat. Setel sudut pada busur 0–90°. Untuk nilai negatif atau sudut di luar kuadran, catat tanda dan sudut pelengkap di kertas.',qibla:'Gunakan sudut dari utara sejati. Tanda positif atau negatif pada kedua komponen menentukan arah; sudut busur yang dibaca belum tentu azimut akhir.',rashdul:'Hitungan kuadran memakai deklinasi tetap; DE421 memberikan pembanding waktu aktual. Gunakan tongkat vertikal dan bidang rata untuk bayangan. Periksa apakah garis menuju kiblat atau berlawanan.',prayer:'Tabel membandingkan model kuadran (deklinasi tetap) dengan posisi DE421. Tidak ada pengganti otomatis untuk kejadian yang tidak terjadi di lintang tinggi. Koreksi menit hanya pada hasil akhir digital.',hilal:'Posisi DE421 berdasarkan koordinat pengamat, tanpa refraksi aktual. Rubu’ membaca tinggi, bukan azimut dan bukan penentu visibilitas. Konjungsi dan umur Bulan merupakan perkiraan.',eclipse:'Latihan komponen sudut memakai konsep dari Setiadi (2012). Kontak dihitung terpisah menggunakan DE421 dengan model sederhana. Ini bukan jadwal kontak resmi. Jangan melihat Matahari langsung.'})[module];
 return r;
}
G.RubuLessons={decorate,fold,factor,product,inverse};
})(globalThis);
