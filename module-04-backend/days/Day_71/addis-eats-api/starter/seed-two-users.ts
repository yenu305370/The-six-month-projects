import { createSeedUsers } from './users.seed.js';

export async function seedTwoUsers() {
  const users = await createSeedUsers();
  return {
    customer: users.find((user) => user.roles.includes('customer')),
    staff: users.find((user) => user.roles.includes('staff')),
  };
}
