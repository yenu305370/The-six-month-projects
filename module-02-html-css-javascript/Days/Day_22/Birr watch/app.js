// ==========================================
// 1. STATE & STORAGE
// ==========================================
const STORAGE_KEY = "birr_watch_data";

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.warn("Could not parse localStorage:", err);
    return {};
  }
}

const saved = loadSavedState();

const state = {
  rates: {},
  watchlist: Array.isArray(saved.watchlist) ? saved.watchlist : ["USD", "EUR", "KES"],
  currency: saved.currency || "USD",
  amountInput: "",
  conversionResult: null,
  isLoading: true,
  error: null,
  inputError: null
};

function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      watchlist: state.watchlist,
      currency: state.currency
    }));
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
  }
}

// ==========================================
// 2. RENDER PIPELINE
// ==========================================
function render() {
  renderStatus();
  renderCurrencyDropdown();
  renderConversionResult();
  renderInputError();
  renderWatchlist();
}

function renderStatus() {
  const container = document.querySelector("#status-container");
  if (state.isLoading) {
    container.innerHTML = `<div class="status-msg status-loading">⏳ Fetching live ETB exchange rates...</div>`;
  } else if (state.error) {
    container.innerHTML = `<div class="status-msg status-error">⚠️ ${state.error}</div>`;
  } else {
    container.innerHTML = "";
  }
}

function renderCurrencyDropdown() {
  const select = document.querySelector("#currency");
  const currencyKeys = Object.keys(state.rates);

  if (currencyKeys.length === 0) {
    select.innerHTML = `<option value="">No rates available</option>`;
    select.disabled = true;
    return;
  }

  select.disabled = false;
  select.innerHTML = currencyKeys
    .sort()
    .map(curr => `<option value="${curr}" ${curr === state.currency ? "selected" : ""}>${curr}</option>`)
    .join("");
}

function renderInputError() {
  const errorEl = document.querySelector("#amount-error");
  errorEl.textContent = state.inputError || "";
}

function renderConversionResult() {
  const resultBox = document.querySelector("#conversion-result");
  if (!state.conversionResult) {
    resultBox.innerHTML = "";
    return;
  }

  const { amount, currency, convertedValue, rate } = state.conversionResult;
  resultBox.innerHTML = `
    <div class="result-box">
      <p class="subtitle">${amount.toLocaleString()} ETB =</p>
      <div class="result-value">${convertedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} ${currency}</div>
      <p class="subtitle" style="margin-top: 0.25rem;">Rate: 1 ETB = ${rate} ${currency}</p>
    </div>
  `;
}

function renderWatchlist() {
  const container = document.querySelector("#watchlist-container");

  if (state.watchlist.length === 0) {
    container.innerHTML = `<p class="empty-state">No currencies in your watchlist yet.</p>`;
    return;
  }

  container.innerHTML = state.watchlist
    .map(curr => {
      const rate = state.rates[curr];
      const displayRate = rate ? `1 ETB = ${rate.toFixed(4)} ${curr}` : "Rate unavailable";

      return `
        <div class="watchlist-item">
          <div>
            <strong>${curr}</strong>
            <span class="subtitle" style="margin-left: 0.5rem;">${displayRate}</span>
          </div>
          <button class="btn-danger-sm" data-action="remove-watch" data-currency="${curr}">Remove</button>
        </div>
      `;
    })
    .join("");
}

// ==========================================
// 3. API & DATA FETCHING
// ==========================================
async function fetchLiveRates() {
  state.isLoading = true;
  state.error = null;
  render();

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/ETB");
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    const data = await res.json();
    if (data.result !== "success" || !data.rates) {
      throw new Error("Invalid response structure from exchange rate service.");
    }

    state.rates = data.rates;

    if (!state.rates[state.currency]) {
      state.currency = Object.keys(data.rates)[0] || "USD";
    }
  } catch (err) {
    state.error = "Failed to load exchange rates. Check your internet connection and try reloading.";
    console.error(err);
  } finally {
    state.isLoading = false;
    render();
  }
}

// ==========================================
// 4. EVENT LISTENERS
// ==========================================
const form = document.querySelector("#convert-form");
const amountInput = document.querySelector("#amount");
const currencySelect = document.querySelector("#currency");
const btnAddWatch = document.querySelector("#btn-add-watchlist");
const watchlistContainer = document.querySelector("#watchlist-container");

// Change dropdown target
currencySelect.addEventListener("change", (e) => {
  state.currency = e.target.value;
  state.conversionResult = null;
  persistState();
  render();
});

// Conversion submit & validation
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const rawValue = amountInput.value.trim();
  const numValue = Number(rawValue);

  if (!rawValue || isNaN(numValue) || numValue <= 0) {
    state.inputError = "Enter a valid number greater than 0.";
    state.conversionResult = null;
    render();
    return;
  }

  state.inputError = null;
  const rate = state.rates[state.currency];

  if (!rate) {
    state.error = `Rate unavailable for ${state.currency}`;
    state.conversionResult = null;
  } else {
    state.conversionResult = {
      amount: numValue,
      currency: state.currency,
      rate: rate,
      convertedValue: numValue * rate
    };
  }

  render();
});

// Add to Watchlist
btnAddWatch.addEventListener("click", () => {
  if (!state.currency) return;

  if (!state.watchlist.includes(state.currency)) {
    state.watchlist.push(state.currency);
    persistState();
    render();
  }
});

// Remove from Watchlist
watchlistContainer.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action='remove-watch']");
  if (!button) return;

  const targetCurrency = button.getAttribute("data-currency");
  state.watchlist = state.watchlist.filter(c => c !== targetCurrency);
  persistState();
  render();
});

// ==========================================
// 5. INITIALIZE
// ==========================================
render();
fetchLiveRates();