import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import bcrypt from 'bcryptjs';
import type { Model } from 'mongoose';
import { AppModule } from './app.module.js';
import { Expedition } from './expeditions/expedition.schema.js';
import { trips } from './seed-data.js';
import { User } from './users/user.schema.js';

/**
 * Adds the club's current trips, and on a local database also a demo login.
 * Safe to re-run: records that already exist are left alone.
 */
const DEMO = { email: 'demo@example.com', password: 'trek-demo-123' };

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
const model = <T>(schema: { name: string }) => app.get<Model<T>>(getModelToken(schema.name));
const expeditions = model<Expedition>(Expedition);
const users = model<User>(User);

for (const trip of trips) {
  if (!(await expeditions.exists({ slug: trip.slug }))) await expeditions.create(trip);
}

// The demo password is in the README, so it must never reach a hosted database.
const { host } = expeditions.db;
const local = host === '127.0.0.1' || host === 'localhost';
if (local && !(await users.exists({ email: DEMO.email }))) {
  await users.create({
    email: DEMO.email,
    username: 'demo_trekker',
    name: 'Demo Trekker',
    bio: 'Sample account for trying out the site.',
    passwordHash: await bcrypt.hash(DEMO.password, 12),
  });
}

console.log(local ? `Seeded. Demo login: ${DEMO.email} / ${DEMO.password}` : 'Seeded the trips.');
await app.close();
