import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { MailerService, MailMessage } from './mailer.js';

function safeFileName(key: string): string {
  return key.replace(/[^a-zA-Z0-9_-]/g, '-');
}

export function maskEmailAddress(email: string): string {
  const [local, domain = ''] = email.split('@');
  if (!local || !domain) {
    return '[masked]';
  }
  return `${local.slice(0, 1)}***@${domain}`;
}

export class ConsoleMailerService implements MailerService {
  async send(message: MailMessage): Promise<void> {
    const directory = join(process.cwd(), 'tmp', 'mail');
    await mkdir(directory, { recursive: true });
    const baseName = safeFileName(message.idempotencyKey);
    await Promise.all([
      writeFile(join(directory, `${baseName}.html`), message.html, 'utf8'),
      writeFile(join(directory, `${baseName}.txt`), message.text, 'utf8'),
      writeFile(
        join(directory, `${baseName}.json`),
        JSON.stringify(
          {
            to: maskEmailAddress(message.to),
            subject: message.subject,
            idempotencyKey: message.idempotencyKey,
          },
          null,
          2,
        ),
        'utf8',
      ),
    ]);
  }
}
