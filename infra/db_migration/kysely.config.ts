import { defineConfig } from 'kysely-ctl';
import { SqliteDialect } from 'kysely';
import Database from 'better-sqlite3';

export default defineConfig({
  dialect: new SqliteDialect({
    database: new Database('./dev.db'),
  }),
  migrations: {
    migrationFolder: './migrations',
  },
});
