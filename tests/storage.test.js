import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { DATA_STORAGE_KEY, loadAppData } from '../src/storage.js'

class MemoryStorage {
  constructor(entries = []) {
    this.values = new Map(entries)
    this.writeCount = 0
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null
  }

  setItem(key, value) {
    this.writeCount += 1
    this.values.set(key, String(value))
  }
}

describe('loadAppData', () => {
  test('не перезаписывает повреждённый JSON', () => {
    const rawValue = '{"schemaVersion":1,"users":['
    const storage = new MemoryStorage([[DATA_STORAGE_KEY, rawValue]])

    const result = loadAppData(storage)

    assert.equal(result.canPersist, false)
    assert.deepEqual(result.data.users, [])
    assert.match(result.warning, /повреждены/i)
    assert.equal(storage.getItem(DATA_STORAGE_KEY), rawValue)
    assert.equal(storage.writeCount, 0)
  })

  test('не перезаписывает данные неизвестной версии', () => {
    const rawValue = JSON.stringify({ schemaVersion: 999, users: [] })
    const storage = new MemoryStorage([[DATA_STORAGE_KEY, rawValue]])

    const result = loadAppData(storage)

    assert.equal(result.canPersist, false)
    assert.deepEqual(result.data.users, [])
    assert.match(result.warning, /не поддерживается/i)
    assert.equal(storage.getItem(DATA_STORAGE_KEY), rawValue)
    assert.equal(storage.writeCount, 0)
  })
})
