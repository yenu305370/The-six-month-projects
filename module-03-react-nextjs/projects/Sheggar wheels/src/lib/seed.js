import { addDays, todayISO } from './format';
import { computeQuote } from './booking';

export const NEIGHBOURHOODS = {
  Bole: [8.9955, 38.7886], Kazanchis: [9.0189, 38.7679], 'Bole Atlas': [8.9976, 38.7744],
  Piassa: [9.0348, 38.7469], CMC: [9.0211, 38.8352], Sarbet: [8.989, 38.7233],
  'Old Airport': [8.9806, 38.7578], Megenagna: [9.0196, 38.8021], Mexico: [9.01, 38.7449], Gerji: [9.0017, 38.818],
};

const localPhoto = (carNumber, variant) => {
  const imageNumber = ((carNumber * 2 + (variant === 'b' ? 1 : 0) - 2) % 22) + 1;
  return `/cars/car-${String(imageNumber).padStart(2, '0')}.jpg`;
};

export const PHOTO_CHOICES = Array.from({ length: 24 }, (_, i) => ({ id: `c${i + 1}`, a: localPhoto(i + 1, 'a'), b: localPhoto(i + 1, 'b') }));
export const INTERIOR_PHOTOS = ['/cars/interior-01.jpg', '/cars/interior-02.jpg'];

const stamp = (off) => new Date(Date.now() + off * 86400000).toISOString();

