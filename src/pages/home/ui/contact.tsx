import { FC } from 'react';

import { CONTACT_EMAIL, GITHUB_URL } from 'shared/config';

export const Contact: FC = () => (
  <footer className='bg-ground'>
    <div className='content-container flex flex-col items-start gap-5 py-12 md:py-16'>
      <h2 className='text-3xl font-bold tracking-tight md:text-4xl'>
        Show me what’s slow
      </h2>
      <p className='max-w-[62ch] leading-relaxed'>
        Send a link or a short screen recording. I’ll reply with what I’d fix
        first and a fixed price for that one task. If you don’t like how it
        goes, we stop there.
      </p>
      <a
        className='rounded-md bg-foreground px-5 py-3 font-semibold text-background no-underline [overflow-wrap:anywhere]'
        href={`mailto:${CONTACT_EMAIL}`}
      >
        Email {CONTACT_EMAIL}
      </a>
      <p className='text-sm'>
        From $40/hour or fixed price. Vietnam, UTC+7. English and Russian.{' '}
        <a href={GITHUB_URL}>GitHub</a>
      </p>
    </div>
  </footer>
);
