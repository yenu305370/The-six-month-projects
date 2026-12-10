# Day 66 - Live order updates

Day 66 builds on the Day 65 Addis Eats API starter with authenticated
Socket.IO updates for order status changes.

## Contents

- [API setup and verification](./addis-eats-api/README.md)
- [WebSocket behaviour matrix](./addis-eats-api/starter/ws-matrix.md)
- [Live two-pane test client](./addis-eats-api/starter/public/live.html)
- [Postman test guide](./postman_documentation/README.md)
- [Importable Postman collection](./postman_documentation/Addis-Eats-API.postman_collection.json)
- [Postman documentation](./postman_documentation/Postman.docx)

Start the API from `addis-eats-api/starter/`. Follow the API README to install
dependencies and configure local environment variables. The Orders gateway
authenticates access tokens on connect; `watchOrder` only joins rooms allowed by
the existing order policy. Status changes are emitted as application facts and
delivered to authorized order rooms.
