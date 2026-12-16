import {
  findOverlap,
  formatPlacement,
  getCrewName,
  getPlacement,
  INITIAL_JOBS,
  isSamePlacement,
  Job,
  Placement,
} from 'entities/job';
import { ID, Nullable } from 'shared/types';

interface HistoryStep {
  id: ID;
  before: Placement;
  after: Placement;
}

export interface PlannerState {
  jobs: Job[];
  savedJobs: Job[];
  past: HistoryStep[];
  future: HistoryStep[];
  selectedId: Nullable<ID>;
  theirs: Nullable<Job>;
  message: string;
}

export const enum PlannerActionType {
  Select = 'select',
  Place = 'place',
  Undo = 'undo',
  Redo = 'redo',
  ConfirmSave = 'confirm-save',
  ReplaceBoard = 'replace-board',
  OpenConflict = 'open-conflict',
  KeepTheirs = 'keep-theirs',
  KeepMine = 'keep-mine',
}

export type PlannerAction =
  | { type: PlannerActionType.Select; id: Nullable<ID> }
  | { type: PlannerActionType.Place; id: ID; placement: Placement }
  | { type: PlannerActionType.Undo }
  | { type: PlannerActionType.Redo }
  | { type: PlannerActionType.ConfirmSave; jobs: Job[] }
  | { type: PlannerActionType.ReplaceBoard; jobs: Job[]; message: string }
  | { type: PlannerActionType.OpenConflict; theirs: Job }
  | { type: PlannerActionType.KeepTheirs }
  | { type: PlannerActionType.KeepMine };

export const INITIAL_STATE: PlannerState = {
  jobs: INITIAL_JOBS,
  savedJobs: INITIAL_JOBS,
  past: [],
  future: [],
  selectedId: null,
  theirs: null,
  message: '',
};

const placeJob = (
  state: PlannerState,
  id: ID,
  placement: Placement,
): Nullable<PlannerState> => {
  const obstacle = findOverlap(state.jobs, id, placement);

  if (obstacle) return null;

  return {
    ...state,
    jobs: state.jobs.map((job) =>
      job.id === id ? { ...job, ...placement } : job,
    ),
  };
};

const getBlockedMessage = (jobs: Job[], id: ID, placement: Placement) => {
  const obstacle = findOverlap(jobs, id, placement);

  return obstacle
    ? `${getCrewName(placement.crewId)} already has “${obstacle.title}” at that time. Nothing was moved.`
    : '';
};

const replaceJobs = (jobs: Job[], nextJobs: Job[]) =>
  jobs.map((job) => nextJobs.find(({ id }) => id === job.id) ?? job);

export const getUnsavedJobs = ({ jobs, savedJobs }: PlannerState) =>
  jobs.flatMap((job) => {
    const savedJob = savedJobs.find(({ id }) => id === job.id);

    return savedJob && !isSamePlacement(job, savedJob)
      ? [{ ...job, version: savedJob.version }]
      : [];
  });

export const plannerReducer = (
  state: PlannerState,
  action: PlannerAction,
): PlannerState => {
  const { jobs, savedJobs, past, future, theirs } = state;

  switch (action.type) {
    case PlannerActionType.Select:
      return { ...state, selectedId: action.id };
    case PlannerActionType.Place: {
      const { id, placement } = action;
      const job = jobs.find((item) => item.id === id);

      if (!job || isSamePlacement(job, placement)) return state;

      const nextState = placeJob(state, id, placement);

      if (!nextState)
        return { ...state, message: getBlockedMessage(jobs, id, placement) };

      return {
        ...nextState,
        past: [...past, { id, before: getPlacement(job), after: placement }],
        future: [],
        message: `${job.title}: ${formatPlacement(placement)}`,
      };
    }
    case PlannerActionType.Undo: {
      const step = past[past.length - 1];

      if (!step) return state;

      const nextState = placeJob(state, step.id, step.before);

      if (!nextState)
        return {
          ...state,
          message: getBlockedMessage(jobs, step.id, step.before),
        };

      return {
        ...nextState,
        past: past.slice(0, -1),
        future: [...future, step],
        selectedId: step.id,
        message: `Undone. Back to ${formatPlacement(step.before)}`,
      };
    }
    case PlannerActionType.Redo: {
      const step = future[future.length - 1];

      if (!step) return state;

      const nextState = placeJob(state, step.id, step.after);

      if (!nextState)
        return {
          ...state,
          message: getBlockedMessage(jobs, step.id, step.after),
        };

      return {
        ...nextState,
        past: [...past, step],
        future: future.slice(0, -1),
        selectedId: step.id,
        message: `Done again. ${formatPlacement(step.after)}`,
      };
    }
    case PlannerActionType.ConfirmSave:
      return { ...state, savedJobs: replaceJobs(savedJobs, action.jobs) };
    case PlannerActionType.ReplaceBoard:
      return {
        ...state,
        jobs: action.jobs,
        savedJobs: action.jobs,
        past: [],
        future: [],
        message: action.message,
      };
    case PlannerActionType.OpenConflict:
      return { ...state, theirs: action.theirs };
    case PlannerActionType.KeepTheirs:
      if (!theirs) return state;

      return {
        ...state,
        jobs: replaceJobs(jobs, [theirs]),
        savedJobs: replaceJobs(savedJobs, [theirs]),
        past: past.filter(({ id }) => id !== theirs.id),
        future: future.filter(({ id }) => id !== theirs.id),
        theirs: null,
        message: `Kept their change: ${formatPlacement(theirs)}`,
      };
    case PlannerActionType.KeepMine:
      if (!theirs) return state;

      return {
        ...state,
        savedJobs: replaceJobs(savedJobs, [theirs]),
        theirs: null,
        message: 'Kept your change.',
      };
  }
};
