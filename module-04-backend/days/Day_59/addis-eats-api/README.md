# Addis Eats API

## Run

From `starter/`, install dependencies and start the NestJS API:

```powershell
npm ci
$env:API_KEY = "your-customer-key"
$env:STAFF_API_KEY = "your-staff-key"
npm run start:dev
```

`API_KEY` and `STAFF_API_KEY` are supplied through environment configuration; neither key is embedded in the API. Requests need an `x-api-key` header. The staff key grants the `staff` role. Set `SLOW_DELAY_MS` to configure the `/api/v1/slow` service delay (defaults to six seconds).

Run the request examples in `starter/requests-d59.http` with the REST Client extension. The file reads both keys from the process environment.

## Acceptance

- [ ] Every response carries `x-request-id`; a supplied ID is echoed, otherwise one is generated.
- [ ] Missing API keys return 401; incorrect API keys return 403.
- [ ] `@Roles('staff')` prevents a customer caller from updating order status.
- [ ] Exactly one request log line includes method, path, handler, outcome, duration, and request ID.
- [ ] Requests taking longer than five seconds return 408; `/api/v1/slow` demonstrates this.
- [ ] `ParseAreaPipe` accepts `Bole` and `BOLE`, rejects `adama`, and is bound only to the `area` query parameter.
- [ ] Controllers contain no request-ID, API-key, role-checking, logging, timeout, or area-parsing implementation.
