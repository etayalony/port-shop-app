import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { loadCart, addToCart } from './services/cart/index.js'
import { listProducts, getProduct } from './services/catalog/index.js'
import {
  subtotal, discount, shipping, total, applyPromoCode, PROMO_ERROR, SHIPPING_FLAT, FREE_SHIPPING_THRESHOLD,
} from './services/pricing/index.js'

const oneLine = (productId) => [{ productId, qty: 1 }]
// Prices: 1=54.00, 5=12.50, 14=89.00
const FREE = 14
const PAID = 5

test('buy now totals: below the threshold pays flat shipping', () => {
  const cart = oneLine(PAID)
  assert.ok(subtotal(cart) < FREE_SHIPPING_THRESHOLD)
  assert.equal(shipping(cart), SHIPPING_FLAT)
  assert.equal(total(cart), 20.49)
})

test('buy now totals: at or above the threshold ships free', () => {
  const cart = oneLine(FREE)
  assert.ok(subtotal(cart) >= FREE_SHIPPING_THRESHOLD)
  assert.equal(shipping(cart), 0)
  assert.equal(total(cart), subtotal(cart))
})

test('buy now totals: WELCOME10 and FREESHIP stack', () => {
  const cart = oneLine(PAID)
  const codes = applyPromoCode(applyPromoCode([], 'welcome10').codes, ' FREESHIP ').codes
  assert.deepEqual(codes, ['WELCOME10', 'FREESHIP'])
  assert.equal(discount(cart, codes), 1.25)
  assert.equal(shipping(cart, codes), 0)
  assert.equal(total(cart, codes), 11.25)
})

test('buy now totals: an unknown code is rejected and changes nothing', () => {
  const result = applyPromoCode(['WELCOME10'], 'NOPE')
  assert.equal(result.ok, false)
  assert.equal(result.error, PROMO_ERROR)
  assert.deepEqual(result.codes, ['WELCOME10'])
})

test('pricing a one-line buy now cart leaves the real cart untouched', () => {
  const cart = addToCart(loadCart(), PAID)
  const before = JSON.stringify(cart)
  total(oneLine(PAID), ['WELCOME10'])
  assert.equal(JSON.stringify(cart), before)
})

test('every product card shows Buy now, the cart does not', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: ProductGrid } = await server.ssrLoadModule('/src/components/ProductGrid.jsx')
    const { default: Cart } = await server.ssrLoadModule('/src/components/Cart.jsx')
    const products = listProducts()
    const grid = renderToStaticMarkup(
      createElement(ProductGrid, {
        products, categories: ['All'], category: 'All', sort: 'featured',
        onCategory() {}, onSortChange() {}, onAdd() {}, onBuyNow() {},
      }),
    )
    assert.equal(grid.split('>Buy now<').length - 1, products.length)
    const cart = renderToStaticMarkup(
      createElement(Cart, { cart: loadCart(), setCart() {}, promoCodes: [], setPromoCodes() {} }),
    )
    assert.ok(!cart.includes('Buy now'))
  } finally {
    await server.close()
  }
})

test('the checkout view shows the product and totals, and the product must exist', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  try {
    const { default: BuyNowCheckout } = await server.ssrLoadModule('/src/components/BuyNowCheckout.jsx')
    const html = renderToStaticMarkup(
      createElement(BuyNowCheckout, { productId: PAID, promoCodes: [], setPromoCodes() {}, onBack() {} }),
    )
    assert.ok(html.includes(getProduct(PAID).name))
    assert.ok(html.includes('Back to shop'))
    assert.ok(html.includes('$20.49')) // 12.50 + 7.99
    assert.equal(getProduct(99999), undefined)
  } finally {
    await server.close()
  }
})
