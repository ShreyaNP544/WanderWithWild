import type { NestExpressApplication } from '@nestjs/platform-express';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Test } from '@nestjs/testing';
import { type Connection, type Model, Types } from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// A throwaway database: never the one in .env.
process.env.MONGODB_URI = `${process.env.TEST_MONGODB_URL ?? 'mongodb://127.0.0.1:27017'}/wwt_test_${process.pid}`;
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-to-pass';
process.env.PAYMENT_PROVIDER = 'mock';
process.env.SMTP_HOST = '';

const { AppModule } = await import('../src/app.module.js');
const { configureApp } = await import('../src/configure-app.js');
const { MailService } = await import('../src/common/mail.service.js');
const { BookingsService } = await import('../src/bookings/bookings.service.js');

const DAY_MS = 86_400_000;
let app: NestExpressApplication;
let db: Connection;
let trip: { id: string; slug: string; title: string; open: string; past: string };
let counter = 0;
const inbox: { to: string; code: string }[] = [];

const api = () => request(app.getHttpServer());
const model = (name: string) => app.get<Model<any>>(getModelToken(name));

const codeFor = (email: string) => inbox.findLast(({ to }) => to === email)?.code ?? '';

async function register(username: string, email = `${username}@example.com`) {
  const { body } = await api()
    .post('/api/auth/register')
    .send({ name: 'Test', username, email, password: 'password-1' })
    .expect(202);
  return { email, requestId: body.requestId as string, code: codeFor(email) };
}

async function signUp() {
  const username = `user_${++counter}`;
  const agent = request.agent(app.getHttpServer());
  const { requestId, code } = await register(username);
  const response = await agent.post('/api/auth/register/verify').send({ requestId, code }).expect(201);
  return { agent, username, id: response.body.id as string };
}

const book = (agent: ReturnType<typeof request.agent>, participants = 1, departureId = trip.open) =>
  agent.post('/api/bookings').send({ expeditionId: trip.id, departureId, participants });

const seatsLeft = async () => {
  const { body } = await api().get(`/api/expeditions/${trip.slug}`).expect(200);
  return body.departures[0].seatsLeft as number;
};

/** Puts a finished, paid trip in the user's history. */
const completeTrip = (userId: string) =>
  model('Booking').create({
    reference: `PAST-${++counter}`,
    user: new Types.ObjectId(userId),
    expedition: new Types.ObjectId(trip.id),
    departureId: new Types.ObjectId(trip.past),
    startDate: new Date(Date.now() - 10 * DAY_MS),
    endDate: new Date(Date.now() - 7 * DAY_MS),
    participants: 1,
    priceLines: [{ label: 'Ticket', perPerson: 1000 }],
    total: 1000,
    status: 'confirmed',
    holdExpiresAt: new Date(),
  });

beforeAll(async () => {
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideGuard(ThrottlerGuard)
    .useValue({ canActivate: () => true })
    .overrideProvider(MailService)
    .useValue({ send: async (to: string, subject: string) => inbox.push({ to, code: subject.slice(0, 6) }) })
    .compile();
  app = module.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  db = app.get<Connection>(getConnectionToken());
  await Promise.all(Object.values(db.models).map((m) => m.init()));
});

afterAll(async () => {
  await db?.dropDatabase();
  await app?.close();
});

beforeEach(async () => {
  const slug = `trip-${++counter}`;
  const title = `Trip (${counter})`;
  const created = await model('Expedition').create({
    slug,
    title,
    location: 'Somewhere',
    destination: 'Nepal',
    category: 'trek',
    terrain: 'forests',
    difficulty: 'hard',
    summary: 'A walk',
    description: 'A walk',
    coverImage: '/images/x.jpg',
    durationDays: 3,
    distanceKm: 10,
    maxAltitudeM: 3000,
    tempMinC: 0,
    tempMaxC: 10,
    price: 1000,
    extraCharges: [{ label: 'Permit', amount: 250 }],
    departures: [
      { date: new Date(Date.now() - 10 * DAY_MS), capacity: 5, seatsLeft: 5 },
      { date: new Date(Date.now() + 10 * DAY_MS), capacity: 5, seatsLeft: 5 },
    ],
  });
  trip = {
    id: String(created._id),
    slug,
    title,
    past: String(created.departures[0]._id),
    open: String(created.departures[1]._id),
  };
});

