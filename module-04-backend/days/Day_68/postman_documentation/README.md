# Day 65 - Postman API Documentation

This folder contains the Postman test plan and collection for the Addis Eats API.

## Start the API

```powershell
cd addis-eats-api\starter
npm install
npm run start:dev
```

The API base URL is:

```text
http://localhost:3000/api/v1
```

Import `Addis-Eats-API.postman_collection.json` into Postman. The collection
uses `http://localhost:3000` by default; change the `serverUrl` collection
variable if the API runs elsewhere.

## Collection variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `baseUrl` | `http://localhost:3000/api/v1` | Base URL for every request |
| `testEmail` | `postman.customer@example.test` | Account used for authentication tests |
| `testPassword` | `Postman-Test-Password-123` | Password used for registration and login |
| `seedUserPassword` | Set locally | Password configured as `SEED_USER_PASSWORD` for the seeded restaurant account |
| `accessToken` | Set automatically | Bearer access token |
| `refreshToken` | Set automatically | Refresh token used for token rotation |
| `restaurantAccessToken` | Set automatically | Token for the seeded restaurant role, used to update an order |

## Test sequence

Run the collection in folder order. Register a customer, then log in to save
the access and refresh tokens. The collection captures tokens and order IDs
from responses for the follow-up requests. Use a new `testEmail` value if the
account has already been registered.

Before running the entire collection, set `SEED_USER_PASSWORD` in the API's
local `.env` file and set the matching `seedUserPassword` collection variable
in Postman. This enables **Login as Seeded Restaurant**; that request captures
a restaurant token used to create a dish and update an order. Do not commit
the local `.env` file or share the password.

The collection includes requests for every endpoint listed by the API:

| Method and path | Collection request |
| --- | --- |
| `POST /api/v1/auth/register` | Register Valid User |
| `POST /api/v1/auth/login` | Login Valid User; Login as Seeded Restaurant |
| `POST /api/v1/auth/refresh` | Refresh Tokens |
| `GET /api/v1/auth/me` | Get Current User |
| `GET /health` | Health Check |
| `GET /api/v1/dishes` | List Dishes |
| `GET /api/v1/dishes/:id` | Get Dish by ID |
| `GET /api/v1/dishes?restaurantId=1` | Get Dishes by Restaurant |
| `POST /api/v1/dishes` | Create Dish |
| `GET /api/v1/orders` | List Orders |
| `GET /api/v1/orders?status=pending` | List Pending Orders |
| `GET /api/v1/orders/:id` | Get Created Order |
| `PATCH /api/v1/orders/:id` | Update Order Status (Restaurant) |
| `DELETE /api/v1/orders/:id` | Cancel Created Order |
| `POST /api/v1/orders` | Create Order; Create Order for Cancellation |
| `GET /api/v1/restaurants` | List Restaurants |
| `GET /api/v1/restaurants/:id` | Get Restaurant by ID |
| `GET /api/v1/restaurants/:id/orders` | List Restaurant Orders |
| `GET /api/v1/orders/by-area?area=Bole` | List Orders by Area |
| `GET /api/v1/slow` | Slow Endpoint (408 Timeout) |

The **Slow Endpoint** intentionally takes longer than the API's five-second processing limit and should return `408`. The order cancellation request creates its own pending order so it does not depend on the order changed by the status-update test.

## Authorization flow

1. Register or log in.
2. Copy `accessToken` from the login response.
3. The collection automatically stores it in the `accessToken` variable.
4. Protected requests send:

```http
Authorization: Bearer {{accessToken}}
```

5. When the access token expires, call **Refresh Tokens**. The refresh endpoint rotates both tokens.

## Negative test cases

| Test | Input | Expected status |
| --- | --- | --- |
| Duplicate registration | Existing email | `409 Conflict` |
| Invalid login | Incorrect password | `401 Unauthorized` |
| Protected route without token | No `Authorization` header | `401 Unauthorized` |
| Invalid dish ID | `id=abc` | `400 Bad Request` |
| Missing order fields | Empty or incomplete JSON body | `400 Bad Request` |
| Unknown dish | Dish ID that does not exist | `404 Not Found` |
| Replayed refresh token | Reuse an old refresh token | `401 Unauthorized` |

## Test assertions

The collection validates response status codes and key response fields where possible. After login and refresh responses, verify that:

- `accessToken` is a non-empty string.
- `refreshToken` is a non-empty string.
- The response does not contain `passwordHash` or `refreshTokenHash`.
