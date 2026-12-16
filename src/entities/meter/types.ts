export const enum MeterStatus {
  Normal = 'normal',
  HighLoad = 'high-load',
  Offline = 'offline',
}

export interface Meter {
  id: string;
  site: string;
  equipment: string;
  load: number;
  status: MeterStatus;
  updatedAt: number;
}

export interface IndexedMeter extends Meter {
  searchText: string;
  loadLabel: string;
  updatedLabel: string;
  statusLabel: string;
}
