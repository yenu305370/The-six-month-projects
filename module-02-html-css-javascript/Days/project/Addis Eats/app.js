
/**
 * Addis Eats - Customer Application Logic
 */

const CACHE_VERSION = 'v3';
const STORAGE = {
  MENU: `addiseats_menu_${CACHE_VERSION}`,
  ORDERS: 'addiseats_orders',
  CART: 'addiseats_cart',
  FAVORITES: 'addiseats_saved_favorites',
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

const PROMO = {
  rate: 0.25,
  label: '25% Promotion'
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
  billDiscount: document.getElementById('billDiscount'),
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

// ─── Hero dish track: duplicate items for seamless loop ──────────────────────
function initHeroDishTrack() {
  const track = document.getElementById('heroDishTrack');
  if (!track) return;
  // Clone all items and append for infinite scroll illusion
  track.innerHTML += track.innerHTML;
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadStoredData();
  fetchMenu();
  attachEvents();
  initNav();
  initHeroDishTrack();
  initGpsButton();
  initTelebirrModal();
});

function initTheme() {
  const current = localStorage.getItem(STORAGE.THEME) || 'light';
  document.documentElement.dataset.theme = current;
  el.themeToggle.innerText = current === 'dark' ? '☀️' : '🌙';
}

function loadStoredData() {
  try {
    const oldFavoritesKey = 'addiseats_favorites';
    const savedFavorites = JSON.parse(localStorage.getItem(STORAGE.FAVORITES)) || [];
    const legacyFavorites = JSON.parse(localStorage.getItem(oldFavoritesKey)) || [];

    favorites = savedFavorites.length ? savedFavorites : legacyFavorites;

    if (favorites.length && !localStorage.getItem(STORAGE.FAVORITES)) {
      localStorage.setItem(STORAGE.FAVORITES, JSON.stringify(favorites));
    }

    if (legacyFavorites.length) {
      localStorage.removeItem(oldFavoritesKey);
    }

    cart = JSON.parse(localStorage.getItem(STORAGE.CART)) || [];
  } catch (error) {
    console.warn('Stored Addis Eats data was invalid and has been reset.', error);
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
    let matchesCategory = true;
    if (activeCat === 'favorites') {
      matchesCategory = favorites.includes(item.id);
    } else if (activeCat !== 'all') {
      matchesCategory = item.category.toLowerCase() === activeCat.toLowerCase();
    }

    const matchesSearch = item.name.toLowerCase().includes(searchKeyword) ||
                          item.description.toLowerCase().includes(searchKeyword);

    return matchesCategory && matchesSearch;
  });

  el.emptyNotice.style.display = filtered.length === 0 ? 'block' : 'none';

  el.foodGrid.innerHTML = filtered.map(dish => {
    const isFav = favorites.includes(dish.id);
    const fallbackUrl = `https://placehold.com/400x250?text=${encodeURIComponent(dish.name)}`;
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
  const discount = subtotal * PROMO.rate;
  const discountedSubtotal = subtotal - discount;
  const location = el.orderSubcity.value || 'Bole';
  const fee = LOCATION_DATA[location]?.fee || 50;
  const total = discountedSubtotal + fee;

  el.billSubtotal.innerText = formatBirr(subtotal);
  el.billDiscount.innerText = `-${formatBirr(discount)}`;
  el.billLocation.innerText = location;
  el.billDelivery.innerText = formatBirr(fee);
  el.billTotal.innerText = formatBirr(total);
}

// --- Modals & Events ---
function attachEvents() {
  // Theme Toggle
  el.themeToggle.addEventListener('click', () => {
    const curr = document.documentElement.dataset.theme || 'light';
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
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
      toggleFav(Number.parseInt(btn.dataset.favid, 10));
    }
  });

  // Modal Open / Close
  el.openCheckoutModal.addEventListener('click', () => {
    updateModalPricing();
    el.checkoutModal.classList.add('active');
    // Initialise map the first time the modal opens
    initDeliveryMap();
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

    const subtotal     = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    const discount     = subtotal * PROMO.rate;
    const discountedSubtotal = subtotal - discount;
    const loc          = el.orderSubcity.value;
    const fee          = LOCATION_DATA[loc]?.fee || 50;
    const total        = discountedSubtotal + fee;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'cash';

    // Build the order record (shared by both payment paths)
    const orderId = 'ADD-' + Date.now().toString().slice(-5);
    const orderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      customer: {
        name: el.orderName.value.trim(),
        phone,
        area: loc,
        landmark: el.orderLandmark.value.trim(),
        lat: document.getElementById('orderLat').value || null,
        lng: document.getElementById('orderLng').value || null,
      },
      items: [...cart],
      subtotal,
      discountAmount: discount,
      discountedSubtotal,
      deliveryFee: fee,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'pay_on_delivery' : 'pending',
      status: 'pending',
    };

    if (paymentMethod === 'telebirr') {
      // Show Telebirr modal instead of finalising right away
      openTelebirrModal(orderRecord);
    } else {
      // Cash on delivery — finalise immediately
      finaliseOrder(orderRecord);
    }
  });

  // History Button
  el.orderHistoryBtn.addEventListener('click', openHistoryModal);
}

