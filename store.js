/* =========================================================
   DutssRunning — store.js
   Shared data layer (localStorage "database"), i18n engine,
   and cart/order helpers. Loaded on both index.html & admin.html.
   ========================================================= */

const DB = {
  STOCK: 'dr_stock',
  CART: 'dr_cart',
  ORDERS: 'dr_orders',
  LANG: 'dr_lang'
};

/* ---------- Placeholder bib-art image (no external deps) ---------- */
/* Generates a flat SVG "shoe silhouette" data URI so every product has
   a visual even before the admin uploads a real photo. */
function placeholderImage(hue) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="hsl(${hue} 40% 95%)"/>
    <g transform="translate(40,150)">
      <path d="M0 60 C10 20 40 -10 90 -20 C130 -28 150 -40 180 -55 C205 -66 235 -60 250 -40
               C260 -26 300 -18 330 -6 C350 2 356 20 350 40 C344 58 320 66 300 64
               L20 64 C6 64 -4 74 0 60 Z"
            fill="hsl(${hue} 55% 45%)" opacity="0.92"/>
      <path d="M90 -20 C95 -2 100 20 96 40" stroke="hsl(${hue} 70% 88%)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M130 -28 C134 -6 138 18 132 40" stroke="hsl(${hue} 70% 88%)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M170 -34 C174 -10 176 16 168 40" stroke="hsl(${hue} 70% 88%)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="10" y="58" width="330" height="10" rx="5" fill="hsl(${hue} 30% 25%)"/>
    </g>
  </svg>`;
  return 'data:image/svg+xml;base64,' + btoa(svg);
}

/* Safety net: if a real photo URL fails to load (offline, link removed, etc.),
   swap in the generated illustration once instead of showing a broken image icon. */
function imgFallback(el) {
  if (el.dataset.fallback) return;
  el.dataset.fallback = '1';
  el.src = placeholderImage(Math.floor(Math.random() * 360));
}

/* ---------- Stock overrides ----------
   Product master data (name, price, category, description, photo) now
   lives directly as static HTML in index.html — write it there like any
   other markup. localStorage is only used to remember STOCK changes
   (from an order being placed, or an admin stock edit), layered on top
   of whatever the HTML says by default. */
function getStockOverrides() { return JSON.parse(localStorage.getItem(DB.STOCK) || '{}'); }
function setStockOverride(id, stock) {
  const map = getStockOverrides();
  map[id] = Math.max(0, stock);
  localStorage.setItem(DB.STOCK, JSON.stringify(map));
}

/* Reads every .produk-card element found in a document and turns it
   into a plain product object. Works on the current page (used by
   index.html, which has the cards natively) or on a Document parsed
   from a fetched HTML string (used by admin.html — see getProductsAsync). */
function parseProductCards(doc) {
  const cards = doc.querySelectorAll('.produk-card');
  const overrides = getStockOverrides();
  return Array.from(cards).map(el => {
    const id = el.dataset.id;
    const img = el.querySelector('img');
    const baseStock = parseInt(el.dataset.stock, 10) || 0;
    return {
      id,
      sku: el.dataset.sku,
      name: el.dataset.name,
      category: el.dataset.category,
      price: parseFloat(el.dataset.price),
      stock: overrides[id] !== undefined ? overrides[id] : baseStock,
      badge: el.dataset.badge || '',
      desc_id: el.dataset.descId || '',
      desc_en: el.dataset.descEn || '',
      image: img ? img.getAttribute('src') : ''
    };
  });
}

/* Synchronous: reads the catalog cards that already exist on the current
   page. Use this everywhere except the admin stock-management screen. */
function getProducts() { return parseProductCards(document); }

/* Async: for admin.html, which has no product cards of its own — it
   fetches index.html (same folder) and reads the catalog from there so
   there is exactly one place the catalog is written by hand. Requires
   the site to be served over http/https (e.g. GitHub Pages or a local
   dev server) — it will not work by double-clicking the file directly,
   since browsers block fetch() across file:// pages. Returns null on
   failure so the caller can show a helpful message instead of a blank
   screen. */
async function getProductsAsync() {
  try {
    const res = await fetch('index.html');
    if (!res.ok) throw new Error('fetch failed');
    const html = await res.text();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return parseProductCards(doc);
  } catch (e) {
    return null;
  }
}

function getCart() { return JSON.parse(localStorage.getItem(DB.CART) || '[]'); }
function saveCart(cart) { localStorage.setItem(DB.CART, JSON.stringify(cart)); }

function getOrders() { return JSON.parse(localStorage.getItem(DB.ORDERS) || '[]'); }
function saveOrders(list) { localStorage.setItem(DB.ORDERS, JSON.stringify(list)); }

function formatIDR(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

/* ---------- Cart operations ----------
   Each cart line is keyed by product id + size, since the same shoe
   in a different size is effectively a different line item. */
function addToCart(productId, size, qty = 1) {
  const cart = getCart();
  const line = cart.find(c => c.id === productId && c.size === size);
  if (line) line.qty += qty; else cart.push({ id: productId, size, qty });
  saveCart(cart);
  return cart;
}
function setCartQty(productId, size, qty) {
  let cart = getCart();
  if (qty <= 0) { cart = cart.filter(c => !(c.id === productId && c.size === size)); }
  else { const line = cart.find(c => c.id === productId && c.size === size); if (line) line.qty = qty; }
  saveCart(cart);
  return cart;
}
function removeFromCart(productId, size) { return setCartQty(productId, size, 0); }

function cartDetails() {
  const products = getProducts();
  const cart = getCart();
  const items = cart.map(c => {
    const p = products.find(p => p.id === c.id);
    if (!p) return null;
    return { ...p, size: c.size, qty: c.qty, lineTotal: p.price * c.qty };
  }).filter(Boolean);
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  return { items, subtotal };
}

/* ---------- Orders ---------- */
function generateOrderCode() {
  const d = new Date();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DR${d.getFullYear().toString().slice(2)}${(d.getMonth()+1).toString().padStart(2,'0')}${d.getDate().toString().padStart(2,'0')}-${rand}`;
}

