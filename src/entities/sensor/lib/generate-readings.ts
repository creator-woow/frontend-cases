import { createRandom } from 'shared/lib';

import { DAY_MINUTES, READINGS_COUNT } from '../const';

const SEED = 20250;
const OVERLOADS_COUNT = 14;
const OUTAGES_COUNT = 6;

const getBaseLoad = (minute: number) => {
  const day = Math.floor(minute / DAY_MINUTES);
  const hour = (minute % DAY_MINUTES) / 60;
  const isWeekend = (day + 2) % 7 < 2;
  const season = 6 * Math.cos((day / 365) * 2 * Math.PI);
  const shift =
    1 / (1 + Math.exp(-(hour - 7) * 2)) - 1 / (1 + Math.exp(-(hour - 19) * 2));

  return 24 + season + shift * (isWeekend ? 9 : 38);
};

export const generateReadings = () => {
  const random = createRandom(SEED);
  const readings = new Float32Array(READINGS_COUNT);

  for (let minute = 0; minute < READINGS_COUNT; minute += 1) {
    readings[minute] = getBaseLoad(minute) + (random() - 0.5) * 7;
  }

  for (let index = 0; index < OVERLOADS_COUNT; index += 1) {
    const start = Math.floor(random() * (READINGS_COUNT - DAY_MINUTES));
    const duration = 2 + Math.floor(random() * 5);
    const height = 128 + random() * 40;

    for (let step = 0; step < duration; step += 1) {
      readings[start + step] = height - Math.abs(step - duration / 2) * 2;
    }
  }

  for (let index = 0; index < OUTAGES_COUNT; index += 1) {
    const start = Math.floor(random() * (READINGS_COUNT - DAY_MINUTES * 2));
    const duration = 90 + Math.floor(random() * DAY_MINUTES);

    readings.fill(NaN, start, start + duration);
  }

  return readings;
};
