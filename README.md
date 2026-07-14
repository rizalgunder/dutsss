# DutssRunning — Business Overview & Technical Documentation

> Tugas Besar (Final Project) — Mata Kuliah **KAIT II**, Program Studi Administrasi Bisnis, Semester Genap 2025/2026
> Judul Proyek: *Membangun Website E-Commerce Fungsional dengan Integrasi Strategi Bisnis Modern*

- **Live Website:** _(isi link GitHub Pages di sini setelah deploy)_
- **Repository:** _(isi link repository GitHub di sini)_

---

## 1. Ringkasan Bisnis

| | |
|---|---|
| **Nama Bisnis** | DutssRunning |
| **Jenis Usaha** | E-commerce ritel — perlengkapan lari (sepatu running) |
| **Lokasi** | Jl. Raya Laswi No. 820, Kab. Bandung, Jawa Barat |
| **Kontak** | naufalrizaloval@gmail.com · 0838-2128-4553 · Instagram [@dutssrunning_offical](https://www.instagram.com/dutssrunning_offical) |

**Deskripsi:** DutssRunning adalah toko online yang mengkurasi sepatu lari lintas kategori — *road*, *trail*, dan *racing* — dari berbagai brand (Nike, Asics, Hoka, Brooks, New Balance, 910, Saganext, Adidas), dengan target pasar pelari pemula hingga menengah di Indonesia yang kesulitan menemukan sepatu yang tepat untuk gaya lari dan medannya.

**Value Proposition:** *"Setiap Langkah, Setiap Jarak."* — satu tempat belanja untuk semua kebutuhan sepatu lari, dengan kurasi produk berbasis kategori medan (bukan sekadar brand), harga yang jelas tanpa biaya tersembunyi, serta proses checkout dan pelacakan pesanan yang transparan.

---

## 2. Target Market & Segmentasi Pelanggan

- **Segmentasi demografis:** usia 18–40 tahun, berdomisili di kota-kota besar (fokus awal Bandung & Jawa Barat), dengan daya beli menengah (Rp 250rb–800rb per pasang sepatu).
- **Segmentasi perilaku:**
  - *Pelari pemula* — baru mulai jogging, butuh sepatu road yang nyaman & terjangkau.
  - *Pelari rutin/menengah* — ikut komunitas lari lokal, mencari sepatu sesuai medan (trail vs road).
  - *Pelari kompetitif* — mengejar personal best di race, mencari sepatu racing/carbon plate.
- **Kebutuhan utama:** kepastian ukuran yang tepat, keaslian produk, dan kemudahan transaksi digital (dompet elektronik lokal + kartu/PayPal untuk pelanggan yang terbiasa transaksi internasional).

## 3. Analisis Pasar Singkat & Kompetitor

Pasar sepatu lari online di Indonesia didominasi oleh marketplace besar (Tokopedia, Shopee) dan situs resmi brand global (Nike.com, Adidas.id), serta toko spesialis komunitas lari (mis. Sports Station, iRunner, Pasar Larian). Kompetitor besar unggul di variasi stok dan promo, tetapi sering lemah dalam *kurasi berbasis kebutuhan medan* dan edukasi ukuran. DutssRunning memposisikan diri sebagai toko spesialis niche — lebih kecil, tetapi fokus dan personal — dengan konsultasi ukuran gratis dan katalog yang disaring khusus untuk pelari, bukan katalog umum sepatu olahraga.

## 4. Strategi Manajemen Produk & Katalog

Katalog dibagi menjadi 3 kategori medan agar mudah dinavigasi:

- **Road** — bantalan nyaman untuk lari harian di aspal (Nike Vomero, Asics Nova Blast, Hoka Clifton).
- **Trail** — grip & proteksi untuk medan tidak rata (Saganext Polar Pro, Brooks Cascadia).
- **Racing** — ringan & responsif untuk kecepatan/race day (910 Kazaki, Adizero Boston, New Balance SC Elite).

Setiap produk memiliki: SKU/kode bib unik, deskripsi singkat dwibahasa (ID/EN) yang menonjolkan manfaat (bukan hanya spesifikasi teknis), badge visual (*Baru*/*Diskon*) untuk menyorot produk strategis, serta pilihan **ukuran (39–45)** yang wajib dipilih pembeli sebelum menambah ke keranjang — mengurangi risiko retur akibat salah ukuran. Data katalog (nama, harga, kategori, deskripsi, foto) ditulis langsung sebagai HTML statis di `index.html`; halaman Admin hanya menyesuaikan jumlah **stok** dan mengelola pesanan.

## 5. Model Bisnis & Revenue Stream

- **Model:** ritel online langsung ke konsumen (B2C), dengan stok dipegang sendiri (bukan dropship), dan Bandung sebagai basis pengiriman awal.
- **Revenue stream utama:** margin penjualan sepatu (selisih harga beli grosir vs harga jual).
- **Revenue tambahan potensial:** ongkos kirim flat sebagai penutup biaya logistik, dan ke depannya kerja sama afiliasi/komunitas lari lokal (endorsement komunitas, bundling aksesori).

## 6. Strategi Harga, Promosi, dan Diskon

- **Harga:** ditetapkan per kategori — racing/performance shoes dihargai lebih tinggi (Rp 560rb–750rb) mengikuti positioning premium, sementara model entry-level trail (Saganext) dijual lebih terjangkau (Rp 250rb) untuk menjangkau pelari pemula.
- **Promosi:** badge "Baru" untuk produk yang baru masuk katalog (menarik perhatian pelanggan lama), badge "Diskon" untuk produk yang ingin dipercepat perputarannya.
- **Ongkos kirim:** flat rate Rp 20.000 ke seluruh Indonesia agar kalkulasi checkout sederhana dan transparan bagi pelanggan.

## 7. Proses Checkout & Simulasi Payment Gateway

Alur checkout: **Pilih produk → pilih ukuran (wajib) → keranjang → isi data penerima → pilih metode pembayaran → bayar & buat pesanan → kode pesanan diterbitkan.**

Metode pembayaran yang disimulasikan (mewakili kebiasaan transaksi digital di Indonesia, sekaligus pembeli internasional):

| Metode | Simulasi |
|---|---|
| Transfer Bank | Pilihan bank (BCA/BRI/Mandiri/BNI) + nomor Virtual Account dummy |
| DANA | Nomor tujuan dummy |
| OVO | Nomor tujuan dummy |
| GoPay | Nomor tujuan dummy |
| PayPal | Alamat email PayPal dummy (untuk pelanggan luar negeri / lebih terbiasa kartu) |

Karena ini adalah prototipe front-end (tanpa server/backend), gateway pembayaran **tidak terhubung ke API sungguhan** (bukan Midtrans/Xendit/PayPal API asli) — pembayaran dianggap berhasil begitu tombol "Bayar & Buat Pesanan" ditekan, lalu status pesanan otomatis menjadi *Pembayaran Dikonfirmasi*. Pada implementasi produksi, langkah ini akan digantikan pemanggilan API Midtrans/Xendit (untuk metode lokal) dan PayPal Checkout SDK (untuk PayPal) di sisi server.

## 8. Rencana SEO, Keamanan, dan Pemeliharaan

**SEO:**
- Meta title & description deskriptif di setiap halaman (`index.html`, `admin.html`).
- Struktur heading semantik (H1 di hero, H2 di tiap section) agar mudah diindeks mesin pencari.
- URL bersih via GitHub Pages, gambar diberi atribut `alt` deskriptif untuk pencarian gambar.
- Rencana lanjutan: daftarkan ke Google Search Console, tambahkan sitemap.xml, dan isi konten blog seputar tips lari untuk trafik organik.

**Keamanan:**
- Halaman Admin dikunci password sederhana di sisi client (`admin123` sebagai demo) — **ini hanya simulasi untuk kebutuhan prototipe**, bukan autentikasi produksi. Implementasi nyata wajib memakai backend dengan hashing password, session/JWT, dan HTTPS.
- Data pelanggan & pesanan saat ini tersimpan di `localStorage` browser masing-masing pengguna (bukan database server), sehingga tidak ada risiko kebocoran data lintas pengguna, namun juga tidak persisten lintas perangkat — cocok untuk simulasi, perlu diganti database sungguhan (mis. PostgreSQL/Firebase) untuk produksi.
- Validasi form sederhana dilakukan di sisi client untuk mencegah data checkout kosong terkirim.

**Pemeliharaan:**
- Update stok dilakukan berkala lewat halaman Admin tanpa perlu edit kode; perubahan katalog (produk baru, ganti nama/harga/foto) dilakukan lewat edit langsung pada `index.html`.
- Backup data: karena berbasis `localStorage`, disarankan menambahkan fitur ekspor/impor data pesanan secara berkala setelah backend tersedia.
- Dependency eksternal minim (hanya font Google Fonts via CDN) sehingga risiko *breaking changes* rendah.

## 9. Rencana Penggunaan Data Analytics

Website sudah disiapkan dengan slot **Google Analytics (dummy)** di `<head>` `index.html` — saat ini dinonaktifkan (dikomentari) karena belum ada Measurement ID produksi. Metrik yang direncanakan untuk dipantau setelah GA diaktifkan:

- **Bounce rate** per halaman — terutama halaman Home dan Produk, untuk menilai apakah hero & katalog cukup menarik perhatian pengunjung.
- **Conversion rate** — rasio pengunjung yang menyelesaikan checkout dibanding yang hanya melihat produk, untuk mengukur efektivitas funnel belanja.
- **Produk paling sering dilihat/ditambahkan ke keranjang** — dasar keputusan produk mana yang perlu ditambah stok atau dipromosikan dengan badge.
- **Metode pembayaran terpopuler** — untuk memprioritaskan integrasi payment gateway sungguhan mana yang paling dibutuhkan lebih dulu.
- **Sumber trafik** (organik, sosial media Instagram, langsung) — untuk mengalokasikan anggaran promosi.

---

## 10. Technical Explanation

### Struktur Folder

```
dutssrunning/
├── index.html        # Toko utama — katalog produk statis, keranjang, checkout, lacak pesanan, tentang kami
├── admin.html         # Panel admin (kelola stok & pesanan)
├── README.md
├── css/
│   └── style.css      # Seluruh styling (desain "Race Bib", responsif)
├── js/
│   ├── store.js       # Lapisan data bersama: parsing katalog dari HTML, localStorage (stok/keranjang/pesanan), i18n, helper cart/order
│   ├── shop.js        # Logika halaman toko (index.html)
│   └── admin.js       # Logika panel admin (admin.html)
└── images/            # (opsional) tempat menaruh foto produk asli jika tidak memakai foto dari kode
```

### Teknologi

Murni **HTML5 + CSS3 (Flexbox/Grid) + JavaScript (ES6+) vanilla** — tanpa framework maupun backend server. Font dimuat dari Google Fonts CDN (Archivo Black, Inter, Space Mono).

### Bagaimana Katalog & Data Bekerja

Katalog produk **bukan** disimpan di database atau localStorage — setiap produk ditulis langsung sebagai HTML statis di dalam `index.html` (di dalam `<div class="produk-grid">`), lengkap dengan atribut `data-id`, `data-price`, `data-stock`, `data-category`, dst. Untuk menambah, mengubah, atau menghapus produk (nama, harga, kategori, deskripsi, foto), edit langsung blok HTML tersebut — tidak perlu menyentuh JavaScript.

`js/store.js` membaca kartu-kartu itu saat halaman dimuat (`parseProductCards()`) dan menjadikannya data yang bisa difilter/dicari/dimasukkan ke keranjang. Karena tetap tidak ada server, `localStorage` browser dipakai untuk bagian yang memang butuh berubah saat aplikasi berjalan:

- `dr_stock` — override stok per produk (bertambah otomatis saat ada pesanan masuk, atau diubah manual oleh Admin), ditumpuk di atas angka stok awal yang ditulis di HTML.
- `dr_cart` — isi keranjang belanja pengguna saat ini (per produk + ukuran).
- `dr_orders` — riwayat seluruh pesanan yang pernah dibuat (dipakai baik oleh pelanggan untuk lacak status, maupun Admin untuk kelola pesanan).
- `dr_lang` — preferensi bahasa (ID/EN) yang dipilih pengguna.

Halaman Admin (`admin.html`) tidak memiliki kartu produk sendiri — ia mengambil katalog dengan cara `fetch('index.html')` lalu mem-parsingnya dengan cara yang sama. Ini artinya **halaman Admin hanya berfungsi saat situs dijalankan lewat server** (Live Server lokal, atau live URL GitHub Pages) — membuka file `admin.html` langsung dengan cara diklik dua kali (`file://`) akan gagal memuat katalog karena browser memblokir `fetch()` antar-file lokal. Ini bukan bug; ini keterbatasan bawaan protokol `file://` pada browser modern.

Ini berarti data bersifat **per-browser**: Admin dan pelanggan yang membuka website di browser/perangkat yang sama akan melihat stok & pesanan yang sama, tetapi tidak otomatis tersinkron ke perangkat lain. Untuk versi produksi, katalog sebaiknya dipindah ke database sungguhan + REST API, bukan lagi ditulis manual di HTML.

### Fitur Interaktif Utama

- **Filter & Search** — filter kategori (chip) + pencarian nama produk + urutkan harga, semua dihitung ulang secara instan di sisi client (`renderProducts()` pada `shop.js`).
- **Pemilihan ukuran wajib** — modal detail produk mewajibkan pemilihan ukuran (39–45) sebelum tombol "Tambah ke Keranjang" aktif.
- **Keranjang** — tersimpan di `localStorage`, mendukung ubah kuantitas dan hapus item, total dihitung otomatis.
- **Checkout** — validasi form sederhana, 5 metode pembayaran (Bank/DANA/OVO/GoPay/PayPal — simulasi), ringkasan pesanan otomatis.
- **Lacak Pesanan** — pencarian berdasarkan kode pesanan + nomor HP, menampilkan progress status bertahap.
- **Panel Admin** — kelola stok (ambil katalog dari `index.html`, ubah angka stok), serta ubah status pesanan pelanggan.
- **Dwibahasa (ID/EN)** — seluruh teks antarmuka menggunakan atribut `data-i18n`, diterjemahkan lewat kamus di `store.js` (`I18N`), tanpa reload halaman.

### Cara Menjalankan Secara Lokal

Tidak perlu server khusus — cukup buka `index.html` langsung di browser modern (Chrome/Edge/Firefox), atau jalankan static server sederhana bila ingin menghindari batasan `file://` pada beberapa browser:

```bash
npx serve .
# atau
python3 -m http.server 8000
```

### Cara Deploy ke GitHub Pages

1. Push seluruh isi folder ini ke repository GitHub (`git init`, `git add .`, `git commit -m "..."`, `git push`).
2. Masuk ke **Settings → Pages** pada repository.
3. Pilih branch `main` dan folder `/ (root)` sebagai source.
4. Tunggu beberapa menit, live URL akan muncul di halaman Pages — tempelkan URL tersebut di bagian atas README ini dan di Google Classroom.

### Catatan Login Admin

Password Admin (`admin123`) hanya pengaman sisi client untuk kebutuhan demo/prototipe tugas kuliah — **bukan** autentikasi yang aman untuk produksi nyata.

### Kredit Foto Produk

Foto produk menggunakan foto asli format JPG/PNG dari **Wikimedia Commons**, berlisensi Creative Commons (CC BY / CC BY-SA) — bukan foto resmi brand yang bersangkutan, hanya representasi visual generik per kategori sepatu untuk keperluan prototipe. Foto diatur langsung di `index.html` (atribut `src` pada `<img>` di tiap kartu produk) — untuk mengganti, edit langsung di sana:

- New Balance 1225 Running Shoes.jpg
- Altra trail running shoe, Lone Peak, side view.jpg
- On Cloud Running Shoes.jpg
- Nike Free+ 3 running shoe.jpg
- Adidas Adizero Boston 12 Taipei Marathon Collaboration Edition.jpeg
- On Clouds running shoes.jpg
- Trail Running Shoes Asics Gel Trail Lahar 5 GTX.jpg
- On Cloudflow running shoes.jpg
- Athletic Running Shoes.png

Semua diakses lewat tautan `Special:FilePath` resmi Wikimedia (`commons.wikimedia.org/wiki/Special:FilePath/...`), yang stabil untuk hotlink. Untuk pakai foto asli produk kamu sendiri, ganti nilai `src` pada `<img>` produk terkait di `index.html` — bisa berupa URL foto lain atau path lokal (mis. `images/nama-file.jpg`).
