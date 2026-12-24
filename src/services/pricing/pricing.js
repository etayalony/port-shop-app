import { getProduct } from '../catalog/index.js'

export const SHIPPING_FLAT = 7.99
export const FREE_SHIPPING_THRESHOLD = 50

// Scale shared by cents-per-dollar and percent-of-full.
const SCALE = 100
const toCents = (n) => Math.round(n * SCALE)

export function lineItems(cart) {
  return cart.map(({ productId, qty }) => {
    const product = getProduct(productId)
    return { product, qty, total: product.price * qty }
  })
}

export function subtotal(cart) {
  return lineItems(cart).reduce((sum, l) => sum + l.total, 0)
}

// True when a single price (e.g. a product card) is at or above the free-shipping threshold. Cents-safe.
export const qualifiesForFreeShipping = (price) => toCents(price) >= toCents(FREE_SHIPPING_THRESHOLD)

// Cents-safe progress towards free shipping. Percent is clamped to 0-100.
export function freeShippingProgress(cart) {
  const thresholdCents = toCents(FREE_SHIPPING_THRESHOLD)
  const subtotalCents = toCents(subtotal(cart))
  const unlocked = subtotalCents >= thresholdCents
  return {
    remaining: Math.max(thresholdCents - subtotalCents, 0) / SCALE,
    percent: Math.min((subtotalCents / thresholdCents) * SCALE, SCALE),
    unlocked,
  }
}

export function shipping(cart) {
  return cart.length === 0 || freeShippingProgress(cart).unlocked ? 0 : SHIPPING_FLAT
}

export function total(cart) {
  return subtotal(cart) + shipping(cart)
}

export const money = (n) => `$${n.toFixed(2)}`
