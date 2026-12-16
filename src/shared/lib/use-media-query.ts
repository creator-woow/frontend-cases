'use client';

import { useSyncExternalStore } from 'react';

const MOBILE_SCREEN_MAX_WIDTH = 767;

export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);

      media.addEventListener('change', onChange);

      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );

export const useIsMobile = () =>
  useMediaQuery(`(max-width: ${MOBILE_SCREEN_MAX_WIDTH}px)`);
