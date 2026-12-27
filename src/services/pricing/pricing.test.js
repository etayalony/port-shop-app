import test from 'node:test'
import assert from 'node:assert/strict'
import {
  subtotal,
  shipping,
  total,
  discount,
  applyPromoCode,
  PROMO_ERROR,
  freeShippingProgress,
  SHIPPING_FLAT,
  FREE_SHIPPING_THRESHOLD,
} from './index.js'
import { loadCart, setQty } from '../cart/index.js'

const initialCart = loadCart()

test('starting cart subtotal', () => {
  assert.equal(subtotal(initialCart), 14.0 + 2 * 12.5)
})

test('shipping is flat when cart has items, zero when empty', () => {
  assert.equal(shipping(initialCart), SHIPPING_FLAT)
  assert.equal(shipping([]), 0)
})

test('total = subtotal + shipping', () => {
  assert.equal(total(initialCart), subtotal(initialCart) + SHIPPING_FLAT)
})

// Product prices: 1=54.00, 5=12.50, 6=14.00, 7=9.99, 9=11.00, 14=89.00, 15=5.00
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('empty cart: shipping 0, nothing earned towards free shipping', () => {
  assert.equal(shipping([]), 0)
  assert.deepEqual(freeShippingProgress([]), { remaining: FREE_SHIPPING_THRESHOLD, percent: 0, unlocked: false })
})

test('below threshold: flat shipping, remaining and percent', () => {
  const cart = cartOf([1, 1], [15, 4]) // 74.00
  assert.equal(shipping(cart), SHIPPING_FLAT)
  const p = freeShippingProgress(cart)
  assert.equal(p.unlocked, false)
  assert.equal(p.remaining, 1)
  assert.equal(p.percent.toFixed(2), '98.67')
})

test('one cent below threshold stays locked (cents-safe)', () => {
  const cart = cartOf([1, 1], [7, 1], [9, 1]) // 74.99
  assert.equal(shipping(cart), SHIPPING_FLAT)
  const p = freeShippingProgress(cart)
  assert.equal(p.unlocked, false)
  assert.equal(p.remaining, 0.01)
})

test('exactly at threshold: unlocked, free shipping, full bar', () => {
  const cart = cartOf([1, 1], [9, 1], [15, 2]) // 75.00
  assert.equal(shipping(cart), 0)
  assert.deepEqual(freeShippingProgress(cart), { remaining: 0, percent: 100, unlocked: true })
})

test('above threshold: free shipping, percent clamped, total equals subtotal', () => {
  const cart = cartOf([14, 1], [9, 1], [15, 4]) // 120.00
  assert.equal(shipping(cart), 0)
  const p = freeShippingProgress(cart)
  assert.equal(p.percent, 100)
  assert.equal(p.remaining, 0)
  assert.equal(p.unlocked, true)
  assert.equal(total(cart), subtotal(cart))
})

test('crossing the threshold by changing quantity flips shipping', () => {
  const cart = cartOf([1, 1], [9, 1], [15, 1]) // 70.00
  assert.equal(shipping(cart), SHIPPING_FLAT)
  assert.equal(shipping(setQty(cart, 15, 2)), 0)
})

// Promo codes
test('no codes: discount 0 and totals unchanged', () => {
  const cart = cartOf([1, 1]) // 54.00
  assert.equal(discount(cart), 0)
  assert.equal(discount(cart, []), 0)
  assert.equal(total(cart, []), 54 + SHIPPING_FLAT)
})

test('WELCOME10 alone: 10% off the items, shipping unchanged', () => {
  const cart = cartOf([1, 1]) // 54.00
  const { ok, codes, error } = applyPromoCode([], 'WELCOME10')
  assert.equal(ok, true)
  assert.equal(error, null)
  assert.deepEqual(codes, ['WELCOME10'])
  assert.equal(discount(cart, codes), 5.4)
  assert.equal(shipping(cart, codes), SHIPPING_FLAT)
  assert.equal(total(cart, codes), 54 - 5.4 + SHIPPING_FLAT)
})

test('WELCOME10 rounds to the cent', () => {
  const cart = cartOf([7, 1]) // 9.99 -> 0.999
  assert.equal(discount(cart, ['WELCOME10']), 1)
  assert.equal(total(cart, ['WELCOME10']), 8.99 + SHIPPING_FLAT)
})

test('FREESHIP alone: no discount line, shipping is zero', () => {
  const cart = cartOf([1, 1]) // 54.00
  const { codes } = applyPromoCode([], 'FREESHIP')
  assert.equal(discount(cart, codes), 0)
  assert.equal(shipping(cart, codes), 0)
  assert.equal(total(cart, codes), 54)
})

test('stacked codes: both apply and Total = Subtotal - Discount + Shipping', () => {
  const cart = cartOf([1, 1]) // 54.00
  const first = applyPromoCode([], 'WELCOME10')
  const { ok, codes } = applyPromoCode(first.codes, 'FREESHIP')
  assert.equal(ok, true)
  assert.deepEqual(codes, ['WELCOME10', 'FREESHIP'])
  assert.equal(discount(cart, codes), 5.4)
  assert.equal(shipping(cart, codes), 0)
  assert.equal(total(cart, codes), subtotal(cart) - discount(cart, codes) + shipping(cart, codes))
  assert.equal(total(cart, codes), 48.6)
})

test('applying the same code twice does not double it', () => {
  const once = applyPromoCode([], 'WELCOME10').codes
  const twice = applyPromoCode(once, 'welcome10').codes
  assert.deepEqual(twice, ['WELCOME10'])
  assert.equal(discount(cartOf([1, 1]), twice), 5.4)
})

test('codes ignore case and surrounding spaces', () => {
  assert.deepEqual(applyPromoCode([], '  freeship ').codes, ['FREESHIP'])
})

test('unknown code: clear error and nothing changes', () => {
  const applied = ['WELCOME10']
  for (const input of ['NOPE', '', '   ', 'WELCOME', 'toString', undefined]) {
    const result = applyPromoCode(applied, input)
    assert.equal(result.ok, false)
    assert.equal(result.error, PROMO_ERROR)
    assert.equal(result.codes, applied)
  }
  assert.deepEqual(applied, ['WELCOME10'])
})

test('codes stay applied when the cart changes', () => {
  const { codes } = applyPromoCode(applyPromoCode([], 'WELCOME10').codes, 'FREESHIP')
  const cart = cartOf([1, 1]) // 54.00
  const bigger = setQty(cart, 1, 2) // 108.00
  assert.equal(discount(bigger, codes), 10.8)
  assert.equal(shipping(bigger, codes), 0)
  assert.equal(total(bigger, codes), 97.2)
  const emptied = setQty(cart, 1, 0)
  assert.equal(discount(emptied, codes), 0)
  assert.equal(total(emptied, codes), 0)
})

test('free-shipping threshold uses the subtotal before the discount', () => {
  const cart = cartOf([1, 1], [9, 1], [15, 2]) // 75.00, 67.50 after WELCOME10
  assert.equal(shipping(cart, ['WELCOME10']), 0)
  assert.equal(freeShippingProgress(cart).unlocked, true)
  assert.equal(total(cart, ['WELCOME10']), 67.5)
})
