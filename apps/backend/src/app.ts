import { Hono } from 'hono';
import { cors } from 'hono/cors';
import authRouter from './routes/auth.js';
import companyRouter from './routes/company.js';
import departmentRouter from './routes/department.js';
import memberRouter from './routes/member.js';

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
app.route('/companies', companyRouter);
app.route('/departments', departmentRouter);
app.route('/members', memberRouter);

export default app;
