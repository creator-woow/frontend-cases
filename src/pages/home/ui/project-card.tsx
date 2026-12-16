import { FC } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { SOURCE_URL } from 'shared/config';
import { clsx } from 'shared/lib';

import { Project } from '../types';

const PREVIEW_WIDTH = 1200;
const PREVIEW_HEIGHT = 720;

interface ProjectCardProps {
  project: Project;
  isLead?: boolean;
}

export const ProjectCard: FC<ProjectCardProps> = ({
  project: { title, description, path, sourcePath, preview },
  isLead,
}) => (
  <li
    className={clsx(
      'flex flex-col gap-4',
      isLead &&
        'md:col-span-2 md:grid md:grid-cols-[3fr_2fr] md:items-center md:gap-8',
    )}
  >
    <Link href={path} tabIndex={-1} aria-hidden>
      <Image
        className='w-full rounded-lg border border-solid'
        src={preview}
        width={PREVIEW_WIDTH}
        height={PREVIEW_HEIGHT}
        alt=''
      />
    </Link>
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-2'>
        <h3 className={clsx('text-xl font-bold', isLead && 'md:text-3xl')}>
          {title}
        </h3>
        <p className='max-w-[56ch] leading-relaxed'>{description}</p>
      </div>
      <p className='flex gap-6 font-semibold'>
        <Link href={path} aria-label={`Try it: ${title}`}>
          Try it
        </Link>
        <a
          className='font-medium text-foreground-secondary'
          href={`${SOURCE_URL}/${sourcePath}`}
          aria-label={`Source code: ${title}`}
        >
          Source code
        </a>
      </p>
    </div>
  </li>
);
