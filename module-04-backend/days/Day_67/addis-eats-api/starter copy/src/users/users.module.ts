import { Module } from '@nestjs/common';
import { createSeedUsers } from '../../users.seed.js';
import { InMemoryUserRepository } from './in-memory-user.repository.js';
import { USER_REPOSITORY } from './user.repository.js';

@Module({
  providers: [
    {
      provide: USER_REPOSITORY,
      useFactory: async () =>
        new InMemoryUserRepository(await createSeedUsers()),
    },
  ],
  exports: [USER_REPOSITORY],
})
export class UsersModule {}
