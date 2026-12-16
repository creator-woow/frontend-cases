export const enum VehicleStatus {
  Moving = 0,
  Parked = 1,
  Broken = 2,
}

export interface City {
  verticalRoads: number[];
  horizontalRoads: number[];
}

export interface WorldArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
