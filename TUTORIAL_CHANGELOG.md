# Rubu’ Mujayyab Studio V3 Final — SamawatLab
Tanggal finalisasi: 21 Desember 2026.

## Integrasi pembelajaran
| Materi | Durasi | Adegan | Audio | Modul PDF |
|---|---:|---:|---|---:|
| Arah kiblat | 4:58 | 20 | AAC, bahasa Indonesia | 5 hlm |
| Waktu salat | 4:48 | 18 | AAC, bahasa Indonesia | 6 hlm |
| Rashdul kiblat | 3:55 | 15 | AAC, bahasa Indonesia | 5 hlm |
| Awal bulan dan hilal | 3:41 | 14 | AAC, bahasa Indonesia | 5 hlm |
| Gerhana Matahari dan Bulan | 4:05 | 15 | AAC, bahasa Indonesia | 5 hlm |
| Total | 21:27 | 82 | 5 video | 26 hlm |

- Semua lima MP4 menggunakan narasi yang telah digabungkan pada tahap sebelumnya, bersumber dari VO yang diberikan Muhammad Thoyfur. Animasi tidak diubah. Empat VO baru dibagi melalui jeda rekaman berdasarkan naskah, dengan tempo disesuaikan agar muat ke adegan.
- Halaman pusat tutorial, lima halaman materi, pemutar lokal, tombol unduh MP4/PDF/naskah, dan daftar 82 adegan dengan navigasi waktu.
- Lima PDF dan lima naskah dipertahankan dari materi sebelumnya. Panduan V2 dan master cetak V2 tidak diubah, karena model instrumen tetap.
- Tidak ada perubahan rumus, basis data DE421, file sains, atau geometri SVG pada finalisasi video.
- Lisensi dan kredit pengguna dipertahankan.
- Paket tidak melakukan publikasi otomatis; unggah dan aktifkan GitHub Pages pada repositori yang dimiliki pengguna.

## Pengujian
- Uji browser Chromium: navigasi Studio dan semua tutorial, metadata dan trek AAC, play/seek menuju adegan kedua di setiap video, tautan PDF, layout 390 px, regresi modul/preset/palet/ekspor SVG. Lulus. Batas: uji browser lokal, bukan Android fisik atau hosting GitHub Pages langsung.
- Uji regresi 103 target gerakan, 224 perkalian lintas kuadran, tujuh modul, kasus polar dan DST, dan 18 lembar SVG: lulus; lihat log tes.
- SHA256: salinan kelima MP4 cocok dengan berkas video bernarasi yang sudah dibuat. PDF dan kode inti cocok byte-per-byte dengan V3 pra-narasi. 
- Pemeriksaan terdahulu 23 residual geometri (lihat VALIDATION_TUTORIAL_V3.csv) tetap relevan dengan data contoh yang sama.
- Validasi ini memeriksa konsistensi internal, integrasi media dan UI; bukan pengesahan waktu resmi, hasil observasi lapangan, atau pengukuran instrumen fisik. Uji cetak dan impor CorelDRAW belum dilakukan.
