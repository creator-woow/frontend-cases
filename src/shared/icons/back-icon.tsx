import { FC } from 'react';

import { IconProps } from 'shared/types/icon';

import { IconBase } from './icon-base';

export const BackIcon: FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d='m15 5-7 7 7 7' />
  </IconBase>
);
