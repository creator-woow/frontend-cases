import { FC } from 'react';

import { formatDuration, LOAD_LIMIT, RangeSummary } from 'entities/sensor';
import { Nullable } from 'shared/types';
import { clsx, formatDecimal } from 'shared/lib';
import { Stats } from 'shared/ui';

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
      <Stats items={stats} />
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
