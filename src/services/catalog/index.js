// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
// Sort options for the product grid. 'featured' is the catalog order and is the default.
export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price low to high' },
  { value: 'price-desc', label: 'Price high to low' },
]
export const DEFAULT_SORT = 'featured'
// Unknown, missing or non-string values fall back to the default.
export const normalizeSort = (sort) => (SORT_OPTIONS.some((o) => o.value === sort) ? sort : DEFAULT_SORT)
// Returns a new array and never mutates the input. Ties keep their incoming order (stable sort).
export const sortProducts = (items, sort) => {
  const list = [...items]
  switch (normalizeSort(sort)) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price)
    default:
      return list
  }
}
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
