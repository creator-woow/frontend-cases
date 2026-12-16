import { FC } from 'react';

import { IconProps } from 'shared/types/icon';

import { IconBase } from './icon-base';

export const SendIcon: FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d='M12 19V5M6 11l6-6 6 6' />
  </IconBase>
);
