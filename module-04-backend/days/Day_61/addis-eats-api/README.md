# Addis Eats API

## Run

From `starter/`, install dependencies and configure two distinct secrets:

```sh
npm ci
cp .env.example .env
```

Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in `.env` to separate random
values of at least 32 characters. Keep `.env` out of version control. Start the
API with `npm run start:dev`; it loads `.env` automatically.

The API uses short-lived HS256 access tokens and rotating refresh tokens.
Register with `POST /api/v1/auth/register`, log in with
`POST /api/v1/auth/login`, and send `Authorization: Bearer <accessToken>` to
protected endpoints. Use `POST /api/v1/auth/refresh` to rotate an expired
access token and its refresh token. `GET /api/v1/auth/me` returns the
authenticated user. Restaurant routes are public; dishes and orders require a
valid bearer token.

The in-memory seed creates three users (two customers and one staff member)
with random, discarded passwords. Register a customer through the API to get
usable credentials. Open [Swagger UI](http://localhost:3000/docs) for the
Bearer-authenticated OpenAPI contract.

## Verification

Run `npm run auth:flow` to build and exercise registration, login, public and
protected routes, access-token expiry, refresh rotation, and token replay
rejection. The script generates temporary secrets and credentials at runtime.
Run `npm test`, `npm run test:e2e`, `npm run lint`, and `npm run build` for
focused automated checks.

## Security acceptance

- Passwords and stored refresh tokens use Argon2id hashes.
- Registration and `/auth/me` responses never expose credential hashes.
- Login uses one generic failure message for unknown email and wrong password.
- JWT verification pins HS256; the global guard supports explicit `@Public()`
  routes.
- Refresh verifies the stored token hash and atomically rotates it.
- `.env.example` contains only unset secret names; `.env` is ignored.
- The API-key guard and API-key configuration have been removed.
