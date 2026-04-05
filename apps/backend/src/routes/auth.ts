import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

const auth = new Hono();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

auth.post('/login', zValidator('json', loginSchema), async (c) => {
  const { email, password } = c.req.valid('json');
  const mockEmail = process.env.MOCK_EMAIL;
  const mockPassword = process.env.MOCK_PASSWORD;

  if (email !== mockEmail || password !== mockPassword) {
    return c.json({ success: false, message: 'メールアドレスまたはパスワードが違います' }, 401);
  }

  setCookie(c, 'auth', 'authenticated', {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
  });

  return c.json({ success: true });
});

auth.post('/logout', async (c) => {
  deleteCookie(c, 'auth', { path: '/' });
  return c.json({ success: true });
});

export default auth;
