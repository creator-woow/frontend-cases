import { ChartPoint, MinuteRange, RangeSummary, ResampleMode } from '../types';

const getBucketExtremes = (
  readings: Float32Array,
  from: number,
  to: number,
): ChartPoint[] => {
  let min = -1;
  let max = -1;

  for (let minute = from; minute < to; minute += 1) {
    const value = readings[minute];

    if (!Number.isNaN(value)) {
      if (min === -1 || value < readings[min]) min = minute;
      if (max === -1 || value > readings[max]) max = minute;
    }
  }

  if (min === -1) return [{ x: from, y: null }];
  if (min === max) return [{ x: min, y: readings[min] }];

  return [Math.min(min, max), Math.max(min, max)].map((minute) => ({
    x: minute,
    y: readings[minute],
  }));
};

const getBucketAverage = (
  readings: Float32Array,
  from: number,
  to: number,
): ChartPoint[] => {
  let sum = 0;
  let count = 0;

  for (let minute = from; minute < to; minute += 1) {
    const value = readings[minute];

    if (!Number.isNaN(value)) {
      sum += value;
      count += 1;
    }
  }

  return [{ x: (from + to) / 2, y: count > 0 ? sum / count : null }];
};

export const resampleReadings = (
  readings: Float32Array,
  { from, to }: MinuteRange,
  bucketsCount: number,
  mode: ResampleMode,
): ChartPoint[] => {
  const length = to - from;

  if (length <= bucketsCount * 2) {
    return Array.from({ length }, (_, index) => {
      const value = readings[from + index];

      return { x: from + index, y: Number.isNaN(value) ? null : value };
    });
  }

  const getBucket =
    mode === ResampleMode.Peaks ? getBucketExtremes : getBucketAverage;

  return Array.from({ length: bucketsCount }, (_, index) =>
    getBucket(
      readings,
      from + Math.floor((index * length) / bucketsCount),
      from + Math.floor(((index + 1) * length) / bucketsCount),
    ),
  ).flat();
};

export const getPointsPeak = (points: ChartPoint[]) =>
  points.reduce<number | null>(
    (peak, { y }) => (y !== null && (peak === null || y > peak) ? y : peak),
    null,
  );

export const summarizeRange = (
  readings: Float32Array,
  { from, to }: MinuteRange,
): RangeSummary => {
  let peak: number | null = null;
  let sum = 0;
  let count = 0;

  for (let minute = from; minute < to; minute += 1) {
    const value = readings[minute];

    if (!Number.isNaN(value)) {
      sum += value;
      count += 1;
      if (peak === null || value > peak) peak = value;
    }
  }

  return {
    peak,
    average: count > 0 ? sum / count : null,
    missingMinutes: to - from - count,
  };
};
