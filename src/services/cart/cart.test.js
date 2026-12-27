import test from 'node:test'
import assert from 'node:assert/strict'
import { loadCart, addToCart, setQty, itemCount, canAddMore, MAX_QTY_PER_PRODUCT } from './index.js'

test('the signed-in user starts with a mug and two notebooks', () => {
  assert.deepEqual(loadCart(), [
    { productId: 6, qty: 1 },
    { productId: 5, qty: 2 },
  ])
  assert.equal(itemCount(loadCart()), 3)
})

test('loadCart returns a copy, so callers cannot change the stored cart', () => {
  loadCart()[0].qty = 99
  assert.equal(loadCart()[0].qty, 1)
})

test('addToCart increments existing and appends new', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 6).find((l) => l.productId === 6).qty, 2)
  assert.equal(addToCart(cart, 1).length, 3)
})

test('addToCart ignores an unknown product', () => {
  const cart = loadCart()
  assert.equal(addToCart(cart, 999), cart)
})

test('setQty removes the line at zero and updates otherwise', () => {
  const cart = loadCart()
  assert.equal(setQty(cart, 6, 0).some((l) => l.productId === 6), false)
  assert.equal(setQty(cart, 5, 4).find((l) => l.productId === 5).qty, 4)
})

const withQty = (qty) => [{ productId: 6, qty }]

test('the limit is 10 units per product', () => {
  assert.equal(MAX_QTY_PER_PRODUCT, 10)
})

test('addToCart works up to the limit', () => {
  let cart = []
  for (let i = 0; i < MAX_QTY_PER_PRODUCT; i++) cart = addToCart(cart, 6)
  assert.equal(cart.find((l) => l.productId === 6).qty, MAX_QTY_PER_PRODUCT)
  assert.equal(canAddMore(withQty(MAX_QTY_PER_PRODUCT - 1), 6), true)
})

test('addToCart past the limit leaves the cart unchanged', () => {
  const cart = withQty(MAX_QTY_PER_PRODUCT)
  assert.equal(canAddMore(cart, 6), false)
  assert.equal(addToCart(cart, 6), cart)
})

test('limits are per product', () => {
  const cart = addToCart(withQty(MAX_QTY_PER_PRODUCT), 5)
  assert.equal(cart.find((l) => l.productId === 5).qty, 1)
})

test('setQty up to the limit works, past it leaves the cart unchanged', () => {
  const cart = loadCart()
  assert.equal(setQty(cart, 5, MAX_QTY_PER_PRODUCT).find((l) => l.productId === 5).qty, MAX_QTY_PER_PRODUCT)
  assert.equal(setQty(cart, 5, MAX_QTY_PER_PRODUCT + 1), cart)
})

test('a cart above the limit is kept, cannot grow, and can shrink or be removed', () => {
  const cart = withQty(MAX_QTY_PER_PRODUCT + 2)
  assert.equal(addToCart(cart, 6), cart)
  assert.equal(setQty(cart, 6, MAX_QTY_PER_PRODUCT + 3), cart)
  assert.equal(setQty(cart, 6, MAX_QTY_PER_PRODUCT + 2).find((l) => l.productId === 6).qty, MAX_QTY_PER_PRODUCT + 2)
  assert.equal(setQty(cart, 6, MAX_QTY_PER_PRODUCT + 1).find((l) => l.productId === 6).qty, MAX_QTY_PER_PRODUCT + 1)
  assert.equal(setQty(cart, 6, 0).length, 0)
})
