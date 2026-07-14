/* =========================================================
   DutssRunning — shop.js  (index.html only)
   ========================================================= */

let activeCategory = 'all';
let activePayment = 'bank';
let lastOrderCode = null;

/* ---------- View switching ---------- */
function showView(name) {
  ['shop', 'about', 'checkout', 'success', 'track'].forEach(v => {
    document.getElementById('view-' + v).style.display = (v === name) ? '' : 'none';
  });
}

function closeNav() { document.getElementById('mainNav').classList.remove('open'); }
function toggleNav() { document.getElementById('mainNav').classList.toggle('open'); }

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- Language ---------- */
function toggleLang() {
  setLang(getLang() === 'id' ? 'en' : 'id');
  document.getElementById('langLabel').textContent = t('lang_name');
  applyI18n();
  renderProducts();
  renderCartDrawer();
  if (document.getElementById('view-checkout').style.display !== 'none') renderCheckoutMiniCart();
}

/* ---------- Category filter ---------- */
function selectCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll('#categoryChips .chip').forEach(c => c.classList.toggle('active', c.dataset.cat === cat));
  renderProducts();
}

/* ---------- Product grid ---------- */
function renderProducts() {
  const products = getProducts();
  const q = (document.getElementById('searchInput').value || '').toLowerCase().trim();
  const sort = document.getElementById('sortSelect').value;

  let list = products.filter(p => (activeCategory === 'all' || p.category === activeCategory)
    && p.name.toLowerCase().includes(q));

  if (sort === 'price_low') list = list.slice().sort((a,b) => a.price - b.price);
  if (sort === 'price_high') list = list.slice().sort((a,b) => b.price - a.price);

  const grid = document.getElementById('produkGrid');
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="icon">🔍</div><div>${t('no_products')}</div></div>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const out = p.stock <= 0;
    return `
    <div class="produk-card" data-id="${p.id}" data-sku="${p.sku}" data-name="${escapeHtml(p.name)}"
         data-category="${p.category}" data-price="${p.price}" data-stock="${p.stock}" data-badge="${p.badge}"
         data-desc-id="${escapeHtml(p.desc_id)}" data-desc-en="${escapeHtml(p.desc_en)}">
      <span class="pin-dot left"></span><span class="pin-dot right"></span>
      <div class="img-wrap" onclick="openDetail('${p.id}')">
        <img src="${p.image}" alt="${escapeHtml(p.name)}" onerror="imgFallback(this)" />
        <span class="sku-tag">${p.sku}</span>
        ${p.badge ? `<span class="badge ${p.badge}">${t('badge_' + p.badge)}</span>` : ''}
      </div>
      <div class="perforation"></div>
      <div class="info">
        <div class="kategori-label">${categoryLabel(p.category)}</div>
        <div class="nama" onclick="openDetail('${p.id}')">${escapeHtml(p.name)}</div>
        <div class="harga">${formatIDR(p.price)}</div>
        <div class="stock-line ${out ? 'out' : ''}">${out ? t('stock_out') : t('stock_left') + ': ' + p.stock}</div>
        <button class="add-cart" ${out ? 'disabled' : ''} onclick="openDetail('${p.id}')">${t('add_to_cart')}</button>
      </div>
    </div>`;
  }).join('');
}

