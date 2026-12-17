# Addis Eats API

## Run the Newman API suite

1. Start the API with the same seed password used by the environment.
2. Copy `postman/local.example.json` to `postman/local.json`.
3. Set `seedUserPassword` in `postman/local.json` to `SEED_USER_PASSWORD`.
4. Run `npm run test:api`.

The HTML report is written to `postman/reports/addis-eats.html`. Do not commit `postman/local.json`, `postman/staging.json`, or a report containing credentials.

The generated collection includes ten Day 73 authorization cases in
`07 Day 73 Authorization Matrix`.
