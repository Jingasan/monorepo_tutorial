import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { Kysely } from 'kysely';
import { createTestDb } from './test-utils.js';
import {
  listCompanies,
  createCompany,
  updateCompany,
  deleteCompany,
} from './company.js';
import type { DB } from './types.js';

let db: Kysely<DB>;

beforeEach(async () => {
  db = await createTestDb();
});

afterEach(async () => {
  await db.destroy();
});

describe('listCompanies', () => {
  it('空のDBでは空配列を返す', async () => {
    const result = await listCompanies(db, { page: 1, limit: 20 });
    expect(result.data).toEqual([]);
    expect(result.pagination.total).toBe(0);
  });

  it('作成済みの企業を一覧取得できる', async () => {
    await createCompany(db, { name: 'テスト企業', note: null });
    const result = await listCompanies(db, { page: 1, limit: 20 });
    expect(result.data).toHaveLength(1);
    expect(result.data[0].name).toBe('テスト企業');
  });

  it('ページネーションが正しく動作する', async () => {
    for (let i = 1; i <= 3; i++) {
      await createCompany(db, { name: `企業${i}`, note: null });
    }
    const result = await listCompanies(db, { page: 1, limit: 2 });
    expect(result.data).toHaveLength(2);
    expect(result.pagination.total).toBe(3);
    expect(result.pagination.totalPages).toBe(2);
  });
});

describe('createCompany', () => {
  it('企業を作成できる', async () => {
    await createCompany(db, { name: '新会社', note: '備考' });
    const result = await listCompanies(db, { page: 1, limit: 20 });
    expect(result.data[0].name).toBe('新会社');
    expect(result.data[0].note).toBe('備考');
  });

  it('ID が生成される', async () => {
    await createCompany(db, { name: '新会社', note: null });
    const result = await listCompanies(db, { page: 1, limit: 20 });
    expect(result.data[0].id).toBeTruthy();
  });
});

describe('updateCompany', () => {
  it('企業を更新できる', async () => {
    await createCompany(db, { name: '旧名前', note: null });
    const list1 = await listCompanies(db, { page: 1, limit: 20 });
    const id = list1.data[0].id;

    await updateCompany(db, { id, name: '新名前', note: '更新備考' });
    const list2 = await listCompanies(db, { page: 1, limit: 20 });
    expect(list2.data[0].name).toBe('新名前');
    expect(list2.data[0].note).toBe('更新備考');
  });
});

describe('deleteCompany', () => {
  it('企業を削除できる', async () => {
    await createCompany(db, { name: '削除対象', note: null });
    const list1 = await listCompanies(db, { page: 1, limit: 20 });
    const id = list1.data[0].id;

    await deleteCompany(db, { id });
    const list2 = await listCompanies(db, { page: 1, limit: 20 });
    expect(list2.data).toHaveLength(0);
  });
});
