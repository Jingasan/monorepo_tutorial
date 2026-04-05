import { createMiddleware } from 'hono/factory';
import { getCookie } from 'hono/cookie';

export const authMiddleware = createMiddleware(async (c, next) => {
  const auth = getCookie(c, 'auth');
  if (!auth) {
    return c.json({ success: false, message: '認証が必要です' }, 401);
  }
  await next();
});
