import { createHall, getViewScore, SeatStatus } from 'entities/seat';
import { ID } from 'shared/types';

import { BUYERS_COUNT, HOLD_DURATION, MAX_SEATS } from '../const';
import { SalePhase, SaleSummary, SeatChange } from './types';

const ORDERS_PER_STEP = 9;
const MAX_ORDER_SIZE = 4;
const CHOICES_COUNT = 5;
const MIN_HOLD = 900;
const MAX_HOLD = 5000;
const PURCHASE_CHANCE = 0.72;
const LEAVING_SHARE = 0.0009;

interface Order {
  ids: ID[];
  endsAt: number;
}

const getRandomIndex = (length: number) => Math.floor(Math.random() * length);

export const createSale = () => {
  const { rows, seats } = createHall();
  const scores = seats.map(getViewScore);
  const statuses = new Uint8Array(seats.length);
  const rowEnds = new Uint32Array(seats.length);
  const startedAt = Date.now();
  let changes: SeatChange[] = [];
  let orders: Order[] = [];
  let phase = SalePhase.Open;
  let finishedAt = startedAt;
  let buyersCount = BUYERS_COUNT;
  let changesCount = 0;
  let holdEndsAt = 0;

  rows.forEach(({ firstId, length }) =>
    rowEnds.fill(firstId + length, firstId, firstId + length),
  );

  const setStatus = (ids: ID[], status: SeatStatus) =>
    ids.forEach((id) => {
      statuses[id] = status;
      changes.push({ id, status });
      changesCount += 1;
    });

  const getIdsWith = (status: SeatStatus) =>
    seats.filter(({ id }) => statuses[id] === status).map(({ id }) => id);

  const getFreeGroup = (startId: ID, size: number) => {
    const ids: ID[] = [];

    for (let id = startId; id < rowEnds[startId]; id += 1) {
      if (ids.length === size || statuses[id] !== SeatStatus.Free) break;

      ids.push(id);
    }

    return ids;
  };

  const chooseSeats = () => {
    const size = 1 + getRandomIndex(MAX_ORDER_SIZE);
    const groups = Array.from({ length: CHOICES_COUNT }, () =>
      getFreeGroup(getRandomIndex(seats.length), size),
    ).filter(({ length }) => length > 0);

    if (groups.length === 0)
      return getFreeGroup(statuses.indexOf(SeatStatus.Free), size);

    return groups.reduce((best, group) =>
      scores[group[0]] < scores[best[0]] ? group : best,
    );
  };

  const createOrder = (time: number) => {
    const ids = chooseSeats();

    if (ids.length === 0) return;

    setStatus(ids, SeatStatus.Held);
    orders.push({
      ids,
      endsAt: time + MIN_HOLD + Math.random() * (MAX_HOLD - MIN_HOLD),
    });
  };

  const finishOrder = ({ ids }: Order) => {
    const isPurchased = Math.random() < PURCHASE_CHANCE;

    setStatus(ids, isPurchased ? SeatStatus.Sold : SeatStatus.Free);
    buyersCount -= 1;
  };

  const releaseExpiredHold = (time: number) => {
    const heldIds = getIdsWith(SeatStatus.Mine);

    if (heldIds.length > 0 && time >= holdEndsAt)
      setStatus(heldIds, SeatStatus.Free);
  };

  const processOrders = (time: number) => {
    const finishedOrders = orders.filter(({ endsAt }) => endsAt <= time);

    orders = orders.filter(({ endsAt }) => endsAt > time);
    finishedOrders.forEach(finishOrder);
    buyersCount -= Math.round(buyersCount * LEAVING_SHARE);
    Array.from({ length: ORDERS_PER_STEP }, () => createOrder(time));
  };

  const getSummary = (time: number): SaleSummary => {
    const heldIds = getIdsWith(SeatStatus.Mine);

    return {
      phase,
      duration: (phase === SalePhase.Open ? time : finishedAt) - startedAt,
      buyersCount: phase === SalePhase.Open ? buyersCount : 0,
      freeCount: getIdsWith(SeatStatus.Free).length,
      changesCount,
      heldIds,
      boughtIds: getIdsWith(SeatStatus.Bought),
      holdEndsAt: heldIds.length > 0 ? holdEndsAt : null,
    };
  };

  return {
    hold: (ids: ID[]) => {
      const heldCount = getIdsWith(SeatStatus.Mine).length;
      const canHold =
        heldCount + ids.length <= MAX_SEATS &&
        ids.every((id) => statuses[id] === SeatStatus.Free);

      if (canHold) {
        if (heldCount === 0) holdEndsAt = Date.now() + HOLD_DURATION;

        setStatus(ids, SeatStatus.Mine);
      }

      return canHold;
    },
    release: (ids: ID[]) =>
      setStatus(
        ids.filter((id) => statuses[id] === SeatStatus.Mine),
        SeatStatus.Free,
      ),
    buy: () => setStatus(getIdsWith(SeatStatus.Mine), SeatStatus.Bought),
    step: () => {
      const time = Date.now();

      releaseExpiredHold(time);
      processOrders(time);

      const isSoldOut = orders.length === 0;

      if (isSoldOut && phase === SalePhase.Open) {
        phase = SalePhase.SoldOut;
        finishedAt = time;
      } else if (!isSoldOut) {
        phase = SalePhase.Open;
      }

      const update = { changes, summary: getSummary(time) };

      changes = [];

      return update;
    },
  };
};

export type Sale = ReturnType<typeof createSale>;
