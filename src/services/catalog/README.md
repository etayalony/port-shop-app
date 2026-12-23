# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `productImage(product)`, `productImageAlt(product)`, `isLowStock(product)`, `LOW_STOCK_THRESHOLD`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has an optional `stock` (available quantity; a product without it has no stock information) and `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

Change the product list here only. Never copy a price into another service.

Low stock: `isLowStock(product)` is true when `stock` is a number from 0 to `LOW_STOCK_THRESHOLD` (5) inclusive. A missing `stock` is never low stock. The UI shows a "Low stock" badge from it; never repeat the number 5 elsewhere.
