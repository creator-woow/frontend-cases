'use client';

import { FC, useCallback, useEffect, useState } from 'react';

import { createMeters, IndexedMeter, indexMeters, Meter } from 'entities/meter';
import { Nullable } from 'shared/types';
import { wait } from 'shared/lib';
import { Button } from 'shared/ui';

import { typeSample } from '../lib/type-sample';
import { useTrial } from '../lib/use-trial';
import { FastTable } from './fast-table';
import { SlowTable } from './slow-table';
import { TrialPanel } from './trial-panel';
import './table-comparison.css';

const METERS_COUNT = 10_000;
const PAUSE_BETWEEN_TRIALS = 400;

const getVerdict = (slow: Nullable<number>, fast: Nullable<number>) => {
  if (slow === null || fast === null)
    return 'Waits are measured in your browser, on your device.';

  const ratio = Math.round(slow / Math.max(fast, 1));

  return ratio > 1
    ? `On your device, the second table answers ${ratio} times faster.`
    : 'Your device is fast enough to hide the difference. Try it on a phone.';
};

export const TableComparison: FC = () => {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [indexedMeters, setIndexedMeters] = useState<IndexedMeter[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const slowTrial = useTrial();
  const fastTrial = useTrial();

  const { type: typeFast } = fastTrial;

  useEffect(() => {
    const created = createMeters(METERS_COUNT);

    setMeters(created);
    setIndexedMeters(indexMeters(created));
  }, []);

  const handleClear = useCallback(() => {
    typeFast('');
  }, [typeFast]);

  const handleRun = async () => {
    setIsRunning(true);
    slowTrial.reset();
    fastTrial.reset();
    await wait(PAUSE_BETWEEN_TRIALS);
    await typeSample(slowTrial);
    await wait(PAUSE_BETWEEN_TRIALS);
    await typeSample(fastTrial);
    setIsRunning(false);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-center gap-x-5 gap-y-3'>
        <Button
          className='min-w-[8.5rem]'
          disabled={isRunning || meters.length === 0}
          onClick={handleRun}
        >
          {isRunning ? 'Typing…' : 'Type for me'}
        </Button>
        <p className='font-medium' aria-live='polite'>
          {isRunning
            ? getVerdict(null, null)
            : getVerdict(slowTrial.longestWait, fastTrial.longestWait)}
        </p>
      </div>
      <div className='grid gap-6 lg:grid-cols-2'>
        <TrialPanel
          isSlow
          title='Before'
          inputLabel='Search the slow table'
          trial={slowTrial}
          readOnly={isRunning}
        >
          <SlowTable meters={meters} query={slowTrial.query} />
        </TrialPanel>
        <TrialPanel
          title='After'
          inputLabel='Search the fixed table'
          trial={fastTrial}
          readOnly={isRunning}
        >
          <FastTable
            meters={indexedMeters}
            query={fastTrial.query}
            onClear={handleClear}
          />
        </TrialPanel>
      </div>
    </div>
  );
};
