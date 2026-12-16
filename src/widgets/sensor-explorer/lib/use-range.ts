'use client';

import { useCallback, useMemo } from 'react';
import { parseAsInteger, useQueryStates } from 'nuqs';

import { clampRange, MinuteRange, READINGS_COUNT } from 'entities/sensor';

export const useRange = () => {
  const [{ from, to }, setQuery] = useQueryStates({
    from: parseAsInteger.withDefault(0),
    to: parseAsInteger.withDefault(READINGS_COUNT),
  });

  const range = useMemo(() => clampRange(from, to), [from, to]);

  const setRange = useCallback(
    (next: MinuteRange) => {
      setQuery(clampRange(next.from, next.to));
    },
    [setQuery],
  );

  return { range, setRange };
};
