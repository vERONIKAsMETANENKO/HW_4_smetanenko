import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const baseName = process.env.DB_NAME ?? 'kino';
process.env.DB_NAME = process.env.E2E_DB_NAME ?? `${baseName}_e2e`;
