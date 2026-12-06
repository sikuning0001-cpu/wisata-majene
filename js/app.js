// =========================================================
// WISATA MAJENE — app.js
// Fitur: pencarian, filter kategori, urutkan, favorit,
// detail (modal), ulasan + rating, kisah budaya per bab,
// kuliner khas per jenis, panduan rute, validasi form,
// penanda bab aktif + progres membaca, mode gelap,
// menu mobile, dan tombol kembali ke atas.
// Data disimpan di localStorage browser.
// =========================================================

// ---------- Penyimpanan (localStorage) ----------
// Objek pembantu untuk menyimpan dan membaca data di localStorage browser
const simpan = {
  // Membaca data. 'kunci' = nama data, 'bawaan' = nilai yang dipakai jika data belum ada
  ambil(kunci, bawaan) {
    // try: coba jalankan; jika browser menolak localStorage, lompat ke catch
    try {
      // Ambil teks dari localStorage. Semua kunci diberi awalan wm_ (Wisata Majene)
      const v = localStorage.getItem("wm_" + kunci);
      // Jika ada, ubah teks JSON kembali menjadi array/objek. Jika tidak ada, pakai nilai bawaan
      return v ? JSON.parse(v) : bawaan;
    } catch (e) {
      // Jika gagal (misalnya mode penyamaran), jangan error
      // Kembalikan nilai bawaan supaya website tetap berjalan
      return bawaan;
    }
  },
  // Menyimpan data ke localStorage
  taruh(kunci, nilai) {
    // Coba simpan; bisa gagal jika penyimpanan penuh atau ditolak
    try {
      // localStorage hanya menyimpan teks, jadi data diubah ke teks JSON dulu
      localStorage.setItem("wm_" + kunci, JSON.stringify(nilai));
    } catch (e) {
      /* abaikan jika browser menolak penyimpanan */
    }
  },
};

// ---------- State aplikasi ----------
// State: satu tempat untuk semua kondisi website saat ini.
// Setiap kali state berubah, bagian halaman terkait digambar ulang dari state.
const state = {
  // Kata kunci pencarian yang sedang diketik
  kata: "",
  // Kategori yang dipilih (semua, pantai, sejarah, religi, kuliner)
  kategori: "semua",
  // Urutan daftar: unggulan, az (nama A-Z), atau rating
  urut: "unggulan",
  // true jika kotak 'Hanya favorit' dicentang
  hanyaFavorit: false,
  // Daftar id tempat favorit, dibaca dari localStorage (bawaan: array kosong)
  favorit: simpan.ambil("favorit", []),
  // Semua ulasan per tempat, dibaca dari localStorage (bawaan: objek kosong)
  ulasan: simpan.ambil("ulasan", {}),
  // Tab kuliner yang sedang aktif (semua, hidangan, kue)
  kulinerTab: "semua",
};

// ---------- Helper ----------
// $('selektor') = ambil SATU elemen pertama yang cocok (singkatan querySelector)
const $ = (s, el = document) => el.querySelector(s);
// $$('selektor') = ambil SEMUA elemen yang cocok, dijadikan array
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
// Pengubah tanggal ke format Indonesia, misalnya '6 Desember 2026'
const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });
// Mengubah karakter berbahaya & < > " ' menjadi kode aman.
// Dipakai untuk semua teks yang dimasukkan ke HTML agar isian pengguna tidak dijalankan sebagai kode (mencegah XSS).
const escapeHTML = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Mencari satu tempat wisata berdasarkan id-nya
const cariTempat = (id) => TEMPAT_WISATA.find((t) => t.id === id);

// Menghitung rata-rata bintang dan jumlah ulasan sebuah tempat
function rataRating(id) {
  // Ambil daftar ulasan tempat ini; jika belum ada, pakai array kosong
  const list = state.ulasan[id] || [];
  // Jika belum ada ulasan, rata-rata 0
  if (!list.length) return { rata: 0, jumlah: 0 };
  // reduce menjumlahkan semua bintang, mulai dari 0. Contoh: 5 + 4 = 9
  const total = list.reduce((a, u) => a + u.bintang, 0);
  // Rata-rata = total bintang dibagi jumlah ulasan. Contoh: 9 / 2 = 4,5
  return { rata: total / list.length, jumlah: list.length };
}

// Mengubah angka rating menjadi gambar bintang, misalnya 4 -> ★★★★☆
function bintangTeks(nilai) {
  // Bulatkan nilai ke bilangan bulat terdekat (4,5 -> 5)
  const penuh = Math.round(nilai);
  // Bintang penuh sebanyak 'penuh', sisanya bintang kosong sampai total 5
  return "★".repeat(penuh) + "☆".repeat(5 - penuh);
}

// Penyimpan pengatur waktu notifikasi, supaya bisa dibatalkan jika muncul notifikasi baru
let toastTimer;
// Menampilkan notifikasi kecil di bawah layar
function toast(pesan, tombol) {
  // Ambil elemen notifikasi dari HTML
  const el = $("#toast");
  // Isi teks notifikasi (textContent aman, tidak dibaca sebagai HTML)
  el.textContent = pesan;
  // Jika ada tombol aksi, buat tombolnya
  if (tombol) {
    // Buat elemen <button> baru
    const b = document.createElement("button");
    // Beri kelas CSS agar tampilannya sesuai
    b.className = "toast-btn";
    // Tulisan pada tombol
    b.textContent = tombol.label;
    // Saat tombol diklik: sembunyikan notifikasi lalu jalankan aksinya
    b.addEventListener("click", () => { el.classList.remove("show"); tombol.aksi(); });
    // Masukkan tombol ke dalam notifikasi
    el.append(b);
  }
  // Tambah kelas show supaya notifikasi muncul (diatur CSS)
  el.classList.add("show");
  // Batalkan pengatur waktu notifikasi sebelumnya
  clearTimeout(toastTimer);
  // Sembunyikan notifikasi otomatis setelah 4 detik (6 detik jika ada tombol)
  toastTimer = setTimeout(() => el.classList.remove("show"), tombol ? 6000 : 4000);
}

