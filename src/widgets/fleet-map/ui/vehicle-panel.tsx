'use client';

import { FC, useState } from 'react';

import { Fleet, VEHICLE_STATUS_LABELS } from 'entities/vehicle';
import { ID } from 'shared/types';
import { useAnimationFrame } from 'shared/lib';
import { Button, ButtonColor, ButtonSize, ButtonVariant } from 'shared/ui';

const REDRAW_INTERVAL = 250;

interface VehiclePanelProps {
  fleet: Fleet;
  id: ID;
  isFollowing: boolean;
  onFollow: () => void;
  onClose: () => void;
}

export const VehiclePanel: FC<VehiclePanelProps> = ({
  fleet,
  id,
  isFollowing,
  onFollow,
  onClose,
}) => {
  const [, setUpdatedAt] = useState(0);

  useAnimationFrame(() =>
    setUpdatedAt(Math.floor(performance.now() / REDRAW_INTERVAL)),
  );

  return (
    <div className='absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-lg border border-solid bg-background px-4 py-3 md:right-auto md:min-w-[22rem]'>
      <div className='tabular-nums'>
        <p className='font-semibold'>Van {id + 1}</p>
        <p className='text-sm text-foreground-secondary'>
          {VEHICLE_STATUS_LABELS[fleet.statuses[id] as 0 | 1 | 2]},{' '}
          {fleet.getSpeed(id)} km/h
        </p>
      </div>
      <div className='flex gap-2'>
        <Button
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          size={ButtonSize.Small}
          disabled={isFollowing}
          onClick={onFollow}
        >
          {isFollowing ? 'Following' : 'Follow'}
        </Button>
        <Button
          variant={ButtonVariant.Text}
          color={ButtonColor.Default}
          size={ButtonSize.Small}
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    </div>
  );
};
