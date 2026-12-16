import { FC } from 'react';

import { IconProps } from 'shared/types/icon';

import { IconBase } from './icon-base';

export const ReadIcon: FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d='m2 12.5 4 4 8-9M12 15.5l1 1 8-9' />
  </IconBase>
);
