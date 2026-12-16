import { FC, ReactNode } from 'react';

import { clsx } from 'shared/lib';

import { Repair, RepairStage } from '../types';

const STAGE_LABELS: Record<RepairStage, string> = {
  [RepairStage.Waiting]: 'Waiting',
  [RepairStage.InRepair]: 'In repair',
  [RepairStage.Ready]: 'Ready',
  [RepairStage.Collected]: 'Collected',
};

const STAGE_STYLES: Record<RepairStage, string> = {
  [RepairStage.Waiting]: 'bg-muted',
  [RepairStage.InRepair]: 'bg-accent-light text-accent',
  [RepairStage.Ready]: 'bg-success-light text-success',
  [RepairStage.Collected]: 'bg-muted text-foreground-secondary',
};

interface RepairDetailsProps {
  repair: Repair;
}

export const RepairDetails: FC<RepairDetailsProps> = ({
  repair: { number, stage, bike, due, work, price },
}) => {
  const fields: [label: string, value: ReactNode][] = [
    ['Number', number],
    [
      'Stage',
      <span
        key='stage'
        className={clsx(
          'inline-block rounded-md px-2 py-0.5 text-sm font-medium',
          STAGE_STYLES[stage],
        )}
      >
        {STAGE_LABELS[stage]}
      </span>,
    ],
    ['Bike', bike],
    ['Pickup', due],
    ['Work', work.join(', ')],
    ['Price', price],
  ];

  return (
    <dl className='grid grid-cols-2 gap-x-4 gap-y-5 p-5 xl:grid-cols-1'>
      {fields.map(([label, value]) => (
        <div key={label} className='flex flex-col gap-1'>
          <dt className='text-sm text-foreground-secondary'>{label}</dt>
          <dd className='tabular-nums'>{value}</dd>
        </div>
      ))}
    </dl>
  );
};
