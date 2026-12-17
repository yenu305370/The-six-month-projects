import * as argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import type { UserRole } from './src/auth/auth.types.js';
import type { User } from './src/users/user.repository.js';

const profiles: Array<{
  id: string;
  email: string;
  roles: UserRole[];
  restaurantId?: number;
}> = [
  { id: 'seed-customer-1', email: 'almaz@example.test', roles: ['customer'] },
  { id: 'seed-customer-2', email: 'dawit@example.test', roles: ['customer'] },
  {
    id: 'seed-restaurant-1',
    email: 'restaurant@example.test',
    roles: ['restaurant'],
    restaurantId: 1,
  },
  {
    id: 'seed-restaurant-2',
    email: 'restaurant2@example.test',
    roles: ['restaurant'],
    restaurantId: 2,
  },
  { id: 'seed-courier-1', email: 'courier@example.test', roles: ['courier'] },
  { id: 'seed-staff-1', email: 'staff@example.test', roles: ['staff'] },
];

export async function createSeedUsers(): Promise<User[]> {
  const password =
    process.env.SEED_USER_PASSWORD ?? randomBytes(32).toString('base64url');
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  return Promise.all(
    profiles.map((profile) => ({
      ...profile,
      passwordHash,
      refreshTokenHash: null,
    })),
  );
}
