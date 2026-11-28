import { MigrationInterface, QueryRunner } from 'typeorm';

export class AuthTables1795500000000 implements MigrationInterface {
  name = 'AuthTables1795500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "email" varchar NOT NULL,
        "password_hash" varchar NOT NULL,
        "role" varchar NOT NULL DEFAULT 'user' CHECK ("role" IN ('user', 'admin')),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "users_email_key" UNIQUE ("email")
      )`,
    );
    await queryRunner.query(
      `CREATE TABLE "refresh_tokens" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
        "token_hash" varchar NOT NULL,
        "expires_at" timestamptz NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "refresh_tokens_token_hash_key" UNIQUE ("token_hash")
      )`,
    );
    await queryRunner.query(
      'CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens" ("user_id")',
    );

    await queryRunner.query('DELETE FROM "bookings"');
    await queryRunner.query(
      'ALTER TABLE "bookings" ADD COLUMN "user_id" uuid NOT NULL REFERENCES "users" ("id") ON DELETE RESTRICT',
    );
    await queryRunner.query(
      'CREATE INDEX "bookings_user_id_idx" ON "bookings" ("user_id")',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "bookings_user_id_idx"');
    await queryRunner.query('ALTER TABLE "bookings" DROP COLUMN "user_id"');
    await queryRunner.query('DROP TABLE "refresh_tokens"');
    await queryRunner.query('DROP TABLE "users"');
  }
}
