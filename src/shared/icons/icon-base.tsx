import { FC, PropsWithChildren } from 'react';

import { IconProps } from 'shared/types/icon';

interface IconBaseProps extends IconProps, PropsWithChildren {}

export const IconBase: FC<IconBaseProps> = ({
  className,
  size = 20,
  children,
}) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={2}
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden
  >
    {children}
  </svg>
);
