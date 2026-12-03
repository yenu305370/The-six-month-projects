import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
} from '@nestjs/swagger';
import { DishesModule } from './src/dishes/dishes.module.js';
import { AuthModule } from './src/auth/auth.module.js';
import { OrdersModule } from './src/orders/orders.module.js';
import { RestaurantsModule } from './src/restaurants/restaurants.module.js';

const swaggerConfig = new DocumentBuilder()
  .setTitle('Addis Eats API')
  .setDescription(
    'Browse Addis Eats restaurants and dishes, then create and manage food delivery orders.',
  )
  .setVersion('1.0')
  .addTag('Dishes', 'Restaurant dishes available to order.')
  .addTag('Orders', 'Create and manage customer delivery orders.')
  .addTag('Restaurants', 'Restaurants and their delivery orders.')
  .addBearerAuth(
    { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    'bearer',
  )
  .build();

export function createSwaggerDocument(app: INestApplication): OpenAPIObject {
  return SwaggerModule.createDocument(app, swaggerConfig, {
    include: [AuthModule, DishesModule, OrdersModule, RestaurantsModule],
    deepScanRoutes: true,
  });
}

export function setupSwagger(app: INestApplication): void {
  if (process.env.NODE_ENV === 'production') {
    return;
  }

  SwaggerModule.setup('docs', app, createSwaggerDocument(app), {
    jsonDocumentUrl: '/docs/openapi.json',
    customSiteTitle: 'Addis Eats API',
    swaggerOptions: { persistAuthorization: true },
  });
}
