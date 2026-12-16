import { CrewMember, Job } from './types';

export const TIME_STEP = 15;

export const DAY_START = 7 * 60;

export const DAY_END = 19 * 60;

export const CREW: CrewMember[] = [
  { id: 1, name: 'Ines', skill: 'Heating' },
  { id: 2, name: 'Tom', skill: 'Electrics' },
  { id: 3, name: 'Yusuf', skill: 'Plumbing' },
  { id: 4, name: 'Hanna', skill: 'Cooling' },
  { id: 5, name: 'Leo', skill: 'Plumbing' },
];

const createJob = (
  id: number,
  crewId: number,
  startHour: number,
  hours: number,
  title: string,
  address: string,
): Job => ({
  id,
  crewId,
  title,
  address,
  start: startHour * 60,
  end: (startHour + hours) * 60,
  version: 1,
});

export const INITIAL_JOBS: Job[] = [
  createJob(1, 1, 8, 2, 'Boiler service', '14 Mill Lane'),
  createJob(2, 1, 10.5, 1.5, 'Radiator leak', '3 Harbour St'),
  createJob(3, 1, 14, 3, 'New thermostat', '88 Station Rd'),
  createJob(4, 2, 7.5, 3, 'Fuse box upgrade', '21 Oak Avenue'),
  createJob(5, 2, 12, 2, 'Office lighting', '5 Market Sq'),
  createJob(6, 3, 9, 1.25, 'Blocked drain', '40 Quay Rd'),
  createJob(7, 3, 11, 2.5, 'Bathroom pipes', '9 Elm Close'),
  createJob(8, 3, 15, 2, 'Water meter', '62 North St'),
  createJob(9, 4, 8.5, 3.5, 'Cold room repair', 'Dock 7'),
  createJob(10, 4, 13, 2, 'Air conditioner', '17 Castle Hill'),
  createJob(11, 5, 10, 2, 'Kitchen tap', '2 Rose Court'),
  createJob(12, 5, 13.5, 1.5, 'Pump check', '71 River Walk'),
];
