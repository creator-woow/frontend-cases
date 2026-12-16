'use client';

import { FC } from 'react';

import { describeSeats, Seat } from 'entities/seat';
import { ID } from 'shared/types';
import { formatInteger } from 'shared/lib';
import { Button, ButtonColor, ButtonSize, ButtonVariant } from 'shared/ui';

const formatTimeLeft = (endsAt: number) => {
  const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

interface CartProps {
  seats: Seat[];
  holdEndsAt: number;
  onRemove: (id: ID) => void;
  onBuy: () => void;
}

export const Cart: FC<CartProps> = ({ seats, holdEndsAt, onRemove, onBuy }) => (
  <section className='flex flex-col gap-3'>
    <h2 className='flex justify-between text-lg font-semibold'>
      Your seats
      <span className='tabular-nums'>{formatTimeLeft(holdEndsAt)}</span>
    </h2>
    <ul className='flex flex-col'>
      {seats.map((seat) => (
        <li
          key={seat.id}
          className='flex items-center justify-between gap-3 border-b border-solid py-1.5 text-sm'
        >
          <span className='first-letter:uppercase'>
            {describeSeats([seat])}
          </span>
          <span className='flex items-center gap-1 tabular-nums'>
            ${seat.price}
            <Button
              variant={ButtonVariant.Text}
              color={ButtonColor.Default}
              size={ButtonSize.Small}
              aria-label={`Remove ${describeSeats([seat])}`}
              onClick={() => onRemove(seat.id)}
            >
              Remove
            </Button>
          </span>
        </li>
      ))}
    </ul>
    <Button onClick={onBuy}>
      Buy for $
      {formatInteger(seats.reduce((total, { price }) => total + price, 0))}
    </Button>
    <p className='text-sm text-foreground-secondary'>
      No real payment. The seats are yours until the timer runs out.
    </p>
  </section>
);
