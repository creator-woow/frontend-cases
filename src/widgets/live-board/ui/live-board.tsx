'use client';

import { FC, useState } from 'react';

import { StockOrder } from 'entities/stock';
import { ID, Nullable } from 'shared/types';
import { formatInteger, useFrameRate } from 'shared/lib';
import {
  Button,
  ButtonColor,
  ButtonVariant,
  Segmented,
  Stats,
} from 'shared/ui';

import { usePriceFeed } from '../lib/use-price-feed';
import { Heatmap } from './heatmap';
import { StockTable } from './stock-table';

const RATES = [
  { label: '1,000', value: 1_000 },
  { label: '30,000', value: 30_000 },
  { label: '1 million', value: 1_000_000 },
];

const ORDERS = [
  { label: 'Movers', value: StockOrder.Movers },
  { label: 'Up', value: StockOrder.Growth },
  { label: 'Down', value: StockOrder.Fall },
  { label: 'A–Z', value: StockOrder.Code },
];

export const LiveBoard: FC = () => {
  const [rate, setRate] = useState(RATES[2].value);
  const [order, setOrder] = useState(StockOrder.Movers);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedId, setSelectedId] = useState<Nullable<ID>>(null);
  const { feed, stats } = usePriceFeed(rate, isPaused);
  const frameRate = useFrameRate();

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-3'>
        <p className='font-medium'>Updates per second</p>
        <Segmented options={RATES} value={rate} onChange={setRate} />
        <Button
          className='min-w-[6.5rem]'
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          onClick={() => setIsPaused((prev) => !prev)}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </Button>
        {isPaused && (
          <p className='text-sm'>
            Updates still arrive. Resume jumps straight to the latest prices.
          </p>
        )}
      </div>
      <Stats
        items={[
          {
            label: 'Received per second',
            value: formatInteger(Math.round(stats.perSecond)),
          },
          { label: 'Screen redraws per second', value: String(frameRate) },
          { label: 'Delay on screen', value: `${stats.delay} ms` },
          { label: 'Received so far', value: formatInteger(stats.received) },
        ]}
      />
      {feed && (
        <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
          <div className='flex flex-col gap-2'>
            <Heatmap
              feed={feed}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <p className='text-sm text-foreground-secondary'>
              All 2,000 stocks. Click a cell to find it in the table.
            </p>
          </div>
          <div className='flex flex-col gap-3'>
            <div className='flex flex-wrap items-center gap-3'>
              <Segmented options={ORDERS} value={order} onChange={setOrder} />
              {selectedId !== null && (
                <Button
                  variant={ButtonVariant.Text}
                  color={ButtonColor.Default}
                  onClick={() => setSelectedId(null)}
                >
                  Clear selection
                </Button>
              )}
            </div>
            <StockTable
              feed={feed}
              order={order}
              selectedId={selectedId}
              isPaused={isPaused}
            />
          </div>
        </div>
      )}
    </div>
  );
};
