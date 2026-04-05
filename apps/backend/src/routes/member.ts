import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import {
  listMembers,
  createMember,
  updateMember,
  deleteMember,
} from '@repo/db';
import {
  ListMembersRequestSchema,
  CreateMemberRequestSchema,
  UpdateMemberRequestSchema,
  DeleteMemberRequestSchema,
} from '@repo/schema';
import { authMiddleware } from '../middleware/auth.js';
import { db } from '../db.js';

const member = new Hono();

member.use('/*', authMiddleware);

member.post('/list', zValidator('json', ListMembersRequestSchema), async (c) => {
  const { page, limit } = c.req.valid('json');
  const result = await listMembers(db, { page, limit });
  return c.json(result);
});

member.post('/create', zValidator('json', CreateMemberRequestSchema), async (c) => {
  const body = c.req.valid('json');
  await createMember(db, { number: body.number, name: body.name, departmentId: body.departmentId, note: body.note ?? null });
  return c.json({ success: true });
});

member.post('/update', zValidator('json', UpdateMemberRequestSchema), async (c) => {
  const body = c.req.valid('json');
  await updateMember(db, { id: body.id, number: body.number, name: body.name, departmentId: body.departmentId, note: body.note ?? null });
  return c.json({ success: true });
});

member.post('/delete', zValidator('json', DeleteMemberRequestSchema), async (c) => {
  const { id } = c.req.valid('json');
  try {
    await deleteMember(db, { id });
    return c.json({ success: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : '削除に失敗しました';
    return c.json({ success: false, message }, 400);
  }
});

export default member;