// ---------- Ilustrasi SVG per kategori ----------
// Membuat gambar SVG sederhana sesuai kategori.
// Gambar ini ada di belakang foto; jika foto gagal dimuat, gambar ini yang terlihat.
function ilustrasi(t) {
  // Ambil kategori tempat
  const k = t.kategori;
  // Ilustrasi pantai: langit, matahari, laut, pasir, tebing, perahu
  if (k === "pantai") {
    return `<svg class="ilus" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="#8fd0e3"/>
      <circle cx="245" cy="62" r="26" fill="#f6d27a"/>
      <path d="M0 110 H320 V200 H0Z" fill="#1f6f8b"/>
      <path d="M0 125 Q80 115 160 125 T320 125 V200 H0Z" fill="#2b86a3"/>
      <path d="M0 160 Q90 140 190 165 T320 158 V200 H0Z" fill="#f3efe6"/>
      <path d="M0 70 L40 60 L70 85 L60 120 L0 125Z" fill="#6c7a72"/>
      <path d="M120 112 L128 70 L136 112Z" fill="#fff"/><path d="M116 114 H144 L140 118 H120Z" fill="#b3263a"/>
    </svg>`;
  }
  // Ilustrasi sejarah: deretan nisan makam kuno
  if (k === "sejarah") {
    return `<svg class="ilus" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="#e9d9bf"/>
      <path d="M0 150 H320 V200 H0Z" fill="#9b7b52"/>
      <g fill="#5d4128">
        <rect x="60" y="110" width="20" height="40" rx="3"/><path d="M58 110 L70 92 L82 110Z"/>
        <rect x="120" y="96" width="26" height="54" rx="3"/><circle cx="133" cy="92" r="11"/>
        <rect x="190" y="116" width="18" height="34" rx="3"/><path d="M188 116 L199 100 L210 116Z"/>
        <rect x="240" y="104" width="22" height="46" rx="3"/><circle cx="251" cy="100" r="9"/>
      </g>
      <path d="M0 150 H320" stroke="#3b2a1e" stroke-width="3"/>
    </svg>`;
  }
  // Ilustrasi religi: bangunan masjid dengan kubah dan menara
  if (k === "religi") {
    // Kembalikan gambar SVG masjid
    return `<svg class="ilus" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="#cfe3d6"/>
      <path d="M0 160 H320 V200 H0Z" fill="#2f6b4f"/>
      <g fill="#f5f7f6">
        <rect x="110" y="100" width="100" height="60"/>
        <path d="M120 100 Q160 50 200 100Z"/>
        <rect x="222" y="70" width="14" height="90"/><path d="M220 70 L229 52 L238 70Z"/>
      </g>
      <rect x="148" y="122" width="24" height="38" rx="12" fill="#2f6b4f"/>
      <circle cx="160" cy="62" r="4" fill="#d9a441"/>
    </svg>`;
  }
  // Selain itu (kuliner): ilustrasi piring berisi ikan
  return `<svg class="ilus" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="#f2c9a4"/>
      <circle cx="160" cy="112" r="70" fill="#fff"/>
      <circle cx="160" cy="112" r="56" fill="#f7efe4"/>
      <g fill="#8a5a2b">
        <path d="M110 112 Q150 80 200 112 Q150 144 110 112Z"/>
        <path d="M200 112 L222 96 L222 128Z"/>
      </g>
      <circle cx="128" cy="108" r="3" fill="#fff"/>
      <path d="M140 92 L160 70 L176 96" fill="none" stroke="#8a5a2b" stroke-width="3"/>
    </svg>`;
}

// Foto Wikimedia tersedia dalam beberapa lebar baku (500, 960, 1280 px).
// srcset membuat ponsel mengunduh versi kecil, layar lebar versi besar.
// Membuat daftar srcset (beberapa ukuran foto) dari alamat foto Wikimedia
function srcsetWiki(url) {
  // Cari angka lebar di alamat foto, misalnya /1280px- (regular expression)
  const m = /\/(\d+)px-/.exec(url || "");
  // Jika bukan foto Wikimedia (misalnya foto di folder img), tidak perlu srcset
  if (!m) return "";
  // Lebar foto asli dalam piksel
  const maks = Number(m[1]);
  // Dari tiga ukuran baku ini...
  return [500, 960, 1280]
    // ...pakai yang tidak lebih besar dari foto asli...
    .filter((w) => w <= maks)
    // ...lalu buat alamatnya, contoh: .../500px-foto.jpg 500w
    .map((w) => `${url.replace(/\/\d+px-/, `/${w}px-`)} ${w}w`)
    // Gabungkan dengan koma menjadi satu teks srcset
    .join(", ");
}

// Membuat tag <img> lengkap.
// loading=lazy: foto diunduh saat hampir terlihat. width/height: ruang foto disiapkan agar halaman tidak meloncat.
// onerror: jika foto gagal dimuat, foto dihapus sehingga ilustrasi di belakangnya terlihat.
function tagFoto(url, alt, kelas, sizes, lebar = 1280, tinggi = 960) {
  // Siapkan srcset (kosong jika bukan foto Wikimedia)
  const set = srcsetWiki(url);
  // Susun tag <img>; semua teks lewat escapeHTML agar aman
  return `<img class="${kelas}" src="${escapeHTML(url)}"${set ? ` srcset="${escapeHTML(set)}" sizes="${sizes}"` : ""} alt="${escapeHTML(alt)}" width="${lebar}" height="${tinggi}" loading="lazy" decoding="async" onerror="this.remove()">`;
}

// Foto dicari di img/<id>.jpg (atau path di field "foto").
// Jika file foto belum ada, foto dihapus dan ilustrasi di belakangnya yang tampil.
// Gambar untuk kartu dan jendela detail: ilustrasi di belakang + foto di depan
function gambar(t, sizes = "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw") {
  // Pakai alamat foto dari data; jika tidak ada, coba file img/<id>.jpg
  const src = t.foto || `img/${t.id}.jpg`;
  // Gabungkan ilustrasi dan foto
  return `${ilustrasi(t)}${tagFoto(src, "Foto " + t.nama, "foto", sizes)}`;
}

// Ikon SVG yang dipakai berulang: hati (favorit) dan pin (lokasi)
const IKON = {
  hati: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor"/></svg>`,
};

// ---------- Chip kategori ----------
// Membuat tombol kategori (chip) beserta angka jumlah tempatnya
function renderChips() {
  // Daftar chip: 'Semua' ditambah semua kategori dari data KATEGORI
  const daftar = [["semua", "Semua"], ...Object.entries(KATEGORI).map(([k, v]) => [k, v.label])];
  // Isi wadah #chips dengan tombol-tombol yang dibuat di bawah
  $("#chips").innerHTML = daftar
    // Untuk setiap kategori...
    .map(([k, label]) => {
      // Hitung jumlah tempat: 'semua' = seluruh data (.length),
      // kategori lain = tempat yang kategorinya sama (filter lalu .length)
      const n = k === "semua" ? TEMPAT_WISATA.length : TEMPAT_WISATA.filter((t) => t.kategori === k).length;
      // Buat tombol chip; aria-pressed=true pada chip yang sedang dipilih
      return `<button class="chip" data-kat="${k}" aria-pressed="${state.kategori === k}">${label}<span class="n">${n}</span></button>`;
    })
    // Gabungkan semua tombol menjadi satu teks HTML
    .join("");
}

