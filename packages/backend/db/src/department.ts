import type { Kysely } from 'kysely';
import { uuidv7 } from 'uuidv7';
import type { DB } from './types.js';

interface ListOptions {
  page: number;
  limit: number;
}

interface CreateOptions {
  number: number;
  name: string;
  companyId: string;
  note: string | null;
}

interface UpdateOptions {
  id: string;
  number: number;
  name: string;
  companyId: string;
  note: string | null | undefined;
}

interface DeleteOptions {
  id: string;
}

export async function listDepartments(db: Kysely<DB>, options: ListOptions) {
  const { page, limit } = options;
  const offset = (page - 1) * limit;

  const [data, countResult] = await Promise.all([
    db
      .selectFrom('department')
      .selectAll()
      .orderBy('createdAt', 'asc')
      .limit(limit)
      .offset(offset)
      .execute(),
    db.selectFrom('department').select(db.fn.countAll<number>().as('count')).executeTakeFirstOrThrow(),
  ]);

  const total = Number(countResult.count);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function createDepartment(db: Kysely<DB>, options: CreateOptions) {
  const now = new Date().toISOString();
  await db
    .insertInto('department')
    .values({
      id: uuidv7(),
      number: options.number,
      name: options.name,
      companyId: options.companyId,
      note: options.note,
      createdAt: now,
      updatedAt: now,
    })
    .execute();
}

export async function updateDepartment(db: Kysely<DB>, options: UpdateOptions) {
  await db
    .updateTable('department')
    .set({
      number: options.number,
      name: options.name,
      companyId: options.companyId,
      note: options.note ?? null,
      updatedAt: new Date().toISOString(),
    })
    .where('id', '=', options.id)
    .execute();
}

export async function deleteDepartment(db: Kysely<DB>, options: DeleteOptions) {
  // メンバー存在チェック
  const memberCount = await db
    .selectFrom('member')
    .select(db.fn.countAll<number>().as('count'))
    .where('departmentId', '=', options.id)
    .executeTakeFirstOrThrow();

  if (Number(memberCount.count) > 0) {
    throw new Error('この部門には従業員が所属しているため削除できません');
  }

  await db.deleteFrom('department').where('id', '=', options.id).execute();
}
