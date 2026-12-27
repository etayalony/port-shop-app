import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getDeliveryAddress } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('getDeliveryAddress returns only name and city for a shopper with a saved address', () => {
  assert.deepEqual(getDeliveryAddress(), { name: 'Alex Rivera', city: 'Springfield' })
  assert.deepEqual(
    getDeliveryAddress({ id: 'u_2', name: 'Sam Lee', email: 's@example.com', address: '1 Main St, Rivertown', city: 'Rivertown' }),
    { name: 'Sam Lee', city: 'Rivertown' },
  )
})

test('getDeliveryAddress returns null for a shopper without a saved address', () => {
  assert.equal(getDeliveryAddress({ id: 'u_3', name: 'Kim Poe', email: 'k@example.com' }), null)
  assert.equal(getDeliveryAddress({ id: 'u_3', name: 'Kim Poe', email: 'k@example.com', address: '', city: '' }), null)
})
