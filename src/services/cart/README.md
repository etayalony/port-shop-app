# cart-service

The signed-in user's cart: load it, add a product, change a quantity.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (no cart, no purchase) |
| Public API | `loadCart()`, `addToCart(cart, productId)`, `setQty(cart, productId, qty)`, `itemCount(cart)`, `canAddMore(cart, productId)`, `MAX_QTY_PER_PRODUCT` from `index.js` |
| Depends on | `profile-service` (whose cart), `catalog-service` (does the product exist) |
| Consumed by | `shop-web` |
| Data | Seed carts keyed by user id, standing in for a cart database. Lines are `{ productId, qty }`; the cart never stores a price. |

## Quantity limit

A cart holds at most `MAX_QTY_PER_PRODUCT` (10) units of one product. The constant is defined only in this service; the UI asks `canAddMore(cart, productId)` instead of repeating the number.

- `addToCart` returns the cart unchanged when the line is at or above the limit.
- `setQty` returns the cart unchanged for an increase past the limit. Decreases and removals always work.
- A cart already above the limit is kept; it just cannot grow.
- There are no stock levels: the limit is the same for every product and user.
