import { rangeAvailable } from './booking';
import { isPubliclyVisible } from './db';

export const PAGE_SIZE = 6;

export const SORTS = [
  { v: 'newest', l: 'Newest listed' },
  { v: 'price-asc', l: 'Price: low to high' },
  { v: 'price-desc', l: 'Price: high to low' },
  { v: 'popular', l: 'Most booked' },
];

export function readFilters(sp) {
  const g = (k) => sp.get(k) || '';
  return {
    q: g('q'),
    neighbourhood: g('neighbourhood'),
    min: g('min'),
    max: g('max'),
    transmission: g('transmission'),
    seats: g('seats'),
    from: g('from'),
    to: g('to'),
    sort: g('sort') || 'newest',
    page: Math.max(1, Number.parseInt(g('page'), 10) || 1),
  };
}

/** Precomputes booking counts per car in O(M) time */
function buildPopularityMap(bookings) {
  const counts = new Map();
  for (const b of bookings) {
    if (b.status !== 'cancelled' && b.status !== 'declined') {
      counts.set(b.carId, (counts.get(b.carId) || 0) + 1);
    }
  }
  return counts;
}

function matchesQuery(car, q) {
  if (!q) return true;
  const searchTarget = [car.make, car.model, car.description]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return searchTarget.includes(q);
}

function matchesSpecs(car, f, seats, min, max) {
  if (f.neighbourhood && car.neighbourhood !== f.neighbourhood) return false;
  if (f.transmission && car.transmission !== f.transmission) return false;
  if (seats !== null && car.seats < seats) return false;
  if (min !== null && car.pricePerDay < min) return false;
  if (max !== null && car.pricePerDay > max) return false;
  return true;
}

function isDateRangeAvailable(car, bookings, from, to) {
  if (!from) return true;
  if (to < from) return false;
  return rangeAvailable(car, bookings, from, to);
}

function matchesCarFilters(car, criteria, bookings, users) {
  const { f, q, min, max, seats, from, to } = criteria;

  return (
    isPubliclyVisible(car, users) &&
    matchesSpecs(car, f, seats, min, max) &&
    matchesQuery(car, q) &&
    isDateRangeAvailable(car, bookings, from, to)
  );
}

function parseNumberFilter(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
}

function sortCars(list, sortType, bookings) {
  const copy = [...list];
  switch (sortType) {
    case 'price-asc':
      return copy.sort((a, b) => a.pricePerDay - b.pricePerDay);
    case 'price-desc':
      return copy.sort((a, b) => b.pricePerDay - a.pricePerDay);
    case 'popular': {
      const popularityMap = buildPopularityMap(bookings);
      return copy.sort(
        (a, b) => (popularityMap.get(b.id) || 0) - (popularityMap.get(a.id) || 0)
      );
    }
    default:
      return copy.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }
}

export function applyFilters(cars, f, bookings, users) {
  const criteria = {
    f,
    q: f.q.trim().toLowerCase(),
    min: parseNumberFilter(f.min),
    max: parseNumberFilter(f.max),
    seats: parseNumberFilter(f.seats),
    from: f.from || null,
    to: f.to || f.from || null,
  };

  const list = cars.filter((c) => matchesCarFilters(c, criteria, bookings, users));

  return sortCars(list, f.sort, bookings);
}

export function paginate(items, page, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(Math.max(1, page), pages);
  return {
    items: items.slice((p - 1) * size, p * size),
    page: p,
    pages,
    total: items.length,
  };
}