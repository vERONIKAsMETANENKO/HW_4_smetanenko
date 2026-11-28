import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { Client } from 'pg';
import { DataSource } from 'typeorm';
import { validateEnvironment } from '../src/config/environment';
import { typeOrmOptions } from '../src/db/typeorm-options';

export default async function prepareDatabase(): Promise<void> {
  if (existsSync('.env')) {
    process.loadEnvFile('.env');
  }
  const env = validateEnvironment(process.env);
  const e2eName = process.env.E2E_DB_NAME ?? `${env.DB_NAME}_e2e`;

  const admin = new Client({
    host: env.DB_HOST,
    port: Number(env.DB_PORT),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
  });
  await admin.connect();
  const found = await admin.query(
    'SELECT 1 FROM pg_database WHERE datname = $1',
    [e2eName],
  );
  if (found.rowCount === 0) {
    await admin.query(`CREATE DATABASE "${e2eName}"`);
  }
  await admin.end();

  const source = new DataSource(typeOrmOptions({ ...env, DB_NAME: e2eName }));
  await source.initialize();
  await source.runMigrations();
  await source.destroy();
}
