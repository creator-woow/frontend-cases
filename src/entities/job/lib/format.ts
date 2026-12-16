import { ID } from 'shared/types';

import { CREW } from '../const';
import { Placement } from '../types';

export const formatTime = (time: number) =>
  `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;

export const formatHours = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  return [hours && `${hours} h`, rest && `${rest} min`]
    .filter(Boolean)
    .join(' ');
};

export const getCrewName = (id: ID) =>
  CREW.find((member) => member.id === id)?.name ?? '';

export const formatPlacement = ({ crewId, start, end }: Placement) =>
  `${getCrewName(crewId)}, ${formatTime(start)}–${formatTime(end)}`;
