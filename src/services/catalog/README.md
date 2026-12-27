# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `filterByCategory(category, items?)` (keeps input order; `ALL_CATEGORIES`, empty or unknown returns all), `ALL_CATEGORIES`, `productImage(product)`, `productImageAlt(product)`, `PLACEHOLDER_IMAGE`, `productCountLabel(count, category)` ("Showing 3 products in Shoes"), `sortProducts(products, sort)`, `normalizeSort(sort)`, `SORT_OPTIONS`, `DEFAULT_SORT` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

Change the product list here only. Never copy a price into another service.
