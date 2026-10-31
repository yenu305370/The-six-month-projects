// Data-access module: the only place that touches the entity storage keys.
import { KEYS, readList, writeStorage, removeStorage, hasRaw, getCorruptKeys } from './storage';
import { buildSeed } from './seed';
import { ACTIVE } from './booking';

let initialized = false;
const ENTITY_KEYS = ['users', 'cars', 'bookings', 'reviews', 'disputes', 'announcements'];
let seedSnapshot;

function readEntity(key) {
  return seedSnapshot ? seedSnapshot[key] : readList(KEYS[key]);
}

export function withSeedSnapshot(snapshot, selector) {
  const previous = seedSnapshot;
  seedSnapshot = snapshot;
  try {
    return selector();
  } finally {
    seedSnapshot = previous;
  }
}

function refreshSeedCars(cars, seedCars) {
  const seedById = new Map(seedCars.map((car) => [car.id, car]));
  let changed = false;
  const refreshed = cars.map((car) => {
    const latest = seedById.get(car.id);
    if (!latest) return car;

    if (latest.category === 'Luxury') {
      const next = {
        ...car,
        make: latest.make,
        model: latest.model,
        year: latest.year,
        neighbourhood: latest.neighbourhood,
        pricePerDay: latest.pricePerDay,
        description: latest.description,
        category: latest.category,
        photos: latest.photos,
        sidePhotos: latest.sidePhotos,
        interiorPhotos: latest.interiorPhotos,
      };
      if (JSON.stringify(next) === JSON.stringify(car)) return car;
      changed = true;
      return next;
    }

    if (car.make === latest.make && car.model === latest.model && car.year >= latest.year) return car;
    changed = true;
    return { ...car, year: Math.max(car.year, latest.year), model: car.model === 'Vitz' ? latest.model : car.model };
  });
  const existingIds = new Set(refreshed.map((car) => car.id));
  seedCars.forEach((car) => {
    if (!existingIds.has(car.id)) {
      refreshed.push(car);
      changed = true;
    }
  });
  return { cars: refreshed, changed };
}

export const getHealth = () => getCorruptKeys();

/** Seed once when keys are absent. Never overwrites existing data. */
export function initializeSeedData() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  const seed = buildSeed();
  ENTITY_KEYS.forEach((key) => { if (!hasRaw(KEYS[key]) || readList(KEYS[key]).length === 0) writeStorage(KEYS[key], seed[key]); });
  const refreshed = refreshSeedCars(readList(KEYS.cars), seed.cars);
  if (refreshed.changed) writeStorage(KEYS.cars, refreshed.cars);
}
/** Reset local saved data and restore the original seeds. */
export function resetSeedData() {
  ENTITY_KEYS.forEach((key) => removeStorage(KEYS[key]));
  removeStorage(KEYS.session, 'sessionStorage');
  removeStorage(KEYS.draft, 'sessionStorage');
  initialized = false;
  initializeSeedData();
}

export const getUsers = () => readEntity('users');
export const getCars = () => readEntity('cars');
export const getBookings = () => readEntity('bookings');
export const getReviews = () => readEntity('reviews');
export const getDisputes = () => readEntity('disputes');
export const getAnnouncements = () => readEntity('announcements');
export const getUser = (id) => getUsers().find((u) => u.id === id) || null;
export const getCar = (id) => getCars().find((c) => c.id === id) || null;
export const getBooking = (id) => getBookings().find((b) => b.id === id) || null;
export const getDispute = (id) => getDisputes().find((d) => d.id === id) || null;

function upsert(key, list, rec) {
  const i = list.findIndex((r) => r.id === rec.id);
  const next = i >= 0 ? list.map((r, j) => (j === i ? rec : r)) : [...list, rec];
  return writeStorage(key, next);
}
export const saveUser = (u) => upsert(KEYS.users, getUsers(), u);
export const saveCar = (c) => upsert(KEYS.cars, getCars(), c);
export const saveBooking = (b) => upsert(KEYS.bookings, getBookings(), b);
export const saveReview = (r) => upsert(KEYS.reviews, getReviews(), r);
export const saveDispute = (d) => upsert(KEYS.disputes, getDisputes(), d);
export const saveAnnouncement = (a) => upsert(KEYS.announcements, getAnnouncements(), a);

/** Only approved cars whose owner is not suspended appear publicly. */
export function isPubliclyVisible(car, users = getUsers()) {
  if (!car || car.status !== 'approved') return false;
  const owner = users.find((u) => u.id === car.ownerId);
  return !!owner && owner.status !== 'suspended';
}
export const activeBookingsForCar = (carId, bookings = getBookings()) => bookings.filter((b) => b.carId === carId && ACTIVE.includes(b.status));
export function ratingFor(carId, reviews = getReviews()) {
  const r = reviews.filter((x) => x.carId === carId);
  return r.length ? { avg: r.reduce((s, x) => s + x.rating, 0) / r.length, count: r.length } : null;
}
