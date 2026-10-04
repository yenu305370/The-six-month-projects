/**
 * Addis Eats – Admin Dashboard
 * Features: auth guard, section switching, live order table,
 * menu CRUD, stock toggle, sidebar collapse, live badges,
 * category filter chips, toast notifications.
 */

// ─── Storage keys ─────────────────────────────────────────────────────────────
const CACHE_VERSION = 'v3';
const STORAGE = {
  MENU:      `addiseats_menu_${CACHE_VERSION}`,
  ORDERS:    'addiseats_orders',
  CART:      'addiseats_cart',
  FAVORITES: 'addiseats_saved_favorites',
};

// ─── Auth guard ───────────────────────────────────────────────────────────────
if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
  window.location.replace('admin-login.html');
}

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const dom = {
  navOrders:  document.getElementById('nav-orders'),
  navMenu:    document.getElementById('nav-menu'),
  secOrders:  document.getElementById('orders-section'),
  secMenu:    document.getElementById('menu-section'),
  ordersBody: document.getElementById('orders-table-body'),
  menuList:   document.getElementById('admin-menu-list'),
  addForm:    document.getElementById('add-dish-form'),
  dishName:   document.getElementById('dish-name'),
  dishCat:    document.getElementById('dish-cat'),
  dishPrice:  document.getElementById('dish-price'),
  dishDesc:   document.getElementById('dish-desc'),
  editModal:  document.getElementById('edit-modal'),
  editForm:   document.getElementById('edit-dish-form'),
  editId:     document.getElementById('edit-dish-id'),
  editName:   document.getElementById('edit-dish-name'),
  editCat:    document.getElementById('edit-dish-cat'),
  editPrice:  document.getElementById('edit-dish-price'),
  editDesc:   document.getElementById('edit-dish-desc'),
  toast:      document.getElementById('admin-toast'),

  // sidebar badges & stats
  navOrderBadge:     document.getElementById('navOrderBadge'),
  navMenuBadge:      document.getElementById('navMenuBadge'),
  topbarOrderBadge:  document.getElementById('topbarOrderBadge'),
  sidebarStatOrders: document.getElementById('sidebarStatOrders'),
  sidebarStatDishes: document.getElementById('sidebarStatDishes'),
  sidebarStatOut:    document.getElementById('sidebarStatOut'),
  stockSummary:      document.getElementById('stockSummary'),
  menuFilterBar:     document.getElementById('menuFilterBar'),
};

// ─── Utility ──────────────────────────────────────────────────────────────────
function formatBirr(n) {
  return `ETB ${Number(n || 0).toFixed(2)}`;
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-ET', { month: 'short', day: 'numeric' }) +
    ' · ' + d.toLocaleTimeString('en-ET', { hour: '2-digit', minute: '2-digit' });
}

