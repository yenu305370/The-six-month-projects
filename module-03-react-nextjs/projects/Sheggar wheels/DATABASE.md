# Seed data and browser storage

The app uses the sample records in `src/lib/seed.js` and saves changes in the browser's local storage. No database service or environment configuration is required.

Seed records are added when the app first loads and do not overwrite existing saved data. Use **Reset sample data** in the footer to clear the saved records and restore the original seeds.

Browser storage is local to each browser and device. It is not shared between users or synchronized to a server.
