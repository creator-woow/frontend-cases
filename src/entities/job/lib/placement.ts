import { ID } from 'shared/types';

import { CREW, DAY_END, DAY_START, TIME_STEP } from '../const';
import { Job, MoveDirection, Placement } from '../types';

export const getPlacement = ({ crewId, start, end }: Job): Placement => ({
  crewId,
  start,
  end,
});

export const isSamePlacement = (a: Placement, b: Placement) =>
  a.crewId === b.crewId && a.start === b.start && a.end === b.end;

export const findOverlap = (jobs: Job[], id: ID, placement: Placement) =>
  jobs.find(
    (job) =>
      job.id !== id &&
      job.crewId === placement.crewId &&
      job.start < placement.end &&
      job.end > placement.start,
  );

const snapTime = (time: number) => Math.round(time / TIME_STEP) * TIME_STEP;

export const shiftPlacement = (
  { start, end }: Placement,
  minutes: number,
  crewId: ID,
): Placement => {
  const duration = end - start;
  const nextStart = Math.min(
    DAY_END - duration,
    Math.max(DAY_START, snapTime(start + minutes)),
  );

  return { crewId, start: nextStart, end: nextStart + duration };
};

export const resizePlacement = (
  { crewId, start, end }: Placement,
  minutes: number,
): Placement => ({
  crewId,
  start,
  end: Math.min(DAY_END, Math.max(start + TIME_STEP, snapTime(end + minutes))),
});

const getCandidates = (placement: Placement, direction: MoveDirection) => {
  const { crewId, start, end } = placement;

  switch (direction) {
    case MoveDirection.Earlier:
      return Array.from(
        { length: (start - DAY_START) / TIME_STEP },
        (_, index) =>
          shiftPlacement(placement, -(index + 1) * TIME_STEP, crewId),
      );
    case MoveDirection.Later:
      return Array.from({ length: (DAY_END - end) / TIME_STEP }, (_, index) =>
        shiftPlacement(placement, (index + 1) * TIME_STEP, crewId),
      );
    case MoveDirection.Up:
      return CREW.filter(({ id }) => id < crewId)
        .reverse()
        .map(({ id }) => shiftPlacement(placement, 0, id));
    case MoveDirection.Down:
      return CREW.filter(({ id }) => id > crewId).map(({ id }) =>
        shiftPlacement(placement, 0, id),
      );
  }
};

export const findFreePlacement = (
  jobs: Job[],
  job: Job,
  direction: MoveDirection,
) =>
  getCandidates(job, direction).find(
    (placement) => !findOverlap(jobs, job.id, placement),
  );
