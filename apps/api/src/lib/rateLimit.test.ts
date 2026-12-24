import { describe, expect, test } from 'vitest'
import { createRateLimiter } from './rateLimit'

describe('createRateLimiter', () => {
  test('cho đủ hạn mức rồi chặn, mỗi khóa tính riêng', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1_000, now: () => 0 })
    expect([limiter.take('a'), limiter.take('a'), limiter.take('a')]).toEqual([true, true, false])
    expect(limiter.take('b')).toBe(true)
  })

  test('hết khoảng thời gian thì đếm lại từ đầu', () => {
    let now = 0
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000, now: () => now })
    expect(limiter.take('a')).toBe(true)
    now = 999
    expect(limiter.take('a')).toBe(false)
    now = 1_000
    expect(limiter.take('a')).toBe(true)
  })
})