describe('auth', () => {
  it('signs up, stays logged in, and logs out', async () => {
    const { agent, username } = await signUp();
    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body.username).toBe(username);
    expect(me.body).not.toHaveProperty('passwordHash');
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('rejects wrong passwords, duplicates and object-shaped credentials', async () => {
    const { username } = await signUp();
    const email = `${username}@example.com`;
    await api().post('/api/auth/login').send({ email, password: 'password-1' }).expect(200);
    await api().post('/api/auth/login').send({ email, password: 'wrong' }).expect(401);
    await api().post('/api/auth/login').send({ email: { $ne: null }, password: 'x' }).expect(400);
    await api()
      .post('/api/auth/register')
      .send({ name: 'Again', username: 'someone_else', email, password: 'password-1' })
      .expect(409);
  });

  describe('email codes', () => {
    const wrong = (code: string) => (code === '000000' ? '000001' : '000000');
    const verify = (requestId: string, code: string) =>
      api().post('/api/auth/register/verify').send({ requestId, code });
    const letTimePass = (requestId: string, set: object) => model('Otp').updateOne({ _id: requestId }, { $set: set });

    it('creates the account only after the right code, and only once', async () => {
      const username = `user_${++counter}`;
      const { email, requestId, code } = await register(username);
      expect(code).toMatch(/^\d{6}$/);
      const login = () => api().post('/api/auth/login').send({ email, password: 'password-1' });
      await login().expect(401);
      await verify(requestId, wrong(code)).expect(400);
      const results = await Promise.all([verify(requestId, code), verify(requestId, code)]);
      expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
      await login().expect(200);
      expect(await model('Otp').countDocuments({ email })).toBe(0);
    });

    it('stops after five guesses, even when they arrive together', async () => {
      const { requestId, code } = await register(`user_${++counter}`);
      await Promise.all(Array.from({ length: 8 }, () => verify(requestId, wrong(code)).expect(400)));
      await verify(requestId, code).expect(400);
    });

    it('rejects expired codes, and codes from someone else’s request', async () => {
      const email = `shared_${++counter}@example.com`;
      const mine = await register(`user_${++counter}`, email);
      const theirs = await register(`user_${++counter}`, email);
      if (mine.code !== theirs.code) await verify(theirs.requestId, mine.code).expect(400);
      await letTimePass(mine.requestId, { codeExpiresAt: new Date(0) });
      await verify(mine.requestId, mine.code).expect(400);
    });

    it('resends after a minute, up to three emails, without giving back guesses', async () => {
      const { email, requestId, code } = await register(`user_${++counter}`);
      const resend = () => api().post('/api/auth/resend-code').send({ requestId });
      await resend().expect(429);
      await verify(requestId, wrong(code)).expect(400);
      for (let i = 0; i < 2; i++) {
        await letTimePass(requestId, { sentAt: new Date(0) });
        await resend().expect(204);
      }
      await letTimePass(requestId, { sentAt: new Date(0) });
      await resend().expect(429);
      expect((await model('Otp').findById(requestId)).attempts).toBe(1);
      await verify(requestId, codeFor(email)).expect(201);
    });

    it('limits codes per address per day', async () => {
      const email = `busy_${++counter}@example.com`;
      const forgot = () => api().post('/api/auth/forgot-password').send({ email });
      for (let i = 0; i < 10; i++) await forgot().expect(202);
      await forgot().expect(429);
    });

    it('resets a forgotten password without revealing who has an account', async () => {
      const { username } = await signUp();
      const email = `${username}@example.com`;
      const forgot = async (address: string) =>
        (await api().post('/api/auth/forgot-password').send({ email: address }).expect(202)).body.requestId as string;

      const before = inbox.length;
      expect(await forgot('nobody@example.com')).toMatch(/^[a-f0-9]{24}$/);
      expect(inbox).toHaveLength(before);

      const requestId = await forgot(email);
      const code = codeFor(email);
      await verify(requestId, code).expect(400);
      const reset = (password: string) => api().post('/api/auth/reset-password').send({ requestId, code, password });
      await reset('short').expect(400);
      await reset('password-2').expect(200);
      await api().post('/api/auth/login').send({ email, password: 'password-1' }).expect(401);
      await api().post('/api/auth/login').send({ email, password: 'password-2' }).expect(200);
    });
  });

  it('never exposes an email on the public profile', async () => {
    const { username } = await signUp();
    const { body } = await api().get(`/api/users/${username}`).expect(200);
    expect(body).not.toHaveProperty('email');
  });
});

describe('expeditions', () => {
  it('filters, and treats search text literally', async () => {
    const find = async (query: object) => {
      const { body } = await api().get('/api/expeditions').query({ q: trip.title, ...query }).expect(200);
      return (body as { slug: string }[]).map((expedition) => expedition.slug);
    };
    expect(await find({})).toEqual([trip.slug]);
    expect(await find({ difficulty: 'hard', category: 'trek', destination: 'Nepal' })).toEqual([trip.slug]);
    expect(await find({ terrain: 'coastal' })).toEqual([]);
    expect(await find({ difficulty: 'extreme' })).toEqual([]);
    expect(await find({ from: new Date(Date.now() + 20 * DAY_MS).toISOString() })).toEqual([]);
    expect(await find({ when: 'past' })).toEqual([trip.slug]);
    await api().get('/api/expeditions').query({ difficulty: 'easy' }).expect(400);
  });
});

describe('bookings', () => {
  it('prices on the server, holds seats, then confirms on payment', async () => {
    const { agent } = await signUp();
    const { body } = await book(agent, 2).expect(201);
    expect(body).toMatchObject({ status: 'pending', total: 2500, participants: 2 });
    expect(await seatsLeft()).toBe(3);
    const paid = await agent.post(`/api/bookings/${body.id}/pay`).expect(200);
    expect(paid.body.status).toBe('confirmed');
    await agent.post(`/api/bookings/${body.id}/pay`).expect(409);
    await agent.post(`/api/bookings/${body.id}/cancel`).expect(409);
    expect(await seatsLeft()).toBe(3);
  });

  it('never oversells when many people book at once', async () => {
    const { agent } = await signUp();
    const results = await Promise.all(Array.from({ length: 12 }, () => book(agent)));
    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(results.filter((r) => r.status === 409)).toHaveLength(7);
    expect(await seatsLeft()).toBe(0);
  });

  it('returns seats exactly once when cancelled or expired', async () => {
    const { agent } = await signUp();
    const first = await book(agent, 2).expect(201);
    await Promise.all([1, 2, 3].map(() => agent.post(`/api/bookings/${first.body.id}/cancel`)));
    expect(await seatsLeft()).toBe(5);

    const second = await book(agent, 3).expect(201);
    await model('Booking').updateOne({ _id: second.body.id }, { $set: { holdExpiresAt: new Date(0) } });
    await agent.post(`/api/bookings/${second.body.id}/pay`).expect(409);
    const service = app.get(BookingsService);
    await Promise.all([service.releaseExpiredHolds(), service.releaseExpiredHolds()]);
    expect(await seatsLeft()).toBe(5);
  });

  it('takes no bookings until the trip has a price and seats', async () => {
    const { agent } = await signUp();
    const expeditions = model('Expedition');
    await expeditions.updateOne({ _id: trip.id }, { $unset: { price: 1 } });
    await book(agent).expect(409);
    expect(await seatsLeft()).toBe(5);

    await expeditions.updateOne(
      { _id: trip.id },
      { $set: { price: 1000 }, $unset: { 'departures.1.capacity': 1, 'departures.1.seatsLeft': 1 } },
    );
    await book(agent).expect(409);
    const { body } = await api().get('/api/expeditions').query({ q: trip.title, sort: 'popular' }).expect(200);
    expect(body[0].seatsBooked).toBe(0);
  });

  it('refuses past dates, bad counts, strangers and guests', async () => {
    const { agent } = await signUp();
    const { agent: stranger } = await signUp();
    await book(agent, 1, trip.past).expect(409);
    await book(agent, 0).expect(400);
    await api().post('/api/bookings').send({}).expect(401);
    const { body } = await book(agent).expect(201);
    await stranger.get(`/api/bookings/${body.id}`).expect(404);
    await stranger.post(`/api/bookings/${body.id}/pay`).expect(404);
    await stranger.post(`/api/bookings/${body.id}/cancel`).expect(404);
  });
});

describe('community', () => {
  const story = () => ({ expeditionId: trip.id, title: 'We made it', body: 'A long enough story about the trip.' });

  it('only lets people who went share stories and reviews', async () => {
    const { agent, id } = await signUp();
    const reviewUrl = `/api/expeditions/${trip.slug}/reviews/mine`;
    await agent.post('/api/stories').send(story()).expect(403);
    await agent.put(reviewUrl).send({ rating: 5 }).expect(403);

    await completeTrip(id);
    await agent.post('/api/stories').send(story()).expect(201);
    await agent.put(reviewUrl).send({ rating: 5 }).expect(200);
    const replaced = await agent.put(reviewUrl).send({ rating: 3, body: 'Windy but good' }).expect(200);
    expect(replaced.body).toHaveLength(1);
    const { body } = await api().get(`/api/expeditions/${trip.slug}`);
    expect(body).toMatchObject({ ratingAverage: 3, ratingCount: 1 });
    const recent = await api().get('/api/reviews').expect(200);
    expect(recent.body[0]).toMatchObject({ rating: 3, expedition: { slug: trip.slug } });
  });

  it('supports likes, comments and author-only editing', async () => {
    const { agent, id } = await signUp();
    const { agent: reader } = await signUp();
    await completeTrip(id);
    const url = `/api/stories/${(await agent.post('/api/stories').send(story()).expect(201)).body.id}`;

    await reader.put(`${url}/like`).expect(200);
    const liked = await reader.put(`${url}/like`).expect(200);
    expect(liked.body).toEqual({ likeCount: 1, likedByMe: true });
    expect((await api().get(url)).body.likedByMe).toBe(false);
    expect((await reader.delete(`${url}/like`)).body.likeCount).toBe(0);

    const comments = await reader.post(`${url}/comments`).send({ body: 'Lovely' }).expect(201);
    await agent.delete(`${url}/comments/${comments.body[0].id}`).expect(404);
    expect((await api().get(url)).body.commentCount).toBe(1);

    const edit = { title: 'Edited', body: 'A long enough story about the trip.' };
    await reader.put(url).send(edit).expect(404);
    await reader.delete(url).expect(404);
    await agent.put(url).send({ ...edit, images: ['javascript:alert(1)'] }).expect(400);
    await agent.delete(url).expect(204);
    await api().get(url).expect(404);
  });
});
