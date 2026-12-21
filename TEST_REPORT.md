# Audit V1 · 20 Desember 2026

## Hasil uji yang benar-benar dijalankan
- 120 sampel acak 2000–2050 (lintang ±80°, longitude global, 0–2500 m) dibandingkan dengan Skyfield yang mengevaluasi kernel DE421 langsung untuk topocentric apparent alt/az/elongation. Tabel dan log di tests/ephemeris_audit.csv, tests/pos_report.log. Galat absolut maks dalam sampel (detik busur): tinggi Matahari 0,285, azimut Matahari 1,452, tinggi Bulan 1,041, azimut Bulan 5,321, elongasi 1,249. Median masing-masing 0,067 / 0,137 / 0,263 / 0,312 / 0,436.
- 42 kejadian untuk Semarang, Makkah, London, Tromsø (solstis musim panas/dingin), Sydney, New York (hari perubahan DST) dibandingkan pencarian akar Skyfield DE421 langsung dengan kriteria yang sama: 33 dibandingkan, 9 sama-sama tidak terjadi, 0 status bertentangan; maksimum absolut 0,070 detik dalam sampel ini. Tidak membandingkan jadwal resmi masing-masing lembaga. events.json, event_audit.csv, event_report.log.
- Qibla DMS, kuadran, kondisi singular/antipoda; kasus Semarang azimut 294,50167°; rashdul Semarang 2019-02-03 sekitar 10:16 WIB; hilal 2026-03-19; Tromsø Juni tanpa sunset/sunrise; DST hari 23 jam. Lihat test_suite.log.
- NASA Dallas gerhana Matahari 8 Apr 2024: hasil C1 12:23:18, C2 13:40:42, max 13:42:40, C3 13:44:39, C4 15:02:41 CDT, cocok orde menit dengan https://science.nasa.gov/eclipses/future-eclipses/eclipse-2024/where-when/ . NASA Lunar 14 Mar 2025: https://eclipse.gsfc.nasa.gov/LEplot/LEplot2001/LE2025Mar14T.pdf . Selisih hasil pendekatan dengan NASA P1, U1, U2, max, U3, U4, P4 = +4,96; +3,40; +3,53; +5,96; +8,79; +6,85; +5,83 detik. Satu contoh bukan jaminan akurasi kontak semua gerhana. Radius efektif Bumi 1,01 pada contoh.
- Node: syntax semua JS dan smoke test engine; JSDOM: interaksi 6 tab, langkah, pilihan negara, contoh, preset, palet, divisi, unduhan, status data berubah. Tidak menguji GPS nyata/sentuhan Android.
- 21 lembar SVG: dimensi mm = viewBox, kalibrator X/Y tepat 100 mm, tidak ada overlay simulasi; master radius 150, 180, 240, 300, 360, 400 diuji parsing. 7 SVG produksi termasuk rakitan valid. PDF 3 halaman dibuka dan dirender, ukuran halaman 336×338 mm, 336×338 mm, 159×150 mm.
- Tabel ephemeris dibuat dari DE421 kernel SHA256 a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc.

## Belum diuji / batas
Tidak diklaim tervalidasi pada CorelDRAW, pencetakan fisik, kesikuan hadafatain, resolusi manusia, GPS/Android asli, atau semua data kota. Sudut sangat dekat zenit/singularitas, kasus tangent/grazing (akar tidak menyeberang), kondisi atmospheric/refraction aktual, perubahan zona/dates yang ekstrem dan aturan shalat khusus perlu uji tambahan. DE421 memakai tabel interpolasi, sidereal time Skyfield dan model observer WGS84; angka detik busur/detik waktu bukan kepastian observasional. Model gerhana berbasis cakram/kerucut ideal tidak menggantikan efemeris resmi; hilal tidak memutus visibilitas.

## Uji browser aktual
Chromium 158 headless melalui Playwright: HTML lokal offline, desktop 1440×1000 dan viewport ponsel 390×844, lebar scroll 390 px, klik tab, contoh hilal/gerhana, preset R300, palet, unduhan SVG, tidak ada error JS. Ini emulasi viewport, bukan uji hardware Android/GPS. Skrip test_browser.py (Playwright + executable Chromium; variabel CHROMIUM_PATH opsional).

## Audit V2 — bahasa dan pembelajaran
- Mesin numerik dan tabel DE421 tetap identik byte-for-byte dengan V1 (SHA-256 diperiksa); angka validasi ilmiah V1 tidak diklaim sebagai audit baru.
- Regresi: `node tests/test_suite.cjs` PASS; termasuk kasus polar, DST, qibla seluruh kuadran, hilal, gerhana, 18 lembar variasi radius.
- `node tests/test_lessons.cjs`: PASS 103 target gerakan, enam waktu sholat, kondisi tidak terjadi, 224 perkalian lintas kuadran, titik perpotongan komponen kiblat. Nilai target `angle` dan jarak penanda diverifikasi; pembulatan slider 0,01 unit/derajat hanya simulasi.
- `python tests/check_calibration.py`: PASS 21 lembar, X/Y 100 mm, bebas overlay virtual.
- Render PDF master V2 3 halaman dengan Poppler diperiksa secara visual. Tidak ada perubahan geometri, hanya nama komponen pada muka/belakang/tab; belum dicetak dan diuji CorelDRAW.
- JSDOM regresi UI PASS. Chromium desktop dan viewport mobile 390 px digunakan untuk uji antarmuka.
- Catatan: langkah bertipe catat/hitung sengaja tidak merotasi benang. Saat pengukuran tinggi riil bandul tetap vertikal oleh gravitasi, yang berubah relatif terhadap papan. Pergerakan layar merupakan instruksi konstruksi/perhitungan.
- Uji animasi Chromium nyata (`tests/test_animation.py`): PASS posisi tengah gerakan interpolasi, posisi akhir dan pembacaan X, sebelumnya/berikutnya/ulang, autoplay dan jeda, contoh 6 modul, pilihan enam waktu sholat, viewport 390 px tanpa overflow, dan unduhan SVG bersih. Screenshot langkah desktop/ponsel diperiksa. Uji perangkat Android asli belum dilakukan.
