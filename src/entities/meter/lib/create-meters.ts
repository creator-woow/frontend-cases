import { createRandom, pickRandom } from 'shared/lib';

import { Meter, MeterStatus } from '../types';

const SEED = 7;
const DAY = 24 * 60 * 60 * 1000;
const LAST_UPDATE = Date.UTC(2026, 10, 30, 14, 0);

const SITES = [
  'North plant',
  'River warehouse',
  'Office tower',
  'Cold storage',
  'Pump station',
  'Assembly hall',
  'Data room',
  'Loading dock',
];

const EQUIPMENT = [
  'Pump',
  'Compressor',
  'Boiler',
  'Ventilation',
  'Chiller',
  'Lighting',
  'Conveyor',
  'Heat exchanger',
];

const getStatus = (value: number) => {
  if (value > 0.97) return MeterStatus.Offline;
  if (value > 0.88) return MeterStatus.HighLoad;

  return MeterStatus.Normal;
};

export const createMeters = (count: number): Meter[] => {
  const random = createRandom(SEED);

  return Array.from({ length: count }, (_, index) => ({
    id: `M-${String(index + 1).padStart(5, '0')}`,
    site: pickRandom(SITES, random()),
    equipment: pickRandom(EQUIPMENT, random()),
    load: Math.round(random() * 42000) / 100,
    status: getStatus(random()),
    updatedAt: LAST_UPDATE - Math.floor(random() * DAY),
  }));
};
