import { wait } from 'shared/lib';

import { Trial } from './use-trial';

const SAMPLE_QUERY = 'pump';
const LETTER_INTERVAL = 130;

const SAMPLE_STEPS = [
  ...Array.from(SAMPLE_QUERY, (_, index) => SAMPLE_QUERY.slice(0, index + 1)),
  ...Array.from(SAMPLE_QUERY, (_, index) =>
    SAMPLE_QUERY.slice(0, SAMPLE_QUERY.length - index - 1),
  ),
];

export const typeSample = async ({ type }: Trial) => {
  const startedAt = performance.now();

  await Promise.all(
    SAMPLE_STEPS.map(async (query, index) => {
      const pressedAt = startedAt + index * LETTER_INTERVAL;

      await wait(pressedAt - performance.now());
      await type(query, pressedAt);
    }),
  );
};
