// ===============================================
// DATA WISATA MAJENE
// Ubah atau tambah tempat wisata cukup di file ini.
// FOTO: simpan foto di folder img/ dengan nama sesuai id, misal
// img/pantai-dato.jpg. Foto akan muncul otomatis. Kalau belum ada,
// kartu memakai ilustrasi bawaan. Field "foto" bisa diisi path lain.
// ===============================================

const KATEGORI = {
  pantai: { label: "Pantai", warna: "#1f6f8b" },
  sejarah: { label: "Sejarah", warna: "#8a5a2b" },
  religi: { label: "Religi", warna: "#2f6b4f" },
  kuliner: { label: "Kuliner", warna: "#b3263a" },
};

const TEMPAT_WISATA = [
  {
    id: "pantai-dato",
    nama: "Pantai Dato",
    kategori: "pantai",
    unggulan: true,
    lokasi: "Lingkungan Pangale, Kel. Baurung, Kec. Banggae Timur",
    jarak: "± 7 km atau 10 menit dari pusat kota Majene",
    ringkas:
      "Pantai pasir putih dengan tebing karang yang menjorok ke laut. Tempat wisata paling digemari warga Majene.",
    deskripsi:
      "Pantai Dato dibuka sebagai objek wisata sejak 1998. Pantainya terbagi dua: bagian berpasir putih dan bagian yang beralaskan terumbu karang. Perairannya relatif tenang dan menjadi rumah bagi kepiting, kerang, dan beragam ikan laut. Pada Agustus hingga September, Pantai Dato kerap menjadi lokasi Sandeq Race, lomba perahu tradisional suku Mandar.",
    aktivitas: ["Berenang", "Snorkeling", "Memancing", "Berperahu", "Foto di tebing karang"],
    tips: "Datang sore hari untuk melihat matahari terbenam di atas Teluk Mandar, lalu cicipi ikan terbang khas Majene.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Dato_Beach%2C_Majene.JPG/1280px-Dato_Beach%2C_Majene.JPG",
    kredit: "Foto: Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
  },
  {
    id: "pantai-barane",
    nama: "Pantai Barane",
    kategori: "pantai",
    unggulan: false,
    lokasi: "Kabupaten Majene",
    jarak: "Dapat ditempuh dengan kendaraan dari kota Majene",
    ringkas: "Salah satu destinasi wisata bahari unggulan Sulawesi Barat dengan suasana pantai yang alami.",
    deskripsi:
      "Pantai Barane termasuk daya tarik wisata unggulan Kabupaten Majene bersama Pantai Dato. Suasananya masih alami, cocok untuk bersantai bersama keluarga dan menikmati laut di pesisir barat Sulawesi.",
    aktivitas: ["Bersantai", "Piknik keluarga", "Menikmati senja"],
    tips: "Bawa bekal dan air minum sendiri, lalu jaga kebersihan pantai.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Pemandangan_Pantai_Barane.jpg/1280px-Pemandangan_Pantai_Barane.jpg",
    kredit: "Foto: Tekkadan, Wikimedia Commons (CC BY-SA 4.0)",
  },
  {
    id: "pantai-munu",
    nama: "Pantai Munu",
    kategori: "pantai",
    unggulan: false,
    lokasi: "Kabupaten Majene",
    jarak: "Di luar pusat kota Majene",
    ringkas: "Pantai yang tenang dan jauh dari keramaian kota, cocok untuk yang mencari suasana sepi.",
    deskripsi:
      "Pantai Munu dikenal sebagai pantai tersembunyi di Majene. Lokasinya jauh dari hiruk-pikuk kota sehingga cocok bagi pengunjung yang ingin menikmati ketenangan laut.",
    aktivitas: ["Bersantai", "Fotografi", "Berenang"],
    tips: "Pastikan kendaraan dalam kondisi baik dan berangkat pagi agar punya waktu lebih lama di pantai.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/The_Rocky_Coastal_Shores_of_Majene.jpg/1280px-The_Rocky_Coastal_Shores_of_Majene.jpg",
    kredit: "Foto ilustrasi, bukan lokasi ini: pesisir berbatu Majene. Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
  },
  {
    id: "makam-hadat-banggae",
    nama: "Kompleks Makam Raja-Raja Hadat Banggae",
    singkat: "Makam Hadat Banggae",
    kategori: "sejarah",
    unggulan: true,
    lokasi: "Jl. Ondongan, Kel. Pangali-ali, Kec. Banggae",
    jarak: "Berada di wilayah kota Majene",
    ringkas: "Kompleks makam kuno raja dan anggota dewan Hadat Kerajaan Banggae, saksi awal peradaban Islam di Majene.",
    deskripsi:
      "Kompleks ini diyakini sebagai tempat pemakaman raja-raja dan anggota dewan Hadat Kerajaan Banggae. Bentuk makamnya khas Mandar dan menjadi bukti awal peradaban Islam di Kabupaten Majene. Situs ini termasuk cagar budaya, sehingga pengunjung diminta ikut menjaganya.",
    aktivitas: ["Wisata sejarah", "Ziarah", "Belajar budaya Mandar"],
    tips: "Berpakaian sopan dan jangan menginjak atau mencoret nisan karena situs ini cagar budaya.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Royal_Mandar_Graveyard.JPG/1280px-Royal_Mandar_Graveyard.JPG",
    kredit: "Foto: Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
  },
  {
    id: "makam-syekh-abdul-mannan",
    nama: "Makam Syekh Abdul Mannan Salabose",
    kategori: "religi",
    unggulan: false,
    lokasi: "Lingkungan Salabose, Kel. Pangali-ali, Kec. Banggae",
    jarak: "Berada di wilayah kota Majene",
    ringkas: "Makam ulama penyebar Islam pertama di Banggae, berdekatan dengan masjid tua dan bekas istana kerajaan.",
    deskripsi:
      "Syekh Abdul Mannan dikenal sebagai penganjur agama Islam pertama di wilayah Banggae dan mendapat dukungan dari Raja Banggae. Makamnya berada satu kawasan dengan Masjid Tua Syekh Abdul Mannan dan bekas lokasi istana Kerajaan Banggae. Salabose juga menjadi tempat tradisi mammunuq yang diawali ziarah ke makam ini.",
    aktivitas: ["Wisata religi", "Ziarah", "Mengunjungi masjid tua"],
    tips: "Kunjungi bersamaan dengan Kompleks Makam Raja-Raja Hadat Banggae karena letaknya satu kelurahan.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Mushallah_As-Salam.jpg/1280px-Mushallah_As-Salam.jpg",
    kredit: "Foto ilustrasi, bukan lokasi ini: Mushala As-Salam, Pamboang, Majene. Yansen Ricco, Wikimedia Commons (CC BY-SA 4.0)",
  },
  {
    id: "kuliner-somba",
    nama: "Pusat Kuliner Somba",
    kategori: "kuliner",
    unggulan: false,
    lokasi: "Somba, Kabupaten Majene",
    jarak: "± 45 menit dari ibu kota Kabupaten Majene",
    ringkas: "Kawasan kuliner yang jadi tujuan para pencinta makanan di Majene.",
    deskripsi:
      "Pusat Kuliner Somba menawarkan beragam sajian khas pesisir Mandar. Tempat ini cocok sebagai persinggahan saat perjalanan di jalur poros Majene.",
    aktivitas: ["Wisata kuliner", "Mencicipi olahan ikan"],
    tips: "Cocok jadi tempat makan siang dalam perjalanan ke utara Majene.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Fresh_Fish_from_Dato_Beach.JPG/1280px-Fresh_Fish_from_Dato_Beach.JPG",
    kredit: "Foto ilustrasi, bukan lokasi ini: ikan segar dari Pantai Dato. Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
  },
  {
    id: "kuliner-tuing-tuing",
    nama: "Wisata Kuliner Tuing-Tuing Sendana",
    kategori: "kuliner",
    unggulan: false,
    lokasi: "Jl. Poros Majene–Mamuju, Mosso, Kec. Sendana",
    jarak: "Di jalur poros Majene–Mamuju",
    ringkas: "Tempat singgah di jalur poros untuk menikmati tuing-tuing (ikan terbang), ikon kuliner laut Mandar.",
    deskripsi:
      "Tuing-tuing adalah sebutan untuk ikan terbang, salah satu kuliner khas Majene. Lokasinya berada di pinggir jalan poros Majene–Mamuju sehingga mudah dijangkau pelintas.",
    aktivitas: ["Wisata kuliner", "Istirahat perjalanan"],
    tips: "Pesan ikan terbang bakar selagi hangat.",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Fishermen_in_Majene.jpg/1280px-Fishermen_in_Majene.jpg",
    kredit: "Foto ilustrasi, bukan lokasi ini: nelayan Majene. Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
  },
];

