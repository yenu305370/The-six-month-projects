# Day 73 route authorization matrix

`authz-matrix.sh` logs in as five seeded roles and checks nine scenarios,
producing 45 role cells and 70 HTTP checks. Each cell checks all paths listed
in its row. The matrix covers restaurant, dish, and order resource routes;
authentication and system endpoints are exercised by their focused suites.

| Rule | Method | Path | Body | customer1 | customer2 | restaurant | courier | staff |
|---|---|---|---|---:|---:|---:|---:|---:|
| Read dish catalog | GET | /api/v1/dishes ; /api/v1/dishes/1 | - | 200 | 200 | 200 | 200 | 200 |
| Read restaurant resources | GET | /api/v1/restaurants ; /api/v1/restaurants/1 ; /api/v1/restaurants/1/orders ; /api/v1/restaurants/1/dishes | - | 200 | 200 | 200 | 200 | 200 |
| Create own restaurant dish | POST | /api/v1/dishes | {"name":"Matrix Dish","priceSantim":23000,"restaurantId":1} | 403 | 403 | 201 | 403 | 201 |
| Update dish | PATCH | /api/v1/dishes/1 | {"name":"Matrix Updated Dish"} | 403 | 403 | 200 | 403 | 200 |
| List visible orders and area results | GET | /api/v1/orders ; /api/v1/orders/by-area?area=Bole | - | 200 | 200 | 200 | 200 | 200 |
| Read customer 1 order | GET | /api/v1/orders/1001 | - | 200 | 404 | 200 | 404 | 200 |
| Create order | POST | /api/v1/orders | {"customer":"Matrix Customer","area":"Bole","restaurantId":1,"lines":[{"dishId":1,"quantity":1}],"paymentMethod":"cash"} | 201 | 201 | 403 | 403 | 201 |
| Update restaurant order | PATCH | /api/v1/orders/1001 | {"status":"preparing"} | 403 | 403 | 200 | 404 | 200 |
| Cancel customer 1 pending order | DELETE | /api/v1/orders/1005 | - | 204 | 404 | 403 | 403 | 204 |
