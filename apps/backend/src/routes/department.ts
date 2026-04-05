import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '@repo/db';
import {
  ListDepartmentsRequestSchema,
  CreateDepartmentRequestSchema,
  UpdateDepartmentRequestSchema,
  DeleteDepartmentRequestSchema,
} from '@repo/schema';
import { authMiddleware } from '../middleware/auth.js';
import { db } from '../db.js';

const department = new Hono();

department.use('/*', authMiddleware);

department.post('/list', zValidator('json', ListDepartmentsRequestSchema), async (c) => {
  const { page, limit } = c.req.valid('json');
  const result = await listDepartments(db, { page, limit });
  return c.json(result);
});

department.post('/create', zValidator('json', CreateDepartmentRequestSchema), async (c) => {
  const body = c.req.valid('json');
  await createDepartment(db, { number: body.number, name: body.name, companyId: body.companyId, note: body.note ?? null });
  return c.json({ success: true });
});

department.post('/update', zValidator('json', UpdateDepartmentRequestSchema), async (c) => {
  const body = c.req.valid('json');
  await updateDepartment(db, { id: body.id, number: body.number, name: body.name, companyId: body.companyId, note: body.note ?? null });
  return c.json({ success: true });
});

department.post('/delete', zValidator('json', DeleteDepartmentRequestSchema), async (c) => {
  const { id } = c.req.valid('json');
  try {
    await deleteDepartment(db, { id });
    return c.json({ success: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : '削除に失敗しました';
    return c.json({ success: false, message }, 400);
  }
});

export default department;
