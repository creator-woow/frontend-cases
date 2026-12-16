import { ID } from 'shared/types';

export interface CrewMember {
  id: ID;
  name: string;
  skill: string;
}

export interface Placement {
  crewId: ID;
  start: number;
  end: number;
}

export interface Job extends Placement {
  id: ID;
  title: string;
  address: string;
  version: number;
}

export const enum MoveDirection {
  Earlier = 'earlier',
  Later = 'later',
  Up = 'up',
  Down = 'down',
}
