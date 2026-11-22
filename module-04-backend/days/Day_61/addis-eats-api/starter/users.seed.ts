import * as argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import type { UserRole } from './src/auth/auth.types.js';
import type { User } from './src/users/user.repository.js';

const profiles: Array<{ id: string; email: string; roles: UserRole[] }> = [
  { id: 'seed-customer-1', email: 'mimi@example.test', roles: ['customer'] },
  { id: 'seed-customer-2', email: 'abel@example.test', roles: ['customer'] },
  { id: 'seed-staff-1', email: 'staff@example.test', roles: ['staff'] },
];

export async function createSeedUsers(): Promise<User[]> {
  return Promise.all(
    profiles.map(async (profile) => ({
      ...profile,
      passwordHash: await argon2.hash(
        randomBytes(32).toString('base64url'),
        { type: argon2.argon2id },
      ),
      refreshTokenHash: null,
    })),
  );
}
