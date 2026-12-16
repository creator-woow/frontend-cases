import { FC } from 'react';

import { formatDuration, LOAD_LIMIT, RangeSummary } from 'entities/sensor';
import { Nullable } from 'shared/types';
import { clsx, formatDecimal } from 'shared/lib';

interface RangeStatsProps {
  summary: RangeSummary;
  visiblePeak: Nullable<number>;
}

const formatLoad = (value: Nullable<number>) =>
  value === null ? 'No data' : `${formatDecimal(value)} kW`;

export const RangeStats: FC<RangeStatsProps> = ({ summary, visiblePeak }) => {
  const { peak, average, missingMinutes } = summary;
  const isPeakHidden =
    peak !== null && visiblePeak !== null && peak - visiblePeak > 1;

  const stats = [
    {
      label: 'Real peak',
      value: formatLoad(peak),
      isAlert: peak !== null && peak > LOAD_LIMIT,
    },
    {
      label: 'Peak on this chart',
      value: formatLoad(visiblePeak),
      isAlert: isPeakHidden,
    },
    { label: 'Average', value: formatLoad(average) },
    { label: 'No signal', value: formatDuration(missingMinutes) },
  ];

  return (
    <div className='flex flex-col gap-3'>
      <dl className='grid grid-cols-2 gap-x-6 gap-y-3 md:flex md:gap-x-12'>
        {stats.map(({ label, value, isAlert }) => (
          <div key={label}>
            <dt className='text-sm text-foreground-secondary'>{label}</dt>
            <dd
              className={clsx(
                'text-xl font-bold tabular-nums md:text-2xl',
                isAlert && 'text-destructive',
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p
        className={clsx(
          'rounded-md px-4 py-3 text-sm',
          isPeakHidden ? 'bg-destructive-light' : 'bg-muted',
        )}
      >
        {isPeakHidden
          ? `The averaged line tops out at ${formatLoad(visiblePeak)}. The equipment really hit ${formatLoad(peak)}, and this chart would not tell you.`
          : 'The highest and lowest reading behind every pixel is drawn, so no spike is lost.'}
      </p>
    </div>
  );
};
