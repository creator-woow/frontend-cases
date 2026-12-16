import { Size } from 'shared/lib';

import { VehicleStatus } from './types';

export const CITY: Size = { width: 24_000, height: 15_000 };

export const VEHICLE_STATUSES = [
  VehicleStatus.Moving,
  VehicleStatus.Parked,
  VehicleStatus.Broken,
];

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  [VehicleStatus.Moving]: 'Moving',
  [VehicleStatus.Parked]: 'Parked',
  [VehicleStatus.Broken]: 'Needs help',
};

export const VEHICLE_STATUS_COLORS: Record<VehicleStatus, string> = {
  [VehicleStatus.Moving]: '#1158b1',
  [VehicleStatus.Parked]: '#7d8d9b',
  [VehicleStatus.Broken]: '#d3211c',
};
