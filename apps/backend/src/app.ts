import { Hono } from 'hono';
import { cors } from 'hono/cors';
import authRouter from './routes/auth.js';

const app = new Hono();

app.use(
  '/*',
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  }),
);

app.get('/health', (c) => c.json({ status: 'ok' }));
app.route('/auth', authRouter);

export default app;
