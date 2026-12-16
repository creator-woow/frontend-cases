'use client';

import { FC } from 'react';
import { Modal } from 'antd';

import { formatPlacement, Job } from 'entities/job';
import { Nullable } from 'shared/types';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

interface ConflictModalProps {
  theirs: Nullable<Job>;
  mine?: Job;
  onKeepTheirs: () => void;
  onKeepMine: () => void;
}

export const ConflictModal: FC<ConflictModalProps> = ({
  theirs,
  mine,
  onKeepTheirs,
  onKeepMine,
}) => (
  <Modal
    centered
    open={!!theirs}
    closable={false}
    maskClosable={false}
    keyboard={false}
    title={`A colleague moved “${theirs?.title}” while you were moving it`}
    footer={
      <div className='flex flex-wrap justify-end gap-2'>
        <Button
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          onClick={onKeepTheirs}
        >
          Keep theirs
        </Button>
        <Button onClick={onKeepMine}>Use mine</Button>
      </div>
    }
  >
    {theirs && mine && (
      <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 py-2 tabular-nums'>
        <dt className='text-foreground-secondary'>Theirs</dt>
        <dd>{formatPlacement(theirs)}</dd>
        <dt className='text-foreground-secondary'>Yours</dt>
        <dd>{formatPlacement(mine)}</dd>
      </dl>
    )}
  </Modal>
);
