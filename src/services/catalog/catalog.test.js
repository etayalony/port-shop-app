import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listProducts, getProduct, listCategories, productImage, productImageAlt, PLACEHOLDER_IMAGE, LOW_STOCK_THRESHOLD, isLowStock } from './index.js'

const PUBLIC = join(fileURLToPath(import.meta.url), '..', '..', '..', '..', 'public')
const MAX_IMAGE_BYTES = 150 * 1024

test('lists the 16 products, each with a name, price and category', () => {
  const all = listProducts()
  assert.equal(all.length, 16)
  for (const p of all) {
    assert.ok(p.name && p.category)
    assert.ok(p.price > 0)
  }
})

test('product ids are unique', () => {
  const ids = listProducts().map((p) => p.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('getProduct finds by id and returns undefined for an unknown id', () => {
  assert.equal(getProduct(6).name, 'Ceramic Mug')
  assert.equal(getProduct(999), undefined)
})

test('listCategories has no duplicates', () => {
  const cats = listCategories()
  assert.equal(new Set(cats).size, cats.length)
  assert.ok(cats.includes('Drinkware'))
})

test('every product has an existing, small image file with alt text', () => {
  for (const p of listProducts()) {
    assert.match(p.image, /^images\/products\/[\w-]+\.jpg$/, `${p.name} image path`)
    const file = join(PUBLIC, p.image)
    assert.ok(existsSync(file), `${p.name}: ${p.image} is missing`)
    assert.ok(statSync(file).size < MAX_IMAGE_BYTES, `${p.name}: image is over 150 KB`)
    assert.ok(p.imageAlt && p.imageAlt.trim().length > 0, `${p.name} has no alt text`)
  }
})

test('every product image has credit data and is listed in CREDITS.md', () => {
  const credits = readFileSync(join(PUBLIC, 'images', 'CREDITS.md'), 'utf8')
  for (const p of listProducts()) {
    const { author, authorUrl, sourceUrl, license } = p.credit ?? {}
    assert.ok(author && license, `${p.name} credit needs author and licence`)
    assert.match(authorUrl, /^https:\/\//)
    assert.match(sourceUrl, /^https:\/\//)
    assert.ok(credits.includes(p.image.replace('images/', '')), `${p.image} missing from CREDITS.md`)
  }
})

test('product images are all different files', () => {
  const images = listProducts().map((p) => p.image)
  assert.equal(new Set(images).size, images.length)
})

test('the placeholder image exists', () => {
  assert.ok(existsSync(join(PUBLIC, PLACEHOLDER_IMAGE)))
})

test('productImage falls back to the placeholder when a product has no image', () => {
  assert.equal(productImage(getProduct(6)), getProduct(6).image)
  assert.equal(productImage({ id: 99, name: 'No Photo' }), PLACEHOLDER_IMAGE)
  assert.equal(productImage(undefined), PLACEHOLDER_IMAGE)
})

test('productImageAlt is empty when the product has no image of its own', () => {
  assert.equal(productImageAlt(getProduct(6)), getProduct(6).imageAlt)
  assert.equal(productImageAlt({ id: 99, name: 'No Photo' }), '')
})

test('isLowStock is true for stock 0 to the threshold', () => {
  assert.equal(LOW_STOCK_THRESHOLD, 5)
  for (const stock of [0, 1, 5]) assert.equal(isLowStock({ id: 99, stock }), true, `stock ${stock}`)
})

test('isLowStock is false above the threshold', () => {
  for (const stock of [6, 7, 100]) assert.equal(isLowStock({ id: 99, stock }), false, `stock ${stock}`)
})

test('isLowStock is false when stock is missing, and for a missing product', () => {
  assert.equal(isLowStock({ id: 99 }), false)
  assert.equal(isLowStock({ id: 99, stock: undefined }), false)
  assert.equal(isLowStock({ id: 99, stock: null }), false)
  assert.equal(isLowStock(undefined), false)
  assert.equal(isLowStock(null), false)
})

test('catalog has low stock, well stocked and no-stock products', () => {
  const all = listProducts()
  assert.ok(all.some(isLowStock))
  assert.ok(all.some((p) => typeof p.stock === 'number' && !isLowStock(p)))
  assert.ok(all.some((p) => p.stock === undefined))
  for (const p of all) assert.ok(p.stock === undefined || (Number.isInteger(p.stock) && p.stock >= 0), `${p.name} stock`)
})
