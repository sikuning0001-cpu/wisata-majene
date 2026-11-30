// =========================================================
// WISATA MAJENE — app.js
// Fitur: pencarian, filter kategori, urutkan, favorit,
// detail (modal), ulasan + rating, panduan rute,
// checklist kuliner, validasi form,
// mode gelap, menu mobile, dan tombol kembali ke atas.
// Data disimpan di localStorage browser.
// =========================================================

// ---------- Penyimpanan (localStorage) ----------
const simpan = {
  ambil(kunci, bawaan) {
    try {
      const v = localStorage.getItem("wm_" + kunci);
      return v ? JSON.parse(v) : bawaan;
    } catch (e) {
      return bawaan;
    }
  },
  taruh(kunci, nilai) {
    try {
      localStorage.setItem("wm_" + kunci, JSON.stringify(nilai));
    } catch (e) {
      /* abaikan jika browser menolak penyimpanan */
    }
  },
};

// ---------- State aplikasi ----------
const state = {
  kata: "",
  kategori: "semua",
  urut: "unggulan",
  hanyaFavorit: false,
  favorit: simpan.ambil("favorit", []),
  ulasan: simpan.ambil("ulasan", {}),
  kulinerDicoba: simpan.ambil("kuliner", []),
  kulinerTab: "semua",
};

// ---------- Helper ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const formatRp = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const formatTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });
const rupiah = (n) => formatRp.format(Math.round(n)).replace(/\s/g, "");
const escapeHTML = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cariTempat = (id) => TEMPAT_WISATA.find((t) => t.id === id);

function rataRating(id) {
  const list = state.ulasan[id] || [];
  if (!list.length) return { rata: 0, jumlah: 0 };
  const total = list.reduce((a, u) => a + u.bintang, 0);
  return { rata: total / list.length, jumlah: list.length };
}

function bintangTeks(nilai) {
  const penuh = Math.round(nilai);
  return "★".repeat(penuh) + "☆".repeat(5 - penuh);
}

let toastTimer;
function toast(pesan, tombol) {
  const el = $("#toast");
  el.textContent = pesan;
  if (tombol) {
    const b = document.createElement("button");
    b.className = "toast-btn";
    b.textContent = tombol.label;
    b.addEventListener("click", () => { el.classList.remove("show"); tombol.aksi(); });
    el.append(b);
  }
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), tombol ? 6000 : 2200);
}

