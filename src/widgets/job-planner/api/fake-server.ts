import {
  findFreePlacement,
  findOverlap,
  INITIAL_JOBS,
  isSamePlacement,
  Job,
  MoveDirection,
} from 'entities/job';
import { ID } from 'shared/types';
import { wait } from 'shared/lib';

const SAVE_DELAY = 500;

const COLLEAGUE_DIRECTIONS = [
  MoveDirection.Down,
  MoveDirection.Up,
  MoveDirection.Earlier,
  MoveDirection.Later,
];

export const enum SaveStatus {
  Saved = 'saved',
  Changed = 'changed',
  Taken = 'taken',
}

export type SaveResult =
  | { status: SaveStatus.Saved; jobs: Job[] }
  | { status: SaveStatus.Changed; theirs: Job }
  | { status: SaveStatus.Taken; jobs: Job[] };

export const createFakeServer = () => {
  let jobs = INITIAL_JOBS;

  const save = async (changes: Job[]): Promise<SaveResult> => {
    await wait(SAVE_DELAY);

    const theirs = jobs.find((job) =>
      changes.some(
        (change) =>
          change.id === job.id &&
          change.version < job.version &&
          !isSamePlacement(change, job),
      ),
    );

    if (theirs) return { status: SaveStatus.Changed, theirs };

    const nextJobs = jobs.map((job) => {
      const change = changes.find(({ id }) => id === job.id);

      return change ? { ...change, version: job.version + 1 } : job;
    });

    if (changes.some((change) => findOverlap(nextJobs, change.id, change)))
      return { status: SaveStatus.Taken, jobs };

    jobs = nextJobs;

    return {
      status: SaveStatus.Saved,
      jobs: jobs.filter((job) => changes.some(({ id }) => id === job.id)),
    };
  };

  const moveAsColleague = (id: ID) => {
    jobs = jobs.map((job) => {
      if (job.id !== id) return job;

      const placement = COLLEAGUE_DIRECTIONS.map((direction) =>
        findFreePlacement(jobs, job, direction),
      ).find(Boolean);

      return placement
        ? { ...job, ...placement, version: job.version + 1 }
        : job;
    });
  };

  return { save, moveAsColleague };
};

export type FakeServer = ReturnType<typeof createFakeServer>;
