'use client';

import { FC, MouseEvent, PropsWithChildren, ReactNode } from 'react';
import { Button as AntButton } from 'antd';

import { PropsWithClassName } from 'shared/types';
import { clsx } from 'shared/lib';

import { ButtonColor, ButtonSize, ButtonVariant } from './const';

export interface ButtonProps extends PropsWithChildren, PropsWithClassName {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  title?: string;
  icon?: ReactNode;
  href?: string;
  loading?: boolean;
  disabled?: boolean;
  onClick?: (e: MouseEvent) => void;
}

export const Button: FC<ButtonProps> = ({
  className,
  children,
  variant = ButtonVariant.Solid,
  color = ButtonColor.Primary,
  size = ButtonSize.Middle,
  title,
  icon,
  href,
  loading,
  disabled,
  onClick,
}) => (
  <AntButton
    className={clsx('font-semibold', className)}
    variant={variant}
    color={color}
    size={size}
    title={title}
    aria-label={title}
    icon={icon}
    href={href}
    loading={loading}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </AntButton>
);
