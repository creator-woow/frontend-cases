import { FC, PropsWithChildren } from 'react';

interface SectionProps extends PropsWithChildren {
  title: string;
}

export const Section: FC<SectionProps> = ({ title, children }) => (
  <section className='flex flex-col gap-6 border-t border-solid py-10 md:py-14'>
    <h2 className='text-2xl font-bold tracking-tight md:text-3xl'>{title}</h2>
    {children}
  </section>
);