// Kuliner khas Mandar. jenis: "hidangan" (lauk & makanan pokok) atau "kue" (kue & jajanan).
// Penjelasan dirangkum dari Indonesia.travel, GNFI, Metro TV, Wikipedia bahasa Indonesia,
// dan repositori penelitian Universitas Sulawesi Barat.
const KULINER_KHAS = [
  {
    nama: "Ikan Terbang",
    lokal: "tuing-tuing",
    jenis: "hidangan",
    ket: "Ikan ini melimpah di perairan Majene, terutama pesisir Pamboang dan Sendana. Nelayan Mandar paling sering mengolahnya menjadi ikan asap yang gurih dan tahan lama.",
    info: [
      ["Diolah", "Diasap, dikeringkan, atau digoreng"],
      ["Disantap", "Sebagai lauk jepa atau nasi"],
    ],
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Fried_flying_fish.jpg/960px-Fried_flying_fish.jpg",
    kredit: "Foto ilustrasi: ikan terbang goreng. Josh Berglund, CC BY 2.0",
  },
  {
    nama: "Jepa",
    jenis: "hidangan",
    ket: "Roti pipih bundar dari singkong parut dan kelapa yang dipanggang di wajan tanah liat. Banyak warga Majene menyantapnya sebagai pengganti nasi. Jepa kini diusulkan ke UNESCO sebagai warisan budaya takbenda.",
    info: [
      ["Bahan", "Singkong parut dan kelapa parut"],
      ["Disantap", "Bersama bau peapi, ikan bakar, dan sambal"],
    ],
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Elaboraciondelcasabe.jpg/960px-Elaboraciondelcasabe.jpg",
    kredit: "Foto ilustrasi: roti pipih singkong yang dipanggang di atas tungku (casabe, Venezuela). Inespm, CC BY-SA 3.0",
  },
  {
    nama: "Bau Peapi",
    lokal: "bau piapi",
    jenis: "hidangan",
    ket: "Dalam bahasa Mandar, bau berarti ikan dan peapi berarti dimasak. Ikan laut segar dimasak dengan bumbu merah, asam mangga kering, dan minyak kelapa Mandar hingga kuahnya asam dan sedikit pedas.",
    info: [
      ["Bahan", "Tuna, tongkol, atau cakalang"],
      ["Disantap", "Paling cocok dengan jepa"],
    ],
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Ikan_Kuah_Kuning-1.jpg/960px-Ikan_Kuah_Kuning-1.jpg",
    kredit: "Foto ilustrasi: ikan berkuah kuning. Oceanmuse, CC BY 4.0",
  },
  {
    nama: "Pupu",
    jenis: "hidangan",
    ket: "Semacam perkedel ikan. Daging ikan dihaluskan bersama rempah, dibentuk, lalu digoreng sampai kulitnya kecokelatan dan renyah, sementara bagian dalamnya tetap empuk.",
    info: [
      ["Bahan", "Ikan cakalang atau ikan terbang"],
      ["Disantap", "Dengan buras atau ketupat, biasanya di acara pernikahan dan akikah"],
    ],
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Thai_fish_cake.JPG/960px-Thai_fish_cake.JPG",
    kredit: "Foto ilustrasi: perkedel ikan goreng (thot man pla, Thailand). Terence Ong, CC BY 2.5",
  },
  {
    nama: "Kue Paso",
    jenis: "kue",
    ket: "Jajanan manis yang mudah dikenali dari bungkus daun pisangnya yang berbentuk kerucut. Teksturnya lembut, dan rasa manisnya datang dari gula aren.",
    info: [
      ["Bahan", "Tepung beras, santan, gula aren cair"],
      ["Rasa", "Manis dari gula aren, gurih dari santan"],
    ],
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Cerorot.jpg/960px-Cerorot.jpg",
    kredit: "Foto ilustrasi: cerorot, kue kerucut dari tepung beras dan santan berbungkus daun. Wiendietry Rusli, CC BY 2.0",
  },
  {
    nama: "Roti Pawa",
    jenis: "kue",
    ket: "Sekilas mirip bakpao karena sama-sama dikukus, tetapi adonannya memakai campuran tepung terigu dan tepung beras. Setiap roti dialasi potongan daun pisang yang mengikuti bentuknya.",
    info: [
      ["Bahan", "Tepung terigu dan tepung beras"],
      ["Isian", "Umumnya kacang hijau manis"],
    ],
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Roti_kukus.jpg/960px-Roti_kukus.jpg",
    kredit: "Foto ilustrasi: roti kukus. Astari28, CC BY 4.0",
  },
];

