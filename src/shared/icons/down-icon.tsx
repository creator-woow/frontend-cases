import { FC } from 'react';

import { IconProps } from 'shared/types/icon';

import { IconBase } from './icon-base';

export const DownIcon: FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d='M12 5v14M6 13l6 6 6-6' />
  </IconBase>
);
