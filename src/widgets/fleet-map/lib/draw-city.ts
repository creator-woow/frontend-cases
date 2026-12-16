import { CITY, City } from 'entities/vehicle';
import { Camera } from 'shared/lib';

const GROUND_COLOR = '#eef2ee';
const PARK_COLOR = '#cfe3cc';
const WATER_COLOR = '#b5d4ea';
const ROAD_COLOR = '#ffffff';
const ROAD_WIDTH = 24;
const MAIN_ROAD_WIDTH = 54;
const MAIN_ROAD_INTERVAL = 6;
const PARK_INTERVAL = 17;
const RIVER_WIDTH = 620;
const MIN_ROAD_PIXELS = 0.6;

const drawParks = (
  ctx: CanvasRenderingContext2D,
  { verticalRoads, horizontalRoads }: City,
) => {
  ctx.fillStyle = PARK_COLOR;

  horizontalRoads.slice(1).forEach((bottom, row) =>
    verticalRoads.slice(1).forEach((right, column) => {
      if ((row * 31 + column * 7 + row * column) % PARK_INTERVAL > 0) return;

      const left = verticalRoads[column];
      const top = horizontalRoads[row];

      ctx.fillRect(left, top, right - left, bottom - top);
    }),
  );
};

const drawRiver = (ctx: CanvasRenderingContext2D) => {
  const { width, height } = CITY;

  ctx.strokeStyle = WATER_COLOR;
  ctx.lineWidth = RIVER_WIDTH;
  ctx.beginPath();
  ctx.moveTo(-RIVER_WIDTH, height * 0.82);
  ctx.bezierCurveTo(
    width * 0.3,
    height * 0.95,
    width * 0.42,
    height * 0.3,
    width * 0.62,
    height * 0.42,
  );
  ctx.bezierCurveTo(
    width * 0.8,
    height * 0.52,
    width * 0.86,
    height * 0.2,
    width + RIVER_WIDTH,
    height * 0.12,
  );
  ctx.stroke();
};

const drawRoads = (
  ctx: CanvasRenderingContext2D,
  { verticalRoads, horizontalRoads }: City,
  minWidth: number,
) => {
  const drawRoad = (index: number, from: number[], to: number[]) => {
    ctx.lineWidth = Math.max(
      minWidth,
      index % MAIN_ROAD_INTERVAL === 0 ? MAIN_ROAD_WIDTH : ROAD_WIDTH,
    );
    ctx.beginPath();
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(to[0], to[1]);
    ctx.stroke();
  };

  ctx.strokeStyle = ROAD_COLOR;
  verticalRoads.forEach((x, index) =>
    drawRoad(index, [x, 0], [x, CITY.height]),
  );
  horizontalRoads.forEach((y, index) =>
    drawRoad(index, [0, y], [CITY.width, y]),
  );
};

export const drawCity = (
  canvas: HTMLCanvasElement,
  city: City,
  { x, y, zoom }: Camera,
  ratio: number,
) => {
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const scale = zoom * ratio;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = GROUND_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(
    scale,
    0,
    0,
    scale,
    canvas.width / 2 - x * scale,
    canvas.height / 2 - y * scale,
  );
  drawParks(ctx, city);
  drawRiver(ctx);
  drawRoads(ctx, city, MIN_ROAD_PIXELS / zoom);
};
