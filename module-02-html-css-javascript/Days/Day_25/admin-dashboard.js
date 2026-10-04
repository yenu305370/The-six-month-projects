/**
 * Addis Eats – Admin Dashboard Logic
 *
 * Covers:
 *  - Auth guard (redirect to login if not authenticated)
 *  - Section switching (Live Orders ↔ Menu Management)
 *  - Orders: render table, change status, clear delivered/cancelled
 *  - Menu CRUD: read from localStorage, create, edit, delete
 *  - Toast notifications
 */

// ─── Storage keys (must match app.js) ────────────────────────────────────────
const CACHE_VERSION = 'v3';
const STORAGE = {
  MENU:      `addiseats_menu_${CACHE_VERSION}`,
  ORDERS:    'addiseats_orders',
  CART:      'addiseats_cart',
  FAVORITES: 'addiseats_favorites',
};

// ─── Auth guard ───────────────────────────────────────────────────────────────
if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
  window.location.replace('admin-login.html');
}

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const dom = {
  // nav
  navOrders:   document.getElementById('nav-orders'),
  navMenu:     document.getElementById('nav-menu'),
  secOrders:   document.getElementById('orders-section'),
  secMenu:     document.getElementById('menu-section'),

  // orders
  ordersBody:  document.getElementById('orders-table-body'),

  // menu
  menuList:    document.getElementById('admin-menu-list'),
  addForm:     document.getElementById('add-dish-form'),
  dishName:    document.getElementById('dish-name'),
  dishCat:     document.getElementById('dish-cat'),
  dishPrice:   document.getElementById('dish-price'),
  dishDesc:    document.getElementById('dish-desc'),

  // edit modal
  editModal:   document.getElementById('edit-modal'),
  editForm:    document.getElementById('edit-dish-form'),
  editId:      document.getElementById('edit-dish-id'),
  editName:    document.getElementById('edit-dish-name'),
  editCat:     document.getElementById('edit-dish-cat'),
  editPrice:   document.getElementById('edit-dish-price'),
  editDesc:    document.getElementById('edit-dish-desc'),

  // toast
  toast:       document.getElementById('admin-toast'),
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
  toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 3000);
}

// ─── Section switching ────────────────────────────────────────────────────────
window.switchSection = function (section) {
  const isOrders = section === 'orders';

  dom.secOrders.classList.toggle('hidden', !isOrders);
  dom.secMenu.classList.toggle('hidden', isOrders);

  dom.navOrders.classList.toggle('active', isOrders);
  dom.navMenu.classList.toggle('active', !isOrders);

  if (!isOrders) renderMenuList();
  else renderOrdersTable();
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

function renderOrdersTable() {
  const orders = getOrders();

  if (orders.length === 0) {
    dom.ordersBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          <span>📋</span>
          <p>No orders yet. They will appear here once customers place them.</p>
        </td>
      </tr>`;
    return;
  }

  dom.ordersBody.innerHTML = orders.map(o => {
    const meta   = STATUS_META[o.status] || STATUS_META.pending;
    const items  = o.items.map(i => `${i.name} ×${i.quantity}`).join(', ');
    const opts   = Object.entries(STATUS_META).map(([val, m]) =>
      `<option value="${val}" ${o.status === val ? 'selected' : ''}>${m.label}</option>`
    ).join('');

    return `
      <tr data-order-id="${o.orderId}">
        <td><strong>#${o.orderId}</strong></td>
        <td style="white-space:nowrap;">${formatTime(o.createdAt)}</td>
        <td>
          <strong>${o.customer.name}</strong><br>
          <span style="font-size:0.78rem;color:var(--text-muted);">
            ${o.customer.phone} · ${o.customer.area}
          </span>
        </td>
        <td style="max-width:220px;">${items}</td>
        <td style="white-space:nowrap;font-weight:700;">${formatBirr(o.total)}</td>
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
  showToast(`Order #${orderId} marked as ${STATUS_META[newStatus].label}.`);
};

window.clearDeliveredOrders = function () {
  const orders  = getOrders();
  const kept    = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const removed = orders.length - kept.length;

  if (removed === 0) {
    showToast('No completed orders to clear.', 'info');
    return;
  }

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
  ethiopian: 'Ethiopian',
  burgers:   'Burgers',
  pizza:     'Pizza',
  drinks:    'Drinks',
};

function renderMenuList() {
  const menu = getMenu();

  if (menu.length === 0) {
    dom.menuList.innerHTML = `
      <div class="empty-state">
        <span>🍽️</span>
        <p>No dishes yet. Use the form above to add your first item.</p>
      </div>`;
    return;
  }

  dom.menuList.innerHTML = `
    <div class="admin-menu-grid">
      ${menu.map(dish => {
        const catLabel  = CATEGORY_LABELS[dish.category] || dish.category;
        const fallback  = `https://placehold.co/400x200?text=${encodeURIComponent(dish.name)}`;
        return `
          <div class="admin-dish-card">
            <img
              src="${dish.image || fallback}"
              alt="${dish.name}"
              onerror="this.onerror=null;this.src='${fallback}'"
            >
            <div class="admin-dish-body">
              <div class="admin-dish-name">${dish.name}</div>
              <div class="admin-dish-meta">${catLabel}</div>
              <div class="admin-dish-price">${formatBirr(dish.price)}</div>
            </div>
            <div class="admin-dish-actions">
              <button class="btn-sm-action edit"   onclick="openEditModal(${dish.id})">✏️ Edit</button>
              <button class="btn-sm-action delete" onclick="deleteDish(${dish.id})">🗑️ Delete</button>
            </div>
          </div>`;
      }).join('')}
    </div>`;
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
  };

  menu.push(newDish);
  saveMenu(menu);
  dom.addForm.reset();
  renderMenuList();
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

// Close modal when clicking the backdrop
dom.editModal.addEventListener('click', (e) => {
  if (e.target === dom.editModal) closeEditModal();
});

// ─── Logout ───────────────────────────────────────────────────────────────────
window.adminLogout = function () {
  sessionStorage.removeItem('adminLoggedIn');
  window.location.href = 'admin-login.html';
};

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderOrdersTable();
  initSidebar();
});

// ─── Mobile sidebar drawer ────────────────────────────────────────────────────
function initSidebar() {
  const hamburger = document.getElementById('adminHamburger');
  const sidebar   = document.querySelector('.admin-sidebar');
  const overlay   = document.getElementById('sidebarOverlay');

  // Nothing to wire up if elements are missing (shouldn't happen, but safe)
  if (!hamburger || !sidebar || !overlay) return;

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('visible');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  // Toggle on hamburger click
  hamburger.addEventListener('click', () => {
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
  });

  // Close when tapping the overlay
  overlay.addEventListener('click', closeSidebar);

  // Close when a nav button is tapped (so drawer doesn't stay open on mobile)
  sidebar.querySelectorAll('nav button').forEach(btn => {
    btn.addEventListener('click', () => {
      // Only auto-close on narrow screens where the drawer is active
      if (window.innerWidth <= 768) closeSidebar();
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) closeSidebar();
  });

  // On resize back to desktop, reset any lingering mobile state
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      sidebar.classList.remove('open');
      overlay.classList.remove('visible');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}
