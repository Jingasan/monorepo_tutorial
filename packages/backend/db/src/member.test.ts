import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { Kysely } from 'kysely';
import { createTestDb } from './test-utils.js';
import { createCompany } from './company.js';
import { createDepartment } from './department.js';
import {
  listMembers,
  createMember,
  updateMember,
  deleteMember,
} from './member.js';
import type { DB } from './types.js';

let db: Kysely<DB>;
let departmentId: string;

beforeEach(async () => {
  db = await createTestDb();
  await createCompany(db, { name: 'テスト企業', note: null });
  const companies = await db.selectFrom('company').select('id').execute();
  const companyId = companies[0].id;
  await createDepartment(db, { number: 1, name: '開発部', companyId, note: null });
  const departments = await db.selectFrom('department').select('id').execute();
  departmentId = departments[0].id;
});

afterEach(async () => {
  await db.destroy();
});

describe('listMembers', () => {
  it('空のDBでは空配列を返す', async () => {
    const result = await listMembers(db, { page: 1, limit: 20 });
    expect(result.data).toEqual([]);
    expect(result.pagination.total).toBe(0);
  });

  it('作成済みの従業員を一覧取得できる', async () => {
    await createMember(db, { number: 100, name: '山田太郎', departmentId, note: null });
    const result = await listMembers(db, { page: 1, limit: 20 });
    expect(result.data).toHaveLength(1);
    expect(result.data[0].name).toBe('山田太郎');
  });
});

describe('createMember', () => {
  it('従業員を作成できる', async () => {
    await createMember(db, { number: 100, name: '山田太郎', departmentId, note: '備考' });
    const result = await listMembers(db, { page: 1, limit: 20 });
    expect(result.data[0].name).toBe('山田太郎');
    expect(result.data[0].number).toBe(100);
    expect(result.data[0].departmentId).toBe(departmentId);
  });
});

describe('updateMember', () => {
  it('従業員を更新できる', async () => {
    await createMember(db, { number: 100, name: '旧名前', departmentId, note: null });
    const list1 = await listMembers(db, { page: 1, limit: 20 });
    const id = list1.data[0].id;

    await updateMember(db, { id, number: 200, name: '新名前', departmentId, note: '更新' });
    const list2 = await listMembers(db, { page: 1, limit: 20 });
    expect(list2.data[0].name).toBe('新名前');
    expect(list2.data[0].number).toBe(200);
  });
});

describe('deleteMember', () => {
  it('従業員を削除できる', async () => {
    await createMember(db, { number: 100, name: '削除対象', departmentId, note: null });
    const list1 = await listMembers(db, { page: 1, limit: 20 });
    const id = list1.data[0].id;

    await deleteMember(db, { id });
    const list2 = await listMembers(db, { page: 1, limit: 20 });
    expect(list2.data).toHaveLength(0);
  });
});
