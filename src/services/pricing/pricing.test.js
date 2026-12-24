import test from 'node:test'
import assert from 'node:assert/strict'
import { subtotal, qualifiesForFreeShipping, shipping, total, freeShippingProgress, SHIPPING_FLAT, FREE_SHIPPING_THRESHOLD } from './index.js'
import { getProduct } from '../catalog/index.js'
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

// Product prices: 1=54.00, 2=22.50, 5=12.50, 6=14.00, 7=9.99, 8=38.00, 9=11.00, 10=46.00, 14=89.00, 15=5.00
const cartOf = (...lines) => lines.map(([productId, qty]) => ({ productId, qty }))

test('threshold is $50', () => {
  assert.equal(FREE_SHIPPING_THRESHOLD, 50)
})

test('empty cart: shipping 0, nothing earned towards free shipping', () => {
  assert.equal(shipping([]), 0)
  assert.deepEqual(freeShippingProgress([]), { remaining: FREE_SHIPPING_THRESHOLD, percent: 0, unlocked: false })
})

test('below threshold: flat shipping, remaining and percent', () => {
  const cart = cartOf([10, 1]) // 46.00
  assert.equal(shipping(cart), SHIPPING_FLAT)
  const p = freeShippingProgress(cart)
  assert.equal(p.unlocked, false)
  assert.equal(p.remaining, 4)
  assert.equal(p.percent, 92)
})

test('one cent below threshold stays locked (cents-safe)', () => {
  const cart = cartOf([15, 8], [7, 1]) // 49.99
  assert.equal(shipping(cart), SHIPPING_FLAT)
  const p = freeShippingProgress(cart)
  assert.equal(p.unlocked, false)
  assert.equal(p.remaining, 0.01)
})

test('exactly at threshold: unlocked, free shipping, full bar', () => {
  const cart = cartOf([15, 10]) // 50.00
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
  const cart = cartOf([2, 1], [5, 1], [15, 2]) // 45.00
  assert.equal(shipping(cart), SHIPPING_FLAT)
  assert.equal(shipping(setQty(cart, 15, 3)), 0) // 50.00
})

test('qualifiesForFreeShipping: below, exactly at and above the threshold', () => {
  assert.equal(qualifiesForFreeShipping(49.99), false)
  assert.equal(qualifiesForFreeShipping(50), true)
  assert.equal(qualifiesForFreeShipping(50.0), true)
  assert.equal(qualifiesForFreeShipping(89), true)
  assert.equal(qualifiesForFreeShipping(5), false)
})

test('product card note matches the catalog: $54 and over qualify, $46 does not', () => {
  assert.equal(qualifiesForFreeShipping(getProduct(1).price), true)
  assert.equal(qualifiesForFreeShipping(getProduct(10).price), false)
})