// ---------- Filter + urut ----------
// Menyaring dan mengurutkan tempat wisata sesuai pilihan pengunjung
function dataTersaring() {
  // Kata kunci tanpa spasi di awal/akhir, dijadikan huruf kecil
  const kata = state.kata.trim().toLowerCase();
  // filter: ambil hanya tempat yang memenuhi semua syarat di bawah
  let hasil = TEMPAT_WISATA.filter((t) => {
    // Syarat 1: kategori cocok, atau yang dipilih 'semua'
    const cocokKat = state.kategori === "semua" || t.kategori === state.kategori;
    // Gabungkan nama, lokasi, ringkasan, dan kategori menjadi satu teks huruf kecil
    const teks = (t.nama + " " + t.lokasi + " " + t.ringkas + " " + KATEGORI[t.kategori].label).toLowerCase();
    // Syarat 2: kata kunci kosong, atau ada di dalam teks tadi
    const cocokKata = !kata || teks.includes(kata);
    // Syarat 3: 'Hanya favorit' tidak dicentang, atau tempat ini ada di daftar favorit
    const cocokFav = !state.hanyaFavorit || state.favorit.includes(t.id);
    // Tempat lolos jika ketiga syarat terpenuhi (&& = dan)
    return cocokKat && cocokKata && cocokFav;
  });

  // Urutan A-Z: bandingkan nama sesuai abjad bahasa Indonesia
  if (state.urut === "az") hasil.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  // Urutan rating: rata-rata bintang terbesar di depan
  else if (state.urut === "rating") hasil.sort((a, b) => rataRating(b.id).rata - rataRating(a.id).rata);
  // Urutan bawaan: tempat unggulan (true = 1) di depan yang biasa (false = 0)
  else hasil.sort((a, b) => Number(b.unggulan) - Number(a.unggulan));
  // Kembalikan daftar hasil
  return hasil;
}

// ---------- Kartu wisata ----------
// Membuat HTML satu kartu tempat wisata dari data 't'
function kartu(t) {
  // Apakah tempat ini favorit? (true/false)
  const fav = state.favorit.includes(t.id);
  // Ambil rata-rata bintang dan jumlah ulasan
  const { rata, jumlah } = rataRating(t.id);
  // Jika ada ulasan: tampilkan bintang dan angka (misalnya 4.5 (2)). Jika tidak: 'Belum ada ulasan'
  const ratingHTML = jumlah
    ? `<span class="stars" aria-label="Rating ${rata.toFixed(1)} dari 5">${bintangTeks(rata)}<small>${rata.toFixed(1)} (${jumlah})</small></span>`
    : `<span class="stars"><small>Belum ada ulasan</small></span>`;
  // Kartu unggulan tampil lebih besar hanya saat tidak sedang difilter
  // Kartu unggulan tampil besar hanya saat tidak ada filter apa pun
  const besar = t.unggulan && state.kategori === "semua" && !state.kata && !state.hanyaFavorit && state.urut === "unggulan";

  // Susun HTML kartu: gambar, label kategori, tombol hati, nama, lokasi, ringkasan, rating.
  // data-fav dan data-detail menyimpan id tempat untuk dibaca saat tombol diklik.
  return `
  <article class="card ${besar ? "unggulan" : ""}">
    <div class="card-art">${gambar(t, besar ? "(max-width: 767px) 100vw, 66vw" : undefined)}</div>
    <span class="tag">${KATEGORI[t.kategori].label}</span>
    <div class="icon-btns">
      <button class="icon-btn fav ${fav ? "on" : ""}" data-fav="${t.id}" aria-pressed="${fav}" aria-label="${fav ? "Hapus dari favorit" : "Tambah ke favorit"}: ${escapeHTML(t.nama)}" title="Favorit">${IKON.hati}</button>
    </div>
    <div class="card-body">
      <h3><button data-detail="${t.id}">${escapeHTML(t.nama)}</button></h3>
      <p class="card-loc">${IKON.pin}${escapeHTML(t.lokasi)}</p>
      <p class="card-desc">${escapeHTML(besar ? t.deskripsi : t.ringkas)}</p>
      <div class="card-foot">${ratingHTML}</div>
    </div>
  </article>`;
}

// Simpan filter di alamat halaman, supaya bisa dibagikan atau di-refresh tanpa hilang
// Menulis filter ke alamat halaman, misalnya ?kategori=pantai&cari=dato
function simpanFilterKeURL() {
  // Objek pembantu untuk menyusun bagian ?... pada alamat
  const q = new URLSearchParams();
  // Tambahkan kategori jika bukan 'semua'
  if (state.kategori !== "semua") q.set("kategori", state.kategori);
  // Tambahkan kata kunci jika ada
  if (state.kata.trim()) q.set("cari", state.kata.trim());
  // Tambahkan urutan jika bukan bawaan
  if (state.urut !== "unggulan") q.set("urut", state.urut);
  // Ubah menjadi teks, misalnya kategori=pantai&cari=dato
  const qs = q.toString();
  // Ganti alamat di browser tanpa memuat ulang halaman
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
}

// Membaca filter dari alamat halaman saat halaman dibuka
function bacaFilterDariURL() {
  // Baca bagian ?... dari alamat
  const q = new URLSearchParams(location.search);
  // Pakai kategori hanya jika memang ada di data (nilai asal-asalan diabaikan)
  if (KATEGORI[q.get("kategori")]) state.kategori = q.get("kategori");
  // Pakai kata kunci jika ada
  if (q.get("cari")) state.kata = q.get("cari");
  // Pakai urutan hanya jika nilainya az atau rating
  if (["az", "rating"].includes(q.get("urut"))) state.urut = q.get("urut");
  // Tampilkan kata kunci di kotak cari
  $("#searchInput").value = state.kata;
  // Pilih urutan yang sesuai di menu urutan
  $("#sortSelect").value = state.urut;
}

// Menggambar ulang daftar kartu tempat wisata
function renderGrid() {
  // Simpan filter ke alamat halaman
  simpanFilterKeURL();
  // Ambil tempat yang lolos filter, sudah diurutkan
  const hasil = dataTersaring();
  // Wadah kartu di HTML
  const grid = $("#grid");
  // Jika tidak ada yang cocok, tampilkan pesan dan tombol reset
  if (!hasil.length) {
    grid.innerHTML = `<div class="empty"><p>Tidak ada tempat yang cocok dengan pencarianmu.</p><button class="btn-outline" id="resetFilter">Tampilkan semua tempat</button></div>`;
  } else {
    // Jika ada, ubah setiap tempat menjadi kartu (map) lalu gabungkan (join)
    grid.innerHTML = hasil.map(kartu).join("");
  }
  // Teks kategori untuk keterangan hasil
  const label = state.kategori === "semua" ? "semua kategori" : "kategori " + KATEGORI[state.kategori].label;
  // Keterangan 'Menampilkan X dari Y tempat':
  // X = hasil.length (jumlah setelah disaring), Y = TEMPAT_WISATA.length (jumlah semua tempat)
  $("#resultInfo").textContent = `Menampilkan ${hasil.length} dari ${TEMPAT_WISATA.length} tempat, ${label}${state.kata ? ` dengan kata “${state.kata}”` : ""}.`;
}

// ---------- Favorit ----------
// Menambah atau menghapus tempat dari favorit saat tombol hati diklik
function toggleFavorit(id) {
  // Ambil data tempat untuk nama di notifikasi
  const t = cariTempat(id);
  // Jika sudah favorit...
  if (state.favorit.includes(id)) {
    // ...hapus id-nya dari daftar (filter menyisakan id lain)
    state.favorit = state.favorit.filter((x) => x !== id);
    // Tampilkan notifikasi
    toast(`${t.nama} dihapus dari favorit`);
  } else {
    // Jika belum favorit...
    // ...tambahkan id ke akhir daftar
    state.favorit.push(id);
    // Tampilkan notifikasi
    toast(`${t.nama} ditambahkan ke favorit`);
  }
  // Simpan daftar favorit ke localStorage agar tetap ada setelah halaman ditutup
  simpan.taruh("favorit", state.favorit);
  // Gambar ulang kartu supaya ikon hati berubah
  renderGrid();
}

