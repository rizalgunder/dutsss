/* =========================================================
   DutssRunning — admin.js  (admin.html only)
   Note: client-side password gate is a simple demo lock for
   this school project, not real authentication/security.
   ========================================================= */

const ADMIN_PASSWORD = 'admin123';
const SESSION_KEY = 'dr_admin_session';

function adminLogin() {
  const val = document.getElementById('adminPass').value;
  if (val === ADMIN_PASSWORD) {
    sessionStorage.setItem(SESSION_KEY, '1');
    enterDashboard();
  } else {
    showToast('Password salah, coba lagi.');
  }
}
function adminLogout() {
  sessionStorage.removeItem(SESSION_KEY);
  document.getElementById('adminShell').style.display = 'none';
  document.getElementById('loginWrap').style.display = 'flex';
  document.getElementById('adminPass').value = '';
}
async function enterDashboard() {
  document.getElementById('loginWrap').style.display = 'none';
  document.getElementById('adminShell').style.display = 'grid';
  await refreshCatalogCache();
  renderDashboard();
  renderProductsTable();
  renderOrdersTable();
}

/* Products now live as static HTML in index.html. Admin fetches that
   page once per session and caches the parsed list here; stock edits
   go straight to the shared override map in store.js. */
let catalogCache = null;
async function refreshCatalogCache() {
  catalogCache = await getProductsAsync();
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- Tabs ---------- */
async function showTab(name) {
  ['dashboard','produk','pesanan'].forEach(tb => {
    document.getElementById('tab-' + tb).style.display = (tb === name) ? '' : 'none';
  });
  document.querySelectorAll('.tab-btn[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  if (name === 'dashboard' || name === 'produk') await refreshCatalogCache();
  if (name === 'dashboard') renderDashboard();
  if (name === 'produk') renderProductsTable();
  if (name === 'pesanan') renderOrdersTable();
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const products = catalogCache || [];
  const orders = getOrders();
  const totalStock = products.reduce((s,p)=>s+p.stock,0);
  const newOrders = orders.filter(o => o.status === 'paid' || o.status === 'placed').length;
  const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s,o)=>s+o.total,0);

  document.getElementById('statCards').innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Produk</div><div class="stat-value">${products.length}</div></div>
    <div class="stat-card"><div class="stat-label">Total Stok</div><div class="stat-value">${totalStock}</div></div>
    <div class="stat-card"><div class="stat-label">Pesanan Baru</div><div class="stat-value">${newOrders}</div></div>
    <div class="stat-card"><div class="stat-label">Pendapatan</div><div class="stat-value" style="font-size:19px;">${formatIDR(revenue)}</div></div>
  `;
  document.getElementById('recentOrdersBody').innerHTML = orders.slice(0,6).map(o => `
    <tr>
      <td class="mono">${o.code}</td>
      <td>${escapeHtml(o.customer.name)}</td>
      <td class="mono">${formatIDR(o.total)}</td>
      <td><span class="badge-status ${o.status}">${o.status}</span></td>
      <td>${new Date(o.createdAt).toLocaleDateString('id-ID')}</td>
    </tr>`).join('') || `<tr><td colspan="5" style="text-align:center;color:var(--steel);padding:24px;">Belum ada pesanan.</td></tr>`;
}

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ---------- Products (stock only — name/price/photo live in index.html) ---------- */
function renderProductsTable() {
  const wrap = document.getElementById('produkTabContent');
  if (catalogCache === null) {
    wrap.innerHTML = `<div class="admin-panel"><div class="empty-state">
      <div class="icon">⚠️</div>
      <div>Tidak bisa memuat katalog dari <code>index.html</code>. Ini terjadi kalau situs dibuka langsung dari file (bukan lewat server/GitHub Pages) — browser memblokir permintaan antar file lokal.<br/><br/>
      Coba jalankan lewat local server (mis. ekstensi "Live Server" di VS Code) atau buka versi yang sudah di-deploy ke GitHub Pages.</div>
    </div></div>`;
    return;
  }
  wrap.innerHTML = `
    <div class="admin-panel">
      <table class="admin-table">
        <thead><tr><th>Foto</th><th>SKU</th><th>Nama</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Aksi</th></tr></thead>
        <tbody id="productsBody">
          ${catalogCache.map(p => `
            <tr>
              <td><img class="thumb" src="${p.image}" alt="${escapeHtml(p.name)}" onerror="imgFallback(this)"/></td>
              <td class="mono">${p.sku}</td>
              <td>${escapeHtml(p.name)}</td>
              <td>${p.category}</td>
              <td class="mono">${formatIDR(p.price)}</td>
              <td><input type="number" min="0" class="stock-input" id="stock_${p.id}" value="${p.stock}" style="width:70px;border:1.5px solid var(--chalk-dim);border-radius:8px;padding:6px 8px;font-family:var(--font-mono);" /></td>
              <td><button class="icon-btn" onclick="saveStock('${p.id}')">Simpan</button></td>
            </tr>`).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--steel);padding:24px;">Belum ada produk.</td></tr>`}
        </tbody>
      </table>
    </div>`;
}

function saveStock(id) {
  const val = parseInt(document.getElementById('stock_' + id).value, 10);
  if (isNaN(val) || val < 0) { showToast('Stok harus angka 0 atau lebih.'); return; }
  setStockOverride(id, val);
  const p = catalogCache.find(p => p.id === id);
  if (p) p.stock = val;
  renderDashboard();
  showToast('Stok disimpan.');
}

/* ---------- Orders ---------- */
function renderOrdersTable() {
  const orders = getOrders();
  document.getElementById('ordersBody').innerHTML = orders.map(o => `
    <tr>
      <td class="mono">${o.code}</td>
      <td>${escapeHtml(o.customer.name)}<br/><span style="color:var(--steel);font-size:12px;">${escapeHtml(o.customer.phone)}</span></td>
      <td>${o.items.reduce((s,i)=>s+i.qty,0)} item</td>
      <td class="mono">${formatIDR(o.total)}</td>
      <td><span class="badge-status ${o.status}">${o.status}</span></td>
      <td>${new Date(o.createdAt).toLocaleDateString('id-ID')}</td>
      <td><button class="icon-btn" onclick="openOrderDetail('${o.id}')">Detail</button></td>
    </tr>`).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--steel);padding:24px;">Belum ada pesanan.</td></tr>`;
}

