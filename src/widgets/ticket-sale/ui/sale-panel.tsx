'use client';

import { FC } from 'react';

import { describeSeats, Hall } from 'entities/seat';
import { ID } from 'shared/types';
import { formatInteger, pluralize } from 'shared/lib';
import { Button } from 'shared/ui';

import { SalePhase } from '../api/types';
import { BUYERS_COUNT } from '../const';
import { SaleState } from '../lib/use-sale';
import { Cart } from './cart';
import { SaleNotice } from './sale-notice';
import { SeatFinder } from './seat-finder';

interface SalePanelProps {
  hall: Hall;
  sale: SaleState;
  onHold: (ids: ID[]) => void;
}

export const SalePanel: FC<SalePanelProps> = ({ hall, sale, onHold }) => {
  const { summary, pendingIds, notice, statuses, start, buy, release } = sale;
  const { phase, duration, heldIds, boughtIds, holdEndsAt } = summary;

  if (phase === SalePhase.Waiting)
    return (
      <div className='flex flex-col items-start gap-4'>
        <p>
          {formatInteger(BUYERS_COUNT)} simulated buyers are waiting for{' '}
          {formatInteger(hall.seats.length)} seats. Start the sale and try to
          get good ones before they do.
        </p>
        <Button onClick={start}>Start the sale</Button>
      </div>
    );

  return (
    <div className='flex flex-col gap-6'>
      {phase === SalePhase.SoldOut && (
        <div className='flex flex-col items-start gap-3'>
          <h2 className='text-lg font-semibold'>
            Sold out in {Math.round(duration / 1000)} seconds
          </h2>
          {heldIds.length + boughtIds.length === 0 && (
            <p>You left without tickets this time.</p>
          )}
          <Button onClick={start}>Run the sale again</Button>
        </div>
      )}
      {notice && <SaleNotice hall={hall} notice={notice} onAccept={onHold} />}
      {holdEndsAt !== null && (
        <Cart
          seats={hall.getSeats(heldIds)}
          holdEndsAt={holdEndsAt}
          onRemove={(id) => release([id])}
          onBuy={buy}
        />
      )}
      {boughtIds.length > 0 && (
        <section>
          <h2 className='text-lg font-semibold text-success'>
            You got {pluralize(boughtIds.length, 'ticket', 'tickets')}
          </h2>
          <ul className='text-sm'>
            {hall.getSeats(boughtIds).map((seat) => (
              <li key={seat.id} className='py-1 first-letter:uppercase'>
                {describeSeats([seat])}
              </li>
            ))}
          </ul>
        </section>
      )}
      {phase === SalePhase.Open && (
        <SeatFinder
          hall={hall}
          statuses={statuses}
          hasCart={heldIds.length > 0}
          isDisabled={pendingIds.length > 0}
          onFind={onHold}
        />
      )}
    </div>
  );
};
