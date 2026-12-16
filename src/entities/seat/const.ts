import { Point, Size } from 'shared/lib';

import { Tier } from './types';

export const HALL: Size = { width: 2920, height: 1740 };

export const STAGE: Point = { x: HALL.width / 2, y: 190 };

export const SEAT_SPACING = 13;

export const ROW_SPACING = 17;

export const TIERS: Tier[] = [
  {
    price: 180,
    color: '#0d3f82',
    radius: 290,
    rowsCount: 22,
    sectionsCount: 7,
  },
  {
    price: 95,
    color: '#2f7fd6',
    radius: 710,
    rowsCount: 21,
    sectionsCount: 11,
  },
  {
    price: 45,
    color: '#86bdf0',
    radius: 1110,
    rowsCount: 21,
    sectionsCount: 15,
  },
];
