'use client';

import { FC, useRef } from 'react';

import {
  CREW,
  DAY_END,
  DAY_START,
  findOverlap,
  formatHours,
  formatTime,
  Job,
  MoveDirection,
  Placement,
} from 'entities/job';
import { ID, Nullable } from 'shared/types';

import { ROW_HEIGHT } from '../const';
import { useJobDrag } from '../lib/use-job-drag';
import { JobBar } from './job-bar';

const HOURS_COUNT = (DAY_END - DAY_START) / 60;

const HOURS = Array.from(
  { length: HOURS_COUNT },
  (_, index) => DAY_START + index * 60,
);

interface TimelineProps {
  jobs: Job[];
  selectedId: Nullable<ID>;
  onSelect: (job: Job) => void;
  onPlace: (job: Job, placement: Placement) => void;
  onMove: (job: Job, direction: MoveDirection) => void;
  onResize: (job: Job, minutes: number) => void;
}

export const Timeline: FC<TimelineProps> = ({
  jobs,
  selectedId,
  onSelect,
  onPlace,
  onMove,
  onResize,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const jobDrag = useJobDrag(trackRef, onPlace);

  const getWorkload = (crewId: ID) =>
    jobs
      .filter((job) => job.crewId === crewId)
      .reduce((total, { start, end }) => total + end - start, 0);

  return (
    <div className='overflow-x-auto rounded-lg border border-solid'>
      <div className='grid min-w-[62rem] grid-cols-[6.5rem_minmax(0,1fr)] md:grid-cols-[8rem_minmax(0,1fr)]'>
        <div className='sticky left-0 z-20 border-b border-r border-solid bg-background' />
        <div className='flex border-b border-solid'>
          {HOURS.map((hour) => (
            <p
              key={hour}
              className='flex-1 px-1.5 py-2 text-sm tabular-nums text-foreground-secondary'
            >
              {formatTime(hour)}
            </p>
          ))}
        </div>
        <ul className='sticky left-0 z-20 border-r border-solid bg-background'>
          {CREW.map(({ id, name, skill }) => (
            <li
              key={id}
              className='flex flex-col justify-center border-b border-solid px-3 text-sm leading-snug last:border-b-0'
              style={{ height: ROW_HEIGHT }}
            >
              <span className='text-base font-semibold'>{name}</span>
              <span className='text-foreground-secondary'>{skill}</span>
              <span className='tabular-nums text-foreground-secondary'>
                {formatHours(getWorkload(id)) || 'Free'}
              </span>
            </li>
          ))}
        </ul>
        <div ref={trackRef} className='relative'>
          <div
            className='absolute inset-0'
            style={{
              backgroundImage:
                'linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, transparent calc(100% - 1px), hsl(var(--border)) 1px)',
              backgroundSize: `calc(100% / ${HOURS_COUNT}) 100%, 100% ${ROW_HEIGHT}px`,
              backgroundPositionX: '-1px, 0',
            }}
          />
          {jobs.map((job) => {
            const isMoving = jobDrag.drag?.job.id === job.id;
            const placement = (isMoving && jobDrag.drag?.placement) || job;

            return (
              <JobBar
                key={job.id}
                job={job}
                placement={placement}
                drag={jobDrag}
                isSelected={selectedId === job.id}
                isMoving={isMoving}
                isBlocked={isMoving && !!findOverlap(jobs, job.id, placement)}
                onSelect={onSelect}
                onMove={onMove}
                onResize={onResize}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
