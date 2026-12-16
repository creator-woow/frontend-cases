import { SeatStatus } from 'entities/seat';
import { ID, Nullable } from 'shared/types';

export const enum SalePhase {
  Waiting = 'waiting',
  Open = 'open',
  SoldOut = 'sold-out',
}

export interface SaleSummary {
  phase: SalePhase;
  duration: number;
  buyersCount: number;
  freeCount: number;
  changesCount: number;
  heldIds: ID[];
  boughtIds: ID[];
  holdEndsAt: Nullable<number>;
}

export interface SeatChange {
  id: ID;
  status: SeatStatus;
}

export const enum SaleRequestType {
  Start = 'start',
  Hold = 'hold',
  Release = 'release',
  Buy = 'buy',
}

export type SaleRequest =
  | { type: SaleRequestType.Start | SaleRequestType.Buy }
  | { type: SaleRequestType.Hold | SaleRequestType.Release; ids: ID[] };

export const enum SaleResponseType {
  Update = 'update',
  HoldResult = 'hold-result',
}

export type SaleResponse =
  | {
      type: SaleResponseType.Update;
      changes: SeatChange[];
      summary: SaleSummary;
    }
  | { type: SaleResponseType.HoldResult; ids: ID[]; isHeld: boolean };
