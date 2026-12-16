'use client';

import { FC } from 'react';

import {
  clampRange,
  formatDuration,
  formatMinute,
  MinuteRange,
  SensorEvent,
  SensorEventKind,
} from 'entities/sensor';
import { clsx, formatDecimal } from 'shared/lib';

interface EventsListProps {
  events: SensorEvent[];
  range: MinuteRange;
  onRangeChange: (range: MinuteRange) => void;
}

const getDescription = ({ kind, peak, from, to }: SensorEvent) =>
  kind === SensorEventKind.Overload
    ? `${formatDecimal(peak ?? 0)} kW for ${formatDuration(to - from)}`
    : `No signal for ${formatDuration(to - from)}`;

export const EventsList: FC<EventsListProps> = ({
  events,
  range,
  onRangeChange,
}) => {
  const handleEventClick = ({ from, to }: SensorEvent) => {
    const padding = Math.max(60, to - from);

    onRangeChange(clampRange(from - padding, to + padding));
  };

  return (
    <section className='flex flex-col gap-3'>
      <h2 className='text-lg font-bold'>What happened this year</h2>
      <ul className='grid max-h-80 overflow-y-auto rounded-md border border-solid sm:grid-cols-2 lg:max-h-[38rem] lg:grid-cols-1'>
        {events.map((event) => {
          const isVisible = event.from < range.to && event.to > range.from;
          const isFocused = isVisible && range.to - range.from < 7 * 24 * 60;

          return (
            <li key={event.from}>
              <button
                type='button'
                aria-current={isFocused}
                className={clsx(
                  'flex w-full cursor-pointer flex-col border-b border-solid bg-transparent px-4 py-2.5 text-left hover:bg-muted',
                  isFocused && 'bg-accent-light hover:bg-accent-light',
                )}
                onClick={() => handleEventClick(event)}
              >
                <span
                  className={clsx(
                    'font-semibold',
                    event.kind === SensorEventKind.Overload
                      ? 'text-destructive'
                      : 'text-warning',
                  )}
                >
                  {getDescription(event)}
                </span>
                <span className='text-sm text-foreground-secondary'>
                  {formatMinute(event.from, 'D MMMM, HH:mm')}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
