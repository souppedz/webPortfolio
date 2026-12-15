# Panduan pengembangan portfolio Zahrah Nur Azizah

Baca panduan ini sebelum menambah fitur, mengubah konten, atau merombak tampilan. Panduan ini berlaku untuk seluruh repositori. Ikuti permintaan terbaru pemilik jika berbeda dengan keputusan desain di sini. Jika keputusan itu berlaku untuk pengembangan berikutnya, perbarui panduan ini dalam perubahan yang sama.

## Mulai dari sini

1. Jalankan `git status --short` dan periksa perubahan yang sudah ada. Pertahankan pekerjaan lain yang belum di-commit.
2. Tentukan halaman dan ukuran layar yang terdampak. Jika permintaan hanya untuk desktop, pertahankan tampilan mobile, begitu juga sebaliknya.
3. Cari sumber data dan komponen yang sudah ada di tabel berikut. Ubah sumbernya agar semua tampilan yang memakai data itu ikut konsisten.
4. Jalankan pemeriksaan yang relevan di [daftar uji](#daftar-uji). Laporkan perubahan, hasil uji, dan hal yang belum terverifikasi.

| Yang ingin diubah | Mulai di sini | Periksa juga |
| --- | --- | --- |
| Urutan bagian, navigasi, tautan sosial | [index.html](index.html), [js/main.js](js/main.js) | Navigasi dan footer di [project.html](project.html) |
| Animasi amplop sebelum hero | [js/opener.js](js/opener.js), [css/opener.css](css/opener.css), dialog di `index.html` | `assets/opener/` dan posisi stiker akhir di `js/hero-images.js` |
| Warna, font, hero, About Me | [css/style.css](css/style.css) | [js/hero-images.js](js/hero-images.js) mengatur posisi awal stiker. [js/carousel.js](js/carousel.js) mengatur foto dan gestur |
| Kaleng dan ikon teknologi | [js/tin-world.js](js/tin-world.js) untuk fisika, [js/stack-physics.js](js/stack-physics.js) untuk interaksi | [tests/tin-world.test.cjs](tests/tin-world.test.cjs) dan aset di `assets/icons/` |
| Papan penunjuk proyek | `index.html`, `css/style.css`, [js/signpost.js](js/signpost.js) | Titik putar dan area klik tiap bagian SVG |
| Data dan isi halaman proyek | [js/project-data.js](js/project-data.js) | [js/projects.js](js/projects.js) merender tiket dan detail |
| Bentuk tiket dan layout detail | [css/projects.css](css/projects.css) | `clipPath` SVG di `index.html` dan template di `js/projects.js` |
| Folder 8EH dan SABI House | `index.html`, [css/archive.css](css/archive.css), [js/archive.js](js/archive.js) | Posisi footer saat scroll dua arah |
| Footer dan metadata preview | `index.html` dan `project.html` | [css/footer.css](css/footer.css), [js/footer.js](js/footer.js), [js/signature.js](js/signature.js) |

## Aturan desain dan konten

- Pertahankan karakter kolase portfolio melalui aset foto, stiker, kertas tiket, dan folder. Pilih elemen yang mendukung isi. Hindari menambah label jika judul dan visual sudah jelas.
- Pakai variabel `:root` di `css/style.css`. Warna utama meliputi krem `#fefbd9`, navy `#173f63`, biru `#39637d`, dan gelap `#181b1d`. Gunakan kuning, biru muda, atau peach untuk membedakan tiket. Pastikan teks terbaca di atas setiap warna.
- Gunakan `--font-display` untuk judul besar, `--font-italic-serif` untuk aksen editorial, `--font-heading` untuk judul kartu, dan `--font-body` untuk isi.
- Tulis teks antarmuka dalam bahasa Inggris yang singkat dan personal. Gunakan UTF-8, periksa apostrof dan panah di browser, dan hindari em dash pada deskripsi preview.
- Jaga garis kiri kedua judul bagian proyek melalui aturan bersama `.projects__topline` dan `.archive-heading`. Jangan menambahkan lagi label “Informatics Projects” atau “Beyond the Code” secara otomatis.
- Gunakan breakpoint komponen yang ada. Layout umum berubah pada 700 dan 1050 px, tiket dan detail pada 600 dan 900 px. Uji tepat di kedua sisi breakpoint yang disentuh.
- Pertahankan teks penting saat gambar diperbesar. Periksa stiker terhadap nama di hero, foto terhadap kolom About Me, dan tombol terhadap lekukan tiket.

## Menambah proyek

### Tiket informatika

1. Simpan gambar di `assets/projects/` dengan nama file singkat dan konsisten huruf besar-kecilnya. Salin objek `nimon` di `js/project-data.js` sebagai pola, lalu ganti seluruh isi yang khusus proyek lama.
2. Pilih `id` unik dan stabil, misalnya `studio-notes`. Gunakan `group: "informatics"` dan isi `number` sebagai string dua digit. Urutan objek menentukan urutan tiket. Mengubah ID lama memutus link yang sudah dibagikan.
3. Isi `title`, `description`, `image`, `alt`, `shape`, dan `tilt`. Gunakan judul ringkas dan deskripsi satu kalimat. Isi `summary`, `role`, `challenge`, `approach`, `deliverables`, dan `stack` untuk halaman detail. Tiga field terakhir berupa array string. Isi `repository` hanya jika ada URL yang valid.
4. Pilih bentuk dari tabel. Untuk bentuk baru, tambahkan `clipPath` dengan ID unik di `index.html` dan aturan `.project-ticket--nama` dengan `--cut` serta `--paper` di CSS. Gunakan koordinat `objectBoundingBox` seperti bentuk lama. Periksa potongan sudut saat nama proyek panjang.
5. Buka tiket dari foto dan **Learn more**, lalu muat ulang `project.html?project=studio-notes` dengan ID sebenarnya. Cek juga tombol kembali dan posisi carousel.

| `shape` | Acuan visual | Warna kertas |
| --- | --- | --- |
| `waist` | Nimon’s Cooked | Kuning muda |
| `postal` | Jurnal Kita | Biru muda |
| `admit` | Sorting Coffee System | Peach |

**Perhatikan gambar proyek.** Dalam `visual()`, nilai `image` kosong memunculkan ilustrasi khusus SABI House. Untuk proyek lain, sediakan gambar atau tambahkan tampilan pengganti yang sesuai. Jangan menampilkan ilustrasi SABI sebagai hasil proyek lain.

### Folder karya lain

1. Tambahkan objek dengan `group: "other-work"` untuk isi detail. Tambahkan juga `article.archive-folder` di `index.html` karena daftar folder ditulis manual.
2. Beri tab dan panel ID unik. Hubungkan `aria-controls` ke panel dan `aria-labelledby` ke tab. Pastikan `is-open`, `aria-expanded`, tanda plus/minus, dan `inert` menyatakan kondisi yang sama. Tautan gambar dan tombol harus memakai ID proyek yang sama.
3. Saat ini `js/archive.js` menghitung posisi khusus untuk 8EH di belakang dan SABI di depan. Jika menambah folder ketiga, ubah perhitungan agar mengikuti urutan seluruh folder. Uji setiap pasangan, termasuk saat satu folder ditutup.
4. Jaga gerakan mengikuti scroll dua arah. Biarkan pengguna membaca isi yang tinggi sebelum folder berikutnya menutupinya. Hindari membuka atau menutup panel otomatis jika perubahan tinggi membuat footer meloncat. Pertahankan klik tab dan mode minim gerakan.
5. Pertahankan isi utama folder tanpa baris nomor, kategori, tahun, atau kredit berulang di bawahnya.

### Batas isi tiap tampilan

- **Tiket** menampilkan Field Notes, nomor tiket, gambar, judul, deskripsi, dan Learn more. Simpan kategori dan tahun di data. Tampilkan Tech stack di halaman detail.
- **Detail** memakai satu template `project.html?project=<id>`. Gunakan tombol `<` menuju bagian asal (`#selected-work` atau `#other-work`) dan fishbone menuju `#home` pada halaman aktif. Mulai dari judul tanpa nomor proyek, kategori, atau tahun di atasnya. Setelah isi studi kasus, langsung tampilkan kartu kontak tanpa navigasi Next project. Slogan dan animasi di atas kartu kontak hanya tampil di halaman utama. Simbol ASCII pada slogan berubah menjadi huruf mengikuti scroll. Tulisan sopikan di kedua footer mengikuti goresan pena, tanpa efek ASCII. Pastikan teks akhir tetap terbaca dalam mode minim gerakan.
- **Konten sementara** harus jelas ditandai sebagai konsep atau preview. Saat studi kasus final tersedia, ganti penanda preview khusus proyek itu. Jangan mengarang hasil, peran, metrik, atau teknologi.

### Folder dan galeri di halaman detail

- Ikuti layout Frame 45. Pertahankan judul (letter-spacing 0.03em) bersama folder dalam satu area sticky. Geser kertas penutup lebih dulu, lalu geser lembar dengan transform tanpa mengubah lebar teks. Tab vertikal Description, Tech Stack, dan Process terbuka bergantian saat scroll. Pertahankan akses klik dan keyboard. Pada layar pendek atau mode minim gerakan, tampilkan seluruh isi secara vertikal.
- Tambahkan logo lokal di `assets/icons/` dan pemetaan `tools` di `js/projects.js` saat menambah teknologi. Periksa ukuran dan kontrasnya di latar kuning. Tampilkan `repository` jika ada. Isi `reflection` per proyek untuk menggantikan teks sementara SERUUU.
- Tambahkan `gallery` ke objek proyek di `js/project-data.js`. Contoh format satu entri adalah `gallery: [{ src: "assets/projects/juki.jpg", alt: "Journal dashboard" }]`. Gunakan foto milik proyek tersebut. Dua entri atau lebih mengaktifkan carousel. Tanpa galeri, halaman memakai `image` atau ilustrasi SABI.
- Uji gerakan horizontal saat scroll vertikal, swipe, panah keyboard dan tombol galeri, lalu pastikan footer bisa dicapai.

## Opener amplop

- Scroll mengendalikan animasi dua arah sampai surat dan foto keluar dari layar. Setelah itu, pita dan stiker otomatis bergerak ke posisi hero tanpa scroll tambahan. Setelah selesai, intro tidak muncul lagi dalam sesi tab yang sama. Jangan putar otomatis saat halaman dimuat. Link ke bagian tertentu dan mode minim gerakan langsung melewati intro.
- Untuk uji ulang, buka sesi baru atau hapus kunci `portfolio-mail-seen` dari sessionStorage dan muat ulang tanpa hash. Cek scroll dua arah, kedua isi amplop saat lipatan terbuka, serta posisi pita dan stiker saat berpindah ke hero. Pita mengikuti warna dan posisi garis hero. Jangan tambahkan kontrol untuk melewati intro.
- Gunakan lapisan aset lokal dan ukuran stiker aktual. Hindari memuat seluruh SVG referensi yang menyimpan gambar berulang.

## Menambah fitur atau bagian baru

- Situs memakai HTML, CSS, dan JavaScript langsung. Pertahankan cara kerja tanpa build selama fitur baru bisa dibuat dengan struktur ini. Jelaskan dampaknya bila perlu menambah dependensi.
- Mulai dengan elemen HTML semantik dan ID yang stabil. Gunakan tautan untuk navigasi dan tombol untuk tindakan. Beri gambar informatif teks alternatif dan gambar dekoratif `alt=""`.
- Batasi selector CSS pada komponen. Untuk interaksi baru, ikuti pola skrip yang memeriksa keberadaan elemen sebelum memasang event. Tambahkan skrip baru ke `check` di `package.json` bila relevan.
- Muat `js/project-data.js` sebelum `js/projects.js`. Untuk kaleng, muat Matter.js sebelum `js/tin-world.js` dan `js/stack-physics.js`. Pertahankan lisensi di `assets/vendor/`.
- Saat membentuk HTML dari data, gunakan `escape()` untuk teks dan `encodeURIComponent()` untuk ID pada URL seperti di `js/projects.js`. Gunakan `textContent` untuk teks biasa.
- Sediakan akses keyboard dan sentuh. Tampilkan fokus, hindari interaksi yang hanya bisa dilakukan lewat hover, dan hormati `prefers-reduced-motion`. Untuk animasi scroll, utamakan `transform` dan `opacity` serta batasi pembaruan dengan `requestAnimationFrame`.
- Pertahankan scroll vertikal alami saat pengguna melewati carousel. Bila mengubah jumlah ikon kaleng, sesuaikan definisi, ruang gerak, dan ekspektasi jumlah ikon di tes.

## Sinkronisasi kedua halaman

- Footer ada di dua file HTML. Saat mengubah isi atau tautan, perbarui keduanya. Di subpage, Projects dan About me menuju `index.html#selected-work` dan `index.html#about`. Back to top tetap menuju `#home` di halaman aktif.
- Untuk ikon UI baru, gunakan Google Fonts Icons (Material Symbols Rounded). Pilih varian iOS New jika tersedia, misalnya arrow_back_ios_new dan versi cerminnya. Simpan SVG lokal di assets/icons/material/ dan gunakan kelas ui-icon di css/style.css. Pertahankan fishbone dan logo merek asli.
- Favicon memakai fishbone bulat di `assets/icons/`. Preview link memakai [URLPreview.png](assets/URLPreview.png) berukuran 1200 × 630. Keduanya punya fungsi berbeda.
- Pertahankan judul utama **Zahrah Nur Azizah 2026 Portfolio**. Sinkronkan deskripsi, Open Graph, dan Twitter Card pada kedua HTML. Gunakan URL absolut `https://web-portfolio-souppedz.vercel.app/assets/URLPreview.png` untuk preview. Jika domain atau gambar berubah, perbarui juga ukuran dan teks alternatif yang relevan.
- Gunakan jalur relatif untuk aset lokal. Jika memperbarui versi cache `?v=` pada CSS atau JS bersama, cek semua halaman yang memuat file tersebut.

## Performa

- Untuk foto About Me beresolusi tinggi, sediakan WebP 640 dan 1280 px dari sumber asli. Periksa `srcset` di `js/carousel.js`. Hindari memuat foto asli dan versi kecil bersamaan.
- Gambar tiket dan papan penunjuk memakai lazy loading. Skrip fisika di `#physicsScripts` dimuat saat kaleng mendekati layar. Pertahankan urutan dependensi dalam template.
- Periksa ukuran unduhan dengan cache kosong, lalu scroll sampai footer untuk memeriksa aset yang ditunda. Hentikan pembaruan animasi saat elemen berada di luar layar atau tab tersembunyi.

## Daftar uji

Dari root repositori, jalankan server lokal dengan Python 3.

```sh
python scripts/dev.py
```

Buka [halaman lokal](http://127.0.0.1:3000/). Alternatifnya gunakan `npm run dev` bila perintah `python3` tersedia. Di terminal lain, jalankan pemeriksaan berikut.

```sh
npm run check
npm test
git diff --check
```

`npm run check` memeriksa sintaks JavaScript yang terdaftar. `npm test` menguji fisika kaleng. Keduanya belum memeriksa tampilan atau navigasi. Pilih pemeriksaan browser sesuai area yang diubah.

- [ ] Cek desktop 1440 px dan ponsel 390 px. Untuk perubahan responsif, tambahkan 320 px, tablet 768 px, serta breakpoint terkait. Pastikan halaman tidak melebar ke samping.
- [ ] Cek aset, font, karakter khusus, error console, dan tautan rusak. Coba Tab, Enter, dan navigasi sentuh.
- [ ] Coba geser foto, tarik ikon, klik papan penunjuk, dan gunakan tombol carousel bila komponen tersebut berubah.
- [ ] Uji rute detail dari tiket dan folder. Coba ID tidak dikenal untuk memastikan pesan Project not found dan tombol kembali tetap tersedia.
- [ ] Scroll turun dan naik melewati folder hingga footer, tutup dan buka tab, lalu ulangi dalam mode minim gerakan.
- [ ] Periksa `git status --short` agar aset baru ikut tercatat dan file sementara tidak ikut terkirim. Bedakan hasil uji lokal dari hasil setelah deployment.
- [ ] Jika sudah di-deploy, cek [situs publik](https://web-portfolio-souppedz.vercel.app/) dan URL gambar preview secara langsung. Platform berbagi link dapat menyimpan preview lama dalam cache.

## Menjaga panduan tetap relevan

Perbarui bagian terkait jika struktur file, cara menjalankan proyek, aturan desain, atau perilaku komponen berubah. Catat keputusan yang masih berlaku beserta cara mengujinya. Gunakan README untuk pengantar dan cara mulai, lalu tautkan ke panduan ini agar aturan tidak tersebar.