// ---------- Kuliner ----------
// Penyaring kuliner per tab: semua (selalu lolos), hidangan, dan kue
const JENIS_KULINER = { semua: () => true, hidangan: (k) => k.jenis === "hidangan", kue: (k) => k.jenis === "kue" };

// Menggambar daftar kartu kuliner sesuai tab yang dipilih
function renderKuliner() {
  // Ambil kuliner yang cocok dengan tab aktif
  const daftar = KULINER_KHAS.filter(JENIS_KULINER[state.kulinerTab] || JENIS_KULINER.semua);
  // Ubah setiap kuliner menjadi kartu HTML lalu masukkan ke #kulinerList
  $("#kulinerList").innerHTML = daftar
    .map(
      (k) => `<li><article class="k-card">
        <div class="k-top"><span aria-hidden="true">${escapeHTML(k.nama.charAt(0))}</span>${k.foto ? tagFoto(k.foto, "Foto " + k.nama, "k-foto", "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw", 960, 720) : ""}</div>
        <div class="k-body">
          <h3>${escapeHTML(k.nama)}${k.lokal ? ` <span class="k-lokal">(${escapeHTML(k.lokal)})</span>` : ""}</h3>
          <p class="ket">${escapeHTML(k.ket)}</p>
          <dl class="k-info">${(k.info || []).map(([label, isi]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(isi)}</dd></div>`).join("")}</dl>
          ${k.kredit ? `<p class="k-kredit">${escapeHTML(k.kredit)}</p>` : ""}
        </div>
      </article></li>`
    )
    // Gabungkan semua kartu
    .join("");
  // Perbarui angka di setiap tab kuliner
  $$(".tabs .tab").forEach((t) => {
    // Elemen angka di dalam tab
    const n = t.querySelector(".n");
    // Angka = jumlah kuliner yang cocok dengan tab itu (filter lalu .length)
    if (n) n.textContent = KULINER_KHAS.filter(JENIS_KULINER[t.dataset.tab]).length;
  });
}

// ---------- Modal detail + ulasan ----------
// Tombol yang membuka jendela detail, supaya fokus bisa dikembalikan ke sana
let elemenSebelumModal = null;

// Membuka jendela detail sebuah tempat
function bukaDetail(id) {
  // Ambil data tempat
  const t = cariTempat(id);
  // Jika id tidak ditemukan, hentikan
  if (!t) return;
  // Ingat elemen yang sedang difokus
  elemenSebelumModal = document.activeElement;
  // Alamat pencarian Google Maps; encodeURIComponent membuat spasi dan koma aman di alamat
  const peta = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t.nama + ", Majene, Sulawesi Barat");

  // Isi jendela: foto, nama, lokasi, deskripsi, aktivitas, tips, tombol Google Maps,
  // daftar ulasan, dan form ulasan (bintang 5 sampai 1, nama, isi)
  $("#modalBody").innerHTML = `
    <div class="m-art">${gambar(t, "(max-width: 820px) 100vw, 780px")}</div>
    <div class="m-content">
      <h2 id="mTitle">${escapeHTML(t.nama)}</h2>
      <div class="m-meta">
        <p>${escapeHTML(t.lokasi)}</p>
        <p>${escapeHTML(t.jarak)}</p>
      </div>
      <p>${escapeHTML(t.deskripsi)}</p>
      ${t.kredit ? `<p class="kredit">${escapeHTML(t.kredit)}</p>` : ""}
      <h3>Yang bisa dilakukan</h3>
      <ul class="pills">${t.aktivitas.map((a) => `<li>${escapeHTML(a)}</li>`).join("")}</ul>
      <h3>Tips berkunjung</h3>
      <p class="tip">${escapeHTML(t.tips)}</p>
      <div class="m-actions">
        <a class="btn" href="${peta}" target="_blank" rel="noopener">Buka di Google Maps</a>
      </div>

      <h3>Ulasan pengunjung</h3>
      <div id="ulasanWrap"></div>

      <form class="review-form" id="reviewForm" data-id="${id}" novalidate>
        <fieldset class="star-input">
          <legend>Beri rating</legend>
          ${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="bintang" id="b${n}" value="${n}"><label for="b${n}" title="${n} bintang">★<span class="sr">${n} bintang</span></label>`).join("")}
        </fieldset>
        <div class="row">
          <div class="field">
            <label for="rNama">Nama <span class="opsional">(opsional)</span></label>
            <input id="rNama" name="nama-ulasan" type="text" maxlength="40" autocomplete="name">
          </div>
        </div>
        <div class="field">
          <label for="rIsi">Ulasan</label>
          <textarea id="rIsi" name="isi-ulasan" rows="3" maxlength="300" aria-describedby="rErr"></textarea>
          <span class="err" id="rErr" role="alert"></span>
        </div>
        <button class="btn" type="submit">Kirim ulasan</button>
      </form>
    </div>`;
  // Tampilkan ulasan yang sudah ada
  renderUlasan(id);

  // Ambil elemen jendela
  const modal = $("#modal");
  // Tampilkan jendela (hapus atribut hidden)
  modal.hidden = false;
  // Kunci gulir halaman di belakang jendela
  document.body.style.overflow = "hidden";
  // Pindahkan fokus ke jendela (untuk pengguna keyboard)
  $(".modal-box", modal).focus();
}

// Menampilkan daftar ulasan sebuah tempat
function renderUlasan(id) {
  // Ambil ulasan tempat ini
  const list = state.ulasan[id] || [];
  // Jika ada ulasan: tampilkan dari yang terbaru (slice membuat salinan, reverse membalik urutan).
  // Jika belum ada: tampilkan ajakan menulis ulasan pertama.
  $("#ulasanWrap").innerHTML = list.length
    ? `<ul class="reviews">${list
        .slice()
        .reverse()
        .map(
          (u) => `<li><span class="stars">${bintangTeks(u.bintang)}</span>
            <div><span class="who">${escapeHTML(u.nama)}</span><span class="when">${escapeHTML(u.tanggal)}</span></div>
            <p>${escapeHTML(u.isi)}</p></li>`
        )
        .join("")}</ul>`
    : `<p class="m-meta">Belum ada ulasan. Jadilah yang pertama menulis ulasan.</p>`;
}

