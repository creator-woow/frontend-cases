'use client';

import { FC } from 'react';

import {
  clampRange,
  DAY_MINUTES,
  formatMinute,
  MinuteRange,
  READINGS_COUNT,
} from 'entities/sensor';
import { Button, ButtonColor, ButtonVariant, Segmented } from 'shared/ui';

const PRESETS = [
  { label: 'Year', value: READINGS_COUNT },
  { label: 'Month', value: 30 * DAY_MINUTES },
  { label: 'Week', value: 7 * DAY_MINUTES },
  { label: 'Day', value: DAY_MINUTES },
  { label: 'Hour', value: 60 },
];

interface RangeControlsProps {
  range: MinuteRange;
  onRangeChange: (range: MinuteRange) => void;
}

export const RangeControls: FC<RangeControlsProps> = ({
  range,
  onRangeChange,
}) => {
  const length = range.to - range.from;
  const center = range.from + length / 2;
  const format = length > 2 * DAY_MINUTES ? 'D MMM YYYY' : 'D MMM, HH:mm';

  const handlePresetChange = (value: number) =>
    onRangeChange(clampRange(center - value / 2, center + value / 2));

  const handleShift = (direction: 1 | -1) =>
    onRangeChange(
      clampRange(
        range.from + direction * length,
        range.to + direction * length,
      ),
    );

  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Segmented
        options={PRESETS}
        value={length}
        onChange={handlePresetChange}
      />
      <div className='flex items-center gap-2'>
        <Button
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          title='Earlier'
          disabled={range.from === 0}
          onClick={() => handleShift(-1)}
        >
          ←
        </Button>
        <p className='min-w-[13rem] text-center text-sm font-medium tabular-nums'>
          {formatMinute(range.from, format)} – {formatMinute(range.to, format)}
        </p>
        <Button
          variant={ButtonVariant.Outlined}
          color={ButtonColor.Default}
          title='Later'
          disabled={range.to === READINGS_COUNT}
          onClick={() => handleShift(1)}
        >
          →
        </Button>
      </div>
    </div>
  );
};
