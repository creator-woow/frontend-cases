import dayjs from 'dayjs';

import { formatDecimal } from 'shared/lib';

import { IndexedMeter, Meter, MeterStatus } from '../types';

const STATUS_LABELS: Record<MeterStatus, string> = {
  [MeterStatus.Normal]: 'Normal',
  [MeterStatus.HighLoad]: 'High load',
  [MeterStatus.Offline]: 'No signal',
};

export const indexMeters = (meters: Meter[]): IndexedMeter[] =>
  meters.map((meter) => {
    const statusLabel = STATUS_LABELS[meter.status];

    return {
      ...meter,
      statusLabel,
      loadLabel: formatDecimal(meter.load),
      updatedLabel: dayjs(meter.updatedAt).format('D MMM, HH:mm'),
      searchText: [meter.id, meter.site, meter.equipment, statusLabel]
        .join(' ')
        .toLowerCase(),
    };
  });

export const searchMeters = (meters: IndexedMeter[], query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  if (words.length === 0) return meters;

  return meters.filter(({ searchText }) =>
    words.every((word) => searchText.includes(word)),
  );
};
