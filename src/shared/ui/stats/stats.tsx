import { FC } from 'react';

import { PropsWithClassName } from 'shared/types';
import { clsx } from 'shared/lib';

export interface StatItem {
  label: string;
  value: string;
  isAlert?: boolean;
}

interface StatsProps extends PropsWithClassName {
  items: StatItem[];
}

export const Stats: FC<StatsProps> = ({ className, items }) => (
  <dl
    className={clsx(
      'grid grid-cols-2 gap-x-6 gap-y-3 md:flex md:gap-x-12',
      className,
    )}
  >
    {items.map(({ label, value, isAlert }) => (
      <div key={label}>
        <dt className='text-sm text-foreground-secondary'>{label}</dt>
        <dd
          className={clsx(
            'text-xl font-bold tabular-nums md:text-2xl',
            isAlert && 'text-destructive',
          )}
        >
          {value}
        </dd>
      </div>
    ))}
  </dl>
);
