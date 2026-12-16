'use client';

import { useEffect, useReducer, useState } from 'react';

import {
  findFreePlacement,
  Job,
  MoveDirection,
  Placement,
  resizePlacement,
} from 'entities/job';

import { createFakeServer, SaveStatus } from '../api/fake-server';
import {
  getUnsavedJobs,
  INITIAL_STATE,
  PlannerActionType,
  plannerReducer,
} from './planner-reducer';

const SAVE_DEBOUNCE = 300;

export const usePlanner = () => {
  const [state, dispatch] = useReducer(plannerReducer, INITIAL_STATE);
  const [server] = useState(createFakeServer);
  const [isSaving, setIsSaving] = useState(false);

  const hasUnsaved = getUnsavedJobs(state).length > 0;

  useEffect(() => {
    if (isSaving || state.theirs || !hasUnsaved) return;

    const timer = setTimeout(async () => {
      setIsSaving(true);

      const result = await server.save(getUnsavedJobs(state));

      switch (result.status) {
        case SaveStatus.Saved:
          dispatch({ type: PlannerActionType.ConfirmSave, jobs: result.jobs });
          break;
        case SaveStatus.Changed:
          dispatch({
            type: PlannerActionType.OpenConflict,
            theirs: result.theirs,
          });
          break;
        case SaveStatus.Taken:
          dispatch({
            type: PlannerActionType.ReplaceBoard,
            jobs: result.jobs,
            message:
              'Someone took that slot a moment ago. The board is up to date now.',
          });
      }

      setIsSaving(false);
    }, SAVE_DEBOUNCE);

    return () => clearTimeout(timer);
  }, [state, server, isSaving, hasUnsaved]);

  const placeJob = ({ id }: Job, placement: Placement) =>
    dispatch({ type: PlannerActionType.Place, id, placement });

  return {
    state,
    isSaved: !hasUnsaved && !isSaving,
    placeJob,
    moveJob: (job: Job, direction: MoveDirection) => {
      const placement = findFreePlacement(state.jobs, job, direction);

      if (placement) placeJob(job, placement);
    },
    resizeJob: (job: Job, minutes: number) =>
      placeJob(job, resizePlacement(job, minutes)),
    selectJob: ({ id }: Job) =>
      dispatch({ type: PlannerActionType.Select, id }),
    undo: () => dispatch({ type: PlannerActionType.Undo }),
    redo: () => dispatch({ type: PlannerActionType.Redo }),
    keepTheirs: () => dispatch({ type: PlannerActionType.KeepTheirs }),
    keepMine: () => dispatch({ type: PlannerActionType.KeepMine }),
    moveAsColleague: ({ id }: Job) => server.moveAsColleague(id),
  };
};
