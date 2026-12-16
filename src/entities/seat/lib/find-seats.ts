import { ID } from 'shared/types';
import { Point } from 'shared/lib';

import { STAGE } from '../const';
import { Seat, SeatStatus } from '../types';
import { Hall } from './create-hall';

const SIDE_PENALTY = 0.35;

type GetScore = (seat: Seat) => number;

export const getViewScore: GetScore = ({ x, y }) =>
  Math.hypot(x - STAGE.x, y - STAGE.y) + Math.abs(x - STAGE.x) * SIDE_PENALTY;

export const createDistanceScore =
  (point: Point): GetScore =>
  ({ x, y }) =>
    Math.hypot(x - point.x, y - point.y);

export const findSeatsTogether = (
  { rows, seats }: Hall,
  statuses: Uint8Array,
  count: number,
  getScore: GetScore,
) => {
  let bestId = -1;
  let bestScore = Infinity;

  rows.forEach(({ firstId, length }) => {
    let freeCount = 0;

    for (let id = firstId; id < firstId + length; id += 1) {
      freeCount = statuses[id] === SeatStatus.Free ? freeCount + 1 : 0;

      if (freeCount >= count) {
        const groupId = id - count + 1;
        const score = getScore(seats[groupId + Math.floor(count / 2)]);

        if (score < bestScore) {
          bestId = groupId;
          bestScore = score;
        }
      }
    }
  });

  return bestId === -1
    ? []
    : Array.from({ length: count }, (_, index): ID => bestId + index);
};

export const findSeatAt = (
  { seats }: Hall,
  point: Point,
  maxDistance: number,
) => {
  const getDistance = createDistanceScore(point);
  const nearest = seats.reduce((best, seat) =>
    getDistance(seat) < getDistance(best) ? seat : best,
  );

  return getDistance(nearest) <= maxDistance ? nearest : null;
};