// Tempat yang tampil di slider beranda (harus punya foto asli)
const SLIDER_BERANDA = ["pantai-dato", "pantai-barane", "makam-hadat-banggae"];

// Cerita untuk bagian "Kenali Majene"
const CERITA = [
  {
    judul: "Sandeq Race di Teluk Mandar",
    label: "Tradisi bahari",
    isi: "Sandeq adalah perahu layar tradisional nelayan Mandar yang ramping dan cepat. Setiap Agustus hingga September, Pantai Dato kerap menjadi lokasi Sandeq Race, lomba perahu tradisional suku Mandar.",
    alt: "Perahu sandeq di perairan Majene",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Sandeq_boats_in_Majene%2C_West_Sulawesi%2C_Indonesia.jpg/1280px-Sandeq_boats_in_Majene%2C_West_Sulawesi%2C_Indonesia.jpg",
    kredit: "Foto: Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
    tempat: "pantai-dato",
  },
  {
    judul: "Jejak Kerajaan Banggae",
    label: "Sejarah",
    isi: "Dewan Hadat Kerajaan Banggae muncul pada masa Daeng Tamilanto, Mara’dia Banggae II. Makam raja dan anggota Hadat di Ondongan kini menjadi cagar budaya dan bukti awal peradaban Islam di Majene.",
    alt: "Makam kuno raja-raja Mandar",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Royal_Mandar_Graveyard.JPG/1280px-Royal_Mandar_Graveyard.JPG",
    kredit: "Foto: Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
    tempat: "makam-hadat-banggae",
  },
  {
    judul: "Tradisi Mammunuq di Salabose",
    label: "Religi dan budaya",
    isi: "Mammunuq adalah tradisi masyarakat Salabose yang diawali ziarah ke makam Syekh Abdul Mannan dan Raja Banggae. Pemerintah Majene mempromosikannya sebagai bagian wisata religi Salabose.",
    alt: "Arak-arakan tradisi aqiqah di jalan Majene",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Traditional_Aqiqah_Street_Parade.JPG/1280px-Traditional_Aqiqah_Street_Parade.JPG",
    kredit: "Foto ilustrasi: arak-arakan aqiqah di Majene. Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
    tempat: "makam-syekh-abdul-mannan",
  },
  {
    judul: "Nelayan dan ikan terbang",
    label: "Kehidupan pesisir",
    isi: "Orang Mandar dikenal sebagai pelaut dan nelayan ulung. Hasil laut seperti ikan terbang, yang disebut tuing-tuing, menjadi kuliner khas yang bisa dicicipi di sepanjang pesisir Majene.",
    alt: "Nelayan di pesisir Majene",
    foto: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Fishermen_in_Majene.jpg/1280px-Fishermen_in_Majene.jpg",
    kredit: "Foto: Lfvalle1, Wikimedia Commons (CC BY-SA 3.0)",
    tempat: "kuliner-tuing-tuing",
  },
];
