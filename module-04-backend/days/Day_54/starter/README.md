# Day 54: Orders in NestJS

This project exposes Day 53's order service through NestJS. The orders module
uses an `ORDER_REPOSITORY` injection token for its in-memory repository. The
controller provides `GET /api/orders`, `GET /api/orders/:id`, and `POST
/api/orders`. A global `ValidationPipe` transforms request bodies, rejects
invalid fields, and strips fields that are not declared in the DTO.

## Install and run

From this `starter` directory:

```powershell
npm install
npm run start:dev
```

The API listens on `http://localhost:3000`. Test the example requests in
`requests.http`.

## Generated Nest files

The Nest CLI generated the orders module, controller, and service:

```powershell
nest g module orders
nest g controller orders/orders --flat
nest g service orders/order --flat
```

The generated controller and service are registered in `OrdersModule`, and
`OrdersModule` is imported by `AppModule`.

## Provider registration exercise

Temporarily remove `OrderService` from the `providers` array in
`src/orders/orders.module.ts`, then start the app. Nest reports that it cannot
resolve `OrderService` in `OrdersController` because the service is not
registered as a provider in that module. Restore `OrderService` in the
providers array before continuing.

## Request validation checks

- `totalSantim: -5` fails `@Min(1)` and returns HTTP 400.
- Unknown request properties are removed by `whitelist: true`.
- `teleBirrPhone` is optional; when present it must match an Ethiopian mobile
  number format.
