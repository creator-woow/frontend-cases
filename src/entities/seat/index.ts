export { HALL, SEAT_SPACING, STAGE, TIERS } from './const';
export { createHall, type Hall } from './lib/create-hall';
export { describeSeats } from './lib/describe-seats';
export {
  createDistanceScore,
  findSeatAt,
  findSeatsTogether,
  getViewScore,
} from './lib/find-seats';
export { SeatStatus, type Seat, type SeatRow, type Tier } from './types';
