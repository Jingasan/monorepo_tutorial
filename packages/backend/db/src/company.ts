import type { Kysely } from 'kysely';
import { uuidv7 } from 'uuidv7';
import type { DB } from './types.js';

interface ListOptions {
  page: number;
  limit: number;
}

interface CreateOptions {
  name: string;
  note: string | null;
}

interface UpdateOptions {
  id: string;
  name: string;
  note: string | null | undefined;
}

interface DeleteOptions {
  id: string;
}

export async function listCompanies(db: Kysely<DB>, options: ListOptions) {
  const { page, limit } = options;
  const offset = (page - 1) * limit;

  const [data, countResult] = await Promise.all([
    db
      .selectFrom('company')
      .selectAll()
      .orderBy('created_at', 'asc')
      .limit(limit)
      .offset(offset)
      .execute(),
    db.selectFrom('company').select(db.fn.countAll<number>().as('count')).executeTakeFirstOrThrow(),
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

export async function createCompany(db: Kysely<DB>, options: CreateOptions) {
  const now = new Date().toISOString();
  await db
    .insertInto('company')
    .values({
      id: uuidv7(),
      name: options.name,
      note: options.note,
      created_at: now,
      updated_at: now,
    })
    .execute();
}

export async function updateCompany(db: Kysely<DB>, options: UpdateOptions) {
  await db
    .updateTable('company')
    .set({
      name: options.name,
      note: options.note ?? null,
      updated_at: new Date().toISOString(),
    })
    .where('id', '=', options.id)
    .execute();
}

export async function deleteCompany(db: Kysely<DB>, options: DeleteOptions) {
  await db.deleteFrom('company').where('id', '=', options.id).execute();
}
