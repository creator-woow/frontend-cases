'use client';

import { useCallback, useState } from 'react';

import { Nullable } from 'shared/types';

const waitForPaint = () =>
  new Promise<number>((resolve) => {
    requestAnimationFrame(() => {
      setTimeout(() => resolve(performance.now()), 0);
    });
  });

export const useTrial = () => {
  const [query, setQuery] = useState('');
  const [longestWait, setLongestWait] = useState<Nullable<number>>(null);

  const type = useCallback(
    async (nextQuery: string, pressedAt = performance.now()) => {
      setQuery(nextQuery);
      const paintedAt = await waitForPaint();
      setLongestWait((prev) => Math.max(prev ?? 0, paintedAt - pressedAt));
    },
    [],
  );

  const reset = useCallback(() => {
    setQuery('');
    setLongestWait(null);
  }, []);

  return { query, longestWait, type, reset };
};

export type Trial = ReturnType<typeof useTrial>;
