import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
  listCompanies,
  createCompany,
  updateCompany,
  deleteCompany,
} from '@repo/db';
import {
  ListCompaniesRequestSchema,
  CreateCompanyRequestSchema,
  UpdateCompanyRequestSchema,
  DeleteCompanyRequestSchema,
} from '@repo/schema';
import { authMiddleware } from '../middleware/auth.js';
import { db } from '../db.js';

const company = new Hono();

company.use('/*', authMiddleware);

company.post('/list', zValidator('json', ListCompaniesRequestSchema), async (c) => {
  const { page, limit } = c.req.valid('json');
  const result = await listCompanies(db, { page, limit });
  return c.json(result);
});

company.post('/create', zValidator('json', CreateCompanyRequestSchema), async (c) => {
  const body = c.req.valid('json');
  await createCompany(db, { name: body.name, note: body.note ?? null });
  return c.json({ success: true });
});

company.post('/update', zValidator('json', UpdateCompanyRequestSchema), async (c) => {
  const body = c.req.valid('json');
  await updateCompany(db, { id: body.id, name: body.name, note: body.note ?? null });
  return c.json({ success: true });
});

company.post('/delete', zValidator('json', DeleteCompanyRequestSchema), async (c) => {
  const { id } = c.req.valid('json');
  try {
    await deleteCompany(db, { id });
    return c.json({ success: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : '削除に失敗しました';
    return c.json({ success: false, message }, 400);
  }
});

export default company;