// ─── Order finalisation ───────────────────────────────────────────────────────
function finaliseOrder(orderRecord) {
  const pastOrders = JSON.parse(localStorage.getItem(STORAGE.ORDERS)) || [];
  pastOrders.unshift(orderRecord);
  localStorage.setItem(STORAGE.ORDERS, JSON.stringify(pastOrders));

  cart = [];
  saveTray();
  el.checkoutModal.classList.remove('active');
  el.orderForm.reset();
  document.getElementById('orderLat').value = '';
  document.getElementById('orderLng').value = '';

  const method = orderRecord.paymentMethod === 'telebirr' ? 'via Telebirr' : '(Cash on Delivery)';
  alert(`✅ Order #${orderRecord.orderId} placed ${method}!\nDelivering to ${orderRecord.customer.area}.`);
}

// ─── Telebirr payment flow ────────────────────────────────────────────────────
let _pendingTelebirrOrder = null;

function openTelebirrModal(orderRecord) {
  _pendingTelebirrOrder = orderRecord;

  // Generate a readable reference code
  const randomValues = new Uint32Array(1);
  crypto.getRandomValues(randomValues);
  const referenceSuffix = (randomValues[0] % 90) + 10;
  const ref = 'AE-' + orderRecord.orderId.replace('ADD-', '') + referenceSuffix;

  document.getElementById('telebirrAmount').textContent = formatBirr(orderRecord.total);
  document.getElementById('telebirrRef').textContent    = ref;

  // Store ref on the order
  _pendingTelebirrOrder.telebirrRef = ref;

  // Close checkout, open Telebirr
  el.checkoutModal.classList.remove('active');
  document.getElementById('telebirrModal').classList.add('active');
}

function initTelebirrModal() {
  const modal       = document.getElementById('telebirrModal');
  const closeBtn    = document.getElementById('closeTelebirr');
  const confirmBtn  = document.getElementById('telebirrConfirmBtn');
  const copyBtn     = document.getElementById('telebirrCopyBtn');

  // ── Payment option selected state (JS-driven, no :has() needed) ──
  const paymentOptions = document.querySelectorAll('.payment-option');
  function syncPaymentSelected() {
    paymentOptions.forEach(opt => {
      const radio = opt.querySelector('input[type="radio"]');
      opt.classList.toggle('selected', radio?.checked ?? false);
    });
  }
  // Set initial state (Telebirr is checked by default)
  syncPaymentSelected();
  paymentOptions.forEach(opt => {
    opt.addEventListener('click', syncPaymentSelected);
    opt.querySelector('input[type="radio"]')?.addEventListener('change', syncPaymentSelected);
  });

  // Close / cancel
  closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    _pendingTelebirrOrder = null;
  });

  // Copy reference to clipboard
  copyBtn.addEventListener('click', () => {
    const ref = document.getElementById('telebirrRef').textContent;
    navigator.clipboard?.writeText(ref).then(() => {
      copyBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
      copyBtn.style.color = '#16a34a';
      setTimeout(() => {
        copyBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
        copyBtn.style.color = '';
      }, 2000);
    });
  });

  // Confirm payment
  confirmBtn.addEventListener('click', () => {
    if (!_pendingTelebirrOrder) return;

    confirmBtn.textContent = 'Confirming…';
    confirmBtn.disabled    = true;

    // Simulate a brief "verification" delay
    setTimeout(() => {
      _pendingTelebirrOrder.paymentStatus = 'paid';
      finaliseOrder(_pendingTelebirrOrder);
      modal.classList.remove('active');
      confirmBtn.textContent = 'I\'ve Paid — Confirm Order';
      confirmBtn.disabled    = false;
      _pendingTelebirrOrder  = null;
    }, 1500);
  });
}

