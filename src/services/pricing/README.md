# pricing-service

Turns a cart into money: line totals, subtotal, shipping and the free-shipping tracker.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (a wrong price or fee is a revenue and trust problem) |
| Public API | `lineItems`, `subtotal`, `shipping`, `total`, `freeShippingProgress`, `qualifiesForFreeShipping`, `money`, `SHIPPING_FLAT`, `FREE_SHIPPING_THRESHOLD` from `index.js` |
| Depends on | `catalog-service` (prices) |
| Consumed by | `shop-web` |
| Rules | Flat shipping of $7.99, free at a $50.00 subtotal, cents-safe maths. Every constant is defined once here and imported everywhere else. |
