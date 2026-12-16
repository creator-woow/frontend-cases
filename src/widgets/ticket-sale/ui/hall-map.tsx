'use client';

import { FC, useEffect, useRef } from 'react';

import { findSeatAt, Hall, HALL, SEAT_SPACING } from 'entities/seat';
import { ID, Nullable } from 'shared/types';
import {
  Camera,
  fitCanvas,
  Point,
  useAnimationFrame,
  useCamera,
} from 'shared/lib';
import { ZoomButtons } from 'shared/ui';

import { drawHall } from '../lib/draw-hall';
import { SaleState } from '../lib/use-sale';

const MAX_ZOOM = 2.6;
const PICK_ZOOM = 1.8;
const MIN_PICK_ZOOM = 0.9;

interface HallMapProps {
  hall: Hall;
  sale: SaleState;
  shownPoint: Nullable<Point>;
  onSeatPick: (id: ID) => void;
}

export const HallMap: FC<HallMapProps> = ({
  hall,
  sale,
  shownPoint,
  onSeatPick,
}) => {
  const { statuses, pendingIds, versionRef } = sale;
  const viewRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawnRef = useRef<unknown[]>([]);

  const { cameraRef, flyTo, zoomBy } = useCamera({
    viewRef,
    world: HALL,
    maxZoom: MAX_ZOOM,
    onTap: (point: Point, { zoom }: Camera) => {
      if (zoom < MIN_PICK_ZOOM) {
        flyTo({ ...point, zoom: PICK_ZOOM });
        return;
      }

      const seat = findSeatAt(hall, point, SEAT_SPACING);

      if (seat) onSeatPick(seat.id);
    },
  });

  useEffect(() => {
    if (shownPoint) flyTo({ ...shownPoint, zoom: PICK_ZOOM });
  }, [shownPoint, flyTo]);

  useAnimationFrame(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const camera = cameraRef.current;
    const { ratio, isResized } = fitCanvas(canvas);
    const drawn = [camera, versionRef.current, pendingIds];
    const isSame = drawn.every(
      (item, index) => item === drawnRef.current[index],
    );

    if (isSame && !isResized) return;

    drawnRef.current = drawn;
    drawHall(canvas, { hall, statuses, pendingIds, camera, ratio });
  });

  return (
    <div className='relative overflow-hidden rounded-lg border border-solid'>
      <div
        ref={viewRef}
        role='img'
        aria-label='Seat map. Use the seat finder to pick seats without it.'
        className='relative h-[22rem] cursor-pointer touch-none lg:h-[36rem]'
      >
        <canvas ref={canvasRef} className='absolute inset-0 size-full' />
      </div>
      <ZoomButtons onZoom={zoomBy} />
    </div>
  );
};
