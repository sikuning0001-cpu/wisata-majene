# Wisata Majene

Website interaktif yang memperkenalkan tempat wisata, budaya, dan kuliner Kabupaten Majene, Sulawesi Barat, kepada wisatawan dari luar daerah.

Project UAS mata kuliah **Pemrograman Web**, Prodi Informatika, Universitas Sulawesi Barat, 2026.

**Lihat website:** https://sikuning0001-cpu.github.io/wisata-majene/

## Fitur

- Beranda berupa foto destinasi unggulan yang bergeser, dengan tombol jeda
- Pencarian, filter kategori (Pantai, Sejarah, Religi, Kuliner), dan pengurutan
- Detail tempat: deskripsi, aktivitas, tips, lokasi di Google Maps, serta ulasan dan rating
- Favorit yang tersimpan di browser
- Sorotan budaya "Ciri Khas Majene" (Sandeq, Kerajaan Banggae, tradisi Mammunuq, nelayan Mandar)
- Daftar kuliner khas Mandar yang bisa dicentang
- Panduan berkunjung: cara menuju Majene lewat darat dan udara, waktu terbaik, dan tips
- Form usulan tempat dengan validasi
- Mode gelap dan tampilan responsif untuk HP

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

Semua foto berasal dari Wikimedia Commons dengan lisensi CC BY-SA 3.0 atau 4.0. Nama fotografer tercantum di jendela detail setiap tempat.
