# Rubu’ Mujayyab Studio V3 Final — SamawatLab

Prototipe generator kuadran sinus, simulasi mekanisme benang/penanda, serta modul hisab falak. Dibangun dengan alur SamawatLab Instrument Studio (kajian sumber → spesifikasi mm → SVG → modul → uji → produksi).
Created by Muhammad Thoyfur · SamawatLab.

## Mulai
- Buka `index.html` dengan browser modern. HTML sudah memuat CSS, semua JS, tabel posisi DE421, dan 34.309 lokasi. Dapat berjalan offline, tanpa CDN/server dan tanpa API.
- `PANDUAN.html` adalah panduan perakitan, kalibrasi, penggunaan manual per modul, contoh dan rujukan.
- Pilih tab Dasar, Arah kiblat, Bayangan kiblat, Waktu sholat, Hilal, atau Gerhana. Pilih kota, GPS (HTTPS/izin), atau masukan DMS manual, tanggal 2000–2050, zona IANA atau offset tetap. GPS tidak otomatis menentukan elevasi dan zona geografis.
- Klik Hitung modul; langkah numerik disertai simulasi. Benang dapat digerakkan (drag atau slider); penanda 1/2 dapat digeser. Nilai sudut dari sumbu Y (0°) ke sumbu X (90°), tanda kuadran di luar papan. Klik tombol SVG untuk master terpisah, lembar 1:1 untuk kalibrator, CSV, atau simpan/muat parameter JSON.
- Pilih radius, skala 15′/30′/1°, warna tiap elemen, font, ukuran tulisan, ketebalan garis dan tampil/sembunyi kurva. Sisi muka, belakang, dan tab bidik disediakan terpisah. Cek ukuran font dan garis sebelum mencetak.

## Baru pada V3 Final
- Pusat tutorial: `tutorials/index.html`, dengan lima materi pada halaman terpisah. Kelima materi dilengkapi video dengan narasi bahasa Indonesia, naskah bertanda waktu, daftar adegan yang dapat dipilih, dan modul PDF.
- Video berisi animasi gerak benang dan penanda, perhitungan, label pembacaan, dan ringkasan. Contoh tetap sesuai data bawaan V2.
- Mesin numerik, basis DE421, simulasi interaktif, master vektor, kalibrasi cetak, dan ketentuan lisensi V2 dipertahankan.
- `VALIDATION_TUTORIAL_V3.csv` memuat pemeriksaan residual geometri dan solver untuk contoh tutorial; bukan validasi lapangan ataupun jadwal resmi.
- Audio berasal dari rekaman VO yang diberikan pengguna. Narasi empat topik terakhir dibagi sesuai batas adegan dan sedikit diperlambat dengan nada dipertahankan. Total durasi video: 21:27. Semua media dapat diakses dari folder `tutorials/media/`.
- Media tutorial tidak tertanam dalam index.html, agar ukuran file dan penggunaan seluler terkendali. Simpan struktur folder saat menyalin atau mengunggah.
- Jika pemutar browser tidak tersedia, klik Unduh video MP4 atau Buka modul PDF. Daftar adegan memakai JavaScript lokal; tidak ada API atau pemutar eksternal.
- `PANDUAN.html` dan berkas produksi bernama V2 tetap disertakan karena fungsi inti dan geometri tidak diubah pada V3 Final.

## Baru pada V2
- Terminologi mudah dalam bahasa Indonesia/Inggris pada UI, hasil, dan cetak.
- Contoh sekali klik untuk semua modul, kartu langkah aktif, animasi interpolasi benang/penanda, garis baca X/Y, tombol sebelumnya/berikutnya/putar otomatis/jeda/ulang, kecepatan.
- Waktu sholat bisa dipilih satu per satu, hasil dan pelajaran mengikuti waktu terpilih. Operasi di kertas/kalkulator dibedakan dari gerak alat; model astronomi tetap V1.
- Panduan statis dibangun dari langkah yang sama dengan aplikasi: `node tools/build_guide.cjs`.

## GitHub Pages
1. Ekstrak ZIP. Upload seluruh isi (bukan ZIP) ke root repositori, dengan `index.html`, `tutorials/`, `production/`, dan folder lain pada tingkat yang sama. Untuk repositori V3 pra-narasi yang lama, ganti halaman HTML dan folder media; hapus empat video tanpa narasi yang tidak lagi dirujuk.
2. Buka Settings → Pages → Deploy from a branch → main / root. Simpan.
3. Tunggu deployment dan buka URL GitHub Pages. `.nojekyll` opsional, jika upload web menolak file tersembunyi, buat file itu dari menu Add file atau lewat Git; HTML statis tetap bisa dipakai.
4. Pastikan file index.html berada di root. Tidak perlu menjalankan Python/Node di GitHub Pages. Gunakan HTTPS agar GPS bisa diminta izin.
5. Buka menu Video & modul PDF, pilih setiap topik, putar video, coba daftar adegan, dan buka/unduh PDF. Jangan memindahkan file media keluar dari struktur folder.
6. Arsip ZIP memuat video, sehingga ukuran total lebih besar dari versi awal. Semua berkas individual di bawah 25 MB; untuk upload seluruh folder sekaligus, gunakan Git/GitHub Desktop jika lebih praktis. Bila mengunggah lewat web secara bertahap, pastikan folder/subfolder tetap sama.

