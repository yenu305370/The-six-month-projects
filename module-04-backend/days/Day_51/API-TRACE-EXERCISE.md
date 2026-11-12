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
