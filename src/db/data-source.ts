import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { DataSource } from 'typeorm';
import { validateEnvironment } from '../config/environment';
import { typeOrmOptions } from './typeorm-options';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default new DataSource(typeOrmOptions(validateEnvironment(process.env)));
