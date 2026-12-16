'use client';

import { FC, useMemo } from 'react';
import { parseAsStringEnum, useQueryState } from 'nuqs';

import {
  getPointsPeak,
  resampleReadings,
  ResampleMode,
  summarizeRange,
} from 'entities/sensor';
import { Button, ButtonColor, ButtonVariant, Segmented } from 'shared/ui';

import { exportRange } from '../lib/export-csv';
import { useRange } from '../lib/use-range';
import { useReadings } from '../lib/use-readings';
import { EventsList } from './events-list';
import { RangeControls } from './range-controls';
import { RangeStats } from './range-stats';
import { SensorChart } from './sensor-chart';

const BUCKETS_COUNT = 700;
const EMPTY_READINGS = new Float32Array();

const MODES = [
  { label: 'Keep every spike', value: ResampleMode.Peaks },
  { label: 'Plain average', value: ResampleMode.Average },
];

export const SensorExplorer: FC = () => {
  const data = useReadings();
  const { range, setRange } = useRange();
  const [mode, setMode] = useQueryState(
    'mode',
    parseAsStringEnum([ResampleMode.Peaks, ResampleMode.Average]).withDefault(
      ResampleMode.Peaks,
    ),
  );

  const readings = data?.readings ?? EMPTY_READINGS;

  const points = useMemo(
    () =>
      readings.length > 0
        ? resampleReadings(readings, range, BUCKETS_COUNT, mode)
        : [],
    [readings, range, mode],
  );

  const summary = useMemo(
    () => summarizeRange(readings, range),
    [readings, range],
  );

  const visiblePeak = useMemo(() => getPointsPeak(points), [points]);

  if (!data)
    return (
      <p className='h-[40rem] text-foreground-secondary'>
        Preparing 525,600 readings…
      </p>
    );

  return (
    <div className='grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]'>
      <div className='flex min-w-0 flex-col gap-5'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <RangeControls range={range} onRangeChange={setRange} />
          <Segmented options={MODES} value={mode} onChange={setMode} />
        </div>
        <RangeStats summary={summary} visiblePeak={visiblePeak} />
        <SensorChart points={points} range={range} onRangeChange={setRange} />
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <p className='max-w-[60ch] text-sm text-foreground-secondary'>
            <span className='hidden md:inline'>
              Drag across the chart to zoom in, or hold Ctrl and scroll.{' '}
            </span>
            The address keeps your view, so you can send a colleague the exact
            moment. Times are in UTC.
          </p>
          <Button
            variant={ButtonVariant.Outlined}
            color={ButtonColor.Default}
            onClick={() => exportRange(readings, range)}
          >
            Download this range
          </Button>
        </div>
      </div>
      <EventsList events={data.events} range={range} onRangeChange={setRange} />
    </div>
  );
};
