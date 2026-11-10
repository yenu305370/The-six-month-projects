# Day 52: Typed Food Delivery Orders

This example uses literal unions for delivery areas and order statuses, narrows
untrusted JSON values with type guards, calculates an area-specific delivery
fee, and formats totals with a template-literal currency type.

## Run in watch mode

From this `starter` directory, run:

```sh
tsc --watch
```

This loads the local `tsconfig.json`, including strict checking and JSON import
support. Passing `order.ts` directly (`tsc --watch order.ts`) makes TypeScript
ignore `tsconfig.json`, so use the command above to compile the sample JSON.
The compiled JavaScript is written to `dist/`.
