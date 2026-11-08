'use client';

import { useSyncExternalStore, useMemo, useCallback } from 'react';

const KEY = 'addis_cart';
const EVENT = 'addis-cart-change';

function subscribe(callback) {
  window.addEventListener('storage', callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(EVENT, callback);
  };
}

const getSnapshot = () => localStorage.getItem(KEY) ?? '[]';
const getServerSnapshot = () => '[]';

function parse(json) {
  try {
    const data = JSON.parse(json);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function write(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(EVENT));
}

function read() {
  return parse(localStorage.getItem(KEY) ?? '[]');
}

export function useCart() {
  const json = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => parse(json), [json]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const addItem = useCallback((item) => {
    const current = read();
    const existing = current.find((i) => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      current.push({ id: item.id, name: item.name, price: Number(item.price), qty: 1 });
    }
    write(current);
  }, []);

  const setQty = useCallback((id, qty) => {
    const next = read()
      .map((i) => (i.id === id ? { ...i, qty } : i))
      .filter((i) => i.qty > 0);
    write(next);
  }, []);

  const removeItem = useCallback((id) => {
    write(read().filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => write([]), []);

  return { items, count, total, addItem, setQty, removeItem, clear };
}