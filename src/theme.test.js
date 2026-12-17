import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_KEY, parseTheme, readStoredTheme, systemTheme, resolveTheme, otherTheme, saveTheme, applyTheme } from './theme.js'

const memoryStorage = (initial = {}) => {
  const data = { ...initial }
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v }, data }
}
const brokenStorage = {
  getItem() { throw new Error('denied') },
  setItem() { throw new Error('denied') },
}
const media = (dark) => () => ({ matches: dark })

test('parseTheme accepts only light and dark', () => {
  assert.equal(parseTheme('light'), 'light')
  assert.equal(parseTheme('dark'), 'dark')
  for (const bad of ['', 'blue', null, undefined, 1]) assert.equal(parseTheme(bad), null)
})

test('with nothing saved the device setting decides', () => {
  assert.equal(resolveTheme(memoryStorage(), media(true)), 'dark')
  assert.equal(resolveTheme(memoryStorage(), media(false)), 'light')
})

test('a saved theme wins over the device setting', () => {
  assert.equal(resolveTheme(memoryStorage({ [THEME_KEY]: 'light' }), media(true)), 'light')
  assert.equal(resolveTheme(memoryStorage({ [THEME_KEY]: 'dark' }), media(false)), 'dark')
})

test('an invalid saved value falls back to the device setting', () => {
  assert.equal(resolveTheme(memoryStorage({ [THEME_KEY]: 'purple' }), media(true)), 'dark')
})

test('unavailable storage and matchMedia do not throw', () => {
  assert.equal(readStoredTheme(brokenStorage), null)
  assert.equal(resolveTheme(brokenStorage, media(true)), 'dark')
  assert.equal(systemTheme(() => { throw new Error('no matchMedia') }), 'light')
  assert.equal(saveTheme(brokenStorage, 'dark'), false)
})

test('saveTheme stores the choice', () => {
  const storage = memoryStorage()
  assert.equal(saveTheme(storage, 'dark'), true)
  assert.equal(readStoredTheme(storage), 'dark')
})

test('otherTheme flips between the two themes', () => {
  assert.equal(otherTheme('light'), 'dark')
  assert.equal(otherTheme('dark'), 'light')
})

test('applyTheme sets data-theme and color-scheme on the root', () => {
  const attrs = {}
  const root = { setAttribute: (k, v) => { attrs[k] = v }, style: {} }
  applyTheme(root, 'dark')
  assert.equal(attrs['data-theme'], 'dark')
  assert.equal(root.style.colorScheme, 'dark')
})
