'use client';

import { FC, PropsWithChildren } from 'react';

import { clsx } from 'shared/lib';
import { Input } from 'shared/ui';

import { Trial } from '../lib/use-trial';

interface TrialPanelProps extends PropsWithChildren {
  title: string;
  inputLabel: string;
  trial: Trial;
  isSlow?: boolean;
  readOnly?: boolean;
}

export const TrialPanel: FC<TrialPanelProps> = ({
  title,
  inputLabel,
  trial,
  isSlow,
  readOnly,
  children,
}) => (
  <section
    aria-label={title}
    className='overflow-hidden rounded-lg border border-solid bg-background'
  >
    <div className='flex flex-col gap-3 p-4'>
      <div className='flex h-10 items-end justify-between'>
        <h2 className='text-2xl font-bold leading-none'>{title}</h2>
        {trial.longestWait === null ? (
          <p className='text-sm text-foreground-secondary'>Not measured yet</p>
        ) : (
          <p className='flex items-end gap-2 text-sm leading-tight text-foreground-secondary'>
            <strong
              className={clsx(
                'text-[2.75rem] leading-[0.85] tracking-tight tabular-nums',
                isSlow ? 'text-destructive' : 'text-success',
              )}
            >
              {Math.round(trial.longestWait)}
            </strong>
            <span className='w-[8.5rem]'>
              ms, longest wait after a key press
            </span>
          </p>
        )}
      </div>
      <Input
        aria-label={inputLabel}
        placeholder='Search meters, e.g. pump'
        allowClear
        readOnly={readOnly}
        value={trial.query}
        onChange={(e) => trial.type(e.target.value, e.timeStamp)}
      />
    </div>
    {children}
  </section>
);