// Memeriksa dan menyimpan ulasan baru
function kirimUlasan(form) {
  // Id tempat yang diulas (dari atribut data-id pada form)
  const id = form.dataset.id;
  // Tombol bintang yang dipilih (null jika belum memilih)
  const bintang = form.querySelector('input[name="bintang"]:checked');
  // Nama pengulas; jika kosong otomatis 'Pengunjung'
  const nama = $("#rNama").value.trim() || "Pengunjung";
  // Isi ulasan tanpa spasi di awal/akhir
  const isi = $("#rIsi").value.trim();
  // Tempat pesan kesalahan
  const err = $("#rErr");

  // Validasi 1: bintang wajib dipilih
  if (!bintang) return (err.textContent = "Pilih rating bintang 1 sampai 5.");
  // Validasi 2: isi minimal 5 karakter
  if (isi.length < 5) return (err.textContent = "Tulis ulasan minimal 5 karakter.");
  // Lolos validasi: hapus pesan kesalahan
  err.textContent = "";

  // Tanggal hari ini dalam format Indonesia
  const tanggal = formatTanggal.format(new Date());
  // Siapkan array ulasan untuk tempat ini jika belum ada
  state.ulasan[id] = state.ulasan[id] || [];
  // Tambahkan ulasan baru
  state.ulasan[id].push({ nama, isi, bintang: Number(bintang.value), tanggal });
  // Simpan semua ulasan ke localStorage
  simpan.taruh("ulasan", state.ulasan);

  // Kosongkan form
  form.reset();
  // Tampilkan ulang daftar ulasan
  renderUlasan(id);
  // Gambar ulang kartu supaya rata-rata rating ikut berubah
  renderGrid();
  // Notifikasi berhasil
  toast("Ulasan terkirim. Terima kasih!");
}

// Menutup jendela detail
function tutupModal() {
  // Sembunyikan jendela
  $("#modal").hidden = true;
  // Buka lagi gulir halaman
  document.body.style.overflow = "";
  // Kembalikan fokus ke tombol yang tadi membuka jendela
  if (elemenSebelumModal) elemenSebelumModal.focus();
}

