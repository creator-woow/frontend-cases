import { ID } from 'shared/types';
import { createRandom, Point } from 'shared/lib';

import { City, VehicleStatus, WorldArea } from '../types';

const SEED = 512;
const TURN_CHANCE = 0.3;
const PARKED_SHARE = 0.24;
const BROKEN_SHARE = 0.003;
const STATUS_CHANGES_PER_SECOND = 0.002;
const MIN_SPEED = 8;
const MAX_SPEED = 26;
const LANE_OFFSET = 5;

const getRandomStatus = (value: number) => {
  if (value < BROKEN_SHARE) return VehicleStatus.Broken;
  if (value < BROKEN_SHARE + PARKED_SHARE) return VehicleStatus.Parked;

  return VehicleStatus.Moving;
};

export const createFleet = (
  { verticalRoads, horizontalRoads }: City,
  count: number,
) => {
  const random = createRandom(SEED);
  const positions = new Float32Array(count * 2);
  const statuses = new Uint8Array(count);
  const speeds = new Float32Array(count);
  const isVertical = new Uint8Array(count);
  const directions = new Int8Array(count);
  const roads = new Uint8Array(count);
  const crossings = new Uint8Array(count);

  const getCentralIndex = (length: number) =>
    Math.floor(((random() + random()) / 2) * length);

  const placeVehicle = (id: ID) => {
    const isOnVertical = random() < 0.4;
    const ownRoads = isOnVertical ? verticalRoads : horizontalRoads;
    const crossRoads = isOnVertical ? horizontalRoads : verticalRoads;
    const crossing = 1 + getCentralIndex(crossRoads.length - 1);
    const along =
      crossRoads[crossing - 1] +
      random() * (crossRoads[crossing] - crossRoads[crossing - 1]);

    isVertical[id] = +isOnVertical;
    roads[id] = getCentralIndex(ownRoads.length);
    directions[id] = random() < 0.5 ? 1 : -1;
    crossings[id] = directions[id] > 0 ? crossing : crossing - 1;
    speeds[id] = MIN_SPEED + random() * (MAX_SPEED - MIN_SPEED);
    statuses[id] = getRandomStatus(random());

    const across = ownRoads[roads[id]] + directions[id] * LANE_OFFSET;

    positions[id * 2] = isOnVertical ? across : along;
    positions[id * 2 + 1] = isOnVertical ? along : across;
  };

  const passCrossing = (id: ID) => {
    const isOnVertical = isVertical[id] === 1;
    const crossing = crossings[id];

    if (random() < TURN_CHANCE) {
      isVertical[id] = isOnVertical ? 0 : 1;
      crossings[id] = roads[id];
      roads[id] = crossing;
      directions[id] = random() < 0.5 ? 1 : -1;
    }

    const isNowVertical = isVertical[id] === 1;
    const crossRoads = isNowVertical ? horizontalRoads : verticalRoads;
    const ownRoads = isNowVertical ? verticalRoads : horizontalRoads;
    const next = crossings[id] + directions[id];

    if (next < 0 || next >= crossRoads.length) directions[id] *= -1;

    positions[id * 2 + (isNowVertical ? 0 : 1)] =
      ownRoads[roads[id]] + directions[id] * LANE_OFFSET;
    crossings[id] += directions[id];
  };

  const moveVehicle = (id: ID, seconds: number) => {
    const axis = id * 2 + isVertical[id];
    const crossRoads = isVertical[id] ? horizontalRoads : verticalRoads;
    const target = crossRoads[crossings[id]];

    positions[axis] += speeds[id] * directions[id] * seconds;

    if ((positions[axis] - target) * directions[id] >= 0) passCrossing(id);
  };

  for (let id = 0; id < count; id += 1) placeVehicle(id);

  return {
    count,
    positions,
    statuses,
    move: (seconds: number) => {
      for (let id = 0; id < count; id += 1)
        if (statuses[id] === VehicleStatus.Moving) moveVehicle(id, seconds);
    },
    changeStatuses: (seconds: number) => {
      const changesCount = Math.round(
        count * STATUS_CHANGES_PER_SECOND * seconds,
      );

      for (let index = 0; index < changesCount; index += 1)
        statuses[Math.floor(random() * count)] = getRandomStatus(random());
    },
    getPosition: (id: ID): Point => ({
      x: positions[id * 2],
      y: positions[id * 2 + 1],
    }),
    getSpeed: (id: ID) =>
      statuses[id] === VehicleStatus.Moving ? Math.round(speeds[id] * 3.6) : 0,
    findNearest: (
      { x, y }: Point,
      maxDistance: number,
      visibleStatuses: VehicleStatus[],
    ) => {
      let nearestId = -1;
      let nearestDistance = maxDistance ** 2;

      for (let id = 0; id < count; id += 1) {
        const distance =
          (positions[id * 2] - x) ** 2 + (positions[id * 2 + 1] - y) ** 2;

        if (
          distance < nearestDistance &&
          visibleStatuses.includes(statuses[id])
        ) {
          nearestId = id;
          nearestDistance = distance;
        }
      }

      return nearestId === -1 ? null : nearestId;
    },
    countInside: ({ left, top, right, bottom }: WorldArea) => {
      const counts = [0, 0, 0];

      for (let id = 0; id < count; id += 1) {
        const x = positions[id * 2];
        const y = positions[id * 2 + 1];

        if (x >= left && x <= right && y >= top && y <= bottom)
          counts[statuses[id]] += 1;
      }

      return counts;
    },
  };
};

export type Fleet = ReturnType<typeof createFleet>;