let toastTimer;
function showToast(msg, type = 'success') {
  dom.toast.textContent = msg;
  dom.toast.className = `admin-toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 3200);
}

// ─── Live badge + stat updater ────────────────────────────────────────────────
function updateLiveBadges() {
  const orders = getOrders();
  const menu   = getMenu();
  const active = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length;
  const outCount = menu.filter(d => d.inStock === false).length;

  // Sidebar nav badges
  if (dom.navOrderBadge) {
    dom.navOrderBadge.textContent = active;
    dom.navOrderBadge.style.display = active > 0 ? 'inline-flex' : 'none';
  }
  if (dom.navMenuBadge) {
    dom.navMenuBadge.textContent = menu.length;
    dom.navMenuBadge.style.display = 'inline-flex';
  }

  // Mobile topbar
  if (dom.topbarOrderBadge) {
    dom.topbarOrderBadge.textContent = `${active} order${active !== 1 ? 's' : ''}`;
    dom.topbarOrderBadge.classList.toggle('topbar-badge--active', active > 0);
  }

  // Sidebar stats
  if (dom.sidebarStatOrders) dom.sidebarStatOrders.textContent = active;
  if (dom.sidebarStatDishes) dom.sidebarStatDishes.textContent = menu.length;
  if (dom.sidebarStatOut)    dom.sidebarStatOut.textContent    = outCount;

  // Stock summary pills in menu section header
  if (dom.stockSummary) {
    const inCount = menu.length - outCount;
    dom.stockSummary.innerHTML = `
      <span class="stock-pill stock-pill--in">
        <span class="stock-pill-dot"></span>${inCount} In Stock
      </span>
      <span class="stock-pill stock-pill--out">
        <span class="stock-pill-dot"></span>${outCount} Out of Stock
      </span>`;
  }
}

// ─── Section switching ────────────────────────────────────────────────────────
let activeFilter = 'all';

window.switchSection = function (section) {
  const isOrders = section === 'orders';
  dom.secOrders.classList.toggle('hidden', !isOrders);
  dom.secMenu.classList.toggle('hidden', isOrders);
  dom.navOrders.classList.toggle('active', isOrders);
  dom.navMenu.classList.toggle('active', !isOrders);

  if (isOrders) {
    renderOrdersTable();
  } else {
    activeFilter = 'all';
    renderMenuList();
    syncFilterChips();
  }
  updateLiveBadges();
};

// ═════════════════════════════════════════════════════════════════════════════
//  ORDERS
// ═════════════════════════════════════════════════════════════════════════════

function getOrders() {
  try { return JSON.parse(localStorage.getItem(STORAGE.ORDERS)) || []; }
  catch { return []; }
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE.ORDERS, JSON.stringify(orders));
}

const STATUS_META = {
  pending:   { label: 'Pending',   cls: 'badge-pending'   },
  preparing: { label: 'Preparing', cls: 'badge-preparing' },
  delivered: { label: 'Delivered', cls: 'badge-delivered' },
  cancelled: { label: 'Cancelled', cls: 'badge-cancelled' },
};

const PAYMENT_META = {
  telebirr:      { label: 'Telebirr',  cls: 'pay-telebirr' },
  cash:          { label: 'Cash',      cls: 'pay-cash'     },
  pay_on_delivery:{ label: 'COD',      cls: 'pay-cash'     },
};

function renderOrdersTable() {
  const orders = getOrders();
  updateLiveBadges();

  if (orders.length === 0) {
    dom.ordersBody.innerHTML = `
      <tr>
        <td colspan="8" class="empty-state">
          <span>📋</span>
          <p>No orders yet. They'll appear here once customers place them.</p>
        </td>
      </tr>`;
    return;
  }

  dom.ordersBody.innerHTML = orders.map(o => {
    const meta    = STATUS_META[o.status] || STATUS_META.pending;
    const payMeta = PAYMENT_META[o.paymentMethod] || PAYMENT_META[o.paymentStatus] || { label: '—', cls: 'pay-cash' };
    const items   = o.items.map(i => `${i.name} ×${i.quantity}`).join(', ');
    const opts    = Object.entries(STATUS_META).map(([val, m]) =>
      `<option value="${val}" ${o.status === val ? 'selected' : ''}>${m.label}</option>`
    ).join('');

    return `
      <tr data-order-id="${o.orderId}">
        <td><strong>#${o.orderId}</strong></td>
        <td class="td-time">${formatTime(o.createdAt)}</td>
        <td>
          <strong>${o.customer.name}</strong>
          <span class="td-sub">${o.customer.phone} · ${o.customer.area}</span>
        </td>
        <td class="td-items">${items}</td>
        <td><span class="pay-badge ${payMeta.cls}">${payMeta.label}</span></td>
        <td class="td-total">${formatBirr(o.total)}</td>
        <td><span class="badge ${meta.cls}">${meta.label}</span></td>
        <td>
          <select class="status-select" onchange="updateOrderStatus('${o.orderId}', this.value)">
            ${opts}
          </select>
        </td>
      </tr>`;
  }).join('');
}

window.updateOrderStatus = function (orderId, newStatus) {
  const orders = getOrders();
  const order  = orders.find(o => o.orderId === orderId);
  if (!order) return;
  order.status = newStatus;
  saveOrders(orders);
  renderOrdersTable();
  showToast(`Order #${orderId} → ${STATUS_META[newStatus].label}`);
};

window.clearDeliveredOrders = function () {
  const orders  = getOrders();
  const kept    = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const removed = orders.length - kept.length;
  if (removed === 0) { showToast('No completed orders to clear.', 'info'); return; }
  saveOrders(kept);
  renderOrdersTable();
  showToast(`Cleared ${removed} completed order${removed > 1 ? 's' : ''}.`);
};

// ═════════════════════════════════════════════════════════════════════════════
//  MENU
// ═════════════════════════════════════════════════════════════════════════════

function getMenu() {
  try { return JSON.parse(localStorage.getItem(STORAGE.MENU)) || []; }
  catch { return []; }
}

function saveMenu(menu) {
  localStorage.setItem(STORAGE.MENU, JSON.stringify(menu));
}