// ---------- Form kontak ----------
// Aturan validasi form usulan: [id kolom, fungsi uji, pesan kesalahan]
const ATURAN_KONTAK = [
  // Nama minimal 3 huruf
  ["kNama", (v) => v.length >= 3, "Nama minimal 3 huruf."],
  // Email harus berpola teks@teks.teks (regular expression)
  ["kEmail", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Masukkan email yang valid, contoh: nama@gmail.com."],
  // Usulan minimal 10 karakter
  ["kPesan", (v) => v.length >= 10, "Tulis usulan minimal 10 karakter."],
];

// Cek satu kolom; pesan error tampil di bawah kolom dan terhubung lewat aria-describedby
// Memeriksa satu kolom dan menampilkan pesan kesalahan di bawahnya
function cekKolom([id, uji, pesan]) {
  // Ambil kolom input
  const input = $("#" + id);
  // Jalankan fungsi uji pada isi kolom (true jika benar)
  const ok = uji(input.value.trim());
  // Tandai kolom salah; CSS membuat garisnya merah dan pembaca layar tahu kolom ini salah
  input.setAttribute("aria-invalid", !ok);
  // Tampilkan pesan kesalahan, atau kosongkan jika benar
  $("#" + id + "Err").textContent = ok ? "" : pesan;
  // Kembalikan hasil pemeriksaan
  return ok;
}

// Dijalankan saat tombol Kirim usulan ditekan
function validasiKontak(e) {
  // Cegah form dikirim dan halaman dimuat ulang
  e.preventDefault();
  // Anggap semua benar dulu
  let valid = true;
  // Periksa setiap kolom
  ATURAN_KONTAK.forEach((aturan) => {
    // Periksa kolom ini
    const ok = cekKolom(aturan);
    // Untuk kolom salah yang pertama: pindahkan kursor ke sana
    if (!ok && valid) {
      $("#" + aturan[0]).focus();
      valid = false;
    }
  });
  // Jika ada yang salah, berhenti di sini
  if (!valid) return;

  // Ambil nama untuk ucapan terima kasih
  const nama = $("#kNama").value.trim();
  // Ambil usulan lama dari localStorage
  const usulan = simpan.ambil("usulan", []);
  // Tambahkan usulan baru beserta waktu kirim
  usulan.push({ nama, email: $("#kEmail").value.trim(), pesan: $("#kPesan").value.trim(), waktu: new Date().toISOString() });
  // Simpan ke localStorage (website tidak punya server, jadi usulan hanya tersimpan di browser ini)
  simpan.taruh("usulan", usulan);
  // Kosongkan form
  e.target.reset();
  // Hapus tanda salah dari semua kolom
  ATURAN_KONTAK.forEach(([id]) => $("#" + id).removeAttribute("aria-invalid"));
  // Tampilkan ucapan terima kasih
  $("#kontakOk").textContent = `Terima kasih, ${nama}. Usulanmu sudah tersimpan.`;
}

// ---------- Tema gelap/terang ----------
// Ikon tombol tema: bulan (ganti ke gelap) dan matahari (ganti ke terang)
const IKON_TEMA = {
  bulan: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor"/></svg>`,
  matahari: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};

// Menerapkan mode terang atau gelap
function terapkanTema(tema) {
  // Tulis data-theme di elemen <html>; CSS [data-theme="dark"] lalu mengganti semua warna
  document.documentElement.dataset.theme = tema;
  // Tombol tema di navbar
  const tombol = $("#themeBtn");
  // Ubah label tombol untuk pembaca layar
  tombol.setAttribute("aria-label", tema === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap");
  // Ganti ikon: matahari saat gelap, bulan saat terang
  tombol.innerHTML = tema === "dark" ? IKON_TEMA.matahari : IKON_TEMA.bulan;
  // Simpan pilihan tema ke localStorage
  simpan.taruh("tema", tema);
}

// ---------- Event listener ----------
// Memasang semua pendengar peristiwa (klik, ketik, pilih) untuk fitur utama
function pasangEvent() {
  // Tombol cari di navbar: gulir ke daftar lalu fokus ke kotak cari
  // Tombol cari di navbar diklik
  $("#navSearch").addEventListener("click", () => {
    // Gulir ke Bab 2
    $("#jelajah").scrollIntoView();
    // Setelah 0,4 detik, letakkan kursor di kotak cari
    setTimeout(() => $("#searchInput").focus({ preventScroll: true }), 400);
  });

  // Pengatur waktu untuk menunda pencarian (debounce)
  let jeda;
  // Setiap kali pengunjung mengetik di kotak cari
  $("#searchInput").addEventListener("input", (e) => {
    // Batalkan penundaan sebelumnya
    clearTimeout(jeda);
    // Tunggu 200 milidetik setelah berhenti mengetik, baru...
    jeda = setTimeout(() => {
      // ...simpan kata kunci ke state...
      state.kata = e.target.value;
      // ...lalu gambar ulang daftar
      renderGrid();
    }, 200);
  });

  // Klik di area chip kategori
  $("#chips").addEventListener("click", (e) => {
    // Cari chip yang diklik
    const b = e.target.closest(".chip");
    // Jika yang diklik bukan chip, abaikan
    if (!b) return;
    // Simpan kategori yang dipilih (dari atribut data-kat)
    state.kategori = b.dataset.kat;
    // Gambar ulang chip supaya chip aktif berpindah
    renderChips();
    // Gambar ulang daftar sesuai kategori
    renderGrid();
  });

  // Pilihan urutan diganti
  $("#sortSelect").addEventListener("change", (e) => {
    // Simpan urutan baru
    state.urut = e.target.value;
    // Gambar ulang daftar
    renderGrid();
  });

  // Kotak 'Hanya favorit' dicentang atau tidak
  $("#favOnly").addEventListener("change", (e) => {
    // Simpan status centang (true/false)
    state.hanyaFavorit = e.target.checked;
    // Gambar ulang daftar
    renderGrid();
  });

  // Klik di grid (delegasi event)
  // Satu pendengar klik untuk semua kartu (event delegation),
  // karena kartu dibuat ulang setiap kali filter berubah
  $("#grid").addEventListener("click", (e) => {
    // Apakah yang diklik tombol hati?
    const fav = e.target.closest("[data-fav]");
    // Apakah yang diklik nama tempat?
    const detail = e.target.closest("[data-detail]");
    // Tombol hati: tambah/hapus favorit
    if (fav) return toggleFavorit(fav.dataset.fav);
    // Nama tempat: buka jendela detail
    if (detail) return bukaDetail(detail.dataset.detail);
    // Tombol 'Tampilkan semua tempat': kembalikan semua filter ke awal
    if (e.target.id === "resetFilter") {
      Object.assign(state, { kata: "", kategori: "semua", hanyaFavorit: false });
      $("#searchInput").value = "";
      $("#favOnly").checked = false;
      renderChips();
      renderGrid();
    }
  });

  // Modal
  // Klik di jendela detail: tutup jika yang diklik tombol silang atau latar gelap (data-close)
  $("#modal").addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return tutupModal();
  });
  // Form ulasan dikirim
  $("#modal").addEventListener("submit", (e) => {
    // Pastikan yang dikirim form ulasan
    if (e.target.id === "reviewForm") {
      // Cegah halaman dimuat ulang
      e.preventDefault();
      // Periksa dan simpan ulasan
      kirimUlasan(e.target);
    }
  });
  // Tombol keyboard ditekan saat jendela detail terbuka
  document.addEventListener("keydown", (e) => {
    // Ambil jendela
    const modal = $("#modal");
    // Jika jendela tertutup, abaikan
    if (modal.hidden) return;
    // Escape menutup jendela
    if (e.key === "Escape") tutupModal();
    // Jaga fokus tetap di dalam modal
    // Tab: jaga fokus berputar di dalam jendela (focus trap)
    if (e.key === "Tab") {
      // Semua elemen yang bisa difokus di dalam jendela
      const fokus = $$("a, button, input, textarea, select", modal).filter((el) => !el.disabled && el.offsetParent !== null);
      // Elemen pertama
      const pertama = fokus[0];
      // Elemen terakhir
      const terakhir = fokus[fokus.length - 1];
      // Shift+Tab di elemen pertama: lompat ke elemen terakhir
      if (e.shiftKey && document.activeElement === pertama) { e.preventDefault(); terakhir.focus(); }
      // Tab di elemen terakhir: kembali ke elemen pertama
      else if (!e.shiftKey && document.activeElement === terakhir) { e.preventDefault(); pertama.focus(); }
    }
  });

  // Kontak: setelah kolom ditinggalkan atau sudah pernah error, cek ulang saat diketik
  // Form usulan dikirim: jalankan validasi
  $("#kontakForm").addEventListener("submit", validasiKontak);
  // Untuk setiap kolom form usulan...
  ATURAN_KONTAK.forEach((aturan) => {
    // Ambil kolomnya
    const input = $("#" + aturan[0]);
    // Saat kolom ditinggalkan dan sudah terisi, langsung periksa
    input.addEventListener("blur", () => { if (input.value.trim()) cekKolom(aturan); });
    // Saat mengetik: hapus ucapan terima kasih lama, dan periksa ulang jika kolom sedang ditandai salah
    input.addEventListener("input", () => {
      $("#kontakOk").textContent = "";
      if (input.getAttribute("aria-invalid") === "true") cekKolom(aturan);
    });
  });
  // Saat tab akan ditutup: jika form usulan sudah diisi, browser menampilkan peringatan
  window.addEventListener("beforeunload", (e) => {
    const terisi = ["kNama", "kEmail", "kPesan"].some((id) => $("#" + id).value.trim());
    if (terisi) { e.preventDefault(); e.returnValue = ""; }
  });

  // Tema
  // Tombol tema diklik: ganti terang <-> gelap
  $("#themeBtn").addEventListener("click", () => {
    terapkanTema(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  // Menu mobile
  // Tombol tiga garis (menu HP) diklik
  $("#navToggle").addEventListener("click", (e) => {
    // Jika menu tertutup, sekarang dibuka (dan sebaliknya)
    const buka = e.currentTarget.getAttribute("aria-expanded") !== "true";
    // Simpan status buka/tutup di tombol
    e.currentTarget.setAttribute("aria-expanded", buka);
    // Tampilkan atau sembunyikan menu lewat kelas open
    $("#navMenu").classList.toggle("open", buka);
    // Sesuaikan warna navbar
    aturNavbar();
  });
  // Mengklik salah satu menu di HP akan menutup menu
  $$("#navMenu a").forEach((a) =>
    a.addEventListener("click", () => {
      $("#navToggle").setAttribute("aria-expanded", "false");
      $("#navMenu").classList.remove("open");
    })
  );

  // Tombol bulat kembali ke atas: gulir ke paling atas
  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0 }));
}

// ---------- Navbar: transparan di atas foto, bab aktif, progres membaca ----------
// true selama foto pembuka masih terlihat di layar
let heroTerlihat = true;
// Mengatur tampilan navbar dan tombol kembali ke atas
function aturNavbar() {
  // Apakah menu HP sedang terbuka?
  const menuBuka = $("#navMenu").classList.contains("open");
  // Navbar transparan (kelas di-atas) selama di atas foto pembuka dan menu tidak terbuka
  $("#nav").classList.toggle("di-atas", heroTerlihat && !menuBuka);
  // Tombol kembali ke atas muncul setelah foto pembuka lewat
  $("#toTop").classList.toggle("show", !heroTerlihat);
}