function updateModalPricing() {
  const subtotal = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const discount = subtotal * PROMO.rate;
  const discountedSubtotal = subtotal - discount;
  const loc = el.orderSubcity.value;
  const config = LOCATION_DATA[loc] || { fee: 50, eta: '30 min' };
  el.modalEta.innerText = config.eta;
  el.modalTotal.innerText = formatBirr(discountedSubtotal + config.fee);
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

// ─── Delivery Map (Leaflet + OpenStreetMap) ───────────────────────────────────

// Restaurant location — Bole, Addis Ababa
const RESTAURANT = { lat: 8.9806, lng: 38.7578 };

// Rough bounding boxes for each delivery zone (used to auto-select the dropdown)
const ZONE_BOUNDS = [
  { name: 'Bole',            lat: 8.9943, lng: 38.7893, r: 0.030 },
  { name: 'Kazanchis',       lat: 9.0100, lng: 38.7600, r: 0.025 },
  { name: 'Old Airport',     lat: 8.9750, lng: 38.7980, r: 0.025 },
  { name: 'Sarbet',          lat: 8.9959, lng: 38.7400, r: 0.025 },
  { name: 'Mexico / Lideta', lat: 9.0200, lng: 38.7450, r: 0.030 },
  { name: 'Piassa / Arat Kilo', lat: 9.0350, lng: 38.7500, r: 0.030 },
  { name: 'Megenagna',       lat: 9.0230, lng: 38.8050, r: 0.028 },
  { name: 'Gerji',           lat: 9.0050, lng: 38.8200, r: 0.025 },
  { name: 'CMC / Ayat',      lat: 9.0450, lng: 38.8350, r: 0.035 },
  { name: 'Lebu / Jomo',     lat: 8.9500, lng: 38.7200, r: 0.030 },
  { name: 'Summit',          lat: 8.9300, lng: 38.8100, r: 0.035 },
];

let deliveryMap = null;
let deliveryMarker = null;
let restaurantMarker = null;
function initDeliveryMap(){
  if (deliveryMap) return; // already initialised

  // Wait until Leaflet has loaded
  if (typeof L === 'undefined') {
    setTimeout(initDeliveryMap, 200);
    return;
  }

  deliveryMap = L.map('deliveryMap', { zoomControl: true }).setView(
    [RESTAURANT.lat, RESTAURANT.lng], 13
  );

  // OpenStreetMap tiles — free, no key needed
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(deliveryMap);

  // Restaurant pin
  const restIcon = L.divIcon({
    className: '',
    html: `<div style="
      background:var(--primary,#ea580c);
      color:#fff;font-size:18px;
      width:36px;height:36px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 2px 8px rgba(0,0,0,0.3);
      border:2px solid #fff;
    ">
      <span style="transform:rotate(45deg)">🍽️</span>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
  });

  restaurantMarker = L.marker([RESTAURANT.lat, RESTAURANT.lng], { icon: restIcon })
    .addTo(deliveryMap)
    .bindPopup('<strong>Addis Eats</strong><br>Your order starts here');

  // Click-to-pin
  deliveryMap.on('click', (e) => {
    placeDeliveryPin(e.latlng.lat, e.latlng.lng);
  });

  // Force map to recalculate size after the modal animation finishes
  setTimeout(() => deliveryMap.invalidateSize(), 350);
}

function placeDeliveryPin(lat, lng) {
  const deliveryIcon = L.divIcon({
    className: '',
    html: `<div style="
      background:#ffffff;
      border:3px solid var(--primary,#ea580c);
      width:22px;height:22px;border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,0.25);
    "></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });

  if (deliveryMarker) {
    deliveryMarker.setLatLng([lat, lng]);
  } else {
    deliveryMarker = L.marker([lat, lng], { icon: deliveryIcon, draggable: true })
      .addTo(deliveryMap);

    // Allow dragging the pin
    deliveryMarker.on('dragend', (e) => {
      const pos = e.target.getLatLng();
      placeDeliveryPin(pos.lat, pos.lng);
    });
  }

  // Store coords in hidden fields
  document.getElementById('orderLat').value = lat.toFixed(6);
  document.getElementById('orderLng').value = lng.toFixed(6);

  // Auto-match nearest delivery zone
  autoSelectZone(lat, lng);

  // Reverse geocode with Nominatim to fill the landmark field
  reverseGeocode(lat, lng);

  deliveryMap.panTo([lat, lng]);
}

function autoSelectZone(lat, lng) {
  let closest = null;
  let minDist = Infinity;

  ZONE_BOUNDS.forEach(zone => {
    const d = Math.hypot(lat - zone.lat, lng - zone.lng);
    if (d < minDist) { minDist = d; closest = zone.name; }
  });

  if (closest) {
    const select = document.getElementById('orderSubcity');
    select.value = closest;
    updateModalPricing();
    renderTray();
  }
}

async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en' }
    });
    const data = await res.json();

    const parts = [
      data.address?.road,
      data.address?.suburb,
      data.address?.neighbourhood,
    ].filter(Boolean);

    if (parts.length) {
      const landmarkEl = document.getElementById('orderLandmark');
      if (!landmarkEl.value) {
        landmarkEl.value = parts.join(', ');
      }
    }

    // Show popup on pin
    if (deliveryMarker) {
      deliveryMarker
        .bindPopup(`<strong>Delivery here</strong><br>${data.display_name?.split(',').slice(0,3).join(', ')}`)
        .openPopup();
    }
  } catch {
    // Geocoding failed silently — map pin still works
  }
}

