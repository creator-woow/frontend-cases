'use client';

import { FC, KeyboardEvent } from 'react';

import {
  CREW,
  DAY_END,
  DAY_START,
  formatPlacement,
  formatTime,
  Job,
  MoveDirection,
  Placement,
  TIME_STEP,
} from 'entities/job';
import { clsx } from 'shared/lib';

import { ROW_HEIGHT } from '../const';
import { JobDrag } from '../lib/use-job-drag';

const KEY_DIRECTIONS: Record<string, MoveDirection> = {
  ArrowLeft: MoveDirection.Earlier,
  ArrowRight: MoveDirection.Later,
  ArrowUp: MoveDirection.Up,
  ArrowDown: MoveDirection.Down,
};

const toPercent = (minutes: number) =>
  `${(minutes / (DAY_END - DAY_START)) * 100}%`;

interface JobBarProps {
  job: Job;
  placement: Placement;
  drag: JobDrag;
  isSelected: boolean;
  isMoving: boolean;
  isBlocked: boolean;
  onSelect: (job: Job) => void;
  onMove: (job: Job, direction: MoveDirection) => void;
  onResize: (job: Job, minutes: number) => void;
}

export const JobBar: FC<JobBarProps> = ({
  job,
  placement,
  drag,
  isSelected,
  isMoving,
  isBlocked,
  onSelect,
  onMove,
  onResize,
}) => {
  const { crewId, start, end } = placement;

  const handleKeyDown = (e: KeyboardEvent) => {
    const direction = KEY_DIRECTIONS[e.key];

    if (!direction || isMoving) return;

    e.preventDefault();

    if (!e.shiftKey) onMove(job, direction);
    else if (direction === MoveDirection.Later) onResize(job, TIME_STEP);
    else if (direction === MoveDirection.Earlier) onResize(job, -TIME_STEP);
  };

  return (
    <button
      type='button'
      aria-label={`${job.title}, ${formatPlacement(job)}`}
      aria-pressed={isSelected}
      className={clsx(
        'absolute cursor-grab select-none overflow-hidden rounded-md border border-solid border-accent/30 bg-accent-light px-2 py-1 text-left leading-tight',
        isSelected && 'border-foreground ring-1 ring-foreground',
        isMoving && 'z-10 cursor-grabbing shadow-lg',
        isBlocked && 'border-destructive bg-destructive-light ring-destructive',
      )}
      style={{
        top: CREW.findIndex(({ id }) => id === crewId) * ROW_HEIGHT + 6,
        left: toPercent(start - DAY_START),
        width: toPercent(end - start),
        height: ROW_HEIGHT - 12,
      }}
      onFocus={() => onSelect(job)}
      onClick={() => onSelect(job)}
      onKeyDown={handleKeyDown}
      onPointerDown={(e) => drag.handlePointerDown(e, job, false)}
      onPointerMove={drag.handlePointerMove}
      onPointerUp={drag.handlePointerUp}
      onPointerCancel={drag.handlePointerCancel}
    >
      <span className='block truncate text-sm font-semibold'>{job.title}</span>
      <span className='block truncate text-[0.8125rem] tabular-nums'>
        {formatTime(start)}–{formatTime(end)}
      </span>
      <span
        className='absolute inset-y-0 right-0 hidden w-2.5 cursor-ew-resize md:block'
        onPointerDown={(e) => {
          e.stopPropagation();
          drag.handlePointerDown(e, job, true);
        }}
      />
    </button>
  );
};
