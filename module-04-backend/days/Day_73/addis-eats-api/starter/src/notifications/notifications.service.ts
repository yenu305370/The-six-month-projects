import { Inject, Injectable } from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PinoLogger } from 'nestjs-pino';
import { formatEtb } from '../common/format-etb.js';
import { seedRestaurants } from '../dishes/restaurants.seed.js';
import type { Order } from '../orders/order.types.js';
import type { OrderStatusChangedEvent } from '../../events.js';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../users/user.repository.js';
import {
  MAILER_SERVICE,
  type MailMessage,
  type MailerService,
} from '../../mail/mailer.js';

function maskEmail(email: string): string {
  const [local, domain = ''] = email.split('@');
  if (!local || !domain) {
    return '[masked]';
  }
  return `${local.slice(0, 1)}***@${domain}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    @Inject(MAILER_SERVICE)
    private readonly mailer: MailerService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(NotificationsService.name);
  }

  async createOrderConfirmation(order: Order): Promise<MailMessage> {
    const idempotencyKey = `order-confirmed-${order.id}`;
    const owner = await this.users.findById(order.customerId);
    if (!owner) {
      throw new Error('Order owner is unavailable');
    }

    const restaurant =
      seedRestaurants.find((item) => item.id === order.restaurantId) ??
      ({ id: order.restaurantId ?? 0, name: 'Addis Eats' } as const);
    const total = formatEtb(order.totalSantim);
    const appUrl = (process.env.APP_URL ?? 'http://localhost:3000').replace(
      /\/$/,
      '',
    );
    const orderUrl = `${appUrl}/orders/${order.id}`;
    const lines = order.lines?.map(
      (line) =>
        `${line.quantity} x ${line.dish.name} (${formatEtb(line.totalSantim)})`,
    ) ?? [`${order.dish.name} (${total})`];

    const replacements: Record<string, string> = {
      restaurant: restaurant.name,
      orderId: String(order.id),
      customer: order.name,
      status: order.status,
      area: order.area,
      paymentMethod: order.paymentMethod ?? 'cash',
      total,
      orderUrl,
      linesHtml: lines.map((line) => `<li>${escapeHtml(line)}</li>`).join(''),
      linesText: lines.map((line) => `- ${line}`).join('\n'),
    };

    const templateDirectory = join(process.cwd(), 'templates');
    const [htmlTemplate, textTemplate, header, footer] = await Promise.all([
      readFile(join(templateDirectory, 'order-confirmed.html'), 'utf8'),
      readFile(join(templateDirectory, 'order-confirmed.txt'), 'utf8'),
      readFile(join(templateDirectory, 'partials', 'header.html'), 'utf8'),
      readFile(join(templateDirectory, 'partials', 'footer.html'), 'utf8'),
    ]);

    const replace = (
      template: string,
      values: Record<string, string>,
    ): string =>
      Object.entries(values).reduce(
        (rendered, [key, value]) => rendered.replaceAll(`{{${key}}}`, value),
        template,
      );

    const htmlReplacements = {
      ...replacements,
      restaurant: escapeHtml(replacements.restaurant),
      customer: escapeHtml(replacements.customer),
      status: escapeHtml(replacements.status),
      area: escapeHtml(replacements.area),
      paymentMethod: escapeHtml(replacements.paymentMethod),
    };
    let html = replace(htmlTemplate, htmlReplacements);
    html = html.replace('{{header}}', header).replace('{{footer}}', footer);
    html = replace(html, htmlReplacements);
    const text = replace(textTemplate, replacements);

    return {
      to: owner.email,
      subject: `${restaurant.name}: order #${order.id} confirmed — ${total}`,
      html,
      text,
      idempotencyKey,
    };
  }

  async createOrderStatusUpdate(
    event: OrderStatusChangedEvent,
  ): Promise<MailMessage> {
    const owner = await this.users.findById(event.customerId);
    if (!owner) {
      throw new Error('Order owner is unavailable');
    }

    const status = escapeHtml(event.status);
    const previousStatus = escapeHtml(event.previousStatus);
    const subject = `Order #${event.orderId} is now ${event.status}`;
    return {
      to: owner.email,
      subject,
      html: `<p>Order #${event.orderId} changed from ${previousStatus} to ${status}.</p>`,
      text: `Order #${event.orderId} changed from ${event.previousStatus} to ${event.status}.`,
      idempotencyKey: `order-status-${event.orderId}-${event.status}`,
    };
  }

  async deliver(message: MailMessage): Promise<void> {
    await this.mailer.send(message);
    this.logger.info(
      {
        idempotencyKey: message.idempotencyKey,
        recipient: maskEmail(message.to),
      },
      'Notification email delivered',
    );
  }
}
