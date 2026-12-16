'use client';

import { FC, useState } from 'react';

import { findSeatsTogether, getViewScore, Hall, TIERS } from 'entities/seat';
import { ID } from 'shared/types';
import { pluralize } from 'shared/lib';
import { Button, ButtonVariant, Segmented } from 'shared/ui';

import { MAX_SEATS } from '../const';

const ANY_TIER = -1;

const COUNT_OPTIONS = Array.from({ length: MAX_SEATS }, (_, index) => ({
  label: String(index + 1),
  value: index + 1,
}));

const TIER_OPTIONS = [
  { label: 'Any price', value: ANY_TIER },
  ...TIERS.map(({ price }, index) => ({ label: `$${price}`, value: index })),
];

interface SeatFinderProps {
  hall: Hall;
  statuses: Uint8Array;
  hasCart: boolean;
  isDisabled: boolean;
  onFind: (ids: ID[]) => void;
}

export const SeatFinder: FC<SeatFinderProps> = ({
  hall,
  statuses,
  hasCart,
  isDisabled,
  onFind,
}) => {
  const [count, setCount] = useState(2);
  const [tier, setTier] = useState(ANY_TIER);
  const [isFailed, setIsFailed] = useState(false);

  const handleFind = () => {
    const ids = findSeatsTogether(hall, statuses, count, (seat) =>
      tier === ANY_TIER || seat.tier === tier ? getViewScore(seat) : Infinity,
    );

    setIsFailed(ids.length === 0);

    if (ids.length > 0) onFind(ids);
  };

  return (
    <div className='flex flex-col items-start gap-3'>
      <h2 className='text-lg font-semibold'>Best seats together</h2>
      <Segmented
        aria-label='How many seats'
        options={COUNT_OPTIONS}
        value={count}
        onChange={setCount}
      />
      <Segmented
        aria-label='Price'
        options={TIER_OPTIONS}
        value={tier}
        onChange={setTier}
      />
      <Button
        variant={hasCart ? ButtonVariant.Outlined : ButtonVariant.Solid}
        disabled={isDisabled}
        onClick={handleFind}
      >
        Hold {pluralize(count, 'seat', 'seats')}
      </Button>
      {isFailed && (
        <p role='alert' className='text-sm text-destructive'>
          No {pluralize(count, 'seat', 'seats')} together at this price. Try
          fewer seats or any price.
        </p>
      )}
    </div>
  );
};
