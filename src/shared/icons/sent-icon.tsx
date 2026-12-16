import { FC } from 'react';

import { IconProps } from 'shared/types/icon';

import { IconBase } from './icon-base';

export const SentIcon: FC<IconProps> = (props) => (
  <IconBase {...props}>
    <path d='m6 12.5 4 4 8-9' />
  </IconBase>
);
