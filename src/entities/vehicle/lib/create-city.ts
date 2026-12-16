import { createRandom } from 'shared/lib';

import { CITY } from '../const';
import { City } from '../types';

const SEED = 88;
const MIN_BLOCK = 170;
const MAX_BLOCK = 420;

export const createCity = (): City => {
  const random = createRandom(SEED);

  const createRoads = (length: number) => {
    const roads = [MIN_BLOCK];

    while (roads[roads.length - 1] < length - MAX_BLOCK * 1.5)
      roads.push(
        roads[roads.length - 1] +
          MIN_BLOCK +
          random() * (MAX_BLOCK - MIN_BLOCK),
      );

    return roads;
  };

  return {
    verticalRoads: createRoads(CITY.width),
    horizontalRoads: createRoads(CITY.height),
  };
};
