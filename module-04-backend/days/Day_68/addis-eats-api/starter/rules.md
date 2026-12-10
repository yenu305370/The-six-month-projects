# Slide 16 order authorization rules

The matrix uses four seeded accounts: `customer1`, `customer2`, `restaurant`,
and `courier`. The staff bypass is checked in the policy specs rather than
counted as a fifth account in the 24-call matrix.

| Rule | Method | Path | Body | customer1 | customer2 | restaurant | courier |
|---|---|---|---|---:|---:|---:|---:|
| Read customer 1 order | GET | /api/v1/orders/1001 | - | 200 | 404 | 200 | 404 |
| Read customer 2 order | GET | /api/v1/orders/1002 | - | 404 | 200 | 404 | 404 |
| Read restaurant order | GET | /api/v1/orders/1004 | - | 200 | 404 | 200 | 404 |
| Read courier order | GET | /api/v1/orders/1003 | - | 404 | 200 | 404 | 200 |
| Cancel customer 1 pending order | DELETE | /api/v1/orders/1005 | - | 204 | 404 | 403 | 403 |
| Advance restaurant order | PATCH | /api/v1/orders/1006 | {"status":"preparing"} | 403 | 403 | 200 | 404 |

`authz-matrix.sh` reads these six rows and checks each expected status for all
four accounts. Any change to this table is therefore reflected in the matrix
run.
