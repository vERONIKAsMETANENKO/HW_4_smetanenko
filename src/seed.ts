import * as bcrypt from 'bcrypt';
import { validateEnvironment } from './config/environment';
import dataSource from './db/data-source';
import { Film } from './films/film.entity';
import { Hall } from './halls/hall.entity';
import { BookingSeat } from './showings/entities/booking-seat.entity';
import { Booking } from './showings/entities/booking.entity';
import { Showing } from './showings/entities/showing.entity';
import { User } from './users/user.entity';

const ids = {
  admin: 'e1a2b3c4-0001-4000-8000-0000000000e1',
  shadows: 'f1a2b3c4-0001-4000-8000-0000000000f1',
  cyborgs: 'f1a2b3c4-0002-4000-8000-0000000000f2',
  dovzhenko: 'a1a2b3c4-0001-4000-8000-0000000000a1',
  chamber: 'a1a2b3c4-0002-4000-8000-0000000000a2',
  morning: '51a2b3c4-0001-4000-8000-000000000051',
  evening: '51a2b3c4-0002-4000-8000-000000000052',
  weekend: '51a2b3c4-0003-4000-8000-000000000053',
  premiere: '51a2b3c4-0004-4000-8000-000000000054',
  booking: 'b1a2b3c4-0001-4000-8000-0000000000b1',
};

const films = [
  {
    id: ids.shadows,
    title: 'Тіні забутих предків',
    durationMinutes: 97,
    releaseYear: 1965,
  },
  {
    id: ids.cyborgs,
    title: 'Кіборги',
    durationMinutes: 113,
    releaseYear: 2017,
  },
];

const halls = [
  { id: ids.dovzhenko, name: 'Зал «Довженко»', rows: 6, seatsPerRow: 10 },
  { id: ids.chamber, name: 'Камерний зал', rows: 3, seatsPerRow: 8 },
];

const showings = [
  {
    id: ids.morning,
    filmId: ids.shadows,
    hallId: ids.chamber,
    startsAt: new Date('2030-09-01T09:00:00Z'),
    price: 7000,
  },
  {
    id: ids.evening,
    filmId: ids.cyborgs,
    hallId: ids.dovzhenko,
    startsAt: new Date('2030-09-02T18:30:00Z'),
    price: 15000,
  },
  {
    id: ids.weekend,
    filmId: ids.shadows,
    hallId: ids.dovzhenko,
    startsAt: new Date('2030-09-06T13:00:00Z'),
    price: 12000,
  },
  {
    id: ids.premiere,
    filmId: ids.cyborgs,
    hallId: ids.chamber,
    startsAt: new Date('2030-09-07T20:00:00Z'),
    price: 18000,
  },
];

const bookedSeats = [
  { row: 2, seat: 4 },
  { row: 2, seat: 5 },
];

const insertIgnoringDuplicates = async <T extends object>(
  entity: new () => T,
  rows: T[],
): Promise<void> => {
  await dataSource
    .createQueryBuilder()
    .insert()
    .into(entity)
    .values(rows)
    .orIgnore()
    .execute();
};

const main = async (): Promise<void> => {
  const env = validateEnvironment(process.env);
  await dataSource.initialize();
  try {
    const existingAdmin = await dataSource
      .getRepository(User)
      .createQueryBuilder('u')
      .where('lower(u.email) = lower(:email)', { email: env.ADMIN_EMAIL })
      .getOne();
    const adminId = existingAdmin?.id ?? ids.admin;
    if (!existingAdmin) {
      await insertIgnoringDuplicates(User, [
        {
          id: ids.admin,
          email: env.ADMIN_EMAIL.toLowerCase(),
          passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 10),
          role: 'admin',
        } as User,
      ]);
    }

    await insertIgnoringDuplicates(Film, films as Film[]);
    await insertIgnoringDuplicates(Hall, halls as Hall[]);
    await insertIgnoringDuplicates(Showing, showings as Showing[]);

    const evening = showings[1];
    await insertIgnoringDuplicates(Booking, [
      {
        id: ids.booking,
        showingId: evening.id,
        userId: adminId,
        totalPrice: evening.price * bookedSeats.length,
      } as Booking,
    ]);
    await insertIgnoringDuplicates(
      BookingSeat,
      bookedSeats.map(
        (s) =>
          ({
            bookingId: ids.booking,
            showingId: evening.id,
            ...s,
          }) as BookingSeat,
      ),
    );

    const report = await Promise.all(
      [User, Film, Hall, Showing, Booking, BookingSeat].map(async (entity) => [
        dataSource.getMetadata(entity).tableName,
        await dataSource.getRepository(entity).count(),
      ]),
    );
    console.table(Object.fromEntries(report));
  } finally {
    await dataSource.destroy();
  }
};

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
