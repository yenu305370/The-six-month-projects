
/**
 * Addis Eats - Customer Application Logic
 */

const STORAGE = {
  MENU: 'addiseats_menu',
  ORDERS: 'addiseats_orders',
  CART: 'addiseats_cart',
  FAVORITES: 'addiseats_favorites',
  THEME: 'addiseats_theme'
};

const LOCATION_DATA = {
  'Bole': { fee: 50, eta: '25-35 min' },
  'Kazanchis': { fee: 55, eta: '25-35 min' },
  'Old Airport': { fee: 65, eta: '35-45 min' },
  'Sarbet': { fee: 60, eta: '30-40 min' },
  'Mexico / Lideta': { fee: 65, eta: '35-45 min' },
  'Piassa / Arat Kilo': { fee: 75, eta: '40-50 min' },
  'Megenagna': { fee: 60, eta: '30-40 min' },
  'Gerji': { fee: 65, eta: '35-45 min' },
  'CMC / Ayat': { fee: 90, eta: '45-60 min' },
  'Lebu / Jomo': { fee: 85, eta: '45-55 min' },
  'Summit': { fee: 95, eta: '50-65 min' }
};

let menuList = [];
let cart = [];
let favorites = [];
let activeCat = 'all';
let searchKeyword = '';

const el = {
  themeToggle: document.getElementById('themeToggle'),
  menuSearch: document.getElementById('menuSearch'),
  chips: document.querySelectorAll('.chip'),
  foodGrid: document.getElementById('foodGrid'),
  loadingBox: document.getElementById('loadingBox'),
  emptyNotice: document.getElementById('emptyNotice'),

  // Tray
  trayCount: document.getElementById('trayCount'),
  emptyTrayMsg: document.getElementById('emptyTrayMsg'),
  trayItems: document.getElementById('trayItems'),
  trayBilling: document.getElementById('trayBilling'),
  billSubtotal: document.getElementById('billSubtotal'),
  billLocation: document.getElementById('billLocation'),
  billDelivery: document.getElementById('billDelivery'),
  billTotal: document.getElementById('billTotal'),
  openCheckoutModal: document.getElementById('openCheckoutModal'),

  // Modals & Forms
  checkoutModal: document.getElementById('checkoutModal'),
  closeCheckout: document.getElementById('closeCheckout'),
  orderForm: document.getElementById('orderForm'),
  orderName: document.getElementById('orderName'),
  orderPhone: document.getElementById('orderPhone'),
  orderSubcity: document.getElementById('orderSubcity'),
  orderLandmark: document.getElementById('orderLandmark'),
  modalEta: document.getElementById('modalEta'),
  modalTotal: document.getElementById('modalTotal'),

  dishModal: document.getElementById('dishModal'),
  closeDish: document.getElementById('closeDish'),
  dishModalBody: document.getElementById('dishModalBody'),

  orderHistoryBtn: document.getElementById('orderHistoryBtn'),
  historyModal: document.getElementById('historyModal'),
  closeHistory: document.getElementById('closeHistory'),
  historyContent: document.getElementById('historyContent')
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadStoredData();
  fetchMenu();
  attachEvents();
});

function initTheme() {
  const current = localStorage.getItem(STORAGE.THEME) || 'light';
  document.documentElement.setAttribute('data-theme', current);
  el.themeToggle.innerText = current === 'dark' ? '☀️' : '🌙';
}

function loadStoredData() {
  try {
    cart = JSON.parse(localStorage.getItem(STORAGE.CART)) || [];
    favorites = JSON.parse(localStorage.getItem(STORAGE.FAVORITES)) || [];
  } catch (e) {
    cart = [];
    favorites = [];
  }
  renderTray();
}

function formatBirr(amt) {
  return `ETB ${Number(amt || 0).toFixed(2)}`;
}

// --- Menu Fetch & Seed ---
async function fetchMenu() {
  const cached = localStorage.getItem(STORAGE.MENU);
  if (cached) {
    menuList = JSON.parse(cached);
    renderCatalog();
    return;
  }

  el.loadingBox.style.display = 'block';
  try {
    const res = await fetch('data/menu.json');
    menuList = await res.json();
    localStorage.setItem(STORAGE.MENU, JSON.stringify(menuList));
  } catch (err) {
    console.error('Menu load failed:', err);
  } finally {
    el.loadingBox.style.display = 'none';
    renderCatalog();
  }
}