const SHIPPING_FEE = 20000;
const STANDARD_SIZES = [39, 40, 41, 42, 43, 44, 45];

function createOrder({ customer, payment, items, subtotal }) {
  const products = getProducts();
  // decrement stock
  items.forEach(it => {
    const p = products.find(p => p.id === it.id);
    if (p) setStockOverride(it.id, p.stock - it.qty);
  });

  const order = {
    id: 'o_' + Date.now(),
    code: generateOrderCode(),
    items: items.map(i => ({ id: i.id, name: i.name, size: i.size, price: i.price, qty: i.qty, image: i.image })),
    subtotal,
    shipping: SHIPPING_FEE,
    total: subtotal + SHIPPING_FEE,
    customer,
    payment,
    status: 'paid', // simulated payment: awaiting -> paid immediately per assignment "simulasi pembayaran"
    history: [
      { status: 'placed', at: Date.now() },
      { status: 'paid', at: Date.now() }
    ],
    createdAt: Date.now()
  };
  orders.unshift(order);
  saveOrders(orders);
  saveCart([]);
  return order;
}

function findOrder(code, phone) {
  const orders = getOrders();
  return orders.find(o => o.code.toLowerCase() === String(code).trim().toLowerCase()
    && o.customer.phone.replace(/\D/g,'') === String(phone).replace(/\D/g,''));
}

function updateOrderStatus(orderId, status) {
  const orders = getOrders();
  const o = orders.find(o => o.id === orderId);
  if (!o) return null;
  o.status = status;
  o.history.push({ status, at: Date.now() });
  saveOrders(orders);
  return o;
}

const ORDER_STATUS_FLOW = ['placed', 'paid', 'processing', 'shipped', 'completed'];

/* =========================================================
   i18n
   ========================================================= */
