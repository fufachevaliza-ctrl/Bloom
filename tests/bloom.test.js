import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { calculateProgress, getGrowthStage } from '../src/bloom.js'

function tasks(...states) {
  return states.map((completed, index) => ({
    id: `task-${index + 1}`,
    title: `Задача ${index + 1}`,
    completed,
    completedAt: completed ? '2026-12-13T10:00:00.000Z' : null,
  }))
}

describe('calculateProgress', () => {
  test('считает долю выполненных задач', () => {
    const input = tasks(true, false, false)

    assert.ok(Math.abs(calculateProgress(input) - (1 / 3) * 100) < 1e-10)
  })

  test('возвращает 100%, когда выполнены все задачи', () => {
    assert.equal(calculateProgress(tasks(true, true, true)), 100)
  })

  test('возвращает 0% для пустой цели', () => {
    assert.equal(calculateProgress([]), 0)
  })
})

describe('getGrowthStage', () => {
  const cases = [
    { progress: 0, expected: 'seed' },
    { progress: 24, expected: 'seed' },
    { progress: 25, expected: 'sprout' },
    { progress: 49, expected: 'sprout' },
    { progress: 50, expected: 'bud' },
    { progress: 99, expected: 'bud' },
    { progress: 100, expected: 'bloom' },
  ]

  for (const { progress, expected } of cases) {
    test(`${progress}% соответствует стадии ${expected}`, () => {
      assert.equal(getGrowthStage(progress).id, expected)
    })
  }

  test('пустая цель остаётся на стадии семени', () => {
    assert.equal(getGrowthStage(calculateProgress([])).id, 'seed')
  })
})