// --- Catalog Rendering ---
function renderCatalog() {
  const filtered = menuList.filter(item => {
    const matchesCategory =
      activeCat === 'all' ? true :
      activeCat === 'favorites' ? favorites.includes(item.id) :
      item.category.toLowerCase() === activeCat.toLowerCase();

    const matchesSearch = item.name.toLowerCase().includes(searchKeyword) ||
                          item.description.toLowerCase().includes(searchKeyword);

    return matchesCategory && matchesSearch;
  });

  el.emptyNotice.style.display = filtered.length === 0 ? 'block' : 'none';

  el.foodGrid.innerHTML = filtered.map(dish => {
    const isFav = favorites.includes(dish.id);
    const fallbackUrl = `https://placehold.co/400x250?text=${encodeURIComponent(dish.name)}`;
    return `
      <article class="food-card">
        <div class="food-image-wrap">
          <img 
            src="${dish.image}" 
            alt="${dish.name}" 
            loading="lazy" 
            onerror="this.onerror=null; this.src='${fallbackUrl}'"
          >
          <button class="food-fav-btn" data-favid="${dish.id}" title="${isFav ? 'Remove Favorite' : 'Save as Favorite'}">
            ${isFav ? '★' : '☆'}
          </button>
        </div>
        <div class="food-card-body">
          <div class="food-header-row">
            <h3 class="food-title">${dish.name}</h3>
            <span class="food-price">${formatBirr(dish.price)}</span>
          </div>
          <p class="food-desc">${dish.description}</p>
          <div class="food-footer-row">
            <button class="btn btn-outline" style="flex:1;" onclick="viewDish(${dish.id})">Details</button>
            <button class="btn btn-primary" style="flex:2;" onclick="addToTray(${dish.id})">Add to Tray</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

// --- Favorites Toggle ---
function toggleFav(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(f => f !== id);
  } else {
    favorites.push(id);
  }
  localStorage.setItem(STORAGE.FAVORITES, JSON.stringify(favorites));
  renderCatalog();
}

// --- Tray / Cart Logic ---
function addToTray(id) {
  const dish = menuList.find(d => d.id === id);
  if (!dish) return;

  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ ...dish, quantity: 1 });
  }
  saveTray();
}

function updateTrayQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  saveTray();
}

function saveTray() {
  localStorage.setItem(STORAGE.CART, JSON.stringify(cart));
  renderTray();
}

function renderTray() {
  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  el.trayCount.innerText = `${totalItems} item${totalItems === 1 ? '' : 's'}`;

  if (cart.length === 0) {
    el.emptyTrayMsg.style.display = 'block';
    el.trayItems.style.display = 'none';
    el.trayBilling.style.display = 'none';
    return;
  }

  el.emptyTrayMsg.style.display = 'none';
  el.trayItems.style.display = 'flex';
  el.trayBilling.style.display = 'block';

  el.trayItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <div style="font-weight:600;">${item.name}</div>
        <div style="font-size:0.8rem; color:var(--text-muted);">${formatBirr(item.price)} each</div>
      </div>
      <div class="cart-qty-ctrl">
        <button onclick="updateTrayQty(${item.id}, -1)">-</button>
        <span style="font-size:0.85rem;">${item.quantity}</span>
        <button onclick="updateTrayQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const location = el.orderSubcity.value || 'Bole';
  const fee = LOCATION_DATA[location]?.fee || 50;

  el.billSubtotal.innerText = formatBirr(subtotal);
  el.billLocation.innerText = location;
  el.billDelivery.innerText = formatBirr(fee);
  el.billTotal.innerText = formatBirr(subtotal + fee);
}

// --- Modals & Events ---
function attachEvents() {
  // Theme Toggle
  el.themeToggle.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme') || 'light';
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE.THEME, next);
    el.themeToggle.innerText = next === 'dark' ? '☀️' : '🌙';
  });

  // Search & Categories
  el.menuSearch.addEventListener('input', (e) => {
    searchKeyword = e.target.value.toLowerCase().trim();
    renderCatalog();
  });

  el.chips.forEach(chip => {
    chip.addEventListener('click', () => {
      el.chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCat = chip.dataset.cat;
      renderCatalog();
    });
  });

  // Favorites click delegation
  el.foodGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-favid]');
    if (btn) {
      toggleFav(parseInt(btn.dataset.favid, 10));
    }
  });

  // Modal Open / Close
  el.openCheckoutModal.addEventListener('click', () => {
    updateModalPricing();
    el.checkoutModal.classList.add('active');
  });

  el.orderSubcity.addEventListener('change', () => {
    updateModalPricing();
    renderTray();
  });

  el.closeCheckout.addEventListener('click', () => el.checkoutModal.classList.remove('active'));
  el.closeDish.addEventListener('click', () => el.dishModal.classList.remove('active'));
  el.closeHistory.addEventListener('click', () => el.historyModal.classList.remove('active'));

  // Order Submission
  el.orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = el.orderPhone.value.trim();
    if (!/^(\+2519\d{8}|09\d{8})$/.test(phone.replace(/[\s-]/g, ''))) {
      alert('Please enter a valid Ethiopian phone number (e.g. 0911234567).');
      return;
    }

    const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    const loc = el.orderSubcity.value;
    const fee = LOCATION_DATA[loc]?.fee || 50;

    const orderRecord = {
      orderId: 'ADD-' + Date.now().toString().slice(-5),
      createdAt: new Date().toISOString(),
      customer: {
        name: el.orderName.value.trim(),
        phone: phone,
        area: loc,
        landmark: el.orderLandmark.value.trim()
      },
      items: [...cart],
      deliveryFee: fee,
      total: subtotal + fee,
      status: 'pending'
    };

    const pastOrders = JSON.parse(localStorage.getItem(STORAGE.ORDERS)) || [];
    pastOrders.unshift(orderRecord);
    localStorage.setItem(STORAGE.ORDERS, JSON.stringify(pastOrders));

    cart = [];
    saveTray();
    el.checkoutModal.classList.remove('active');
    el.orderForm.reset();
    alert(`Thank you! Order #${orderRecord.orderId} placed for delivery in ${loc}.`);
  });

  // History Button
  el.orderHistoryBtn.addEventListener('click', openHistoryModal);
}

