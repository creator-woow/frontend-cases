export interface MinuteRange {
  from: number;
  to: number;
}

export interface ChartPoint {
  x: number;
  y: number | null;
}

export const enum ResampleMode {
  Peaks = 'peaks',
  Average = 'average',
}

export const enum SensorEventKind {
  Overload = 'overload',
  Outage = 'outage',
}

export interface SensorEvent extends MinuteRange {
  kind: SensorEventKind;
  peak: number | null;
}

export interface RangeSummary {
  peak: number | null;
  average: number | null;
  missingMinutes: number;
}