function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ---------- Product detail modal ---------- */
let detailQty = 1;
let selectedSize = null;
function openDetail(id) {
  const p = getProducts().find(p => p.id === id);
  if (!p) return;
  detailQty = 1;
  selectedSize = null;
  document.getElementById('detailBody').innerHTML = `
    <img class="detail-img" src="${p.image}" alt="${escapeHtml(p.name)}" onerror="imgFallback(this)" />
    <div class="detail-sku">${p.sku} · ${categoryLabel(p.category)}</div>
    <h3>${escapeHtml(p.name)}</h3>
    <div class="detail-price">${formatIDR(p.price)}</div>
    <div class="detail-desc">${productDesc(p)}</div>
    <div class="stock-line ${p.stock<=0?'out':''}" style="margin-bottom:16px;">${p.stock<=0 ? t('stock_out') : t('stock_left') + ': ' + p.stock}</div>
    <div class="size-label-row"><span>${t('choose_size')}</span></div>
    <div class="size-grid" id="sizeGrid">
      ${STANDARD_SIZES.map(sz => `<button class="size-chip" data-size="${sz}" onclick="selectSize(${sz})">${sz}</button>`).join('')}
    </div>
    <div class="qty-row">
      <span style="font-weight:700;font-size:13px;">${t('qty')}</span>
      <div class="qty-stepper">
        <button onclick="stepQty(-1, ${p.stock})">−</button>
        <span id="detailQtyVal">1</span>
        <button onclick="stepQty(1, ${p.stock})">+</button>
      </div>
    </div>
    <button class="btn btn-primary" id="addFromDetailBtn" style="width:100%;justify-content:center;" ${p.stock<=0?'disabled':'disabled'} onclick="addFromDetail('${p.id}')">${t('add_to_cart')}</button>
  `;
  document.getElementById('detailOverlay').classList.add('open');
}
function selectSize(sz) {
  selectedSize = sz;
  document.querySelectorAll('#sizeGrid .size-chip').forEach(b => b.classList.toggle('active', Number(b.dataset.size) === sz));
  const btn = document.getElementById('addFromDetailBtn');
  if (btn) btn.disabled = false;
}
function stepQty(delta, max) {
  detailQty = Math.max(1, Math.min(max || 99, detailQty + delta));
  document.getElementById('detailQtyVal').textContent = detailQty;
}
function addFromDetail(id) {
  if (!selectedSize) { showToast(t('size_required_warn')); return; }
  addToCart(id, selectedSize, detailQty);
  const p = getProducts().find(p => p.id === id);
  renderCartCount();
  showToast(`${p.name} (${t('size_label')} ${selectedSize}) ${t('toast_added')}`);
  closeDetail();
}
function closeDetail() { document.getElementById('detailOverlay').classList.remove('open'); }
function closeDetailOnOverlay(e) { if (e.target.id === 'detailOverlay') closeDetail(); }

/* ---------- Cart drawer ---------- */
function renderCartCount() {
  const cart = getCart();
  document.getElementById('cartCount').textContent = cart.reduce((s,c)=>s+c.qty,0);
}
function openCart() { renderCartDrawer(); document.getElementById('cartDrawer').classList.add('open'); document.getElementById('cartOverlay').classList.add('open'); }
function closeCart() { document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('cartOverlay').classList.remove('open'); }

function renderCartDrawer() {
  const { items, subtotal } = cartDetails();
  const wrap = document.getElementById('cartItemsWrap');
  if (items.length === 0) {
    wrap.innerHTML = `<div class="cart-empty-state">🛒<br/>${t('cart_empty')}</div>`;
  } else {
    wrap.innerHTML = items.map(i => `
      <div class="cart-line">
        <img src="${i.image}" alt="${escapeHtml(i.name)}" onerror="imgFallback(this)" />
        <div class="cl-info">
          <div class="cl-name">${escapeHtml(i.name)} <span class="mono" style="font-weight:400;color:var(--steel);">— ${t('size_label')} ${i.size}</span></div>
          <div class="cl-price">${formatIDR(i.price)} × ${i.qty}</div>
          <div class="cl-actions">
            <div class="qty-stepper">
              <button onclick="cartStep('${i.id}', ${i.size}, -1)">−</button>
              <span>${i.qty}</span>
              <button onclick="cartStep('${i.id}', ${i.size}, 1)">+</button>
            </div>
            <button class="remove-btn" onclick="cartRemove('${i.id}', ${i.size})">✕</button>
          </div>
        </div>
      </div>`).join('');
  }
  document.getElementById('cartSubtotal').textContent = formatIDR(subtotal);
  renderCartCount();
}
function cartStep(id, size, delta) {
  const cart = getCart();
  const line = cart.find(c => c.id === id && c.size === size);
  const p = getProducts().find(p => p.id === id);
  const newQty = (line ? line.qty : 0) + delta;
  setCartQty(id, size, Math.max(0, Math.min(p ? p.stock : 99, newQty)));
  renderCartDrawer();
}
function cartRemove(id, size) { removeFromCart(id, size); renderCartDrawer(); }

/* ---------- Checkout ---------- */
function goCheckout() {
  const { items } = cartDetails();
  if (items.length === 0) { showToast(t('empty_cart_warn')); return; }
  closeCart();
  showView('checkout');
  scrollTo(0,0);
  renderCheckoutMiniCart();
  selectPayment(activePayment);
}
function renderCheckoutMiniCart() {
  const { items, subtotal } = cartDetails();
  document.getElementById('checkoutMiniCart').innerHTML = items.map(i =>
    `<div class="mini-cart-line"><span>${escapeHtml(i.name)} (${i.size}) × ${i.qty}</span><span class="mono">${formatIDR(i.lineTotal)}</span></div>`
  ).join('');
  document.getElementById('ckSubtotal').textContent = formatIDR(subtotal);
  document.getElementById('ckShipping').textContent = formatIDR(SHIPPING_FEE);
  document.getElementById('ckTotal').textContent = formatIDR(subtotal + SHIPPING_FEE);
}

