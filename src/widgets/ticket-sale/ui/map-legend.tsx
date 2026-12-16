import { FC } from 'react';

import { SeatStatus, TIERS } from 'entities/seat';

import { STATUS_COLORS } from '../const';

const ITEMS = [
  ...TIERS.map(({ price, color }) => ({ label: `$${price}`, color })),
  { label: 'In someone’s cart', color: STATUS_COLORS[SeatStatus.Held] },
  { label: 'Sold', color: STATUS_COLORS[SeatStatus.Sold] },
  { label: 'Yours', color: STATUS_COLORS[SeatStatus.Mine] },
  { label: 'You bought', color: STATUS_COLORS[SeatStatus.Bought] },
];

export const MapLegend: FC = () => (
  <ul className='flex flex-wrap gap-x-5 gap-y-1 text-sm'>
    {ITEMS.map(({ label, color }) => (
      <li key={label} className='flex items-center gap-2'>
        <span
          className='size-3 rounded-full'
          style={{ backgroundColor: color }}
        />
        {label}
      </li>
    ))}
  </ul>
);