## Produksi
`production/` berisi SVG komponen bersih, lembar 1:1 dengan batang X/Y 100 mm, preview rakitan, komponen PDF, dan master PDF gabungan. R240 grid 240 mm; busur terluar 270; radius kontur 274; sisi papan 292 mm; pitch 4 mm; divisi 30′ ≈2.103 mm; dudukan bidik jarak 212 mm. Lembar muka/belakang 336×338 mm, pola tab 159×150 mm. Impor SVG ke CorelDRAW dan pastikan unit mm; gunakan actual size, ukur dua kalibrator, periksa font/teks, jangan fit-to-page. Perangkat fisik belum dibuat/dikalibrasi.
Tab pengamatan merupakan adaptasi dua tab proyeksi tidak langsung. Jangan menatap Matahari atau memakai alat bidik sebagai pelindung Matahari.

## Struktur
- `src/math.js`: rumus geometri, DMS, pembacaan tabel DE421, solver kejadian.
- `src/ephemeris.js`: vektor apparent-of-date geosentris Matahari/Bulan, km + GAST, 74.537 sampel, float64 LE, 6 jam, 29 Des 1999–4 Jan 2051 (buffer). Sidereal time dihitung Skyfield. DE421 kernel SHA256 tertera di metadata.
- `src/vector.js`: geometri mm; modul layer; ekspor vektor, preview dan ukuran fisik.
- `src/modules.js`: hasil numerik per kegunaan; model deklinasi tetap dan pembanding DE421.
- `src/lessons.js`: target langkah, pembacaan, dan petunjuk Indonesia; gerakan yang dihasilkan menggunakan fungsi matematika yang sama.
- `src/app.js`, `src/style.css`, `src/cities.js`: antarmuka dan data kota.
- `index.template.html`: struktur sumber HTML; `tools/`: pembangun dan pemeriksa; `tests/`: kode uji, audit dan log.
- `ALGORITHM_REGISTER.csv`, `TEST_REPORT.md`, `DATA_SOURCES.md`: metodologi, keterbatasan, hasil uji dan data.

## Bangun ulang (di luar ChatGPT)
HTML: Python 3 (standard library):
```
python tools/build_standalone.py
```
Regenerasi SVG default: Node 18+:
```
node tools/generate_master.cjs
python tools/check_svg.py production/*.svg
```
Atur radius dengan argumen mis. `node tools/generate_master.cjs production_300 300`. PDF dapat ekspor di Inkscape/CorelDRAW tanpa scaling.
Regenerasi ephemeris (bukan syarat untuk menjalankan studio): install Skyfield, numpy, jplephem di Python, sediakan kernel resmi DE421 BSP secara lokal, lalu:
```
python tools/build_de421.py /path/de421.bsp src/ephemeris.js
python tools/build_standalone.py
```
Sumber kernel: https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/a_old_versions/de421.bsp. Model tidak menjalankan BSP dalam browser, melainkan tabel hasil pengolahan kernel sesungguhnya. Uji ulang setiap kali mengubah algoritma/format.

```
node tests/test_suite.cjs
node tests/test_lessons.cjs
python tools/check_svg.py tests/svg_cases/*.svg
python tests/check_calibration.py
npm install --no-save jsdom
node tests/test_ui.cjs
node tests/sample_positions.cjs > tests/positions.json
python tests/validate_de421.py /path/de421.bsp
node tests/sample_events.cjs > tests/events.json
# scipy juga diperlukan
python tests/validate_events.py /path/de421.bsp
```
Tidak termasuk kernel BSP, sumber bacaan PDF pengguna, atau perangkat lunak CorelDRAW.

## Cakupan
Rumus arah kiblat bola bumi (bukan geodesik elipsoid); rashdul fixed δ dan pencarian azimut DE421; shalat geometris (bukan basis keputusan semua negara, tanpa estimasi otomatis polar); hilal posisi pada sunset (bukan visibilitas dan keputusan); gerhana model kontak geometris + contoh trig klasik MA1 (bukan rekontruksi penuh Khazin/Setiadi). Rancangan adaptasi, bukan replika naskah, terutama kurva Asar. Galat sudut digital bukan ketelitian rubu’ fisik. Lihat panduan dan daftar sumber di aplikasi.

Uji rendering browser opsional: `pip install playwright`, `playwright install chromium`, lalu `python tests/test_browser.py`. Bisa menggunakan `CHROMIUM_PATH` jika executable lokal tersedia. Uji ini tidak membutuhkan server.
