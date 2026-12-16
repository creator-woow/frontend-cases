'use client';

import { FC } from 'react';

import { Button, ButtonColor, ButtonVariant } from '../button';

const ZOOM_STEP = 1.6;

interface ZoomButtonsProps {
  onZoom: (factor: number) => void;
}

export const ZoomButtons: FC<ZoomButtonsProps> = ({ onZoom }) => (
  <div className='absolute right-3 top-3 flex flex-col gap-2'>
    <Button
      className='w-10'
      variant={ButtonVariant.Outlined}
      color={ButtonColor.Default}
      title='Zoom in'
      onClick={() => onZoom(ZOOM_STEP)}
    >
      +
    </Button>
    <Button
      className='w-10'
      variant={ButtonVariant.Outlined}
      color={ButtonColor.Default}
      title='Zoom out'
      onClick={() => onZoom(1 / ZOOM_STEP)}
    >
      −
    </Button>
  </div>
);
