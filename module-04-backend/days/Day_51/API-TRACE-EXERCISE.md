# Addis Eats API trace

## What was traced

The Module 3 frontend was opened at `http://127.0.0.1:5173/`. Its menu is currently imported from local `MENU_ITEMS` data. The `fetchDishes()` helper defines a request for `/menu-data.json`, but the screens do not call it; the browser recorded no `fetch` or `XMLHttpRequest` calls from the app. So there is no live Addis Eats API to inspect yet.

For a real HTTP trace, I used [PokéAPI](https://pokeapi.co/), a public REST API. Its [API documentation](https://pokeapi.co/docs/v2) describes it as consumption-only: resources are available through `GET` requests.

## Six browser requests

All paths below are shown as full URLs. Each request had no request body.

| # | Method | Full path | Status | Request body? |
|---|---|---|---:|---|
| 1 | GET | `https://pokeapi.co/api/v2/pokemon/ditto` | 200 | No |
| 2 | GET | `https://pokeapi.co/api/v2/pokemon/pikachu` | 200 | No |
| 3 | GET | `https://pokeapi.co/api/v2/pokemon/charmander` | 200 | No |
| 4 | GET | `https://pokeapi.co/api/v2/type/fire` | 200 | No |
| 5 | GET | `https://pokeapi.co/api/v2/pokemon-species/25` | 200 | No |
| 6 | GET | `https://pokeapi.co/api/v2/pokemon/999999999` | 404 | No |

## Headers from two requests

The browser sent these request headers on both requests:

| Request header | Value | What it does |
|---|---|---|
| `Accept` | `application/json` | Tells the server the client prefers a JSON response. |
| `Referer` | `https://pokeapi.co/` | Identifies the page that initiated the request. |
| `User-Agent` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.146.0 Chrome/150.0.7871.250 Electron/43.8.6 Safari/537.36` | Identifies the browser/client software and platform. |

| Request | Response header | Value | What it does |
|---|---|---|---|
| `GET /pokemon/ditto` | `Content-Type` | `application/json; charset=utf-8` | Declares that the response body is JSON encoded as UTF-8. |
| `GET /pokemon/ditto` | `Cache-Control` | `public, max-age=86400, s-maxage=86400` | Allows shared and browser caches to store the response for one day. |
| `GET /pokemon/ditto` | `ETag` | `W/"9ad4-H+x/JWSI3UrIseKu0wG4cyRVpgY"` | Provides a weak version identifier for cache validation. |
| `GET /pokemon/999999999` | `Content-Type` | `application/json; charset=utf-8` | Declares the error response body format and character encoding. |
| `GET /pokemon/999999999` | `Cache-Control` | `public, max-age=432000, s-maxage=432000` | Allows shared and browser caches to store the 404 response for five days. |
| `GET /pokemon/999999999` | `ETag` | `W/"24-e6q5W2WItzjVDpSEz7+plLiKkWo"` | Provides a weak version identifier for cache validation. |

## Failed request

`GET https://pokeapi.co/api/v2/pokemon/999999999` returned **404 Not Found**. That is appropriate: the request reached a valid resource route, but no Pokémon has that ID. A `500` would imply a server failure, which is not what happened.

## Addis Eats API to build

These are proposed endpoints, not routes already implemented in the frontend.

| Method | Path | Purpose | Expected success status |
|---|---|---|---:|
| GET | `/api/v1/restaurants` | List restaurants available for ordering. | 200 |
| GET | `/api/v1/restaurants/{restaurantId}/menu` | List dishes for one restaurant. | 200 |
| GET | `/api/v1/menu/{dishId}` | Read details for one dish. | 200 |
| POST | `/api/v1/orders` | Create an order from the submitted cart and delivery details. | 201 |
| GET | `/api/v1/orders/{orderId}` | Read order details and current status. | 200 |
| PATCH | `/api/v1/orders/{orderId}/status` | Change an order's status from an authorized staff workflow. | 200 |

For the create-order endpoint, `201 Created` is preferable to `200 OK` because a new order resource is created. The response can include its identifier (and a `Location` header).

## Classroom follow-up

Exchange the endpoint table with another pair. Ask them to challenge one row's method, path, purpose, or success status.

**Example challenge — `POST /api/v1/orders`:** A reviewer might suggest `200` instead of `201`. Because this request creates a new order resource, `201 Created` is clearer; return the created order and, when practical, its `Location`. `200 OK` is appropriate for successful requests that do not create a resource, such as reading an existing order.