// Memasang pengamat navbar, penanda bab aktif, dan garis progres membaca
function pasangNavigasiBab() {
  // Navbar berubah putih begitu foto pembuka tertutup navbar
  // IntersectionObserver memberi tahu saat foto pembuka masuk/keluar layar
  new IntersectionObserver(
    // Simpan apakah foto pembuka terlihat, lalu atur navbar
    ([e]) => { heroTerlihat = e.isIntersecting; aturNavbar(); },
    // Kurangi 80px dari atas (tinggi navbar)
    { rootMargin: "-80px 0px 0px 0px" }
  // Amati bagian foto pembuka
  ).observe($("#beranda"));

  // Tandai menu bab yang sedang dibaca (bagian yang melewati tengah layar)
  // Semua tautan menu bab
  const tautan = $$("#navMenu a");
  // Bagian halaman yang dituju setiap tautan (#cerita, #jelajah, dan seterusnya)
  const bagian = tautan.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  // Fungsi menandai menu bab yang aktif dengan aria-current (CSS memberi garis merah)
  const tandai = (id) =>
    tautan.forEach((a) => {
      if (id && a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  // Pengamat bab: bab yang terlihat ditandai aktif
  const pengamat = new IntersectionObserver(
    (entri) => entri.forEach((e) => { if (e.isIntersecting) tandai(e.target.id); }),
    // Area pengamatan dipersempit menjadi pita tipis di tengah layar
    { rootMargin: "-45% 0px -50% 0px" }
  );
  // Amati setiap bab
  bagian.forEach((b) => pengamat.observe(b));
  // Di atas foto pembuka belum ada bab aktif
  // Saat foto pembuka terlihat lebih dari setengah, belum ada bab aktif
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && e.intersectionRatio > .5) tandai(null);
  }, { threshold: [0, .5, 1] }).observe($("#beranda"));

  // Garis progres membaca di bawah navbar, diperbarui sekali per frame
  // Garis progres membaca di bawah navbar
  const garis = $("#navProgress");
  // Penanda agar perhitungan tidak dijadwalkan dua kali
  let antre = false;
  // Menghitung panjang garis progres
  const perbarui = () => {
    // Jarak gulir maksimal = tinggi halaman dikurangi tinggi layar
    const maks = document.documentElement.scrollHeight - window.innerHeight;
    // Panjang garis = posisi gulir / jarak maksimal (0 sampai 1)
    garis.style.transform = `scaleX(${maks > 0 ? Math.min(window.scrollY / maks, 1) : 0})`;
    // Selesai, boleh dijadwalkan lagi
    antre = false;
  };
  // Setiap halaman digulir...
  window.addEventListener("scroll", () => {
    // ...hitung ulang sekali per bingkai layar agar ringan
    if (!antre) { antre = true; requestAnimationFrame(perbarui); }
  // passive: true agar gulir tetap mulus
  }, { passive: true });
  // Hitung sekali saat halaman dibuka
  perbarui();
}

// ---------- Slider beranda: foto penuh + deretan nama ----------
// Kondisi slider: nomor foto aktif, pengatur waktu, daftar id foto, status jeda
const slider = { i: 0, timer: null, ids: [], dijeda: false };
// true jika pengguna mengatur perangkatnya untuk mengurangi animasi
const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Membuat foto-foto slider dari data
function renderHeroSlider() {
  // Ambil id dari SLIDER_BERANDA yang tempatnya ada dan punya foto
  slider.ids = SLIDER_BERANDA.filter((id) => cariTempat(id) && cariTempat(id).foto);
  // Buat satu div per foto dengan background-image
  $("#heroSlides").innerHTML = slider.ids
    .map((id) => `<div class="hero-slide" style="background-image:url('${escapeHTML(cariTempat(id).foto)}')"></div>`)
    // Gabungkan dan masukkan ke #heroSlides
    .join("");
  // Tampilkan foto pertama
  tampilSlide(0);
  // Mulai pergantian otomatis
  mulaiSlider();
}

// Menampilkan foto nomor n dan memperbarui deretan nama
function tampilSlide(n) {
  // Jumlah foto
  const jml = slider.ids.length;
  // Jika tidak ada foto, hentikan
  if (!jml) return;
  // Nomor berputar: setelah foto terakhir kembali ke pertama, sebelum pertama ke terakhir
  slider.i = (n + jml) % jml;
  // Beri kelas aktif hanya pada foto yang dipilih (CSS memudarkan yang lain)
  $$(".hero-slide").forEach((el, k) => el.classList.toggle("aktif", k === slider.i));
  // Lima slot nama: dua sebelum, yang aktif di tengah, dua sesudah
  // Lima tempat nama: dua sebelum, yang aktif, dua sesudah
  $("#tickerNames").innerHTML = [-2, -1, 0, 1, 2]
    .map((d) => {
      const tampil = jml >= 5 || (Math.abs(d) <= 1 && jml >= 3) || d === 0;
      if (!tampil) return `<span class="ticker-name jauh"><span class="kosong">.</span></span>`;
      const k = (slider.i + d + jml) % jml;
      const t = cariTempat(slider.ids[k]);
      const kelas = d === 0 ? "aktif" : Math.abs(d) === 2 ? "jauh" : "";
      return `<button class="ticker-name ${kelas}" data-slide="${k}" ${d === 0 ? 'aria-current="true"' : ""}>${escapeHTML(t.singkat || t.nama)}</button>`;
    })
    .join("");
  // Data tempat yang sedang tampil
  const aktif = cariTempat(slider.ids[slider.i]);
  // Ubah tulisan tombol menjadi 'Tentang <nama tempat>'
  $("#slideDetail").textContent = `Tentang ${aktif.singkat || aktif.nama}`;
}

// Memulai pergantian foto otomatis
function mulaiSlider() {
  // Hentikan pengatur waktu lama agar tidak ada dua yang berjalan
  clearInterval(slider.timer);
  // Jangan berjalan jika gerakan dikurangi, sedang dijeda, atau foto kurang dari dua
  if (kurangiGerak || slider.dijeda || slider.ids.length < 2) return;
  // Setiap 6000 milidetik (6 detik) pindah ke foto berikutnya
  slider.timer = setInterval(() => tampilSlide(slider.i + 1), 6000);
}

// ---------- Bab 1: kisah budaya (foto dan teks bergantian) ----------
// Membuat empat kisah budaya Bab 1 dari data CERITA
function renderCerita() {
  // Ubah setiap kisah menjadi HTML
  $("#ceritaList").innerHTML = CERITA.map((c) => {
    // Tempat yang terkait dengan kisah (untuk tombol 'Lihat ...')
    const t = cariTempat(c.tempat);
    // Susun HTML kisah: foto + sumber foto, label, judul, isi, dan tombol
    return `<li class="kisah-item">
      <figure class="kisah-foto">
        <div class="bingkai">${tagFoto(c.foto, c.alt || c.judul, "", "(max-width: 767px) 100vw, 58vw")}</div>
        <figcaption>${escapeHTML(c.kredit)}</figcaption>
      </figure>
      <div class="kisah-teks">
        <p class="kisah-label">${escapeHTML(c.label)}</p>
        <h3>${escapeHTML(c.judul)}</h3>
        <p>${escapeHTML(c.isi)}</p>
        ${t ? `<button class="btn-outline light" data-detail="${t.id}">Lihat ${escapeHTML(t.singkat || t.nama)}</button>` : ""}
      </div>
    </li>`;
  // Gabungkan semua kisah dan masukkan ke #ceritaList
  }).join("");
}

