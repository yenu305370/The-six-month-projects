# Day 53: Typed Order Service

The order domain is split into types, errors, a repository abstraction, and a
service under `src/orders/`. The public API is re-exported by
`src/orders/index.ts`. The demo loads twelve typed orders from `seed-orders.ts`.

## Run in watch mode

From this `starter` directory, run:

```sh
tsc --watch
```

The strict `tsconfig.json` compiles the full example to `dist/`. In another
terminal, run the compiled demo with:

```powershell
node .\dist\main.js
```
