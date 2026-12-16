import { Nullable } from 'shared/types';

import { LOAD_LIMIT } from '../const';
import { SensorEvent, SensorEventKind } from '../types';

const getEventKind = (value: number) => {
  if (Number.isNaN(value)) return SensorEventKind.Outage;
  if (value > LOAD_LIMIT) return SensorEventKind.Overload;

  return null;
};

export const findSensorEvents = (readings: Float32Array): SensorEvent[] => {
  const events: SensorEvent[] = [];
  let current = null as Nullable<SensorEvent>;

  for (let minute = 0; minute < readings.length; minute += 1) {
    const value = readings[minute];
    const kind = getEventKind(value);

    if (kind === null) {
      current = null;
    } else if (current?.kind === kind) {
      current.to = minute + 1;
      current.peak =
        current.peak === null ? null : Math.max(current.peak, value);
    } else {
      current = {
        kind,
        from: minute,
        to: minute + 1,
        peak: kind === SensorEventKind.Overload ? value : null,
      };
      events.push(current);
    }
  }

  return events;
};
