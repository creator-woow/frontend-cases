import { createRandom } from 'shared/lib/random';

import { STOCKS_COUNT } from '../const';
import { Stock } from '../types';

const SEED = 1791;
const CODE_LENGTH = 4;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const createCode = (index: number) =>
  Array.from({ length: CODE_LENGTH }, (_, position) => {
    const step = LETTERS.length ** (CODE_LENGTH - position - 1);

    return LETTERS[Math.floor((index * 211) / step) % LETTERS.length];
  }).join('');

export const createStocks = (): Stock[] => {
  const random = createRandom(SEED);

  return Array.from({ length: STOCKS_COUNT }, (_, id) => ({
    id,
    code: createCode(id + 7),
    openPrice: 5 + random() ** 3 * 600,
  }));
};
