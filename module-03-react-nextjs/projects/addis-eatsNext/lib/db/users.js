import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import path from 'node:path';

const scrypt = promisify(scryptCallback);
const dataDirectory = path.resolve(/*turbopackIgnore: true*/
  process.env.ADDIS_EATS_DATA_DIR || path.join(process.cwd(), '.addis-eats')
);
const usersFile = path.join(dataDirectory, 'users.json');
const writeQueueKey = Symbol.for('addis-eats.users.write-queue');
const HASH_BYTES = 64;

async function readUsers() {
  await mkdir(dataDirectory, { recursive: true });
  try {
    const users = JSON.parse(await readFile(usersFile, 'utf8'));
    if (!Array.isArray(users)) throw new TypeError('The account store must contain a JSON array.');
    return users;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return [];
  }
}

async function writeUsers(users) {
  const temporaryFile = path.join(dataDirectory, `users.${process.pid}.${randomUUID()}.tmp`);
  try {
    await writeFile(temporaryFile, JSON.stringify(users, null, 2), 'utf8');
    await rename(temporaryFile, usersFile);
  } catch (error) {
    await unlink(temporaryFile).catch(() => {});
    throw error;
  }
}

function withWriteLock(operation) {
  const previous = globalThis[writeQueueKey] ?? Promise.resolve();
  const current = previous.then(operation);
  globalThis[writeQueueKey] = current.then(() => undefined, () => undefined);
  return current;
}

export async function verifyRegisteredCustomer(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = (await readUsers()).find((entry) => entry.email === normalizedEmail);
  if (!user) return null;

  const [salt, savedHash] = user.passwordHash.split(':');
  if (!salt || !savedHash) return null;
  const candidate = await scrypt(password, salt, HASH_BYTES);
  const expected = Buffer.from(savedHash, 'hex');
  if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) return null;

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function registerCustomer({ name, email, password }) {
  return withWriteLock(async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = await readUsers();
    if (users.some((user) => user.email === normalizedEmail)) {
      return { error: 'An account with this email already exists. Sign in instead.' };
    }

    const salt = randomBytes(16).toString('hex');
    const passwordHash = (await scrypt(password, salt, HASH_BYTES)).toString('hex');
    const user = {
      id: `usr_${randomUUID()}`,
      name: name.trim(),
      email: normalizedEmail,
      role: 'customer',
      passwordHash: `${salt}:${passwordHash}`,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    await writeUsers(users);

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  });
}
