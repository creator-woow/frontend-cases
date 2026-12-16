'use client';

import { FC, useState } from 'react';

import { createHall } from 'entities/seat';
import { ID, Nullable } from 'shared/types';
import { formatInteger, Point } from 'shared/lib';
import { Stats } from 'shared/ui';

import { SalePhase } from '../api/types';
import { useSale } from '../lib/use-sale';
import { HallMap } from './hall-map';
import { MapLegend } from './map-legend';
import { SalePanel } from './sale-panel';

export const TicketSale: FC = () => {
  const [hall] = useState(createHall);
  const [shownPoint, setShownPoint] = useState<Nullable<Point>>(null);
  const sale = useSale(hall);
  const { summary, changesPerSecond } = sale;

  const handleHold = (ids: ID[]) => {
    const { x, y } = hall.seats[ids[Math.floor(ids.length / 2)]];

    sale.hold(ids);
    setShownPoint({ x, y });
  };

  return (
    <div className='flex flex-col gap-5'>
      <Stats
        items={[
          { label: 'Seats left', value: formatInteger(summary.freeCount) },
          {
            label: 'Buyers in line',
            value: formatInteger(summary.buyersCount),
          },
          {
            label: 'Seat changes per second',
            value: formatInteger(Math.round(changesPerSecond)),
          },
          {
            label: 'On sale for',
            value: `${Math.round(summary.duration / 1000)} s`,
          },
        ]}
      />
      <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]'>
        <div className='flex flex-col gap-3'>
          <HallMap
            hall={hall}
            sale={sale}
            shownPoint={shownPoint}
            onSeatPick={(id) => {
              if (summary.phase !== SalePhase.Waiting) sale.toggle(id);
            }}
          />
          <MapLegend />
          <p className='text-sm text-foreground-secondary'>
            Tap an area to zoom in, then tap a seat. Drag to move, pinch or Ctrl
            and scroll to zoom.
          </p>
        </div>
        <SalePanel hall={hall} sale={sale} onHold={handleHold} />
      </div>
    </div>
  );
};
