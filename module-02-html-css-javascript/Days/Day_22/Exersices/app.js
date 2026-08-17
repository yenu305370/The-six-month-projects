// Step 1: State & DOM References
const state = {
  rates: {},
  watchlist: [],
  base: 'ETB'
};

const dom = {
  status: document.getElementById('status'),
  convertForm: document.getElementById('convert-form'),
  amountInput: document.getElementById('amount'),
  currencySelect: document.getElementById('currency-select'),
  result: document.getElementById('result'),
  addWatchlistBtn: document.getElementById('add-watchlist-btn'),
  watchlist: document.getElementById('watchlist')
};

const STORAGE_KEY = 'fx_watchlist_data';

// Step 2 & 3: Render Dropdown and Fetch Live Rates
function renderSelect() {
  const currencies = Object.keys(state.rates);
  dom.currencySelect.innerHTML = currencies
    .map(curr => `<option value="${curr}">${curr}</option>`)
    .join('');
}

async function loadRates() {
  dom.status.textContent = 'Loading live exchange rates...';

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/ETB');
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

    const data = await res.json();
    if (data.result !== 'success') throw new Error('API returned invalid payload');

    state.rates = data.rates;
    dom.status.textContent = '';
    renderSelect();
  } catch (err) {
    dom.status.textContent = `Failed to load exchange rates: ${err.message}`;
  }
}

// Step 4: Convert Form Handler
dom.convertForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const rawAmount = dom.amountInput.value.trim();
  const amount = Number(rawAmount);
  const targetCurrency = dom.currencySelect.value;

  if (isNaN(amount) || amount <= 0) {
    dom.result.textContent = 'Please enter a valid amount greater than 0.';
    return;
  }

  const rate = state.rates[targetCurrency];
  if (!rate) {
    dom.result.textContent = 'Rate unavailable for the selected currency.';
    return;
  }

  const converted = (amount * rate).toFixed(4);
  dom.result.textContent = `${amount} ETB = ${converted} ${targetCurrency} (Rate: ${rate})`;
});

// Step 5: Watchlist Management & Delegation
function renderWatchlist() {
  dom.watchlist.innerHTML = state.watchlist
    .map(currency => {
      const rate = state.rates[currency] !== undefined ? state.rates[currency] : 'N/A';
      return `
        <li>
          <span><strong>${currency}</strong>: 1 ETB = ${rate}</span>
          <button data-c="${currency}" class="remove-btn" type="button">Remove</button>
        </li>
      `;
    })
    .join('');
}

dom.addWatchlistBtn.addEventListener('click', () => {
  const selected = dom.currencySelect.value;
  if (!selected) return;

  if (state.watchlist.includes(selected)) {
    alert(`${selected} is already in your watchlist.`);
    return;
  }

  state.watchlist.push(selected);
  save();
  renderWatchlist();
});

dom.watchlist.addEventListener('click', (e) => {
  const currencyToRemove = e.target.dataset.c;
  if (!currencyToRemove) return;

  state.watchlist = state.watchlist.filter(c => c !== currencyToRemove);
  save();
  renderWatchlist();
});

// Step 6: LocalStorage Persistence & Initialization
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.watchlist));
  } catch (e) {
    console.error('LocalStorage write failed:', e);
  }
}

function load() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    state.watchlist = data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('LocalStorage read failed:', e);
    state.watchlist = [];
  }
}

async function init() {
  load();
  await loadRates();
  renderWatchlist();
}

init();