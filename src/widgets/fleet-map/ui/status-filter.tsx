'use client';

import { FC } from 'react';

import {
  VEHICLE_STATUS_COLORS,
  VEHICLE_STATUS_LABELS,
  VEHICLE_STATUSES,
  VehicleStatus,
} from 'entities/vehicle';
import { clsx, formatInteger } from 'shared/lib';

interface StatusFilterProps {
  statuses: VehicleStatus[];
  counts: number[];
  onChange: (statuses: VehicleStatus[]) => void;
}

export const StatusFilter: FC<StatusFilterProps> = ({
  statuses,
  counts,
  onChange,
}) => {
  const handleToggle = (status: VehicleStatus) =>
    onChange(
      statuses.includes(status)
        ? statuses.filter((item) => item !== status)
        : [...statuses, status],
    );

  return (
    <div
      role='group'
      aria-label='Show on the map'
      className='flex flex-wrap gap-2'
    >
      {VEHICLE_STATUSES.map((status) => {
        const isActive = statuses.includes(status);

        return (
          <button
            key={status}
            type='button'
            aria-pressed={isActive}
            className={clsx(
              'flex h-10 cursor-pointer items-center gap-2 rounded-md border border-solid bg-background px-3 tabular-nums',
              isActive ? 'border-foreground' : 'text-foreground-secondary',
            )}
            onClick={() => handleToggle(status)}
          >
            <span
              className={clsx(
                'size-2.5 rounded-full',
                !isActive && 'opacity-30',
              )}
              style={{ backgroundColor: VEHICLE_STATUS_COLORS[status] }}
            />
            {VEHICLE_STATUS_LABELS[status]}
            <strong className='font-semibold'>
              {formatInteger(counts[status] ?? 0)}
            </strong>
          </button>
        );
      })}
    </div>
  );
};