const PAY_DETAILS = {
  bank: () => `
    <div class="pay-detail-box">
      <div class="form-row" style="margin-bottom:10px;">
        <label>${t('choose_bank')}</label>
        <select id="bankChoice">
          <option>BCA</option><option>BRI</option><option>Mandiri</option><option>BNI</option>
        </select>
      </div>
      No. Virtual Account: <div class="mono">8808 1234 5678 9012</div>
    </div>`,
  dana: () => `<div class="pay-detail-box">Scan / kirim ke nomor DANA: <div class="mono">0838-2128-4553</div></div>`,
  ovo: () => `<div class="pay-detail-box">Scan / kirim ke nomor OVO: <div class="mono">0838-2128-4553</div></div>`,
  gopay: () => `<div class="pay-detail-box">Scan / kirim ke nomor GoPay: <div class="mono">0838-2128-4553</div></div>`,
  paypal: () => `<div class="pay-detail-box">Bayar via PayPal ke: <div class="mono">payments@dutssrunning.com</div></div>`
};
function selectPayment(method) {
  activePayment = method;
  document.querySelectorAll('.pay-method').forEach(b => b.classList.toggle('active', b.dataset.method === method));
  document.getElementById('payDetailArea').innerHTML = PAY_DETAILS[method]();
}

function placeOrder() {
  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const city = document.getElementById('custCity').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  if (!name || !phone || !city || !address) { showToast(t('required_field')); return; }

  const { items, subtotal } = cartDetails();
  if (items.length === 0) { showToast(t('empty_cart_warn')); return; }

  const bank = document.getElementById('bankChoice') ? document.getElementById('bankChoice').value : null;
  const order = createOrder({
    customer: { name, phone, city, address },
    payment: { method: activePayment, bank },
    items,
    subtotal
  });
  lastOrderCode = order.code;
  document.getElementById('successCode').textContent = order.code;
  showView('success');
  scrollTo(0,0);
  renderCartCount();
}

function goTrackFromSuccess() {
  showView('track');
  if (lastOrderCode) document.getElementById('trackCode').value = lastOrderCode;
}

/* ---------- Order tracking ---------- */
function trackOrder() {
  const code = document.getElementById('trackCode').value;
  const phone = document.getElementById('trackPhone').value;
  const resultEl = document.getElementById('trackResult');
  if (!code || !phone) { showToast(t('required_field')); return; }
  const order = findOrder(code, phone);
  if (!order) {
    resultEl.innerHTML = `<div class="empty-state"><div class="icon">📦</div><div>${t('track_not_found')}</div></div>`;
    return;
  }
  const flow = order.status === 'cancelled' ? ['placed','cancelled'] : ORDER_STATUS_FLOW;
  const currentIdx = flow.indexOf(order.status);
  resultEl.innerHTML = `
    <div class="mono" style="font-size:13px;color:var(--steel);margin-bottom:6px;">${t('order_code')}: <b>${order.code}</b></div>
    <div class="status-track">
      ${flow.map((s, idx) => `
        <div class="status-step ${idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : ''}">
          <div class="dot">${idx < currentIdx ? '✓' : idx+1}</div>
          <span class="label">${statusLabel(s)}</span>
        </div>`).join('')}
    </div>
    <div class="order-detail-items">
      ${order.items.map(i => `<div class="line"><span>${escapeHtml(i.name)} (${i.size}) × ${i.qty}</span><span class="mono">${formatIDR(i.price*i.qty)}</span></div>`).join('')}
      <div class="line" style="font-weight:800;"><span>${t('total')}</span><span class="mono">${formatIDR(order.total)}</span></div>
    </div>`;
}

/* ---------- Init ---------- */
function initShop() {
  document.getElementById('langLabel').textContent = t('lang_name');
  applyI18n();
  const products = getProducts();
  if (products[0]) document.getElementById('heroImg').src = products[0].image;
  if (products[1]) document.getElementById('aboutImg').src = products[1].image;
  renderProducts();
  renderCartCount();
  showView('shop');
}
document.addEventListener('DOMContentLoaded', initShop);
