import { io, type Socket } from 'socket.io-client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import {
  DISH_UPDATED_EVENT,
  ORDER_STATUS_CHANGED_EVENT,
} from '../events.js';
import { apiRequest, rawApiRequest, TEST_ACCESS_TOKENS } from './api-request.js';

function waitForEvent<T>(
  socket: Socket,
  event: string,
  timeoutMs = 3000,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, onEvent);
      reject(new Error(`Timed out waiting for ${event}`));
    }, timeoutMs);
    const onEvent = (value: T) => {
      clearTimeout(timer);
      resolve(value);
    };
    socket.once(event, onEvent);
  });
}

function emitWithAck<T>(
  socket: Socket,
  event: string,
  payload: unknown,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Timed out waiting for ${event} acknowledgement`)),
      3000,
    );
    socket.emit(event, payload, (response: T) => {
      clearTimeout(timer);
      resolve(response);
    });
  });
}

describe('Orders WebSocket gateway', () => {
  let app: INestApplication;
  let gatewayUrl: string;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address();
    if (!address || typeof address === 'string') {
      throw new Error('The WebSocket test server did not start');
    }
    gatewayUrl = `http://127.0.0.1:${address.port}/orders`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('closes a connection that has no token', async () => {
    const socket = io(gatewayUrl, {
      autoConnect: false,
      reconnection: false,
      transports: ['websocket'],
    });
    const disconnected = waitForEvent<string>(socket, 'disconnect');
    socket.connect();

    await expect(disconnected).resolves.toBe('io server disconnect');
    socket.close();
  });

  it('denies another customer without revealing whether the order exists', async () => {
    const socket = io(gatewayUrl, {
      auth: { token: TEST_ACCESS_TOKENS.customer },
      reconnection: false,
      transports: ['websocket'],
    });
    await waitForEvent<void>(socket, 'connect');

    const denied = waitForEvent<{ message: string }>(socket, 'exception');
    socket.emit('watchOrder', { orderId: 1002 });
    const deniedResult = await denied;

    const missing = waitForEvent<{ message: string }>(socket, 'exception');
    socket.emit('watchOrder', { orderId: 999999 });
    const missingResult = await missing;

    expect(deniedResult.message).toBe('Order not found or unavailable.');
    expect(deniedResult).toEqual(missingResult);
    socket.close();
  });

  it('delivers a PATCH status change to an authorized watcher immediately', async () => {
    const socket = io(gatewayUrl, {
      auth: { token: TEST_ACCESS_TOKENS.customer },
      reconnection: false,
      transports: ['websocket'],
    });
    await waitForEvent<void>(socket, 'connect');

    await expect(
      emitWithAck<{ orderId: number; watching: boolean }>(socket, 'watchOrder', {
        orderId: 1001,
      }),
    ).resolves.toEqual({ orderId: 1001, watching: true });

    const changed = waitForEvent<{
      orderId: number;
      previousStatus: string;
      status: string;
    }>(socket, ORDER_STATUS_CHANGED_EVENT);
    await apiRequest(app, 'restaurant')
      .patch('/api/v1/orders/1001')
      .send({ status: 'out-for-delivery' })
      .expect(200);

    await expect(changed).resolves.toMatchObject({
      orderId: 1001,
      previousStatus: 'preparing',
      status: 'out-for-delivery',
    });
    socket.close();
  });

  it('sends dish updates only to the owning restaurant room', async () => {
    const events = app.get(EventEmitter2);
    expect(events.listeners(DISH_UPDATED_EVENT)).not.toHaveLength(0);
    const emit = vi.spyOn(events, 'emit');
    const restaurant1 = io(gatewayUrl, {
      auth: { token: TEST_ACCESS_TOKENS.restaurant },
      autoConnect: false,
      reconnection: false,
      transports: ['websocket'],
    });
    const restaurant2 = io(gatewayUrl, {
      auth: { token: TEST_ACCESS_TOKENS.restaurant2 },
      autoConnect: false,
      reconnection: false,
      transports: ['websocket'],
    });

    try {
      const restaurant1Ready = waitForEvent<{ restaurantId: number }>(
        restaurant1,
        'restaurant:ready',
      );
      const restaurant2Ready = waitForEvent<{ restaurantId: number }>(
        restaurant2,
        'restaurant:ready',
      );
      restaurant1.connect();
      restaurant2.connect();
      await Promise.all([
        expect(restaurant1Ready).resolves.toEqual({ restaurantId: 1 }),
        expect(restaurant2Ready).resolves.toEqual({ restaurantId: 2 }),
      ]);
      const ownerUpdate = waitForEvent<{
        dishId: number;
        restaurantId: number;
        name: string;
        priceSantim: number;
      }>(restaurant1, DISH_UPDATED_EVENT);
      const otherRestaurantUpdate = waitForEvent(
        restaurant2,
        DISH_UPDATED_EVENT,
        750,
      ).then(
        () => true,
        () => false,
      );

      await apiRequest(app, 'restaurant')
        .patch('/api/v1/dishes/1')
        .send({ name: 'Updated Doro Wat' })
        .expect(200);
      expect(emit).toHaveBeenCalledWith(
        DISH_UPDATED_EVENT,
        expect.objectContaining({ dishId: 1, restaurantId: 1 }),
      );

      await expect(ownerUpdate).resolves.toMatchObject({
        dishId: 1,
        restaurantId: 1,
        name: 'Updated Doro Wat',
        priceSantim: 85000,
      });
      await expect(otherRestaurantUpdate).resolves.toBe(false);
    } finally {
      restaurant1.close();
      restaurant2.close();
    }
  });

  it('serves the live two-pane client from the API origin', async () => {
    const response = await rawApiRequest(app).get('/live.html').expect(200);
    expect(response.text).toContain('Pane A · Almaz');
    expect(response.text).toContain('Pane B · Dawit');
  });
});