function initGpsButton() {
  const btn = document.getElementById('mapGpsBtn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      alert('GPS is not supported by your browser.');
      return;
    }

    btn.textContent = 'Locating…';
    btn.classList.add('locating');
    btn.disabled = true;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        placeDeliveryPin(latitude, longitude);
        deliveryMap.setView([latitude, longitude], 16);

        btn.innerHTML = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          Location found!`;
        btn.classList.remove('locating');
        btn.style.background = '#16a34a';

        setTimeout(() => {
          btn.innerHTML = `
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
            Use My GPS Location`;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      },
      (err) => {
        alert('Could not get your location. Please pin it on the map manually.');
        btn.innerHTML = `
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
          Use My GPS Location`;
        btn.classList.remove('locating');
        btn.disabled = false;
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}
function initNav() {
  const navHeader   = document.getElementById('navHeader');
  const hamburger   = document.getElementById('navHamburger');
  const navLinks    = document.getElementById('navLinks');
  const navLinkEls  = navLinks ? navLinks.querySelectorAll('.nav-link') : [];

  // 1. Transparent → solid on scroll
  function handleScroll() {
    const scrolled = window.scrollY > 40;
    navHeader.classList.toggle('scrolled', scrolled);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // run once on load

  // 2. Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close drawer when a link is tapped on mobile
    navLinks.addEventListener('click', (e) => {
      if (e.target.classList.contains('nav-link')) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Active nav link — highlight based on data-cat, sync with category chips
  navLinkEls.forEach(link => {
    link.addEventListener('click', (e) => {
      const cat = link.dataset.cat;
      if (!cat) return; // "Menu" link with no data-cat just scrolls

      // Mirror the chip selection
      el.chips.forEach(c => c.classList.remove('active'));
      const matchingChip = [...el.chips].find(c => c.dataset.cat === cat);
      if (matchingChip) matchingChip.classList.add('active');

      activeCat = cat;
      renderCatalog();

      // Update active state on nav links
      navLinkEls.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // 4. Sync nav active link when chips are clicked
  el.chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.cat;
      navLinkEls.forEach(l => {
        l.classList.toggle('active', l.dataset.cat === cat || (!l.dataset.cat && cat === 'all'));
      });
    });
  });
}
