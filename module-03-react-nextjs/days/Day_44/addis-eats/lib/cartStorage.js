export const CART_KEY = 'addis_cart';
export const CART_EVENT = 'addis-cart-change';
const LEGACY_KEYS = ['addis_eats_cart'];

function parsePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const numeric = Number(value.replace(/[^\d.-]/g, ''));
    return Number.isFinite(numeric) ? numeric : 0;
  }

  return 0;
}

function normalizeItem(item) {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const qty = Number(item.qty ?? item.quantity ?? 1);
  const price = parsePrice(item.price ?? item.amount ?? 0);
  const id = item.id ?? null;

  if (!id || !Number.isFinite(price) || qty <= 0) {
    return null;
  }

  return {
    id,
    name: item.name || 'Menu item',
    price,
    qty,
  };
}

export function readCart() {
  if (typeof window === 'undefined') {
    return [];
  }

  const merged = new Map();

  for (const key of [CART_KEY, ...LEGACY_KEYS]) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;

      const items = JSON.parse(raw);
      if (!Array.isArray(items)) continue;

      for (const item of items) {
        const normalized = normalizeItem(item);
        if (!normalized) continue;

        const existing = merged.get(normalized.id);
        if (existing) {
          existing.qty += normalized.qty;
          existing.price = normalized.price || existing.price;
        } else {
          merged.set(normalized.id, { ...normalized });
        }
      }
    } catch {
      // Ignore malformed cart payloads and continue with the valid data
    }
  }

  return [...merged.values()];
}

export function writeCart(items) {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized = items
    .map((item) => normalizeItem(item))
    .filter(Boolean)
    .map(({ id, name, price, qty }) => ({ id, name, price, qty }));

  window.localStorage.setItem(CART_KEY, JSON.stringify(normalized));
  window.localStorage.removeItem('addis_eats_cart');
  window.dispatchEvent(new Event(CART_EVENT));
}

export function getCartCount() {
  return readCart().reduce((sum, item) => sum + item.qty, 0);
}
