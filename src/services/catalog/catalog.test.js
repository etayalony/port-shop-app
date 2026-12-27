import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  listProducts, getProduct, listCategories, filterByCategory, ALL_CATEGORIES, productImage, productImageAlt, PLACEHOLDER_IMAGE,
  sortProducts, normalizeSort, SORT_OPTIONS, DEFAULT_SORT, productCountLabel,
} from './index.js'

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

const SAMPLE = [
  { id: 1, price: 20 },
  { id: 2, price: 10 },
  { id: 3, price: 20 },
  { id: 4, price: 5 },
  { id: 5, price: 10 },
]
const ids = (list) => list.map((p) => p.id)

test('sort options are featured, price-asc and price-desc, with featured as the default', () => {
  assert.deepEqual(SORT_OPTIONS.map((o) => o.value), ['featured', 'price-asc', 'price-desc'])
  assert.equal(DEFAULT_SORT, 'featured')
})

test('sortProducts featured keeps the catalog order', () => {
  assert.deepEqual(ids(sortProducts(SAMPLE, 'featured')), [1, 2, 3, 4, 5])
})

test('sortProducts price-asc orders cheapest first, ties keep catalog order', () => {
  assert.deepEqual(ids(sortProducts(SAMPLE, 'price-asc')), [4, 2, 5, 1, 3])
})

test('sortProducts price-desc orders dearest first, ties keep catalog order', () => {
  assert.deepEqual(ids(sortProducts(SAMPLE, 'price-desc')), [1, 3, 2, 5, 4])
})

test('sortProducts falls back to featured for an unknown or missing value', () => {
  for (const bad of ['rating', '', undefined, null, 'PRICE-ASC', 42]) {
    assert.deepEqual(ids(sortProducts(SAMPLE, bad)), [1, 2, 3, 4, 5])
  }
  assert.equal(normalizeSort('rating'), 'featured')
  assert.equal(normalizeSort('price-asc'), 'price-asc')
})

test('sortProducts returns a new array and does not mutate its input or the catalog', () => {
  const before = ids(listProducts())
  const input = [...SAMPLE]
  assert.notEqual(sortProducts(input, 'featured'), input)
  sortProducts(input, 'price-asc')
  assert.deepEqual(input, SAMPLE)
  sortProducts(listProducts(), 'price-desc')
  assert.deepEqual(ids(listProducts()), before)
})

test('sortProducts orders the real catalog by price in both directions', () => {
  const asc = sortProducts(listProducts(), 'price-asc').map((p) => p.price)
  const desc = sortProducts(listProducts(), 'price-desc').map((p) => p.price)
  assert.deepEqual(asc, [...asc].sort((a, b) => a - b))
  assert.deepEqual(desc, [...asc].reverse())
  assert.equal(asc.length, 16)
})

test('filterByCategory returns only the products of each category', () => {
  const cats = listCategories()
  assert.ok(cats.length > 1)
  for (const category of cats) {
    const result = filterByCategory(category)
    assert.ok(result.length > 0, `${category} has products`)
    assert.ok(result.every((p) => p.category === category))
    assert.equal(result.length, listProducts().filter((p) => p.category === category).length)
  }
})

test('the categories together cover all 16 products exactly once', () => {
  const ids = listCategories().flatMap((c) => filterByCategory(c).map((p) => p.id))
  assert.equal(ids.length, 16)
  assert.equal(new Set(ids).size, 16)
})

test('filterByCategory with All, nothing or an unknown category returns every product', () => {
  assert.equal(filterByCategory(ALL_CATEGORIES).length, 16)
  assert.deepEqual(filterByCategory(ALL_CATEGORIES), listProducts())
  assert.deepEqual(filterByCategory(undefined), listProducts())
  assert.deepEqual(filterByCategory('Nope'), listProducts())
})

test('filterByCategory keeps the order of its input, so it combines with a sort', () => {
  const sorted = [...listProducts()].sort((a, b) => b.price - a.price)
  for (const category of [ALL_CATEGORIES, ...listCategories()]) {
    const result = filterByCategory(category, sorted)
    const expected = category === ALL_CATEGORIES ? sorted : sorted.filter((p) => p.category === category)
    assert.deepEqual(result.map((p) => p.id), expected.map((p) => p.id))
  }
})

test('productCountLabel: all categories, no suffix', () => {
  assert.equal(productCountLabel(listProducts().length, ALL_CATEGORIES), 'Showing 16 products')
  assert.equal(productCountLabel(5), 'Showing 5 products')
  assert.equal(productCountLabel(5, 'Nope'), 'Showing 5 products')
})

test('productCountLabel: category adds the suffix and matches the filtered count', () => {
  const category = listCategories()[0]
  const n = filterByCategory(category).length
  assert.equal(productCountLabel(n, category), `Showing ${n} ${n === 1 ? 'product' : 'products'} in ${category}`)
  assert.equal(productCountLabel(3, 'Apparel'), 'Showing 3 products in Apparel')
})

test('productCountLabel: singular for one, plural for zero', () => {
  assert.equal(productCountLabel(1, ALL_CATEGORIES), 'Showing 1 product')
  assert.equal(productCountLabel(1, 'Apparel'), 'Showing 1 product in Apparel')
  assert.equal(productCountLabel(0, ALL_CATEGORIES), 'Showing 0 products')
})

test('productCountLabel does not depend on sort order', () => {
  const items = filterByCategory('Apparel')
  for (const o of SORT_OPTIONS) {
    assert.equal(productCountLabel(sortProducts(items, o.value).length, 'Apparel'), productCountLabel(items.length, 'Apparel'))
  }
})
