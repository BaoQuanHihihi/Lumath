/** Giới hạn số lượt theo khóa trong từng khoảng thời gian cố định; đếm trong bộ nhớ của tiến trình. */
export interface RateLimiter {
  /** Tính một lượt cho `key`; `false` khi khóa này đã hết lượt. */
  take: (key: string) => boolean
}

export interface RateLimitOptions {
  limit: number
  windowMs: number
  now?: () => number
}

export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
}: RateLimitOptions): RateLimiter {
  let windowStart = now()
  // Mỗi khoảng thời gian dùng một Map mới nên bộ đếm không phình ra theo số địa chỉ đã gặp.
  let counts = new Map<string, number>()
  return {
    take(key) {
      if (now() - windowStart >= windowMs) {
        windowStart = now()
        counts = new Map()
      }
      const used = counts.get(key) ?? 0
      if (used >= limit) return false
      counts.set(key, used + 1)
      return true
    },
  }
}
