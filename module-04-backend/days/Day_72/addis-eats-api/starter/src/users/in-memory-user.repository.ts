import { randomUUID } from 'node:crypto';
import type {
  NewUser,
  User,
  UserRepository,
} from './user.repository.js';

function copyUser(user: User): User {
  return { ...user, roles: [...user.roles] };
}

export class InMemoryUserRepository implements UserRepository {
  private readonly usersById = new Map<string, User>();
  private readonly userIdByEmail = new Map<string, string>();

  constructor(seedUsers: User[]) {
    for (const user of seedUsers) {
      this.usersById.set(user.id, copyUser(user));
      this.userIdByEmail.set(user.email, user.id);
    }
  }

  async findById(id: string): Promise<User | undefined> {
    const user = this.usersById.get(id);
    return user === undefined ? undefined : copyUser(user);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const id = this.userIdByEmail.get(email);
    return id === undefined ? undefined : this.findById(id);
  }

  async create(user: NewUser): Promise<User | undefined> {
    if (this.userIdByEmail.has(user.email)) {
      return undefined;
    }

    const created: User = { ...user, id: randomUUID() };
    this.usersById.set(created.id, copyUser(created));
    this.userIdByEmail.set(created.email, created.id);
    return copyUser(created);
  }

  async setRefreshTokenHash(userId: string, hash: string): Promise<boolean> {
    const user = this.usersById.get(userId);
    if (!user) {
      return false;
    }

    user.refreshTokenHash = hash;
    return true;
  }

  async rotateRefreshTokenHash(
    userId: string,
    previousHash: string,
    nextHash: string,
  ): Promise<boolean> {
    const user = this.usersById.get(userId);
    if (!user || user.refreshTokenHash !== previousHash) {
      return false;
    }

    user.refreshTokenHash = nextHash;
    return true;
  }

  async clearRefreshTokenHash(userId: string): Promise<boolean> {
    const user = this.usersById.get(userId);
    if (!user) {
      return false;
    }
    user.refreshTokenHash = null;
    return true;
  }
}
