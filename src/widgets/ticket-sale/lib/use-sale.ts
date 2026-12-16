'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  createDistanceScore,
  findSeatsTogether,
  Hall,
  SeatStatus,
} from 'entities/seat';
import { ID, Nullable } from 'shared/types';

import {
  SalePhase,
  SaleRequest,
  SaleRequestType,
  SaleResponse,
  SaleResponseType,
  SaleSummary,
} from '../api/types';
import { BUYERS_COUNT, MAX_SEATS } from '../const';
import { SaleNotice, SaleNoticeType } from '../types';

const RATE_INTERVAL = 1000;

const createSummary = (freeCount: number): SaleSummary => ({
  phase: SalePhase.Waiting,
  duration: 0,
  buyersCount: BUYERS_COUNT,
  freeCount,
  changesCount: 0,
  heldIds: [],
  boughtIds: [],
  holdEndsAt: null,
});

const isHoldExpired = (prev: SaleSummary, next: SaleSummary) =>
  next.heldIds.length === 0 &&
  prev.holdEndsAt !== null &&
  prev.holdEndsAt <= Date.now();

export const useSale = (hall: Hall) => {
  const workerRef = useRef<Nullable<Worker>>(null);
  const sampleRef = useRef({ changesCount: 0, time: 0 });
  const summaryRef = useRef(createSummary(hall.seats.length));
  const versionRef = useRef(0);
  const [statuses] = useState(() => new Uint8Array(hall.seats.length));
  const [summary, setSummary] = useState(summaryRef.current);
  const [changesPerSecond, setChangesPerSecond] = useState(0);
  const [pendingIds, setPendingIds] = useState<ID[]>([]);
  const [notice, setNotice] = useState<Nullable<SaleNotice>>(null);

  const updateRate = useCallback(({ changesCount }: SaleSummary) => {
    const time = performance.now();
    const sample = sampleRef.current;
    const duration = time - sample.time;

    if (duration < RATE_INTERVAL) return;

    setChangesPerSecond(
      Math.max(0, ((changesCount - sample.changesCount) * 1000) / duration),
    );
    sampleRef.current = { changesCount, time };
  }, []);

  const handleResponse = useCallback(
    ({ data }: MessageEvent<SaleResponse>) => {
      if (data.type === SaleResponseType.HoldResult) {
        setPendingIds([]);

        if (data.isHeld) return;

        setNotice({
          type: SaleNoticeType.Taken,
          ids: data.ids,
          offeredIds: findSeatsTogether(
            hall,
            statuses,
            data.ids.length,
            createDistanceScore(hall.seats[data.ids[0]]),
          ),
        });
        return;
      }

      data.changes.forEach(({ id, status }) => {
        statuses[id] = status;
      });
      versionRef.current += 1;

      if (isHoldExpired(summaryRef.current, data.summary))
        setNotice({ type: SaleNoticeType.Expired });

      summaryRef.current = data.summary;
      setSummary(data.summary);
      updateRate(data.summary);
    },
    [hall, statuses, updateRate],
  );

  useEffect(() => {
    const worker = new Worker(
      new URL('../api/sale.worker.ts', import.meta.url),
    );

    worker.onmessage = handleResponse;
    workerRef.current = worker;

    return () => worker.terminate();
  }, [handleResponse]);

  const send = (request: SaleRequest) =>
    workerRef.current?.postMessage(request);

  const hold = (ids: ID[]) => {
    if (pendingIds.length > 0) return;

    if (summary.heldIds.length + ids.length > MAX_SEATS) {
      setNotice({ type: SaleNoticeType.Limit });
      return;
    }

    setNotice(null);
    setPendingIds(ids);
    send({ type: SaleRequestType.Hold, ids });
  };

  const release = (ids: ID[]) => {
    setNotice(null);
    send({ type: SaleRequestType.Release, ids });
  };

  const buy = () => {
    setNotice(null);
    send({ type: SaleRequestType.Buy });
  };

  return {
    statuses,
    versionRef,
    summary,
    changesPerSecond,
    pendingIds,
    notice,
    hold,
    release,
    buy,
    start: () => {
      statuses.fill(SeatStatus.Free);
      sampleRef.current = { changesCount: 0, time: performance.now() };
      setNotice(null);
      setPendingIds([]);
      send({ type: SaleRequestType.Start });
    },
    toggle: (id: ID) => {
      if (statuses[id] === SeatStatus.Free) hold([id]);
      else if (statuses[id] === SeatStatus.Mine) release([id]);
      else if (statuses[id] !== SeatStatus.Bought)
        setNotice({
          type: SaleNoticeType.Taken,
          ids: [id],
          offeredIds: findSeatsTogether(
            hall,
            statuses,
            1,
            createDistanceScore(hall.seats[id]),
          ),
        });
    },
  };
};

export type SaleState = ReturnType<typeof useSale>;