export function buildSeed() {
  const t = todayISO();
  const users = [
    ['u_admin', 'Admin', 'admin@sheggar.test', ['admin'], 'active'],
    ['u_hana', 'Hana Tesfaye', 'hana@sheggar.test', ['renter', 'owner'], 'active'],
    ['u_dawit', 'Dawit Bekele', 'dawit@sheggar.test', ['renter', 'owner'], 'active'],
    ['u_biruk', 'Biruk Assefa', 'biruk@sheggar.test', ['renter', 'owner'], 'active'],
    ['u_selam', 'Selam Alemu', 'selam@sheggar.test', ['renter'], 'active'],
    ['u_yonas', 'Yonas Girma', 'yonas@sheggar.test', ['renter'], 'active'],
    ['u_mekdes', 'Mekdes Haile', 'mekdes@sheggar.test', ['renter'], 'suspended'],
  ].map(([id, name, email, roles, status], i) => ({ id, name, email, phone: `+2519110000${10 + i}`, roles, status, createdAt: stamp(-200 + i) }));

  const C = (id, ownerId, make, model, year, transmission, seats, neighbourhood, pricePerDay, status, desc, unavailable = [], photoN, off) => ({
    id, ownerId, make, model, year, transmission, seats, city: 'Addis Ababa', neighbourhood,
    latitude: NEIGHBOURHOODS[neighbourhood][0], longitude: NEIGHBOURHOODS[neighbourhood][1], pricePerDay,
    photos: [localPhoto(photoN, 'a'), localPhoto(photoN, 'b')], sidePhotos: ['/cars/car-03.jpg', '/cars/car-04.jpg'], interiorPhotos: INTERIOR_PHOTOS,
    description: desc, status,
    unavailableDates: unavailable, approvedAt: status === 'approved' || status === 'inactive' ? stamp(off + 1) : null, createdAt: stamp(off),
  });
  const cars = [
    C('car_1', 'u_hana', 'Toyota', 'Corolla', 2024, 'Automatic', 5, 'Bole', 2800, 'approved', 'Clean, fuel-efficient family sedan with air conditioning and Bluetooth. Ideal for airport pickups and weekend trips.', [addDays(t, 20), addDays(t, 21)], 1, -120),
    C('car_2', 'u_hana', 'Hyundai', 'i10', 2024, 'Manual', 4, 'Kazanchis', 1900, 'approved', 'Compact city car that is easy to park around Kazanchis and Piassa. Great mileage.', [], 2, -100),
    C('car_3', 'u_hana', 'Toyota', 'Land Cruiser Prado', 2023, 'Automatic', 7, 'Bole Atlas', 7500, 'approved', 'Seven-seat 4x4 for long trips out of the city. Roof rails, spare tyre and recovery kit included.', [], 3, -90),
    C('car_4', 'u_hana', 'Honda', 'Fit', 2023, 'Automatic', 5, 'Bole', 2400, 'pending', 'Roomy hatchback with flexible seating. Awaiting admin approval.', [], 4, -3),
    C('car_5', 'u_dawit', 'Toyota', 'Hilux', 2024, 'Manual', 5, 'CMC', 5200, 'approved', 'Double-cab pickup for construction jobs and rough roads. Diesel.', [addDays(t, 30)], 5, -80),
    C('car_6', 'u_dawit', 'Volkswagen', 'Golf', 2023, 'Automatic', 5, 'Sarbet', 3100, 'approved', 'Smooth and quiet hatchback with good boot space.', [], 6, -70),
    C('car_7', 'u_dawit', 'Nissan', 'Qashqai', 2024, 'Automatic', 5, 'Old Airport', 4200, 'approved', 'Comfortable crossover with reversing camera and cruise control.', [], 7, -60),
    C('car_8', 'u_biruk', 'Kia', 'Picanto', 2023, 'Manual', 4, 'Megenagna', 1800, 'approved', 'Budget-friendly runabout, perfect for a day of errands.', [], 8, -55),
    C('car_9', 'u_biruk', 'Toyota', 'Hiace', 2024, 'Manual', 12, 'Mexico', 6800, 'rejected', 'Twelve-seat minibus. Rejected: photos did not match the vehicle.', [], 9, -40),
    C('car_10', 'u_biruk', 'Mazda', 'CX-5', 2025, 'Automatic', 5, 'Bole', 4900, 'inactive', 'Premium crossover, currently deactivated by the owner.', [], 10, -35),
    C('car_11', 'u_biruk', 'Hyundai', 'Tucson', 2024, 'Automatic', 5, 'Gerji', 4500, 'pending', 'Modern SUV with panoramic roof. Awaiting admin approval.', [], 11, -2),
    C('car_12', 'u_hana', 'Toyota', 'RAV4', 2024, 'Automatic', 5, 'Bole', 5600, 'approved', 'Comfortable compact SUV with generous luggage space for airport trips and weekend drives.', [], 12, -28),
    C('car_13', 'u_dawit', 'Suzuki', 'Swift', 2024, 'Manual', 5, 'Sarbet', 2200, 'approved', 'Easy-to-park hatchback with economical fuel use for everyday city travel.', [], 13, -26),
    C('car_14', 'u_biruk', 'Nissan', 'Sunny', 2023, 'Automatic', 5, 'Mexico', 2700, 'approved', 'Practical, air-conditioned sedan with a comfortable back seat and roomy boot.', [], 14, -24),
    C('car_15', 'u_hana', 'Honda', 'CR-V', 2024, 'Automatic', 5, 'Bole Atlas', 6400, 'approved', 'Spacious all-wheel-drive SUV suited to family trips and longer drives outside Addis Ababa.', [], 15, -22),
    C('car_16', 'u_dawit', 'Mitsubishi', 'L200', 2024, 'Manual', 5, 'CMC', 5300, 'approved', 'Tough double-cab pickup with useful cargo space for work and travel beyond the city.', [], 16, -20),
    C('car_17', 'u_biruk', 'Renault', 'Duster', 2024, 'Manual', 5, 'Megenagna', 3900, 'approved', 'Versatile crossover with raised ground clearance for city streets and rougher roads.', [], 17, -18),
    C('car_18', 'u_dawit', 'Isuzu', 'D-Max', 2024, 'Manual', 5, 'Old Airport', 6100, 'approved', 'Diesel double-cab pickup with a durable bed for equipment and out-of-town journeys.', [], 18, -16),
    C('car_19', 'u_hana', 'Mercedes-Benz', 'C-Class', 2023, 'Automatic', 5, 'Kazanchis', 8200, 'approved', 'Premium automatic sedan with a quiet cabin, comfortable seating and air conditioning.', [], 19, -14),
    C('car_20', 'u_biruk', 'Toyota', 'Yaris', 2024, 'Automatic', 5, 'Gerji', 2100, 'approved', 'Compact and economical city hatchback that is simple to park and convenient for errands.', [], 20, -12),
    C('car_21', 'u_dawit', 'Mercedes-Benz', 'S-Class', 2024, 'Automatic', 5, 'Bole', 12500, 'approved', 'Luxury flagship sedan with a refined cabin, executive rear seating, advanced technology and chauffeured comfort for special occasions.', [], 21, -10),
    C('car_22', 'u_hana', 'Volkswagen', 'ID.4', 2024, 'Automatic', 5, 'Bole', 7800, 'approved', 'Imported all-electric SUV with a quiet cabin, modern driver displays and everyday family space.', [], 22, -8),
    C('car_23', 'u_biruk', 'Volkswagen', 'ID.6', 2024, 'Automatic', 6, 'Kazanchis', 8900, 'approved', 'Imported all-electric family SUV with three-row seating and a spacious, comfortable interior.', [], 23, -6),
    C('car_24', 'u_hana', 'Volkswagen', 'ID.7', 2025, 'Automatic', 5, 'Bole Atlas', 9500, 'approved', 'Imported all-electric fastback sedan with long-distance comfort and generous cabin room.', [], 24, -4),
    C('car_25', 'u_dawit', 'BMW', '7 Series', 2025, 'Automatic', 5, 'Bole', 14500, 'approved', 'Executive luxury sedan with a quiet ride, premium leather seating, advanced driver assistance and first-class rear comfort.', [], 1, -3),
    C('car_26', 'u_hana', 'Audi', 'A8', 2024, 'Automatic', 5, 'Kazanchis', 13800, 'approved', 'Sophisticated full-size luxury sedan with a spacious cabin, quattro handling and refined business-travel comfort.', [], 2, -2),
    C('car_27', 'u_biruk', 'Range Rover', 'Sport', 2025, 'Automatic', 5, 'Bole Atlas', 16000, 'approved', 'Prestigious luxury SUV combining commanding all-road capability, a sumptuous cabin and effortless performance.', [], 3, -1),
    C('car_28', 'u_dawit', 'Porsche', 'Cayenne', 2024, 'Automatic', 5, 'Old Airport', 15500, 'approved', 'Sporty luxury SUV with powerful automatic performance, premium materials and generous luggage space.', [], 4, 0),
    C('car_29', 'u_hana', 'Lexus', 'LX 600', 2025, 'Automatic', 7, 'Bole', 17200, 'approved', 'Full-size luxury SUV with seven-seat flexibility, all-terrain confidence and an exceptionally quiet premium interior.', [], 5, 0),
    C('car_30', 'u_biruk', 'Bentley', 'Continental GT', 2024, 'Automatic', 4, 'Kazanchis', 21000, 'approved', 'Handcrafted grand touring coupe offering exceptional performance, bespoke comfort and an unmistakable luxury presence.', [], 6, 0),
  ];

  const luxuryPhotos = {
    car_21: ['1618843479313-40f8afb4b4d8', '1563720223185-11003d516935'],
    car_25: ['1555215695-3004980ad54e', '1556189250-72ba954cfc2b'],
    car_26: ['1606664515524-ed2f786a0bd6', '1542282088-72c9c27ed0cd'],
    car_27: ['1606664515524-ed2f786a0bd6', '1519641471654-76ce0107ad1b'],
    car_28: ['1503376780353-7e6692767b70', '1544636331-e26879cd4d9b'],
    car_29: ['1519641471654-76ce0107ad1b', '1533473359331-0135ef1b58bf'],
    car_30: ['1563720223185-11003d516935', '1555215695-3004980ad54e'],
  };

  cars.filter((car) => ['car_3', 'car_19', 'car_21', 'car_25', 'car_26', 'car_27', 'car_28', 'car_29', 'car_30'].includes(car.id)).forEach((car) => {
    car.category = 'Luxury';
    if (luxuryPhotos[car.id]) {
      car.photos = luxuryPhotos[car.id].map((photo) => `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=1200&q=85`);
      car.sidePhotos = [car.photos[1]];
    }
  });

  const payment = { requested: 'held', confirmed: 'held', in_progress: 'held', completed: 'paid', reviewed: 'paid', declined: 'refunded', cancelled: 'refunded', disputed: 'held', resolved: 'paid' };
  const carById = Object.fromEntries(cars.map((c) => [c.id, c]));
  const B = (n, carId, renterId, s, e, status) => {
    const car = carById[carId]; const start = addDays(t, s); const end = addDays(t, e); const q = computeQuote(car.pricePerDay, start, end);
    return { id: `bk_${n}`, carId, renterId, ownerId: car.ownerId, startDate: start, endDate: end, days: q.days, pricePerDay: car.pricePerDay, subtotal: q.subtotal, fee: q.fee, total: q.total,
      paymentStatus: payment[status], paymentRef: `SW-TB-${String(100000 + n * 7919).slice(0, 6)}`, status, createdAt: stamp(s - 4), updatedAt: stamp(Math.min(s, 0)) };
  };
  const bookings = [
    B(1, 'car_1', 'u_selam', -20, -17, 'reviewed'), B(2, 'car_2', 'u_selam', -9, -7, 'completed'), B(3, 'car_5', 'u_selam', 5, 7, 'confirmed'),
    B(4, 'car_7', 'u_selam', 12, 14, 'requested'), B(5, 'car_1', 'u_yonas', -3, -1, 'cancelled'), B(6, 'car_3', 'u_yonas', -1, 2, 'in_progress'),
    B(7, 'car_6', 'u_yonas', 3, 4, 'declined'), B(8, 'car_8', 'u_selam', -6, -4, 'disputed'), B(9, 'car_1', 'u_yonas', 9, 11, 'confirmed'),
    B(10, 'car_5', 'u_yonas', -30, -28, 'resolved'), B(11, 'car_1', 'u_selam', -45, -43, 'reviewed'), B(12, 'car_3', 'u_selam', -70, -68, 'completed'),
    B(13, 'car_2', 'u_yonas', -100, -98, 'completed'), B(14, 'car_6', 'u_selam', -52, -50, 'completed'),
  ];
  const reviews = [
    { id: 'rev_1', bookingId: 'bk_1', carId: 'car_1', renterId: 'u_selam', ownerId: 'u_hana', rating: 5, comment: 'Spotless car and Hana was very flexible with pickup. Would rent again.', ownerReply: 'Thank you Selam, you are welcome any time!', createdAt: stamp(-16) },
    { id: 'rev_2', bookingId: 'bk_11', carId: 'car_1', renterId: 'u_selam', ownerId: 'u_hana', rating: 4, comment: 'Smooth drive, slightly late handover but otherwise great.', ownerReply: '', createdAt: stamp(-42) },
  ];
  const disputes = [
    { id: 'dsp_1', bookingId: 'bk_8', openedBy: 'u_selam', reason: 'Vehicle condition', description: 'The air conditioning was not working during the rental.', status: 'open', resolutionNotes: '', resolvedBy: null, replies: [], createdAt: stamp(-4), resolvedAt: null },
    { id: 'dsp_2', bookingId: 'bk_10', openedBy: 'u_dawit', reason: 'Late return', description: 'The vehicle was returned six hours late.', status: 'resolved', resolutionNotes: 'Late fee agreed between both parties; no further action.', resolvedBy: 'u_admin', replies: [{ by: 'u_yonas', message: 'Traffic on the ring road, sorry.', at: stamp(-27) }], createdAt: stamp(-28), resolvedAt: stamp(-25) },
  ];
  const announcements = [
    { id: 'ann_2', title: 'Holiday weekend availability', message: 'Owners: update your availability before the long weekend.', active: false, createdAt: stamp(-14), createdBy: 'u_admin' },
  ];
  return { users, cars, bookings, reviews, disputes, announcements };
}
