import { SeatStatus } from 'entities/seat';

export const BUYERS_COUNT = 24_000;

export const MAX_SEATS = 6;

export const HOLD_DURATION = 2 * 60 * 1000;

export const STATUS_COLORS: Record<
  Exclude<SeatStatus, SeatStatus.Free>,
  string
> = {
  [SeatStatus.Held]: '#f2a31b',
  [SeatStatus.Sold]: '#dbe3ea',
  [SeatStatus.Mine]: '#d11f6b',
  [SeatStatus.Bought]: '#14804a',
};
