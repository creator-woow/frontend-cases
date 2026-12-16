'use client';

import { FC } from 'react';

import { formatPlacement, Job, MoveDirection, TIME_STEP } from 'entities/job';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

interface JobPanelProps {
  job?: Job;
  onMove: (job: Job, direction: MoveDirection) => void;
  onResize: (job: Job, minutes: number) => void;
  onColleagueMove: (job: Job) => void;
}

export const JobPanel: FC<JobPanelProps> = ({
  job,
  onMove,
  onResize,
  onColleagueMove,
}) => {
  if (!job)
    return (
      <p className='flex min-h-[7rem] items-center rounded-lg bg-muted px-4 py-4 md:min-h-[5.5rem]'>
        <span>
          Choose a job to move it with buttons
          <span className='hidden md:inline'>, or drag it on the board</span>.
        </span>
      </p>
    );

  const actions = [
    { label: 'Earlier', onClick: () => onMove(job, MoveDirection.Earlier) },
    { label: 'Later', onClick: () => onMove(job, MoveDirection.Later) },
    { label: 'Person above', onClick: () => onMove(job, MoveDirection.Up) },
    { label: 'Person below', onClick: () => onMove(job, MoveDirection.Down) },
    { label: 'Shorter', onClick: () => onResize(job, -TIME_STEP) },
    { label: 'Longer', onClick: () => onResize(job, TIME_STEP) },
  ];

  return (
    <div className='flex min-h-[7rem] flex-col justify-between gap-4 rounded-lg bg-muted px-4 py-4 md:min-h-[5.5rem] lg:flex-row lg:items-center'>
      <div>
        <p className='font-semibold'>
          {job.title}, {job.address}
        </p>
        <p className='text-sm tabular-nums'>{formatPlacement(job)}</p>
      </div>
      <div className='flex flex-wrap gap-2'>
        {actions.map(({ label, onClick }) => (
          <Button
            key={label}
            variant={ButtonVariant.Outlined}
            color={ButtonColor.Default}
            onClick={onClick}
          >
            {label}
          </Button>
        ))}
        <Button onClick={() => onColleagueMove(job)}>
          Let a colleague move it
        </Button>
      </div>
    </div>
  );
};
