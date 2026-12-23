// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

// A product is low stock when its available quantity is from 0 up to and including this number.
export const LOW_STOCK_THRESHOLD = 5

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
// A product with no stock value (or no product) is never low stock.
export const isLowStock = (product) =>
  typeof product?.stock === 'number' && product.stock >= 0 && product.stock <= LOW_STOCK_THRESHOLD
