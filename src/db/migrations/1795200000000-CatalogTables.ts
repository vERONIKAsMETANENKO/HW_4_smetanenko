import { MigrationInterface, QueryRunner } from 'typeorm';

export class CatalogTables1795200000000 implements MigrationInterface {
  name = 'CatalogTables1795200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    await queryRunner.query(
      `CREATE TABLE "films" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" varchar NOT NULL,
        "duration_minutes" integer NOT NULL,
        "release_year" integer NOT NULL
      )`,
    );
    await queryRunner.query(
      `CREATE TABLE "halls" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" varchar NOT NULL,
        "rows" integer NOT NULL,
        "seats_per_row" integer NOT NULL,
        CONSTRAINT "halls_name_key" UNIQUE ("name")
      )`,
    );
    await queryRunner.query(
      `CREATE TABLE "showings" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "film_id" uuid NOT NULL REFERENCES "films" ("id") ON DELETE RESTRICT,
        "hall_id" uuid NOT NULL REFERENCES "halls" ("id") ON DELETE RESTRICT,
        "starts_at" timestamptz NOT NULL,
        "price" integer NOT NULL
      )`,
    );
    await queryRunner.query(
      'CREATE INDEX "showings_film_id_idx" ON "showings" ("film_id")',
    );
    await queryRunner.query(
      'CREATE INDEX "showings_starts_at_idx" ON "showings" ("starts_at")',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "showings"');
    await queryRunner.query('DROP TABLE "halls"');
    await queryRunner.query('DROP TABLE "films"');
  }
}
