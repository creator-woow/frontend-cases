import { ID } from 'shared/types';
import { Point } from 'shared/lib';

export const enum SeatStatus {
  Free = 0,
  Held = 1,
  Sold = 2,
  Mine = 3,
  Bought = 4,
}

export interface SeatRow {
  section: number;
  number: number;
  tier: number;
  firstId: ID;
  length: number;
}

export interface Seat extends Point {
  id: ID;
  section: number;
  row: number;
  number: number;
  tier: number;
  price: number;
}

export interface Tier {
  price: number;
  color: string;
  radius: number;
  rowsCount: number;
  sectionsCount: number;
}
