import type { UserRole } from '../auth/auth.types.js';

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  roles: UserRole[];
  restaurantId?: number;
  refreshTokenHash: string | null;
};

export type NewUser = Omit<User, 'id'>;

export interface UserRepository {
  findById(id: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<User | undefined>;
  create(user: NewUser): Promise<User | undefined>;
  setRefreshTokenHash(userId: string, hash: string): Promise<boolean>;
  rotateRefreshTokenHash(
    userId: string,
    previousHash: string,
    nextHash: string,
  ): Promise<boolean>;
  clearRefreshTokenHash(userId: string): Promise<boolean>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
