import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET ??= randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET ??= randomBytes(32).toString('hex');

const { NestFactory } = await import('@nestjs/core');
const { AppModule } = await import('../dist/src/app.module.js');
const { configureApp } = await import('../dist/src/configure-app.js');
const { createSwaggerDocument } = await import('../dist/swagger.setup.js');
const app = await NestFactory.create(AppModule, { bufferLogs: true });

try {
  configureApp(app);
  const document = createSwaggerDocument(app);
  await writeFile(
    new URL('../openapi.json', import.meta.url),
    `${JSON.stringify(document, null, 2)}\n`,
  );
} finally {
  await app.close();
}