// Pendengar peristiwa untuk slider, kisah, dan tab kuliner
function pasangEventTambahan() {
  // Panah kiri: foto sebelumnya, lalu atur ulang waktu
  $("#slidePrev").addEventListener("click", () => { tampilSlide(slider.i - 1); mulaiSlider(); });
  // Panah kanan: foto berikutnya, lalu atur ulang waktu
  $("#slideNext").addEventListener("click", () => { tampilSlide(slider.i + 1); mulaiSlider(); });
  // Klik nama tempat di bawah foto
  $("#tickerNames").addEventListener("click", (e) => {
    // Cari nama yang diklik
    const b = e.target.closest("[data-slide]");
    // Pindah ke foto tempat itu
    if (b) { tampilSlide(Number(b.dataset.slide)); mulaiSlider(); }
  });
  // Tombol 'Tentang ...': buka jendela detail tempat yang sedang tampil
  $("#slideDetail").addEventListener("click", () => bukaDetail(slider.ids[slider.i]));
  // Tombol jeda: animasi otomatis lebih dari 5 detik wajib bisa dihentikan (WCAG 2.2.2)
  // Tombol jeda slider
  const tombolJeda = $("#slidePause");
  // Jika gerakan dikurangi, slider memang tidak berjalan, jadi tombol jeda disembunyikan
  if (kurangiGerak) tombolJeda.hidden = true;
  // Tombol jeda diklik
  tombolJeda.addEventListener("click", () => {
    // Balik status jeda
    slider.dijeda = !slider.dijeda;
    // Tandai tombol aktif/tidak
    tombolJeda.setAttribute("aria-pressed", slider.dijeda);
    // Ubah label tombol untuk pembaca layar
    tombolJeda.setAttribute("aria-label", slider.dijeda ? "Lanjutkan pergantian foto" : "Hentikan pergantian foto");
    // Hentikan atau lanjutkan pergantian foto
    if (slider.dijeda) clearInterval(slider.timer); else mulaiSlider();
  });
  // Bagian foto pembuka
  const hero = $("#beranda");
  // Kursor masuk ke foto: berhenti sementara
  hero.addEventListener("mouseenter", () => clearInterval(slider.timer));
  // Kursor keluar: lanjut lagi
  hero.addEventListener("mouseleave", mulaiSlider);
  // Fokus keyboard masuk ke bagian pembuka: berhenti sementara
  hero.addEventListener("focusin", () => clearInterval(slider.timer));

  // Klik tombol 'Lihat ...' di kisah budaya
  $("#ceritaList").addEventListener("click", (e) => {
    // Cari tombol yang diklik
    const b = e.target.closest("[data-detail]");
    // Buka jendela detail tempat terkait
    if (b) bukaDetail(b.dataset.detail);
  });

  // Kuliner: tab jenis
  // Setiap tab kuliner...
  $$(".tabs .tab").forEach((t) =>
    // ...saat diklik:
    t.addEventListener("click", () => {
      // Simpan tab yang dipilih
      state.kulinerTab = t.dataset.tab;
      // Tandai hanya tab ini yang aktif
      $$(".tabs .tab").forEach((x) => x.setAttribute("aria-pressed", x === t));
      // Gambar ulang daftar kuliner
      renderKuliner();
    })
  );
}

// ---------- Panduan berkunjung: tab rute ----------
// Peta rute: ganti peta Google Maps sesuai tab yang dipilih
// Keterangan peta untuk setiap rute (teks di bawah peta dan judul peta)
const PETA = {
  makassar: { ket: "Rute jalan darat dari Terminal Regional Daya, Makassar ke Majene menurut Google Maps.", judul: "Terminal Regional Daya, Makassar" },
  mamuju: { ket: "Rute jalan darat dari Mamuju ke Majene menurut Google Maps.", judul: "Mamuju" },
};
// Mengganti peta Google Maps sesuai rute yang dipilih
function tampilkanRutePeta(rute) {
  // Elemen pembungkus peta yang menyimpan alamat kedua rute di atribut data-
  const peta = $("#petaRute");
  // Jika rute sama dengan yang sedang tampil, tidak perlu memuat ulang
  if (!peta || peta.dataset.rute === rute) return;
  // Catat rute yang sedang tampil
  peta.dataset.rute = rute;
  // Elemen iframe Google Maps
  const frame = $("#petaFrame");
  // Ganti alamat iframe dengan alamat rute (data-makassar atau data-mamuju)
  frame.src = peta.dataset[rute];
  // Judul iframe untuk pembaca layar
  frame.title = `Peta Google Maps: rute jalan darat dari ${PETA[rute].judul} ke Majene`;
  // Ganti keterangan di bawah peta
  $("#petaKet").textContent = PETA[rute].ket;
  // Ganti tautan 'Buka rute ini di Google Maps'
  $("#petaLink").href = peta.dataset["link" + rute[0].toUpperCase() + rute.slice(1)];
}

// Mengatur dua tab rute: Makassar dan Mamuju
function pasangTabRute() {
  // Kedua tombol tab
  const tabs = $$(".rute-tab");
  // Untuk setiap tab...
  tabs.forEach((t) =>
    // ...saat diklik:
    t.addEventListener("click", () => {
      // Atur semua tab
      tabs.forEach((x) => {
        // Tab ini aktif jika tab ini yang diklik
        const aktif = x === t;
        // Tandai tab aktif (CSS memberi garis bawah)
        x.setAttribute("aria-selected", aktif);
        // Hanya tab aktif yang bisa dicapai dengan tombol Tab
        x.tabIndex = aktif ? 0 : -1;
        // Tampilkan panel langkah tab aktif, sembunyikan yang lain
        $("#" + x.getAttribute("aria-controls")).hidden = !aktif;
      });
      // Ganti peta sesuai tab
      tampilkanRutePeta(t.getAttribute("aria-controls") === "ruteMamuju" ? "mamuju" : "makassar");
    })
  );
  // Panah kiri/kanan berpindah tab (pola tab yang aksesibel)
  // Panah kiri/kanan untuk berpindah tab
  $(".rute-tabs").addEventListener("keydown", (e) => {
    // Abaikan tombol selain panah kiri/kanan
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    // Posisi tab yang sedang difokus
    const i = tabs.indexOf(document.activeElement);
    // Posisi tab tujuan, berputar dari terakhir ke pertama dan sebaliknya
    const j = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    // Fokus ke tab tujuan
    tabs.at(j).focus();
    // Lalu aktifkan tab itu
    tabs.at(j).click();
  });
}

// ---------- Mulai ----------
// Dijalankan sekali saat halaman selesai dimuat: menyiapkan semua bagian
function init() {
  // Terapkan tema terakhir (bawaan: terang)
  terapkanTema(simpan.ambil("tema", "light"));
  // Baca filter dari alamat halaman
  bacaFilterDariURL();
  // Buat chip kategori
  renderChips();
  // Buat kartu tempat wisata
  renderGrid();
  // Buat kartu kuliner
  renderKuliner();
  // Pasang pendengar klik/ketik utama
  pasangEvent();
  // Buat slider foto pembuka
  renderHeroSlider();
  // Buat kisah budaya
  renderCerita();
  // Pasang pendengar slider, kisah, dan tab kuliner
  pasangEventTambahan();
  // Pasang navbar, bab aktif, dan garis progres
  pasangNavigasiBab();
  // Pasang tab rute dan peta
  pasangTabRute();
}

// Jalankan init setelah browser selesai membaca seluruh HTML
document.addEventListener("DOMContentLoaded", init);