function updateModalPricing() {
  const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const loc = el.orderSubcity.value;
  const config = LOCATION_DATA[loc] || { fee: 50, eta: '30 min' };
  el.modalEta.innerText = config.eta;
  el.modalTotal.innerText = formatBirr(subtotal + config.fee);
}

window.viewDish = function(id) {
  const dish = menuList.find(d => d.id === id);
  if (!dish) return;

  const fallbackUrl = `https://placehold.co/400x250?text=${encodeURIComponent(dish.name)}`;

  el.dishModalBody.innerHTML = `
    <img 
      src="${dish.image}" 
      alt="${dish.name}"
      onerror="this.onerror=null; this.src='${fallbackUrl}'"
      style="width:100%; height:200px; object-fit:cover; border-radius:8px; margin-bottom:1rem;"
    >
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
      <h3 style="font-size:1.2rem;">${dish.name}</h3>
      <span style="font-weight:800; color:var(--primary);">${formatBirr(dish.price)}</span>
    </div>
    <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1rem;">${dish.description}</p>
    <h4 style="font-size:0.85rem; text-transform:uppercase; margin-bottom:0.4rem;">Ingredients</h4>
    <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.5rem;">${(dish.ingredients || []).join(', ')}</p>
    <button class="btn btn-primary btn-full" onclick="addToTray(${dish.id}); el.dishModal.classList.remove('active');">Add to Tray • ${formatBirr(dish.price)}</button>
  `;
  el.dishModal.classList.add('active');
};

function openHistoryModal() {
  const orders = JSON.parse(localStorage.getItem(STORAGE.ORDERS)) || [];
  if (orders.length === 0) {
    el.historyContent.innerHTML = '<p style="color:var(--text-muted); text-align:center;">No previous orders found.</p>';
  } else {
    el.historyContent.innerHTML = orders.map(o => `
      <div style="border:1px solid var(--border-dark); padding:0.9rem; border-radius:8px; background:var(--bg);">
        <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:4px;">
          <span>Order #${o.orderId}</span>
          <span style="color:var(--primary);">${formatBirr(o.total)}</span>
        </div>
        <div style="font-size:0.8rem; color:var(--text-muted);">${o.customer.area} • ${new Date(o.createdAt).toLocaleDateString()}</div>
        <div style="font-size:0.85rem; margin-top:4px;">${o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}</div>
      </div>
    `).join('');
  }
  el.historyModal.classList.add('active');
}