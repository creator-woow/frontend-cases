import { pickRandom } from 'shared/lib/random';

import { LogLevel } from '../types';

type Random = () => number;
type Template = (random: Random) => string;

const ROUTES = ['/orders', '/cart', '/login', '/search', '/profile', '/prices'];
const PROVIDERS = ['north-bank', 'quickpay', 'cardline'];
const TABLES = ['orders', 'users', 'stock', 'sessions'];

const getNumber = (random: Random, max: number) => Math.floor(random() * max);

const getIp = (random: Random) =>
  `10.${getNumber(random, 8)}.${getNumber(random, 256)}.${getNumber(random, 256)}`;

const TEMPLATES: Record<LogLevel, Template[]> = {
  [LogLevel.Info]: [
    (random) =>
      `api GET ${pickRandom(ROUTES, random())} 200 in ${getNumber(random, 180) + 4} ms from ${getIp(random)}`,
    (random) =>
      `api POST ${pickRandom(ROUTES, random())} 201 in ${getNumber(random, 320) + 12} ms from ${getIp(random)}`,
    (random) =>
      `auth user ${getNumber(random, 90_000)} signed in from ${getIp(random)}`,
    (random) =>
      `billing payment ${getNumber(random, 9_000_000)} accepted by ${pickRandom(PROVIDERS, random())}`,
    (random) =>
      `worker job ${getNumber(random, 9_000_000)} finished in ${getNumber(random, 4000)} ms`,
  ],
  [LogLevel.Warning]: [
    (random) =>
      `database slow query on ${pickRandom(TABLES, random())}, ${getNumber(random, 5000) + 800} ms`,
    (random) =>
      `auth wrong password for user ${getNumber(random, 90_000)} from ${getIp(random)}`,
    (random) => `worker queue is ${getNumber(random, 800) + 200} jobs behind`,
  ],
  [LogLevel.Error]: [
    (random) =>
      `api GET ${pickRandom(ROUTES, random())} 500 in ${getNumber(random, 900) + 40} ms from ${getIp(random)}`,
    (random) =>
      `worker job ${getNumber(random, 9_000_000)} failed, retry in ${getNumber(random, 60)} s`,
  ],
};

export const createMessage = (level: LogLevel, random: Random) =>
  pickRandom(TEMPLATES[level], random())(random);

export const createIncidentMessage = (random: Random) =>
  `billing payment ${getNumber(random, 9_000_000)} failed, quickpay timeout after ${getNumber(random, 4000) + 26_000} ms`;
