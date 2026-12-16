import { FC } from 'react';

import { IconProps } from 'shared/types/icon';

import { IconBase } from './icon-base';

export const SearchIcon: FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d='M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l4 4' />
  </IconBase>
);