// ---------- Ilustrasi SVG per kategori ----------
function ilustrasi(t) {
  const k = t.kategori;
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
  if (k === "religi") {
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

// Foto dicari di img/<id>.jpg (atau path di field "foto").
// Jika file foto belum ada, foto dihapus dan ilustrasi di belakangnya yang tampil.
function gambar(t) {
  const src = t.foto || `img/${t.id}.jpg`;
  return `${ilustrasi(t)}<img class="foto" src="${escapeHTML(src)}" alt="Foto ${escapeHTML(t.nama)}" width="1280" height="960" loading="lazy" decoding="async" onerror="this.remove()">`;
}

const IKON = {
  hati: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor"/></svg>`,
  cek: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" fill="currentColor"/></svg>`,
};

// ---------- Chip kategori ----------
function renderChips() {
  const daftar = [["semua", "Semua"], ...Object.entries(KATEGORI).map(([k, v]) => [k, v.label])];
  $("#chips").innerHTML = daftar
    .map(([k, label]) => {
      const n = k === "semua" ? TEMPAT_WISATA.length : TEMPAT_WISATA.filter((t) => t.kategori === k).length;
      return `<button class="chip" data-kat="${k}" aria-pressed="${state.kategori === k}">${label}<span class="n">${n}</span></button>`;
    })
    .join("");
}

// ---------- Filter + urut ----------
function dataTersaring() {
  const kata = state.kata.trim().toLowerCase();
  let hasil = TEMPAT_WISATA.filter((t) => {
    const cocokKat = state.kategori === "semua" || t.kategori === state.kategori;
    const teks = (t.nama + " " + t.lokasi + " " + t.ringkas + " " + KATEGORI[t.kategori].label).toLowerCase();
    const cocokKata = !kata || teks.includes(kata);
    const cocokFav = !state.hanyaFavorit || state.favorit.includes(t.id);
    return cocokKat && cocokKata && cocokFav;
  });

  if (state.urut === "az") hasil.sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  else if (state.urut === "rating") hasil.sort((a, b) => rataRating(b.id).rata - rataRating(a.id).rata);
  else hasil.sort((a, b) => Number(b.unggulan) - Number(a.unggulan));
  return hasil;
}

// ---------- Kartu wisata ----------
function kartu(t) {
  const fav = state.favorit.includes(t.id);
  const { rata, jumlah } = rataRating(t.id);
  const ratingHTML = jumlah
    ? `<span class="stars" aria-label="Rating ${rata.toFixed(1)} dari 5">${bintangTeks(rata)}<small>${rata.toFixed(1)} (${jumlah})</small></span>`
    : `<span class="stars"><small>Belum ada ulasan</small></span>`;
  // Kartu unggulan tampil lebih besar hanya saat tidak sedang difilter
  const besar = t.unggulan && state.kategori === "semua" && !state.kata && !state.hanyaFavorit && state.urut === "unggulan";

  return `
  <article class="card ${besar ? "unggulan" : ""}">
    <div class="card-art">${gambar(t)}</div>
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
function simpanFilterKeURL() {
  const q = new URLSearchParams();
  if (state.kategori !== "semua") q.set("kategori", state.kategori);
  if (state.kata.trim()) q.set("cari", state.kata.trim());
  if (state.urut !== "unggulan") q.set("urut", state.urut);
  const qs = q.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
}

function bacaFilterDariURL() {
  const q = new URLSearchParams(location.search);
  if (KATEGORI[q.get("kategori")]) state.kategori = q.get("kategori");
  if (q.get("cari")) state.kata = q.get("cari");
  if (["az", "rating"].includes(q.get("urut"))) state.urut = q.get("urut");
  $("#searchInput").value = state.kata;
  $("#sortSelect").value = state.urut;
}

function renderGrid() {
  simpanFilterKeURL();
  const hasil = dataTersaring();
  const grid = $("#grid");
  if (!hasil.length) {
    grid.innerHTML = `<div class="empty"><p>Tidak ada tempat yang cocok dengan pencarianmu.</p><button class="btn-outline" id="resetFilter">Tampilkan semua tempat</button></div>`;
  } else {
    grid.innerHTML = hasil.map(kartu).join("");
  }
  const label = state.kategori === "semua" ? "semua kategori" : "kategori " + KATEGORI[state.kategori].label;
  $("#resultInfo").textContent = `Menampilkan ${hasil.length} dari ${TEMPAT_WISATA.length} tempat, ${label}${state.kata ? ` dengan kata “${state.kata}”` : ""}.`;
}

// ---------- Favorit ----------
function toggleFavorit(id) {
  const t = cariTempat(id);
  if (state.favorit.includes(id)) {
    state.favorit = state.favorit.filter((x) => x !== id);
    toast(`${t.nama} dihapus dari favorit`);
  } else {
    state.favorit.push(id);
    toast(`${t.nama} ditambahkan ke favorit`);
  }
  simpan.taruh("favorit", state.favorit);
  renderGrid();
}

// ---------- Kuliner ----------
function renderKuliner() {
  const daftar = state.kulinerTab === "belum" ? KULINER_KHAS.filter((k) => !state.kulinerDicoba.includes(k.nama)) : KULINER_KHAS;
  $("#kulinerList").innerHTML = daftar.length
    ? daftar.map((k) => {
        const done = state.kulinerDicoba.includes(k.nama);
        return `<li><button class="k-card ${done ? "done" : ""}" data-kuliner="${escapeHTML(k.nama)}" aria-pressed="${done}">
          <span class="k-top"><span aria-hidden="true">${escapeHTML(k.nama.charAt(0))}</span>${k.foto ? `<img class="k-foto" src="${escapeHTML(k.foto)}" alt="Foto ${escapeHTML(k.nama)}" width="960" height="720" loading="lazy" decoding="async" onerror="this.remove()">` : ""}</span>
          <span class="k-body">
            <strong>${escapeHTML(k.nama)}</strong>
            <span class="ket">${escapeHTML(k.ket)}</span>
            ${k.kredit ? `<span class="k-kredit">${escapeHTML(k.kredit)}</span>` : ""}
            <span class="k-status"><i>${done ? "✓" : ""}</i>${done ? "Sudah dicoba" : "Tandai sudah dicoba"}</span>
          </span>
        </button></li>`;
      }).join("")
    : `<li class="kuliner-kosong">Semua kuliner sudah kamu coba. Mantap!</li>`;
  const n = state.kulinerDicoba.length;
  $("#nSemua").textContent = KULINER_KHAS.length;
  $("#nBelum").textContent = KULINER_KHAS.length - n;
  const persen = Math.round((n / KULINER_KHAS.length) * 100);
  requestAnimationFrame(() => {
    const l = $("#kulinerList");
    $("#kulinerArrows").hidden = l.scrollWidth <= l.clientWidth + 2;
  });
  $("#kulinerProgress").innerHTML = `Sudah dicoba ${n} dari ${KULINER_KHAS.length}${n === KULINER_KHAS.length ? ". Kamu sudah jadi orang Mandar sejati!" : "."}
    <div class="bar-prog" role="progressbar" aria-valuenow="${persen}" aria-valuemin="0" aria-valuemax="100"><i style="width:${persen}%"></i></div>`;
}

function toggleKuliner(nama) {
  if (state.kulinerDicoba.includes(nama)) state.kulinerDicoba = state.kulinerDicoba.filter((x) => x !== nama);
  else state.kulinerDicoba.push(nama);
  simpan.taruh("kuliner", state.kulinerDicoba);
  renderKuliner();
}

// ---------- Modal detail + ulasan ----------
let elemenSebelumModal = null;

function bukaDetail(id) {
  const t = cariTempat(id);
  if (!t) return;
  elemenSebelumModal = document.activeElement;
  const peta = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t.nama + ", Majene, Sulawesi Barat");

  $("#modalBody").innerHTML = `
    <div class="m-art">${gambar(t)}</div>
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
            <label for="rNama">Nama</label>
            <input id="rNama" name="nama-ulasan" type="text" maxlength="40" autocomplete="name">
          </div>
        </div>
        <div class="field">
          <label for="rIsi">Ulasan</label>
          <textarea id="rIsi" name="isi-ulasan" rows="3" maxlength="300"></textarea>
          <span class="err" id="rErr"></span>
        </div>
        <button class="btn" type="submit">Kirim ulasan</button>
      </form>
    </div>`;
  renderUlasan(id);

  const modal = $("#modal");
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  $(".modal-box", modal).focus();
}

function renderUlasan(id) {
  const list = state.ulasan[id] || [];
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

function kirimUlasan(form) {
  const id = form.dataset.id;
  const bintang = form.querySelector('input[name="bintang"]:checked');
  const nama = $("#rNama").value.trim() || "Pengunjung";
  const isi = $("#rIsi").value.trim();
  const err = $("#rErr");

  if (!bintang) return (err.textContent = "Pilih rating bintang 1 sampai 5.");
  if (isi.length < 5) return (err.textContent = "Tulis ulasan minimal 5 karakter.");
  err.textContent = "";

  const tanggal = formatTanggal.format(new Date());
  state.ulasan[id] = state.ulasan[id] || [];
  state.ulasan[id].push({ nama, isi, bintang: Number(bintang.value), tanggal });
  simpan.taruh("ulasan", state.ulasan);

  form.reset();
  renderUlasan(id);
  renderGrid();
  toast("Ulasan terkirim. Terima kasih!");
}

function tutupModal() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
  if (elemenSebelumModal) elemenSebelumModal.focus();
}

// ---------- Form kontak ----------
function validasiKontak(e) {
  e.preventDefault();
  const cek = [
    ["kNama", (v) => v.length >= 3, "Nama minimal 3 huruf."],
    ["kEmail", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Masukkan email yang valid, contoh: nama@gmail.com."],
    ["kPesan", (v) => v.length >= 10, "Tulis usulan minimal 10 karakter."],
  ];
  let valid = true;
  cek.forEach(([id, uji, pesan]) => {
    const input = $("#" + id);
    const ok = uji(input.value.trim());
    input.setAttribute("aria-invalid", !ok);
    $("#" + id + "Err").textContent = ok ? "" : pesan;
    if (!ok && valid) {
      input.focus();
      valid = false;
    }
  });
  if (!valid) return;

  const nama = $("#kNama").value.trim();
  const usulan = simpan.ambil("usulan", []);
  usulan.push({ nama, email: $("#kEmail").value.trim(), pesan: $("#kPesan").value.trim(), waktu: new Date().toISOString() });
  simpan.taruh("usulan", usulan);
  e.target.reset();
  $("#kontakOk").textContent = `Terima kasih, ${nama}. Usulanmu sudah tersimpan.`;
}

// ---------- Tema gelap/terang ----------
function terapkanTema(tema) {
  document.documentElement.dataset.theme = tema;
  $("#themeBtn").setAttribute("aria-label", tema === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap");
  simpan.taruh("tema", tema);
}

// ---------- Event listener ----------
function pasangEvent() {
  // Tombol cari di navbar: gulir ke daftar lalu fokus ke kotak cari
  $("#navSearch").addEventListener("click", () => {
    $("#jelajah").scrollIntoView();
    setTimeout(() => $("#searchInput").focus({ preventScroll: true }), 400);
  });

  let jeda;
  $("#searchInput").addEventListener("input", (e) => {
    clearTimeout(jeda);
    jeda = setTimeout(() => {
      state.kata = e.target.value;
      renderGrid();
    }, 200);
  });

  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    state.kategori = b.dataset.kat;
    renderChips();
    renderGrid();
  });

  $("#sortSelect").addEventListener("change", (e) => {
    state.urut = e.target.value;
    renderGrid();
  });

  $("#favOnly").addEventListener("change", (e) => {
    state.hanyaFavorit = e.target.checked;
    renderGrid();
  });

  // Klik di grid (delegasi event)
  $("#grid").addEventListener("click", (e) => {
    const fav = e.target.closest("[data-fav]");
    const detail = e.target.closest("[data-detail]");
    if (fav) return toggleFavorit(fav.dataset.fav);
    if (detail) return bukaDetail(detail.dataset.detail);
    if (e.target.id === "resetFilter") {
      Object.assign(state, { kata: "", kategori: "semua", hanyaFavorit: false });
      $("#searchInput").value = "";
      $("#favOnly").checked = false;
      renderChips();
      renderGrid();
    }
  });

  // Kuliner
  $("#kulinerList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kuliner]");
    if (b) toggleKuliner(b.dataset.kuliner);
  });

  // Modal
  $("#modal").addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) return tutupModal();
  });
  $("#modal").addEventListener("submit", (e) => {
    if (e.target.id === "reviewForm") {
      e.preventDefault();
      kirimUlasan(e.target);
    }
  });
  document.addEventListener("keydown", (e) => {
    const modal = $("#modal");
    if (modal.hidden) return;
    if (e.key === "Escape") tutupModal();
    // Jaga fokus tetap di dalam modal
    if (e.key === "Tab") {
      const fokus = $$("a, button, input, textarea, select", modal).filter((el) => !el.disabled && el.offsetParent !== null);
      const pertama = fokus[0];
      const terakhir = fokus[fokus.length - 1];
      if (e.shiftKey && document.activeElement === pertama) { e.preventDefault(); terakhir.focus(); }
      else if (!e.shiftKey && document.activeElement === terakhir) { e.preventDefault(); pertama.focus(); }
    }
  });

  // Kontak
  $("#kontakForm").addEventListener("submit", validasiKontak);
  window.addEventListener("beforeunload", (e) => {
    const terisi = ["kNama", "kEmail", "kPesan"].some((id) => $("#" + id).value.trim());
    if (terisi) { e.preventDefault(); e.returnValue = ""; }
  });

  // Tema
  $("#themeBtn").addEventListener("click", () => {
    terapkanTema(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  // Menu mobile
  $("#navToggle").addEventListener("click", (e) => {
    const buka = e.currentTarget.getAttribute("aria-expanded") !== "true";
    e.currentTarget.setAttribute("aria-expanded", buka);
    $("#navMenu").classList.toggle("open", buka);
    $("#nav").classList.toggle("di-atas", !buka && window.scrollY < $("#beranda").offsetHeight - 80);
  });
  $$("#navMenu a").forEach((a) =>
    a.addEventListener("click", () => {
      $("#navToggle").setAttribute("aria-expanded", "false");
      $("#navMenu").classList.remove("open");
    })
  );

  // Navbar & tombol ke atas saat menggulir
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    $("#nav").classList.toggle("di-atas", y < $("#beranda").offsetHeight - 80 && !$("#navMenu").classList.contains("open"));
    $("#toTop").classList.toggle("show", y > 600);
  }, { passive: true });
  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0 }));
}

// ---------- Slider beranda: foto penuh + deretan nama ----------
const slider = { i: 0, timer: null, ids: [], dijeda: false };
const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderHeroSlider() {
  slider.ids = SLIDER_BERANDA.filter((id) => cariTempat(id) && cariTempat(id).foto);
  $("#heroSlides").innerHTML = slider.ids
    .map((id) => `<div class="hero-slide" style="background-image:url('${escapeHTML(cariTempat(id).foto)}')"></div>`)
    .join("");
  tampilSlide(0);
  mulaiSlider();
}

function tampilSlide(n) {
  const jml = slider.ids.length;
  if (!jml) return;
  slider.i = (n + jml) % jml;
  $$(".hero-slide").forEach((el, k) => el.classList.toggle("aktif", k === slider.i));
  // Lima slot nama: dua sebelum, yang aktif di tengah, dua sesudah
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
}

function mulaiSlider() {
  clearInterval(slider.timer);
  if (kurangiGerak || slider.dijeda || slider.ids.length < 2) return;
  slider.timer = setInterval(() => tampilSlide(slider.i + 1), 6000);
}

// ---------- Spotlight: Ciri Khas Majene ----------
function renderCerita() {
  $("#ceritaTrack").innerHTML = CERITA.map(
    (c) => `<article class="cerita-card" style="background-image:url('${escapeHTML(c.foto)}')">
      <div class="cerita-body">
        <p class="cerita-label">${escapeHTML(c.label)}</p>
        <h3>${escapeHTML(c.judul)}</h3>
        <p>${escapeHTML(c.isi)}</p>
        <p class="kredit">${escapeHTML(c.kredit)}</p>
        <button data-detail="${c.tempat}">Lihat tempatnya</button>
      </div>
    </article>`
  ).join("");
  updateCeritaCount();
}

function ceritaAktif() {
  const track = $("#ceritaTrack");
  const maks = track.scrollWidth - track.clientWidth;
  if (maks > 0 && track.scrollLeft >= maks - 4) return CERITA.length - 1;
  const kartu = $$(".cerita-card", track);
  let terdekat = 0, jarak = Infinity;
  kartu.forEach((k, n) => {
    const d = Math.abs(k.offsetLeft - kartu.at(0).offsetLeft - track.scrollLeft);
    if (d < jarak) { jarak = d; terdekat = n; }
  });
  return terdekat;
}

function updateCeritaCount() {
  const n = ceritaAktif();
  const pad = (x) => String(x).padStart(2, "0");
  $("#ceritaCount").innerHTML = `${pad(n + 1)} <small>/ ${pad(CERITA.length)}</small>`;
  $("#ceritaBar").style.width = `${((n + 1) / CERITA.length) * 100}%`;
  $("#ceritaPrev").disabled = n === 0;
  $("#ceritaNext").disabled = n === CERITA.length - 1;
}

function geserCerita(arah) {
  const track = $("#ceritaTrack");
  const kartu = $$(".cerita-card", track);
  const tujuan = kartu.at(Math.min(Math.max(ceritaAktif() + arah, 0), kartu.length - 1));
  track.scrollTo({ left: tujuan.offsetLeft - kartu.at(0).offsetLeft, behavior: kurangiGerak ? "auto" : "smooth" });
}

function pasangEventTambahan() {
  $("#slidePrev").addEventListener("click", () => { tampilSlide(slider.i - 1); mulaiSlider(); });
  $("#slideNext").addEventListener("click", () => { tampilSlide(slider.i + 1); mulaiSlider(); });
  $("#tickerNames").addEventListener("click", (e) => {
    const b = e.target.closest("[data-slide]");
    if (b) { tampilSlide(Number(b.dataset.slide)); mulaiSlider(); }
  });
  $("#slideDetail").addEventListener("click", () => bukaDetail(slider.ids[slider.i]));
  // Tombol jeda: animasi otomatis lebih dari 5 detik wajib bisa dihentikan (WCAG 2.2.2)
  const tombolJeda = $("#slidePause");
  if (kurangiGerak) tombolJeda.hidden = true;
  tombolJeda.addEventListener("click", () => {
    slider.dijeda = !slider.dijeda;
    tombolJeda.setAttribute("aria-pressed", slider.dijeda);
    tombolJeda.setAttribute("aria-label", slider.dijeda ? "Lanjutkan pergantian foto" : "Hentikan pergantian foto");
    if (slider.dijeda) clearInterval(slider.timer); else mulaiSlider();
  });
  const hero = $("#beranda");
  hero.addEventListener("mouseenter", () => clearInterval(slider.timer));
  hero.addEventListener("mouseleave", mulaiSlider);
  hero.addEventListener("focusin", () => clearInterval(slider.timer));

  $("#ceritaPrev").addEventListener("click", () => geserCerita(-1));
  $("#ceritaNext").addEventListener("click", () => geserCerita(1));
  let jedaScroll;
  $("#ceritaTrack").addEventListener("scroll", () => {
    clearTimeout(jedaScroll);
    jedaScroll = setTimeout(updateCeritaCount, 80);
  }, { passive: true });
  $("#ceritaTrack").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); geserCerita(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); geserCerita(-1); }
  });
  $("#ceritaTrack").addEventListener("click", (e) => {
    const b = e.target.closest("[data-detail]");
    if (b) bukaDetail(b.dataset.detail);
  });

  // Kuliner: tab dan panah geser
  $$(".tab").forEach((t) =>
    t.addEventListener("click", () => {
      state.kulinerTab = t.dataset.tab;
      $$(".tab").forEach((x) => x.setAttribute("aria-pressed", x === t));
      renderKuliner();
    })
  );
  window.addEventListener("resize", () => {
    const l = $("#kulinerList");
    $("#kulinerArrows").hidden = l.scrollWidth <= l.clientWidth + 2;
  });
  const geserKuliner = (arah) => $("#kulinerList").scrollBy({ left: arah * 250, behavior: kurangiGerak ? "auto" : "smooth" });
  $("#kulinerPrev").addEventListener("click", () => geserKuliner(-1));
  $("#kulinerNext").addEventListener("click", () => geserKuliner(1));
}

// ---------- Panduan berkunjung: tab rute ----------
function pasangTabRute() {
  const tabs = $$(".rute-tab");
  tabs.forEach((t) =>
    t.addEventListener("click", () => {
      tabs.forEach((x) => {
        const aktif = x === t;
        x.setAttribute("aria-selected", aktif);
        x.tabIndex = aktif ? 0 : -1;
        $("#" + x.getAttribute("aria-controls")).hidden = !aktif;
      });
    })
  );
  // Panah kiri/kanan berpindah tab (pola tab yang aksesibel)
  $(".rute-tabs").addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const i = tabs.indexOf(document.activeElement);
    const j = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs.at(j).focus();
    tabs.at(j).click();
  });
}

// ---------- Mulai ----------
function init() {
  terapkanTema(simpan.ambil("tema", "light"));
  bacaFilterDariURL();
  renderChips();
  renderGrid();
  renderKuliner();
  pasangEvent();
  renderHeroSlider();
  renderCerita();
  pasangEventTambahan();
  pasangTabRute();
}

document.addEventListener("DOMContentLoaded", init);
