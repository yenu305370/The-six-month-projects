import 'dotenv/config';
import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../dist/src/app.module.js';
import { configureApp } from '../dist/src/configure-app.js';
import { createSwaggerDocument } from '../dist/swagger.setup.js';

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