function openOrderDetail(id) {
  const o = getOrders().find(o => o.id === id);
  if (!o) return;
  document.getElementById('orderDetailBody').innerHTML = `
    <div class="detail-sku">${o.code}</div>
    <h3>${escapeHtml(o.customer.name)}</h3>
    <p style="color:var(--steel);font-size:13.5px;margin:4px 0 16px;">
      ${escapeHtml(o.customer.phone)} · ${escapeHtml(o.customer.city)}<br/>${escapeHtml(o.customer.address)}<br/>
      Pembayaran: ${o.payment.method.toUpperCase()}${o.payment.bank ? ' ('+o.payment.bank+')' : ''}
    </p>
    <div class="order-detail-items">
      ${o.items.map(i => `<div class="line"><span>${escapeHtml(i.name)} (${i.size}) × ${i.qty}</span><span class="mono">${formatIDR(i.price*i.qty)}</span></div>`).join('')}
      <div class="line"><span>Ongkir</span><span class="mono">${formatIDR(o.shipping)}</span></div>
      <div class="line" style="font-weight:800;"><span>Total</span><span class="mono">${formatIDR(o.total)}</span></div>
    </div>
    <div class="form-row">
      <label>Update Status Pesanan</label>
      <select class="select-status" id="orderStatusSelect" style="width:100%;">
        ${ORDER_STATUS_FLOW.map(s => `<option value="${s}" ${s===o.status?'selected':''}>${s}</option>`).join('')}
        <option value="cancelled" ${o.status==='cancelled'?'selected':''}>cancelled</option>
      </select>
    </div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;" onclick="saveOrderStatus('${o.id}')">Simpan Status</button>
  `;
  document.getElementById('orderOverlay').classList.add('open');
}
function closeOrderDetail() { document.getElementById('orderOverlay').classList.remove('open'); }
function saveOrderStatus(id) {
  const status = document.getElementById('orderStatusSelect').value;
  updateOrderStatus(id, status);
  closeOrderDetail();
  renderOrdersTable();
  renderDashboard();
  showToast('Status pesanan diperbarui.');
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem(SESSION_KEY) === '1') enterDashboard();
});
