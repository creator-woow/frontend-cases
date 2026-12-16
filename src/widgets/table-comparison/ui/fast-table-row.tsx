import { memo } from 'react';

import { IndexedMeter, MeterStatus } from 'entities/meter';
import { clsx } from 'shared/lib';

interface FastTableRowProps {
  meter: IndexedMeter;
  position: number;
}

export const FastTableRow = memo<FastTableRowProps>(({ meter, position }) => (
  <tr aria-rowindex={position}>
    <td>
      <span className='block font-semibold leading-tight'>
        {meter.equipment}
      </span>
      <span className='table-narrow-only text-[0.8125rem] leading-tight text-foreground-secondary'>
        {meter.site}
      </span>
    </td>
    <td className='table-site'>{meter.site}</td>
    <td className='text-right tabular-nums'>{meter.loadLabel}</td>
    <td
      className={clsx(
        meter.status !== MeterStatus.Normal && 'font-semibold',
        meter.status === MeterStatus.HighLoad && 'text-warning',
        meter.status === MeterStatus.Offline && 'text-destructive',
      )}
    >
      {meter.statusLabel}
    </td>
    <td className='table-updated'>{meter.updatedLabel}</td>
    <td className='table-meter'>{meter.id}</td>
  </tr>
));
