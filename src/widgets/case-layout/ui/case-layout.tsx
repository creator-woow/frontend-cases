import { FC, PropsWithChildren } from 'react';
import Link from 'next/link';

import { RoutingPath, SOURCE_URL } from 'shared/config';

interface CaseLayoutProps extends PropsWithChildren {
  title: string;
  description: string;
  sourcePath: string;
}

export const CaseLayout: FC<CaseLayoutProps> = ({
  title,
  description,
  sourcePath,
  children,
}) => (
  <>
    <header className='bg-ground'>
      <div className='content-container flex flex-col gap-6 py-5 md:pb-8'>
        <nav className='flex justify-between gap-4 font-medium'>
          <Link href={RoutingPath.Root}>Danil Ekkert, all work</Link>
          <a href={`${SOURCE_URL}/${sourcePath}`}>Source code</a>
        </nav>
        <div className='flex flex-col gap-3'>
          <h1 className='max-w-[24ch] text-3xl font-bold leading-[1.1] tracking-tight md:text-[2.75rem]'>
            {title}
          </h1>
          <p className='max-w-[66ch] leading-relaxed'>{description}</p>
        </div>
      </div>
    </header>
    <main className='content-container py-6 md:py-8'>{children}</main>
  </>
);
