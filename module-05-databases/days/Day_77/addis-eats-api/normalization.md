# Courier Payout Normalization

## Source

The source is [`courier_payouts.csv`](./courier_payouts.csv), a 40-row flat table. No SQL was used. The normalization below is based on the row contents and the implicit entities shown by the repeated courier, restaurant, payout, and order data.

## Anomalies in the supplied sheet

### Insertion anomaly

**Specific row:** `PAY-1001`.

The flat sheet does not provide a standalone courier record. Courier `C-01` and its details (`Abebe Kebede`, `+251911223344`, `Motorbike`, `Bole`) exist only because `PAY-1001` exists. A new courier cannot be inserted independently of a payout row.

### Update anomaly

**Specific row:** `PAY-1008`.

The phone number for courier `C-01` is `+251911998877` in `PAY-1008`, while `PAY-1001` and later rows such as `PAY-1017` use `+251911223344`. Correcting the courier's phone number requires changing every affected payout row and risks leaving inconsistent copies.

### Delete anomaly

**Specific row:** `PAY-1014`.

The unique restaurant fact `Kategna Restaurant` / `+251115503399` appears in `PAY-1014`. Because restaurant details are stored in the payout row, deleting `PAY-1014` would also remove that restaurant information from the table. The normalized design keeps restaurant data in a restaurant relation so deleting a payout does not delete the restaurant.

## 1NF: remove repeating groups

`order_ids` is a comma-separated repeating value, so it is moved to a separate relation. The payout relation retains the other attributes exactly as supplied.

### Relations

**PAYOUT_1NF**

- **PK:** `payout_id`
- `payout_date`
- `courier_id`
- `courier_name`
- `courier_phone`
- `vehicle_type`
- `zone`
- `restaurant_name`
- `restaurant_phone`
- `delivery_fee_santim`
- `bonus_santim`
- `total_payout_santim`
- `payment_method`
- `status`

**PAYOUT_ORDER_1NF**

- **PK:** (`payout_id`, `order_id`)
- **FK:** `payout_id` -> `PAYOUT_1NF(payout_id)`
- `order_id`

No repeating group survives 1NF: each payout has one row in `PAYOUT_1NF`, and each referenced order has one row in `PAYOUT_ORDER_1NF`.

## 2NF: remove partial-key dependencies

The composite key of `PAYOUT_ORDER_1NF` has no non-key attribute, so it is already in 2NF. Courier attributes depend on `courier_id`, and restaurant attributes depend on a restaurant identity rather than on `payout_id`. These facts are moved out of `PAYOUT_1NF`.

### Relations

**COURIER_2NF**

- **PK:** `courier_id`
- `courier_name`
- `courier_phone`
- `vehicle_type`
- `zone`

**RESTAURANT_2NF**

- **PK:** `restaurant_id`
- `restaurant_name`
- `restaurant_phone`

**PAYOUT_2NF**

- **PK:** `payout_id`
- `payout_date`
- **FK:** `courier_id` -> `COURIER_2NF(courier_id)`
- **FK:** `restaurant_id` -> `RESTAURANT_2NF(restaurant_id)`
- `delivery_fee_santim`
- `bonus_santim`
- `total_payout_santim`
- `payment_method`
- `status`

**ORDER_2NF**

- **PK:** `order_id`

**PAYOUT_ORDER_2NF**

- **PK:** (`payout_id`, `order_id`)
- **FK:** `payout_id` -> `PAYOUT_2NF(payout_id)`
- **FK:** `order_id` -> `ORDER_2NF(order_id)`

Every non-key attribute now depends on the whole key of its relation.

## 3NF: remove transitive dependencies

The 2NF relations contain no non-key attribute that determines another non-key attribute. The final set is therefore the same as 2NF.

### Final relations

**COURIER**

- **PK:** `courier_id`
- `courier_name`
- `courier_phone`
- `vehicle_type`
- `zone`

**RESTAURANT**

- **PK:** `restaurant_id`
- `restaurant_name`
- `restaurant_phone`

**PAYOUT**

- **PK:** `payout_id`
- `payout_date`
- **FK:** `courier_id` -> `COURIER(courier_id)`
- **FK:** `restaurant_id` -> `RESTAURANT(restaurant_id)`
- `delivery_fee_santim`
- `bonus_santim`
- `total_payout_santim`
- `payment_method`
- `status`

**ORDER**

- **PK:** `order_id`

**PAYOUT_ORDER**

- **PK:** (`payout_id`, `order_id`)
- **FK:** `payout_id` -> `PAYOUT(payout_id)`
- **FK:** `order_id` -> `ORDER(order_id)`

No non-key attribute depends on another non-key attribute in the final relations.

## Foreign keys and delete rules

| Foreign key | Delete rule | Reason |
|---|---|---|
| `PAYOUT.courier_id` -> `COURIER.courier_id` | `ON DELETE RESTRICT` | A courier with payout history must not be deleted and leave that history without a courier. |
| `PAYOUT.restaurant_id` -> `RESTAURANT.restaurant_id` | `ON DELETE RESTRICT` | Restaurant details are required by payout history, so deleting a restaurant referenced by a payout would orphan the payout. |
| `PAYOUT_ORDER.payout_id` -> `PAYOUT.payout_id` | `ON DELETE CASCADE` | Junction rows have no independent meaning after their payout is deleted. |
| `PAYOUT_ORDER.order_id` -> `ORDER.order_id` | `ON DELETE RESTRICT` | An order that participated in a payout must not be deleted while its payout link exists. |

## ER diagram

![Courier payout crow's-foot ER diagram](./courier-payout-erd.svg)

Relationship directions:

- One courier places/has many payouts; each payout belongs to exactly one courier.
- One restaurant receives/is associated with many payouts; each payout belongs to exactly one restaurant.
- One payout contains many payout-order junction records; each payout-order record belongs to exactly one payout.
- One order appears in many payout-order junction records; each payout-order record references exactly one order.
- Therefore, payouts and orders have a many-to-many relationship through `PAYOUT_ORDER`.
