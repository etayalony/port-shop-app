import { getCurrentUser } from '../profile/index.js'
import { getProduct } from '../catalog/index.js'

// Carts are per user. The seed carts stand in for a cart database.
// Lines are { productId, qty }.
const seedCarts = {
  u_1: [
    { productId: 6, qty: 1 }, // Ceramic Mug
    { productId: 5, qty: 2 }, // Notebook 3-Pack
  ],
}

// The most units of one product a cart can hold. Defined here only; the UI asks the service.
export const MAX_QTY_PER_PRODUCT = 10

// The signed-in user's cart.
export function loadCart() {
  return structuredClone(seedCarts[getCurrentUser().id] ?? [])
}

const qtyOf = (cart, productId) => cart.find((l) => l.productId === productId)?.qty ?? 0

// False once the line has reached the per-product limit (or is already above it).
export const canAddMore = (cart, productId) => qtyOf(cart, productId) < MAX_QTY_PER_PRODUCT

// An unknown product, or a product already at the limit, leaves the cart unchanged.
export function addToCart(cart, productId) {
  if (!getProduct(productId)) return cart
  if (!canAddMore(cart, productId)) return cart
  const found = cart.find((l) => l.productId === productId)
  if (found) return cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + 1 } : l))
  return [...cart, { productId, qty: 1 }]
}

// Decreases and removals always work. An increase past the limit leaves the cart unchanged,
// so a cart already above the limit is kept but cannot grow.
export function setQty(cart, productId, qty) {
  if (qty <= 0) return cart.filter((l) => l.productId !== productId)
  if (qty > MAX_QTY_PER_PRODUCT && qty > qtyOf(cart, productId)) return cart
  return cart.map((l) => (l.productId === productId ? { ...l, qty } : l))
}

export const itemCount = (cart) => cart.reduce((n, l) => n + l.qty, 0)
