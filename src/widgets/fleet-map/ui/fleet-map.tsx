'use client';

import { FC, useState } from 'react';

import { VEHICLE_STATUSES } from 'entities/vehicle';
import { useFrameRate } from 'shared/lib';
import { Segmented } from 'shared/ui';

import { useFleet } from '../lib/use-fleet';
import { MapView } from './map-view';
import { StatusFilter } from './status-filter';

const FLEET_SIZES = [
  { label: '10,000 vans', value: 10_000 },
  { label: '100,000', value: 100_000 },
  { label: '300,000', value: 300_000 },
];

export const FleetMap: FC = () => {
  const [fleetSize, setFleetSize] = useState(FLEET_SIZES[1].value);
  const [statuses, setStatuses] = useState(VEHICLE_STATUSES);
  const [counts, setCounts] = useState<number[]>([]);
  const data = useFleet(fleetSize);
  const frameRate = useFrameRate();

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Segmented
          options={FLEET_SIZES}
          value={fleetSize}
          onChange={setFleetSize}
        />
        <p className='text-sm tabular-nums'>
          <strong className='text-base font-semibold'>{frameRate}</strong>{' '}
          frames per second on your device
        </p>
      </div>
      {data && (
        <MapView
          city={data.city}
          fleet={data.fleet}
          statuses={statuses}
          onCountsChange={setCounts}
        />
      )}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <StatusFilter
          statuses={statuses}
          counts={counts}
          onChange={setStatuses}
        />
        <p className='text-sm text-foreground-secondary'>
          Counts cover what you see now. Drag to move, pinch or Ctrl and scroll
          to zoom, tap a van to follow it.
        </p>
      </div>
    </div>
  );
};
