import { ID } from 'shared/types';

import { ROW_SPACING, SEAT_SPACING, STAGE, TIERS } from '../const';
import { Seat, SeatRow, Tier } from '../types';

const FIRST_ANGLE = Math.PI * 0.04;
const ANGLE_RANGE = Math.PI * 0.92;
const AISLE_WIDTH = 28;
const TIER_SECTIONS_STEP = 100;

const createRange = (length: number) =>
  Array.from({ length }, (_, index) => index);

const createTierRows = (
  { radius, rowsCount, sectionsCount }: Tier,
  tier: number,
) =>
  createRange(sectionsCount).flatMap((section) =>
    createRange(rowsCount).map((row) => {
      const rowRadius = radius + row * ROW_SPACING;
      const sectionAngle = ANGLE_RANGE / sectionsCount;
      const rowWidth = sectionAngle * rowRadius - AISLE_WIDTH;

      return {
        section: (tier + 1) * TIER_SECTIONS_STEP + section + 1,
        number: row + 1,
        tier,
        length: Math.floor(rowWidth / SEAT_SPACING),
        radius: rowRadius,
        middleAngle: FIRST_ANGLE + (section + 0.5) * sectionAngle,
      };
    }),
  );

export const createHall = () => {
  const layout = TIERS.flatMap(createTierRows);
  const seats: Seat[] = [];

  const rows = layout.map(
    ({ section, number, tier, length, radius, middleAngle }): SeatRow => {
      const firstId = seats.length;

      createRange(length).forEach((index) => {
        const offset = ((length - 1) / 2 - index) * SEAT_SPACING;
        const angle = middleAngle + offset / radius;

        seats.push({
          id: firstId + index,
          section,
          row: number,
          number: index + 1,
          tier,
          price: TIERS[tier].price,
          x: STAGE.x + Math.cos(angle) * radius,
          y: STAGE.y + Math.sin(angle) * radius,
        });
      });

      return { section, number, tier, firstId, length };
    },
  );

  return {
    rows,
    seats,
    getSeats: (ids: ID[]) => ids.map((id) => seats[id]),
  };
};

export type Hall = ReturnType<typeof createHall>;
