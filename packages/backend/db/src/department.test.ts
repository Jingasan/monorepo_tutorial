import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { Kysely } from 'kysely';
import { createTestDb } from './test-utils.js';
import { createCompany } from './company.js';
import {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from './department.js';
import type { DB } from './types.js';

let db: Kysely<DB>;
let companyId: string;

beforeEach(async () => {
  db = await createTestDb();
  // テスト用企業を事前作成
  await createCompany(db, { name: 'テスト企業', note: null });
  const companies = await db.selectFrom('company').select('id').execute();
  companyId = companies[0].id;
});

afterEach(async () => {
  await db.destroy();
});

describe('listDepartments', () => {
  it('空のDBでは空配列を返す', async () => {
    const result = await listDepartments(db, { page: 1, limit: 20 });
    expect(result.data).toEqual([]);
    expect(result.pagination.total).toBe(0);
  });

  it('作成済みの部門を一覧取得できる', async () => {
    await createDepartment(db, { number: 1, name: '開発部', companyId, note: null });
    const result = await listDepartments(db, { page: 1, limit: 20 });
    expect(result.data).toHaveLength(1);
    expect(result.data[0].name).toBe('開発部');
  });
});

describe('createDepartment', () => {
  it('部門を作成できる', async () => {
    await createDepartment(db, { number: 1, name: '開発部', companyId, note: '備考' });
    const result = await listDepartments(db, { page: 1, limit: 20 });
    expect(result.data[0].name).toBe('開発部');
    expect(result.data[0].number).toBe(1);
    expect(result.data[0].companyId).toBe(companyId);
  });
});

describe('updateDepartment', () => {
  it('部門を更新できる', async () => {
    await createDepartment(db, { number: 1, name: '旧部門名', companyId, note: null });
    const list1 = await listDepartments(db, { page: 1, limit: 20 });
    const id = list1.data[0].id;

    await updateDepartment(db, { id, number: 2, name: '新部門名', companyId, note: '更新' });
    const list2 = await listDepartments(db, { page: 1, limit: 20 });
    expect(list2.data[0].name).toBe('新部門名');
    expect(list2.data[0].number).toBe(2);
  });
});

describe('deleteDepartment', () => {
  it('部門を削除できる', async () => {
    await createDepartment(db, { number: 1, name: '削除対象', companyId, note: null });
    const list1 = await listDepartments(db, { page: 1, limit: 20 });
    const id = list1.data[0].id;

    await deleteDepartment(db, { id });
    const list2 = await listDepartments(db, { page: 1, limit: 20 });
    expect(list2.data).toHaveLength(0);
  });

  it('メンバーが存在する部門は削除できずエラーになる', async () => {
    await createDepartment(db, { number: 1, name: '部門A', companyId, note: null });
    const list1 = await listDepartments(db, { page: 1, limit: 20 });
    const departmentId = list1.data[0].id;

    // メンバーを追加
    const now = new Date().toISOString();
    await db.insertInto('member').values({
      id: 'test-member-id',
      number: 1,
      name: 'テスト従業員',
      departmentId,
      note: null,
      createdAt: now,
      updatedAt: now,
    }).execute();

    // 削除は失敗すること（アプリケーションレベルのエラー）
    await expect(deleteDepartment(db, { id: departmentId })).rejects.toThrow();
  });
});
