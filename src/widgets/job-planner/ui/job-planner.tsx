'use client';

import { FC, useEffect, useState } from 'react';

import { Job } from 'entities/job';
import { ID, Nullable } from 'shared/types';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

import { usePlanner } from '../lib/use-planner';
import { ConflictModal } from './conflict-modal';
import { JobPanel } from './job-panel';
import { Timeline } from './timeline';

export const JobPlanner: FC = () => {
  const {
    state,
    isSaved,
    placeJob,
    moveJob,
    resizeJob,
    selectJob,
    undo,
    redo,
    keepTheirs,
    keepMine,
    moveAsColleague,
  } = usePlanner();
  const [colleagueJobId, setColleagueJobId] = useState<Nullable<ID>>(null);
  const { jobs, past, future, selectedId, theirs, message } = state;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.code !== 'KeyZ') return;

      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleColleagueMove = (job: Job) => {
    moveAsColleague(job);
    setColleagueJobId(job.id);
  };

  const isColleagueWaiting = colleagueJobId === selectedId && !!selectedId;

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <p aria-live='polite' className='min-h-[1.5rem] font-medium'>
          {message || 'Today, 5 people and 12 jobs'}
        </p>
        <div className='flex items-center gap-2'>
          <p className='mr-2 text-sm text-foreground-secondary'>
            {isSaved ? 'All changes saved' : 'Saving…'}
          </p>
          <Button
            variant={ButtonVariant.Outlined}
            color={ButtonColor.Default}
            disabled={past.length === 0}
            onClick={undo}
          >
            Undo
          </Button>
          <Button
            variant={ButtonVariant.Outlined}
            color={ButtonColor.Default}
            disabled={future.length === 0}
            onClick={redo}
          >
            Redo
          </Button>
        </div>
      </div>
      <Timeline
        jobs={jobs}
        selectedId={selectedId}
        onSelect={selectJob}
        onPlace={placeJob}
        onMove={moveJob}
        onResize={resizeJob}
      />
      <JobPanel
        job={jobs.find(({ id }) => id === selectedId)}
        onMove={moveJob}
        onResize={resizeJob}
        onColleagueMove={handleColleagueMove}
      />
      {isColleagueWaiting ? (
        <p className='text-sm font-medium'>
          Done: a colleague moved this job on their screen. Yours does not know
          yet. Now move it yourself and see what happens.
        </p>
      ) : (
        <p className='hidden text-sm text-foreground-secondary md:block'>
          Keyboard: arrows move a job to the next free slot, Shift and arrows
          change its length, Ctrl+Z takes it back, Esc cancels a drag.
        </p>
      )}
      <ConflictModal
        theirs={theirs}
        mine={jobs.find(({ id }) => id === theirs?.id)}
        onKeepTheirs={() => {
          setColleagueJobId(null);
          keepTheirs();
        }}
        onKeepMine={() => {
          setColleagueJobId(null);
          keepMine();
        }}
      />
    </div>
  );
};
