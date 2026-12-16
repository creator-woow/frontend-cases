import { FC } from 'react';
import Link from 'next/link';

import { TableComparison } from 'widgets/table-comparison';
import { CONTACT_EMAIL, RoutingPath } from 'shared/config';

import { EXPERIENCE, LOAD_PROJECTS, SERVICES, WORK_PROJECTS } from '../const';
import { Contact } from './contact';
import { ProjectList } from './project-list';
import { Section } from './section';

export const HomePage: FC = () => (
  <>
    <div className='bg-[linear-gradient(hsl(var(--ground))_34rem,transparent_34rem)]'>
      <header className='content-container flex flex-wrap justify-between gap-x-8 gap-y-1 py-5 font-medium'>
        <p>Danil Ekkert, frontend engineer</p>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </header>
      <main className='content-container'>
        <div className='flex flex-col gap-4 pb-7 pt-6 md:pt-10'>
          <h1 className='max-w-[22ch] text-[2rem] font-bold leading-[1.06] tracking-tight md:text-5xl lg:text-[3.4rem]'>
            Same 10,000 rows. One of these tables makes people wait.
          </h1>
          <p className='max-w-[58ch] text-lg leading-relaxed'>
            The first is built the way dashboards often are. The second is how
            I’d hand it back to you. Search in both, or let the page type for
            you.
          </p>
        </div>
        <TableComparison />
        <p className='pb-10 pt-5 md:pb-14'>
          <Link href={RoutingPath.Table}>See what I changed</Link>. The data is
          generated.
        </p>
        <Section title='Interfaces under heavy load'>
          <ProjectList projects={LOAD_PROJECTS} hasLead />
        </Section>
        <Section title='Everyday work that usually goes wrong'>
          <ProjectList projects={WORK_PROJECTS} />
        </Section>
        <Section title='What you can hire me for'>
          <dl className='grid gap-x-10 gap-y-6 md:grid-cols-3'>
            {SERVICES.map(({ title, description }) => (
              <div key={title} className='flex flex-col gap-2'>
                <dt className='text-lg font-semibold'>{title}</dt>
                <dd className='leading-relaxed'>{description}</dd>
              </div>
            ))}
          </dl>
        </Section>
        <Section title='Where I’ve done this'>
          <div className='flex max-w-[68ch] flex-col gap-4 leading-relaxed'>
            <p>
              5+ years of commercial work with React, Next.js and TypeScript. I
              don’t name clients here, so this is what I did for them.
            </p>
            {EXPERIENCE.map(({ title, description }) => (
              <p key={title}>
                <strong className='font-semibold'>{title}</strong> {description}
              </p>
            ))}
          </div>
        </Section>
      </main>
    </div>
    <Contact />
  </>
);
