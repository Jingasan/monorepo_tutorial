import { defineConfig } from 'kysely-ctl';
import { SQLiteDialect } from 'kysely';
import Database from 'better-sqlite3';

export default defineConfig({
  dialect: new SQLiteDialect({
    database: new Database('./dev.db'),
  }),
  migrations: {
    migrationFolder: './migrations',
  },
});
