import { FC } from 'react';

interface AvatarProps {
  name: string;
  isOnline: boolean;
}

const getInitials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map(([letter]) => letter)
    .join('');

export const Avatar: FC<AvatarProps> = ({ name, isOnline }) => (
  <span
    aria-hidden
    className='relative grid size-11 shrink-0 place-items-center rounded-full border border-solid bg-muted text-sm font-semibold text-accent'
  >
    {getInitials(name)}
    {isOnline && (
      <span className='absolute bottom-0 right-0 size-3 rounded-full border-2 border-solid border-background bg-success' />
    )}
  </span>
);
