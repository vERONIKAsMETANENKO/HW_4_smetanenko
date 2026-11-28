import { MigrationInterface, QueryRunner } from 'typeorm';

export class BookingTables1795200000001 implements MigrationInterface {
  name = 'BookingTables1795200000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "bookings" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "showing_id" uuid NOT NULL REFERENCES "showings" ("id") ON DELETE RESTRICT,
        "total_price" integer NOT NULL,
        "created_at" timestamptz NOT NULL DEFAULT now()
      )`,
    );
    await queryRunner.query(
      `CREATE TABLE "booking_seats" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "booking_id" uuid NOT NULL REFERENCES "bookings" ("id") ON DELETE CASCADE,
        "showing_id" uuid NOT NULL REFERENCES "showings" ("id") ON DELETE RESTRICT,
        "row" integer NOT NULL,
        "seat" integer NOT NULL
      )`,
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX "booking_seats_place_uidx" ON "booking_seats" ("showing_id", "row", "seat")',
    );
    await queryRunner.query(
      'CREATE INDEX "booking_seats_booking_id_idx" ON "booking_seats" ("booking_id")',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "booking_seats"');
    await queryRunner.query('DROP TABLE "bookings"');
  }
}
