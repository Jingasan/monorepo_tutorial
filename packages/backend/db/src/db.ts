import Database from 'better-sqlite3';
import { Kysely, SqliteDialect } from 'kysely';
import type { DB } from './types.js';

export function createDb(databasePath: string): Kysely<DB> {
  return new Kysely<DB>({
    dialect: new SqliteDialect({
      database: new Database(databasePath),
    }),
  });
}