function nextId(menu) {
  return menu.length > 0 ? Math.max(...menu.map(d => d.id)) + 1 : 1;
}

const CATEGORY_LABELS = {
  ethiopian: '🍛 Ethiopian',
  burgers:   '🍔 Burgers',
  pizza:     '🍕 Pizza',
  drinks:    '🥤 Drinks',
};

// ── Render with optional filter ───────────────────────────────────────────────
function renderMenuList(filter) {
  if (filter !== undefined) activeFilter = filter;
  const menu = getMenu();
  updateLiveBadges();

  let filtered = menu;
  if (activeFilter === 'out') {
    filtered = menu.filter(d => d.inStock === false);
  } else if (activeFilter !== 'all') {
    filtered = menu.filter(d => d.category === activeFilter);
  }

  if (filtered.length === 0 && menu.length === 0) {
    dom.menuList.innerHTML = `
      <div class="empty-state">
        <span>🍽️</span>
        <p>No dishes yet. Use the form above to add your first item.</p>
      </div>`;
    return;
  }

  if (filtered.length === 0) {
    dom.menuList.innerHTML = `
      <div class="empty-state">
        <span>🔍</span>
        <p>No dishes match this filter.</p>
      </div>`;
    return;
  }

  dom.menuList.innerHTML = `
    <div class="admin-menu-grid">
      ${filtered.map(dish => {
        const inStock  = dish.inStock !== false; // default true
        const catLabel = CATEGORY_LABELS[dish.category] || dish.category;
        const fallback = `https://placehold.co/400x200?text=${encodeURIComponent(dish.name)}`;
        return `
          <div class="admin-dish-card ${inStock ? '' : 'admin-dish-card--out'}">

            <!-- Stock ribbon -->
            ${!inStock ? `<div class="stock-ribbon">Out of Stock</div>` : ''}

            <div class="admin-dish-img-wrap">
              <img
                src="${dish.image || fallback}"
                alt="${dish.name}"
                onerror="this.onerror=null;this.src='${fallback}'"
              >
            </div>

            <div class="admin-dish-body">
              <div class="admin-dish-top-row">
                <div class="admin-dish-name">${dish.name}</div>
                <!-- Stock toggle -->
                <label class="stock-toggle" title="${inStock ? 'Mark as out of stock' : 'Mark as in stock'}">
                  <input
                    type="checkbox"
                    class="stock-toggle-input"
                    ${inStock ? 'checked' : ''}
                    onchange="toggleStock(${dish.id}, this.checked)"
                  >
                  <span class="stock-toggle-track">
                    <span class="stock-toggle-thumb"></span>
                  </span>
                  <span class="stock-toggle-label">${inStock ? 'In Stock' : 'Out of Stock'}</span>
                </label>
              </div>
              <div class="admin-dish-meta">${catLabel}</div>
              <div class="admin-dish-price">${formatBirr(dish.price)}</div>
            </div>

            <div class="admin-dish-actions">
              <button class="btn-sm-action edit" onclick="openEditModal(${dish.id})">
                ✏️ Edit
              </button>
              <button class="btn-sm-action delete" onclick="deleteDish(${dish.id})">
                🗑️ Delete
              </button>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

// ── Stock toggle ──────────────────────────────────────────────────────────────
window.toggleStock = function (id, checked) {
  const menu = getMenu();
  const dish = menu.find(d => d.id === id);
  if (!dish) return;

  dish.inStock = checked;
  saveMenu(menu);

  // Animate the card
  const card = document.querySelector(`[data-dish-id="${id}"]`);
  if (card) card.classList.add('stock-flash');

  renderMenuList();
  syncFilterChips();

  const msg = checked
    ? `"${dish.name}" is now In Stock ✅`
    : `"${dish.name}" marked Out of Stock ⚠️`;
  showToast(msg, checked ? 'success' : 'warning');
};

// ── Filter chips ──────────────────────────────────────────────────────────────
function syncFilterChips() {
  if (!dom.menuFilterBar) return;
  dom.menuFilterBar.querySelectorAll('.filter-chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.filter === activeFilter);
  });
}

function initFilterChips() {
  if (!dom.menuFilterBar) return;
  dom.menuFilterBar.addEventListener('click', e => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    renderMenuList(chip.dataset.filter);
    syncFilterChips();
  });
}

// ── Create ────────────────────────────────────────────────────────────────────
window.handleCreateDish = function (e) {
  e.preventDefault();
  const menu    = getMenu();
  const newDish = {
    id:          nextId(menu),
    name:        dom.dishName.value.trim(),
    category:    dom.dishCat.value,
    price:       Number.parseFloat(dom.dishPrice.value),
    description: dom.dishDesc.value.trim(),
    image:       '',
    ingredients: [],
    inStock:     true,
  };
  menu.push(newDish);
  saveMenu(menu);
  dom.addForm.reset();

  // brief form success flash
  dom.addForm.classList.add('form-success');
  setTimeout(() => dom.addForm.classList.remove('form-success'), 600);

  renderMenuList();
  syncFilterChips();
  showToast(`"${newDish.name}" added to the menu.`);
};

// ── Delete ────────────────────────────────────────────────────────────────────
window.deleteDish = function (id) {
  const menu = getMenu();
  const dish = menu.find(d => d.id === id);
  if (!dish) return;
  if (!confirm(`Delete "${dish.name}" from the menu? This cannot be undone.`)) return;
  saveMenu(menu.filter(d => d.id !== id));
  renderMenuList();
  syncFilterChips();
  showToast(`"${dish.name}" removed from the menu.`, 'warning');
};

// ── Edit modal ────────────────────────────────────────────────────────────────
window.openEditModal = function (id) {
  const dish = getMenu().find(d => d.id === id);
  if (!dish) return;
  dom.editId.value    = dish.id;
  dom.editName.value  = dish.name;
  dom.editCat.value   = dish.category;
  dom.editPrice.value = dish.price;
  dom.editDesc.value  = dish.description;
  dom.editModal.classList.remove('hidden');
  // focus first field
  setTimeout(() => dom.editName?.focus(), 50);
};

window.closeEditModal = function () {
  dom.editModal.classList.add('hidden');
  dom.editForm.reset();
};

window.handleSaveEdit = function (e) {
  e.preventDefault();
  const menu = getMenu();
  const id   = Number.parseInt(dom.editId.value, 10);
  const dish = menu.find(d => d.id === id);
  if (!dish) return;
  dish.name        = dom.editName.value.trim();
  dish.category    = dom.editCat.value;
  dish.price       = Number.parseFloat(dom.editPrice.value);
  dish.description = dom.editDesc.value.trim();
  saveMenu(menu);
  closeEditModal();
  renderMenuList();
  showToast(`"${dish.name}" updated successfully.`);
};

dom.editModal.addEventListener('click', e => {
  if (e.target === dom.editModal) closeEditModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !dom.editModal.classList.contains('hidden')) {
    closeEditModal();
  }
});

// ─── Logout ───────────────────────────────────────────────────────────────────
window.adminLogout = function () {
  sessionStorage.removeItem('adminLoggedIn');
  window.location.href = 'admin-login.html';
};

// ─── Sidebar: collapse (desktop) + drawer (mobile) ───────────────────────────
function initSidebar() {
  const sidebar   = document.getElementById('adminSidebar');
  const layout    = document.getElementById('adminLayout');
  const collapseBtn = document.getElementById('sidebarCollapseBtn');
  const hamburger = document.getElementById('adminHamburger');
  const overlay   = document.getElementById('sidebarOverlay');

  // ── Desktop collapse toggle ──
  if (collapseBtn && layout) {
    collapseBtn.addEventListener('click', () => {
      const collapsed = layout.classList.toggle('sidebar-collapsed');
      collapseBtn.title = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
      // flip the arrow
      collapseBtn.querySelector('svg').style.transform = collapsed ? 'rotate(180deg)' : '';
      try { localStorage.setItem('adminSidebarCollapsed', collapsed); } catch {}
    });

    // Restore from localStorage
    try {
      if (localStorage.getItem('adminSidebarCollapsed') === 'true') {
        layout.classList.add('sidebar-collapsed');
        collapseBtn.querySelector('svg').style.transform = 'rotate(180deg)';
      }
    } catch {}
  }

  // ── Mobile drawer ──
  if (!hamburger || !sidebar || !overlay) return;

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('visible');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
  });

  overlay.addEventListener('click', closeSidebar);

  sidebar.querySelectorAll('.sidebar-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (window.innerWidth <= 768) closeSidebar();
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) closeSidebar();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeSidebar();
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  initFilterChips();
  renderOrdersTable();
  updateLiveBadges();

  // Auto-refresh order badges every 30 s
  setInterval(updateLiveBadges, 30_000);
});
