'use client';

import { FC } from 'react';

import { describeSeats, Hall } from 'entities/seat';
import { ID } from 'shared/types';
import { Button, ButtonColor, ButtonVariant } from 'shared/ui';

import { MAX_SEATS } from '../const';
import { SaleNotice as Notice, SaleNoticeType } from '../types';

const NOTICE_STYLE = 'rounded-lg bg-warning-light px-4 py-3 text-sm';

interface SaleNoticeProps {
  hall: Hall;
  notice: Notice;
  onAccept: (ids: ID[]) => void;
}

export const SaleNotice: FC<SaleNoticeProps> = ({ hall, notice, onAccept }) => {
  if (notice.type === SaleNoticeType.Expired)
    return (
      <p role='status' className={NOTICE_STYLE}>
        Time ran out, so your seats went back on sale.
      </p>
    );

  if (notice.type === SaleNoticeType.Limit)
    return (
      <p role='status' className={NOTICE_STYLE}>
        You can hold up to {MAX_SEATS} seats. Remove some to add others.
      </p>
    );

  const { ids, offeredIds } = notice;

  return (
    <div
      role='status'
      className={`${NOTICE_STYLE} flex flex-col items-start gap-2`}
    >
      <p>
        Someone got there first:{' '}
        <strong className='font-semibold'>
          {describeSeats(hall.getSeats(ids))}
        </strong>
        .{' '}
        {offeredIds.length > 0
          ? `The closest free: ${describeSeats(hall.getSeats(offeredIds))}.`
          : 'Nothing like it is left.'}
      </p>
      {offeredIds.length > 0 && (
        <Button
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          onClick={() => onAccept(offeredIds)}
        >
          {offeredIds.length > 1 ? 'Hold these instead' : 'Hold it instead'}
        </Button>
      )}
    </div>
  );
};
