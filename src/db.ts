import knex, { Knex } from 'knex';
import dotenv from 'dotenv';
dotenv.config();

const config: Knex.Config = {
  client: 'pg',
  connection: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT || 5432),
    user: process.env.POSTGRES_USER || 'postgres',
    password: process.env.POSTGRES_PASSWORD || 'postgres',
    database: process.env.POSTGRES_DB || 'postgres',
  },
  pool: { min: 2, max: 10 },
  migrations: {
    extension: 'ts',
    directory: './migrations'
  },
};

export const db = knex(config);

export async function ensureMigrations() {
  await db.migrate.latest();
}

export async function destroyDb() {
  await db.destroy();
}
