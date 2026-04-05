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
  departmentId: string;
  note: string | null;
}

interface UpdateOptions {
  id: string;
  number: number;
  name: string;
  departmentId: string;
  note: string | null | undefined;
}

interface DeleteOptions {
  id: string;
}

export async function listMembers(db: Kysely<DB>, options: ListOptions) {
  const { page, limit } = options;
  const offset = (page - 1) * limit;

  const [data, countResult] = await Promise.all([
    db
      .selectFrom('member')
      .selectAll()
      .orderBy('createdAt', 'asc')
      .limit(limit)
      .offset(offset)
      .execute(),
    db.selectFrom('member').select(db.fn.countAll<number>().as('count')).executeTakeFirstOrThrow(),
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

export async function createMember(db: Kysely<DB>, options: CreateOptions) {
  const now = new Date().toISOString();
  await db
    .insertInto('member')
    .values({
      id: uuidv7(),
      number: options.number,
      name: options.name,
      departmentId: options.departmentId,
      note: options.note,
      createdAt: now,
      updatedAt: now,
    })
    .execute();
}

export async function updateMember(db: Kysely<DB>, options: UpdateOptions) {
  await db
    .updateTable('member')
    .set({
      number: options.number,
      name: options.name,
      departmentId: options.departmentId,
      note: options.note ?? null,
      updatedAt: new Date().toISOString(),
    })
    .where('id', '=', options.id)
    .execute();
}

export async function deleteMember(db: Kysely<DB>, options: DeleteOptions) {
  await db.deleteFrom('member').where('id', '=', options.id).execute();
}
