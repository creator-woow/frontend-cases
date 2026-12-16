'use client';

import dynamic from 'next/dynamic';

export const ChatLoader = dynamic(
  () => import('./chat').then(({ Chat }) => Chat),
  {
    ssr: false,
    loading: () => (
      <p className='grid h-dvh place-items-center text-foreground-secondary'>
        Loading conversations…
      </p>
    ),
  },
);
