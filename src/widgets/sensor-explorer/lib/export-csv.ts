import { formatMinute, MinuteRange } from 'entities/sensor';
import { downloadText } from 'shared/lib';

export const exportRange = (
  readings: Float32Array,
  { from, to }: MinuteRange,
) => {
  const rows = Array.from({ length: to - from }, (_, index) => {
    const minute = from + index;
    const value = readings[minute];

    return `${formatMinute(minute, 'YYYY-MM-DDTHH:mm[Z]')},${
      Number.isNaN(value) ? '' : value.toFixed(1)
    }`;
  });

  downloadText(['time,load_kw', ...rows].join('\n'), 'sensor-readings.csv');
};
