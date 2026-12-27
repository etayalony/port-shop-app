import { getProduct } from '../catalog/index.js'

export const SHIPPING_FLAT = 7.99
export const FREE_SHIPPING_THRESHOLD = 75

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

// Promo codes. The only place discount rules live. Codes stack.
export const PROMO_CODES = {
  WELCOME10: { percentOff: 10 },
  FREESHIP: { freeShipping: true },
}
export const PROMO_ERROR = 'Promo code not recognised'

const normalizeCode = (code) => String(code ?? '').trim().toUpperCase()
const rulesOf = (codes) => codes.map((c) => PROMO_CODES[c]).filter(Boolean)

// Try to apply a code to the list of applied codes. Never mutates, and an unknown
// code returns the same codes with an error. Case and surrounding spaces are ignored.
export function applyPromoCode(codes, input) {
  const code = normalizeCode(input)
  if (!Object.hasOwn(PROMO_CODES, code)) return { ok: false, codes, error: PROMO_ERROR }
  return { ok: true, codes: codes.includes(code) ? codes : [...codes, code], error: null }
}

// Money taken off the items, in dollars, rounded to the cent. Not off shipping.
export function discount(cart, codes = []) {
  const percent = rulesOf(codes).reduce((sum, r) => sum + (r.percentOff ?? 0), 0)
  return Math.round((toCents(subtotal(cart)) * Math.min(percent, SCALE)) / SCALE) / SCALE
}

// The free-shipping threshold uses the subtotal before any discount.
export function shipping(cart, codes = []) {
  if (cart.length === 0 || rulesOf(codes).some((r) => r.freeShipping)) return 0
  return freeShippingProgress(cart).unlocked ? 0 : SHIPPING_FLAT
}

export function total(cart, codes = []) {
  return (toCents(subtotal(cart)) - toCents(discount(cart, codes)) + toCents(shipping(cart, codes))) / SCALE
}

export const money = (n) => `$${n.toFixed(2)}`
