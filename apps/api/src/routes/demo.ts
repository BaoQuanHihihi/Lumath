/** Tài khoản demo (F01): đăng nhập một chạm và khôi phục dữ liệu mẫu. */
import { Hono } from 'hono'
import { CLIENT_IP_HEADER, withClientIp } from '../lib/clientIp'
import { AppError, forbidden } from '../lib/errors'
import { createRateLimiter, type RateLimiter } from '../lib/rateLimit'
import { type AuthVariables, requireAuth } from '../middleware/auth'
import type { Runtime } from '../runtime'
import { isDemoUser, signInDemo } from '../services/demo'
import { resetDemoData } from '../services/demoData'

const DEMO_ONLY = 'Chỉ tài khoản dùng thử mới khôi phục được dữ liệu mẫu.'

/**
 * Ai cũng gọi được đăng nhập demo, mà mỗi lần gọi đều băm mật khẩu và ghi một phiên.
 * Hạn mức đủ rộng cho cả lớp cùng bấm thử qua chung một mạng.
 */
const LOGIN_LIMIT = { limit: 60, windowMs: 60_000 }

const tooManyLogins = () =>
  new AppError(
    429,
    'too_many_requests',
    'Có quá nhiều lượt dùng thử từ mạng của bạn. Chờ một phút rồi thử lại.',
  )

export function demoRoutes(
  { env, db, auth }: Pick<Runtime, 'env' | 'db' | 'auth'>,
  loginLimiter: RateLimiter = createRateLimiter(LOGIN_LIMIT),
) {
  return new Hono<{ Variables: AuthVariables }>()
    .post('/login', async (c) => {
      const { headers } = withClientIp(c.req.raw, c.env, env.trustProxy)
      if (!loginLimiter.take(headers.get(CLIENT_IP_HEADER) ?? '')) throw tooManyLogins()
      const response = await signInDemo(auth, env.betterAuthSecret, headers)
      for (const cookie of response.headers.getSetCookie()) {
        c.header('Set-Cookie', cookie, { append: true })
      }
      const { user } = (await response.json()) as {
        user: { id: string; name: string; email: string }
      }
      return c.json({ user: { id: user.id, name: user.name, email: user.email } }, 200)
    })
    .post('/reset', requireAuth(auth), async (c) => {
      const user = c.get('user')
      if (!isDemoUser(user)) throw forbidden(DEMO_ONLY)
      return c.json({ ok: true as const, ...(await resetDemoData(db, user.id)) }, 200)
    })
}
