# pricing-service

Turns a cart into money: line totals, subtotal, promo code discounts, shipping and the free-shipping tracker.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (a wrong price or fee is a revenue and trust problem) |
| Public API | `lineItems`, `subtotal`, `discount`, `shipping`, `total`, `applyPromoCode`, `freeShippingProgress`, `money`, `SHIPPING_FLAT`, `FREE_SHIPPING_THRESHOLD`, `PROMO_CODES`, `PROMO_ERROR` from `index.js` |
| Depends on | `catalog-service` (prices) |
| Consumed by | `shop-web` |
| Rules | Flat shipping of $7.99, free at a $75.00 subtotal, cents-safe maths. Every constant is defined once here and imported everywhere else. |
| Promo codes | `WELCOME10` takes 10% off the item subtotal (rounded to the cent); `FREESHIP` sets shipping to $0.00. Codes stack, ignore case and surrounding spaces, and an unknown code is rejected with `PROMO_ERROR` and changes nothing. The free-shipping threshold uses the subtotal before any discount. `applyPromoCode(codes, input)` returns `{ ok, codes, error }`; `discount(cart, codes)`, `shipping(cart, codes)` and `total(cart, codes)` take the applied codes. Total = subtotal - discount + shipping. Applied codes are held by the caller, for the session only. |
