import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { User } from '../src/users/user.entity';

const UNKNOWN_ID = 'b1c2d3e4-0000-4000-8000-123456789abc';
const PASSWORD = 'kino-pass-2031';
const TABLES = [
  'booking_seats',
  'bookings',
  'refresh_tokens',
  'showings',
  'halls',
  'films',
  'users',
];

type Agent = ReturnType<typeof request>;

interface Session {
  accessToken: string;
  refreshToken: string;
}

describe('Cinema API with JWT', () => {
  let app: INestApplication<App>;
  let api: Agent;
  let db: DataSource;

  let admin: Session;
  let olena: Session;
  let taras: Session;

  const auth = (session: Session) => ({
    Authorization: `Bearer ${session.accessToken}`,
  });

  const signIn = async (email: string, password = PASSWORD) =>
    (await api.post('/auth/login').send({ email, password }).expect(200))
      .body as Session;

  const signUp = async (email: string) => {
    await api
      .post('/auth/register')
      .send({ email, password: PASSWORD })
      .expect(201);
    return signIn(email);
  };

  const prepareCatalog = async () => {
    const film = await api
      .post('/films')
      .set(auth(admin))
      .send({ title: 'Interstellar', durationMinutes: 169, releaseYear: 2014 })
      .expect(201);
    const hall = await api
      .post('/halls')
      .set(auth(admin))
      .send({ name: 'Red hall', rows: 4, seatsPerRow: 6 })
      .expect(201);
    const showing = await api
      .post('/showings')
      .set(auth(admin))
      .send({
        filmId: film.body.id,
        hallId: hall.body.id,
        startsAt: '2031-03-14T19:00:00Z',
        price: 9900,
      })
      .expect(201);
    return showing.body.id as string;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    api = request(app.getHttpServer());
    db = app.get(DataSource);
  });

  beforeEach(async () => {
    await db.query(`TRUNCATE ${TABLES.join(', ')} CASCADE`);
    await db.getRepository(User).save({
      email: 'boss@kino.local',
      passwordHash: await bcrypt.hash(PASSWORD, 10),
      role: 'admin',
    });
    admin = await signIn('boss@kino.local');
    olena = await signUp('olena@kino.local');
    taras = await signUp('taras@kino.local');
  });

  afterAll(() => app.close());

  describe('sign up and sign in', () => {
    it('creates a user with the user role and no password hash', async () => {
      const { body } = await api
        .post('/auth/register')
        .send({ email: 'iryna@kino.local', password: PASSWORD })
        .expect(201);
      expect(body).toMatchObject({ email: 'iryna@kino.local', role: 'user' });
      expect(body).not.toHaveProperty('passwordHash');
    });

    it.each([
      ['a taken email', { email: 'olena@kino.local', password: PASSWORD }, 409],
      ['a short password', { email: 'new@kino.local', password: '1234' }, 400],
    ])('rejects %s', async (_case, payload, status) => {
      await api.post('/auth/register').send(payload).expect(status);
    });

    it('returns 401 for a wrong password', async () => {
      await api
        .post('/auth/login')
        .send({ email: 'olena@kino.local', password: 'not-my-password' })
        .expect(401);
    });

    it('describes the signed-in user', async () => {
      const { body } = await api.get('/auth/me').set(auth(olena)).expect(200);
      expect(body).toMatchObject({ email: 'olena@kino.local', role: 'user' });
    });
  });

  describe('roles', () => {
    const film = { title: 'Arrival', durationMinutes: 116, releaseYear: 2016 };

    it('lets anyone read the catalog', async () => {
      await api.get('/films').expect(200);
    });

    it('requires a token to change the catalog', async () => {
      await api.post('/films').send(film).expect(401);
    });

    it('forbids catalog changes for regular users', async () => {
      await api.post('/films').set(auth(olena)).send(film).expect(403);
    });
  });

  describe('bookings', () => {
    it('belong to the user from the token', async () => {
      const showingId = await prepareCatalog();
      const booking = await api
        .post(`/showings/${showingId}/bookings`)
        .set(auth(olena))
        .send({ seats: [{ row: 3, seat: 3 }] })
        .expect(201);

      await api
        .delete(`/bookings/${booking.body.id}`)
        .set(auth(taras))
        .expect(403);

      const mine = await api.get('/bookings/my').set(auth(olena)).expect(200);
      expect(mine.body).toHaveLength(1);
      const others = await api.get('/bookings/my').set(auth(taras)).expect(200);
      expect(others.body).toHaveLength(0);

      await api
        .delete(`/bookings/${booking.body.id}`)
        .set(auth(olena))
        .expect(204);
    });

    it('need a token', async () => {
      const showingId = await prepareCatalog();
      await api
        .post(`/showings/${showingId}/bookings`)
        .send({ seats: [{ row: 1, seat: 1 }] })
        .expect(401);
    });

    it('return 404 for an unknown showing', async () => {
      await api
        .post(`/showings/${UNKNOWN_ID}/bookings`)
        .set(auth(olena))
        .send({ seats: [{ row: 1, seat: 1 }] })
        .expect(404);
    });

    it('give a seat to only one of several parallel requests', async () => {
      const showingId = await prepareCatalog();
      const attempts = await Promise.all(
        [1, 2, 3, 4, 5].map(() =>
          request(app.getHttpServer())
            .post(`/showings/${showingId}/bookings`)
            .set(auth(olena))
            .send({ seats: [{ row: 4, seat: 6 }] }),
        ),
      );
      expect(attempts.filter((res) => res.status === 201)).toHaveLength(1);
      expect(attempts.filter((res) => res.status === 409)).toHaveLength(4);
    });
  });

  describe('refresh tokens', () => {
    it('are single-use and rotate on every refresh', async () => {
      const rotated = await api
        .post('/auth/refresh')
        .send({ refreshToken: olena.refreshToken })
        .expect(200);
      expect(rotated.body.refreshToken).not.toBe(olena.refreshToken);
      expect(rotated.body.accessToken).toEqual(expect.any(String));

      await api
        .post('/auth/refresh')
        .send({ refreshToken: olena.refreshToken })
        .expect(401);
      await api
        .post('/auth/refresh')
        .send({ refreshToken: rotated.body.refreshToken })
        .expect(200);
    });
  });
});
