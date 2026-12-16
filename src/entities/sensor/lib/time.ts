import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { DAY_MINUTES, MINUTE, READINGS_COUNT, READINGS_START } from '../const';
import { MinuteRange } from '../types';

dayjs.extend(utc);

const MIN_RANGE = 30;

const TICK_STEPS = [
  5,
  10,
  30,
  60,
  180,
  360,
  720,
  DAY_MINUTES,
  DAY_MINUTES * 2,
  DAY_MINUTES * 7,
  DAY_MINUTES * 14,
];

export const formatMinute = (minute: number, format: string) =>
  dayjs.utc(READINGS_START + minute * MINUTE).format(format);

const getMonthTicks = ({ from, to }: MinuteRange) =>
  Array.from(
    { length: 12 },
    (_, month) => (Date.UTC(2025, month, 1) - READINGS_START) / MINUTE,
  ).filter((minute) => minute >= from && minute <= to);

export const getTimeTicks = (range: MinuteRange, maxTicks: number) => {
  const { from, to } = range;
  const step = TICK_STEPS.find((value) => (to - from) / value <= maxTicks);

  if (!step) {
    const months = getMonthTicks(range);
    const every = Math.ceil(months.length / maxTicks);

    return months.filter((_, index) => index % every === 0);
  }

  const first = Math.ceil(from / step) * step;

  return Array.from(
    { length: Math.floor((to - first) / step) + 1 },
    (_, index) => first + index * step,
  );
};

export const getTickFormat = ({ from, to }: MinuteRange) => {
  const length = to - from;

  if (length <= DAY_MINUTES) return 'HH:mm';
  if (length <= DAY_MINUTES * 4) return 'D MMM, HH:mm';
  if (length <= DAY_MINUTES * 120) return 'D MMM';

  return 'MMM';
};

export const clampRange = (from: number, to: number): MinuteRange => {
  const length = Math.min(
    READINGS_COUNT,
    Math.max(MIN_RANGE, Math.round(to - from)),
  );
  const start = Math.min(
    READINGS_COUNT - length,
    Math.max(0, Math.round(from)),
  );

  return { from: start, to: start + length };
};

export const formatDuration = (minutes: number) => {
  const days = Math.floor(minutes / DAY_MINUTES);
  const hours = Math.floor((minutes % DAY_MINUTES) / 60);
  const rest = minutes % 60;

  return (
    [days && `${days} d`, hours && `${hours} h`, rest && `${rest} min`]
      .filter(Boolean)
      .slice(0, 2)
      .join(' ') || '0 min'
  );
};