const I18N = {
  id: {
    nav_home: 'Home', nav_produk: 'Produk', nav_kategori: 'Kategori', nav_about: 'Tentang Kami', nav_track: 'Lacak Pesanan',
    nav_admin: 'Admin',
    hero_title: 'Setiap Langkah, Setiap Jarak.',
    hero_sub: 'Temukan sepatu running terbaik untuk gaya larimu — dari easy run santai sampai race day kencang.',
    hero_cta: 'Belanja Sekarang',
    section_produk: 'Produk Unggulan',
    search_placeholder: 'Cari sepatu…',
    filter_all: 'Semua Kategori', filter_road: 'Road', filter_trail: 'Trail', filter_racing: 'Racing',
    sort_label: 'Urutkan', sort_default: 'Rekomendasi', sort_price_low: 'Harga Terendah', sort_price_high: 'Harga Tertinggi',
    badge_new: 'Baru', badge_sale: 'Diskon',
    stock_left: 'Stok', stock_out: 'Stok Habis',
    add_to_cart: 'Tambah ke Keranjang',
    view_detail: 'Lihat Detail',
    cart_title: 'Keranjang Belanja', cart_empty: 'Keranjangmu masih kosong. Yuk pilih sepatu favoritmu!',
    cart_subtotal: 'Subtotal', cart_checkout: 'Checkout',
    modal_close: 'Tutup',
    qty: 'Jumlah',
    checkout_title: 'Checkout', checkout_data_diri: 'Data Penerima',
    label_nama: 'Nama Lengkap', label_hp: 'No. HP / WhatsApp', label_alamat: 'Alamat Pengiriman',
    label_kota: 'Kota', checkout_payment: 'Metode Pembayaran',
    pay_bank: 'Transfer Bank', pay_dana: 'DANA', pay_ovo: 'OVO', pay_gopay: 'GoPay', pay_paypal: 'PayPal',
    choose_bank: 'Pilih Bank',
    choose_size: 'Pilih Ukuran', size_required_warn: 'Pilih ukuran sepatu dulu ya.', size_label: 'Ukuran',
    order_summary: 'Ringkasan Pesanan', shipping_fee: 'Ongkos Kirim', total: 'Total',
    place_order: 'Bayar & Buat Pesanan',
    order_success_title: 'Pesanan Berhasil Dibuat!',
    order_success_sub: 'Simpan kode pesanan ini untuk melacak status pengiriman.',
    order_code: 'Kode Pesanan',
    back_home: 'Kembali Belanja', track_this: 'Lacak Pesanan Ini',
    track_title: 'Lacak Pesanan', track_sub: 'Masukkan kode pesanan dan nomor HP yang kamu gunakan saat checkout.',
    track_btn: 'Cek Status', track_not_found: 'Pesanan tidak ditemukan. Periksa kembali kode & nomor HP.',
    status_placed: 'Pesanan Dibuat', status_paid: 'Pembayaran Dikonfirmasi', status_processing: 'Sedang Diproses',
    status_shipped: 'Dikirim', status_completed: 'Selesai', status_cancelled: 'Dibatalkan',
    footer_alamat: 'Jl. Raya Laswi No. 820, Kab. Bandung, Jawa Barat',
    toast_added: 'ditambahkan ke keranjang',
    required_field: 'Mohon lengkapi semua data yang wajib diisi.',
    empty_cart_warn: 'Keranjang kosong, tambahkan produk dulu ya.',
    no_products: 'Produk tidak ditemukan.',
    about_eyebrow: 'Cerita Kami',
    about_title: 'Dibangun oleh Pelari, untuk Pelari',
    about_lead: 'DutssRunning lahir di Bandung dari kebiasaan sederhana: keliling toko demi toko demi mencari sepatu lari yang pas untuk trek yang berbeda-beda. Kini kami mengurasi sepatu road, trail, dan racing pilihan supaya pelari mana pun — dari yang baru mulai jogging sampai yang kejar personal best — bisa menemukan pasangan yang tepat tanpa ribet.',
    about_mission_title: 'Misi Kami',
    about_mission_text: 'Membuat sepatu running berkualitas mudah diakses oleh semua pelari Indonesia, dengan harga jujur, informasi produk yang jelas, dan proses belanja yang cepat dari klik pertama sampai paket sampai di depan pintu.',
    about_values_title: 'Kenapa Pilih Kami',
    value1_title: 'Kurasi Ahli', value1_text: 'Setiap sepatu dipilih berdasarkan riset performa dan ulasan pelari, bukan sekadar tren musiman.',
    value2_title: 'Garansi Keaslian', value2_text: '100% produk original dengan garansi resmi — tidak ada barang KW di rak kami.',
    value3_title: 'Konsultasi Ukuran Gratis', value3_text: 'Bingung pilih ukuran? Tim kami siap bantu lewat WhatsApp sebelum kamu checkout.',
    about_contact_title: 'Hubungi Kami',
    about_cta: 'Mulai Belanja',
    lang_name: 'ID'
  },
  en: {
    nav_home: 'Home', nav_produk: 'Products', nav_kategori: 'Categories', nav_about: 'About Us', nav_track: 'Track Order',
    nav_admin: 'Admin',
    hero_title: 'Every Step, Every Mile.',
    hero_sub: 'Find the right running shoe for your pace — from easy weekend runs to race day.',
    hero_cta: 'Shop Now',
    section_produk: 'Featured Products',
    search_placeholder: 'Search shoes…',
    filter_all: 'All Categories', filter_road: 'Road', filter_trail: 'Trail', filter_racing: 'Racing',
    sort_label: 'Sort by', sort_default: 'Recommended', sort_price_low: 'Price: Low to High', sort_price_high: 'Price: High to Low',
    badge_new: 'New', badge_sale: 'Sale',
    stock_left: 'Stock', stock_out: 'Out of Stock',
    add_to_cart: 'Add to Cart',
    view_detail: 'View Detail',
    cart_title: 'Shopping Cart', cart_empty: 'Your cart is empty. Go pick your favorite pair!',
    cart_subtotal: 'Subtotal', cart_checkout: 'Checkout',
    modal_close: 'Close',
    qty: 'Qty',
    checkout_title: 'Checkout', checkout_data_diri: 'Recipient Details',
    label_nama: 'Full Name', label_hp: 'Phone / WhatsApp No.', label_alamat: 'Shipping Address',
    label_kota: 'City', checkout_payment: 'Payment Method',
    pay_bank: 'Bank Transfer', pay_dana: 'DANA', pay_ovo: 'OVO', pay_gopay: 'GoPay', pay_paypal: 'PayPal',
    choose_bank: 'Choose Bank',
    choose_size: 'Choose Size', size_required_warn: 'Please choose a shoe size first.', size_label: 'Size',
    order_summary: 'Order Summary', shipping_fee: 'Shipping Fee', total: 'Total',
    place_order: 'Pay & Place Order',
    order_success_title: 'Order Placed Successfully!',
    order_success_sub: 'Save this order code to track your shipping status.',
    order_code: 'Order Code',
    back_home: 'Continue Shopping', track_this: 'Track This Order',
    track_title: 'Track Order', track_sub: 'Enter the order code and phone number used at checkout.',
    track_btn: 'Check Status', track_not_found: 'Order not found. Please check the code & phone number again.',
    status_placed: 'Order Placed', status_paid: 'Payment Confirmed', status_processing: 'Processing',
    status_shipped: 'Shipped', status_completed: 'Completed', status_cancelled: 'Cancelled',
    footer_alamat: 'Jl. Raya Laswi No. 820, Kab. Bandung, Jawa Barat, Indonesia',
    toast_added: 'added to cart',
    required_field: 'Please fill in all required fields.',
    empty_cart_warn: 'Your cart is empty, add a product first.',
    no_products: 'No products found.',
    about_eyebrow: 'Our Story',
    about_title: 'Built by Runners, for Runners',
    about_lead: 'DutssRunning started in Bandung out of a simple habit: hopping from store to store looking for the right running shoe for different terrains. Today we curate road, trail, and racing shoes so any runner — from a first-time jogger to someone chasing a new personal best — can find the right pair without the hassle.',
    about_mission_title: 'Our Mission',
    about_mission_text: 'Making quality running shoes accessible to every Indonesian runner, with honest pricing, clear product information, and a fast experience from the first click to the package at your door.',
    about_values_title: 'Why Choose Us',
    value1_title: 'Expert Curation', value1_text: 'Every shoe is chosen based on performance research and runner reviews, not seasonal trends.',
    value2_title: 'Authenticity Guaranteed', value2_text: '100% original products with official warranty — no counterfeits on our shelves.',
    value3_title: 'Free Fit Consultation', value3_text: 'Not sure about sizing? Our team is happy to help over WhatsApp before you check out.',
    about_contact_title: 'Get in Touch',
    about_cta: 'Start Shopping',
    lang_name: 'EN'
  }
};

function getLang() { return localStorage.getItem(DB.LANG) || 'id'; }
function setLang(l) { localStorage.setItem(DB.LANG, l); }
function t(key) { const l = getLang(); return (I18N[l] && I18N[l][key]) || key; }

function applyI18n(root = document) {
  const lang = getLang();
  root.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[lang][key] !== undefined) el.textContent = I18N[lang][key];
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (I18N[lang][key] !== undefined) el.setAttribute('placeholder', I18N[lang][key]);
  });
  document.documentElement.lang = lang;
}

function productName(p) { return p.name; }
function productDesc(p) { return getLang() === 'en' ? (p.desc_en || p.desc_id) : (p.desc_id || p.desc_en); }
function categoryLabel(cat) {
  return t('filter_' + cat) !== ('filter_' + cat) ? t('filter_' + cat) : cat;
}
function statusLabel(status) { return t('status_' + status); }
