'use client';

import { FC, MouseEvent, useRef } from 'react';

import { STOCKS_COUNT } from 'entities/stock';
import { ID, Nullable } from 'shared/types';
import { fitCanvas, useAnimationFrame } from 'shared/lib';

import { PriceFeed } from '../api/price-feed';

const CELL_GAP = 1;
const FULL_COLOR_CHANGE = 0.06;
const SHADES_COUNT = 20;

const createShades = (hue: number, saturation: number, darkest: number) =>
  Array.from(
    { length: SHADES_COUNT + 1 },
    (_, index) =>
      `hsl(${hue} ${saturation}% ${95 - ((95 - darkest) * index) / SHADES_COUNT}%)`,
  );

const GROWTH_SHADES = createShades(152, 60, 26);
const FALL_SHADES = createShades(2, 72, 42);

const getShade = (change: number) => {
  const shades = change >= 0 ? GROWTH_SHADES : FALL_SHADES;
  const strength = Math.min(1, Math.abs(change) / FULL_COLOR_CHANGE);

  return shades[Math.round(strength * SHADES_COUNT)];
};

const getGrid = ({ width, height }: HTMLCanvasElement) => {
  const columns = Math.ceil(Math.sqrt((STOCKS_COUNT * width) / height));

  return {
    columns,
    cellWidth: width / columns,
    cellHeight: height / Math.ceil(STOCKS_COUNT / columns),
  };
};

interface HeatmapProps {
  feed: PriceFeed;
  selectedId: Nullable<ID>;
  onSelect: (id: ID) => void;
}

export const Heatmap: FC<HeatmapProps> = ({ feed, selectedId, onSelect }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useAnimationFrame(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (!canvas || !ctx) return;

    fitCanvas(canvas);

    const { columns, cellWidth, cellHeight } = getGrid(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let id = 0; id < STOCKS_COUNT; id += 1) {
      ctx.fillStyle = getShade(feed.getChange(id));
      ctx.fillRect(
        (id % columns) * cellWidth,
        Math.floor(id / columns) * cellHeight,
        cellWidth - CELL_GAP,
        cellHeight - CELL_GAP,
      );
    }

    if (selectedId === null) return;

    ctx.strokeStyle = '#0e1b26';
    ctx.lineWidth = 4;
    ctx.strokeRect(
      (selectedId % columns) * cellWidth,
      Math.floor(selectedId / columns) * cellHeight,
      cellWidth - CELL_GAP,
      cellHeight - CELL_GAP,
    );
  });

  const handleClick = ({ clientX, clientY }: MouseEvent) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const { left, top, width, height } = canvas.getBoundingClientRect();
    const { columns, cellWidth, cellHeight } = getGrid(canvas);
    const column = Math.floor(
      ((clientX - left) * canvas.width) / width / cellWidth,
    );
    const row = Math.floor(
      ((clientY - top) * canvas.height) / height / cellHeight,
    );
    const id = row * columns + column;

    if (id < STOCKS_COUNT) onSelect(id);
  };

  return (
    <canvas
      ref={canvasRef}
      role='img'
      aria-label='Every stock as a colored cell, green for growth and red for a fall'
      className='block h-72 w-full cursor-pointer lg:h-[34rem]'
      onClick={handleClick}
    />
  );
};
