# Wisata Majene

Website interaktif yang memperkenalkan tempat wisata, budaya, dan kuliner Kabupaten Majene, Sulawesi Barat, kepada wisatawan dari luar daerah.

Project UAS mata kuliah **Pemrograman Web**, Prodi Informatika, Universitas Sulawesi Barat, 2026.

**Lihat website:** https://sikuning0001-cpu.github.io/wisata-majene/

## Alur halaman

Halaman disusun seperti cerita, dengan pola *scroll-triggered storytelling* dari skill UI/UX Pro Max:

1. **Pembuka**: judul, foto destinasi unggulan yang bergeser (bisa dijeda), dan tombol "Mulai menjelajah"
2. **Bab 1, Kenali Majene**: kisah Sandeq, Kerajaan Banggae, tradisi Mammunuq, dan nelayan Mandar
3. **Bab 2, Kunjungi Majene**: daftar destinasi dengan pencarian, filter kategori, urutan, favorit, serta detail, ulasan, dan rating
4. **Bab 3, Kuliner Khas Mandar**: penjelasan tiap hidangan, bisa disaring per jenis
5. **Bab 4, Panduan Berkunjung**: rute darat dan udara, waktu terbaik, dan tips
6. **Ajakan akhir**: buka Majene di Google Maps atau usulkan tempat baru lewat form

Setiap bab punya warna latar sendiri dan tautan ke bab berikutnya. Menu atas menandai bab yang sedang dibaca, dan garis tipis di bawahnya menunjukkan progres membaca.

## Standar UI/UX yang diterapkan

Hasil audit dengan aturan skill UI/UX Pro Max:

- Kontras teks minimal 4.5:1 dan garis kolom input minimal 3:1, di mode terang maupun gelap
- Semua tombol dan tautan minimal 44 px agar mudah disentuh di HP
- Ikon memakai SVG, bukan karakter teks atau emoji
- Tidak ada geser menyamping di konten utama; kartu tersusun dalam grid
- Gambar responsif (`srcset` 500/960/1280 px) dan dimuat saat dibutuhkan (`loading="lazy"`)
- Error form tampil di bawah kolomnya, terhubung lewat `aria-describedby`, dan dicek ulang saat diketik
- Animasi dimatikan bila pengguna memilih "kurangi gerakan", slider bisa dijeda
- Breakpoint 768 px dan 1024 px; diuji di lebar 375, 768, 1024, dan 1440 px

## Teknologi

HTML5, CSS3, dan JavaScript (ES6) tanpa framework. Data pengunjung disimpan dengan `localStorage`.

## Struktur folder

```
wisata-majene/
├── index.html      Kerangka halaman
├── css/style.css   Tampilan, versi HP, dan mode gelap
├── js/data.js      Data tempat wisata, kuliner, dan cerita
├── js/app.js       Logika interaktif
└── img/            Tempat foto tambahan (lihat BACA-SAYA.txt)
```

## Cara menjalankan

1. Clone atau unduh repository ini.
2. Buka foldernya di VS Code, klik kanan `index.html`, lalu pilih **Open with Live Server**.
3. Atau cukup buka `index.html` langsung di browser.

## Sumber foto

Foto tempat wisata dan sebagian foto kuliner berasal dari Wikimedia Commons dengan lisensi Creative Commons (CC BY atau CC BY-SA). Nama fotografer dan lisensinya tercantum di jendela detail setiap tempat dan di kartu kuliner. Foto yang tidak diambil di lokasi atau bukan makanan aslinya diberi keterangan "foto ilustrasi". Foto jepa, pupu, dan kue paso di folder `img/` diunduh dari internet dan sumber aslinya belum diketahui.
