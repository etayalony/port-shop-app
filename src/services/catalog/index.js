// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
// Products of one category, in the order of `items` (so it can be combined with a sort later).
// 'All', empty or an unknown category returns every item.
export const ALL_CATEGORIES = 'All'
export const filterByCategory = (category, items = products) =>
  listCategories().includes(category) ? items.filter((p) => p.category === category) : items
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
