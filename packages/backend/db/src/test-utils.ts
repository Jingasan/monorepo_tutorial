import Database from 'better-sqlite3';
import { CamelCasePlugin, Kysely, SqliteDialect } from 'kysely';
import type { DB } from './types.js';

export async function createTestDb(): Promise<Kysely<DB>> {
  // スキーマ作成時は Kysely<any> を使用（col コールバックの型推論のため）
  const db = new Kysely<any>({
    dialect: new SqliteDialect({
      database: new Database(':memory:'),
    }),
    plugins: [new CamelCasePlugin()],
  });

  // マイグレーションをインライン実行（infra/db_migration から独立させるため）
  await db.schema
    .createTable('company')
    .addColumn('id', 'varchar', (col) => col.primaryKey().notNull())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('note', 'text')
    .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createTable('department')
    .addColumn('id', 'varchar', (col) => col.primaryKey().notNull())
    .addColumn('number', 'integer', (col) => col.notNull())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('company_id', 'varchar', (col) => col.notNull().references('company.id'))
    .addColumn('note', 'text')
    .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createTable('member')
    .addColumn('id', 'varchar', (col) => col.primaryKey().notNull())
    .addColumn('number', 'integer', (col) => col.notNull())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('department_id', 'varchar', (col) => col.notNull().references('department.id'))
    .addColumn('note', 'text')
    .addColumn('created_at', 'timestamp', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .addColumn('updated_at', 'timestamp', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  return db as unknown as Kysely<DB>;
}
