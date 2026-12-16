import { Hall, Seat, SeatStatus, STAGE, TIERS } from 'entities/seat';
import { ID } from 'shared/types';
import { Camera } from 'shared/lib';

import { STATUS_COLORS } from '../const';

const SEAT_SIZE = 10;
const MIN_ROUND_SIZE = 5;
const MIN_NUMBER_ZOOM = 1.5;
const STAGE_SIZE = { width: 400, height: 110 };
const STAGE_COLOR = '#0e1b26';

const getSeatColor = ({ tier }: Seat, status: SeatStatus) =>
  status === SeatStatus.Free ? TIERS[tier].color : STATUS_COLORS[status];

const drawStage = (ctx: CanvasRenderingContext2D) => {
  const { width, height } = STAGE_SIZE;

  ctx.fillStyle = STAGE_COLOR;
  ctx.beginPath();
  ctx.roundRect(STAGE.x - width / 2, STAGE.y - height, width, height, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 44px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Stage', STAGE.x, STAGE.y - height / 2);
};

const addSeat = (path: Path2D, { x, y }: Seat, isRound: boolean) => {
  if (!isRound) {
    path.rect(x - SEAT_SIZE / 2, y - SEAT_SIZE / 2, SEAT_SIZE, SEAT_SIZE);
    return;
  }

  path.moveTo(x + SEAT_SIZE / 2, y);
  path.arc(x, y, SEAT_SIZE / 2, 0, Math.PI * 2);
};

const drawNumbers = (ctx: CanvasRenderingContext2D, seats: Seat[]) => {
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 5px Archivo, sans-serif';
  seats.forEach(({ x, y, number }) => ctx.fillText(String(number), x, y + 0.3));
};

interface DrawHallParams {
  hall: Hall;
  statuses: Uint8Array;
  pendingIds: ID[];
  camera: Camera;
  ratio: number;
}

export const drawHall = (
  canvas: HTMLCanvasElement,
  { hall, statuses, pendingIds, camera, ratio }: DrawHallParams,
) => {
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const scale = camera.zoom * ratio;
  const halfWidth = canvas.width / scale / 2 + SEAT_SIZE;
  const halfHeight = canvas.height / scale / 2 + SEAT_SIZE;
  const isRound = SEAT_SIZE * camera.zoom > MIN_ROUND_SIZE;
  const paths = new Map<string, Path2D>();

  const visibleSeats = hall.seats.filter(
    ({ x, y }) =>
      Math.abs(x - camera.x) < halfWidth && Math.abs(y - camera.y) < halfHeight,
  );

  visibleSeats.forEach((seat) => {
    const color = getSeatColor(
      seat,
      pendingIds.includes(seat.id) ? SeatStatus.Mine : statuses[seat.id],
    );
    const path = paths.get(color) ?? new Path2D();

    addSeat(path, seat, isRound);
    paths.set(color, path);
  });

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(
    scale,
    0,
    0,
    scale,
    canvas.width / 2 - camera.x * scale,
    canvas.height / 2 - camera.y * scale,
  );
  drawStage(ctx);
  paths.forEach((path, color) => {
    ctx.fillStyle = color;
    ctx.fill(path);
  });

  if (camera.zoom > MIN_NUMBER_ZOOM)
    drawNumbers(
      ctx,
      visibleSeats.filter(({ id }) => statuses[id] !== SeatStatus.Sold),
    );
};
