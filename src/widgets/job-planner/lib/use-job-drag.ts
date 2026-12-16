'use client';

import { PointerEvent, RefObject, useEffect, useState } from 'react';

import {
  CREW,
  DAY_END,
  DAY_START,
  Job,
  Placement,
  resizePlacement,
  shiftPlacement,
} from 'entities/job';
import { Nullable } from 'shared/types';

import { ROW_HEIGHT } from '../const';

const DRAG_THRESHOLD = 4;

interface DragState {
  job: Job;
  isResize: boolean;
  startX: number;
  startY: number;
  placement: Nullable<Placement>;
}

export const useJobDrag = (
  trackRef: RefObject<Nullable<HTMLElement>>,
  onDrop: (job: Job, placement: Placement) => void,
) => {
  const [drag, setDrag] = useState<Nullable<DragState>>(null);

  const isDragging = drag !== null;

  useEffect(() => {
    if (!isDragging) return;

    const handleKeyDown = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') setDrag(null);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDragging]);

  const getPlacement = (
    { job, isResize, startX, startY }: DragState,
    { clientX, clientY }: PointerEvent,
  ) => {
    const trackWidth = trackRef.current?.clientWidth ?? 1;
    const minutes = ((clientX - startX) / trackWidth) * (DAY_END - DAY_START);

    if (isResize) return resizePlacement(job, minutes);

    const rowIndex =
      CREW.findIndex(({ id }) => id === job.crewId) +
      Math.round((clientY - startY) / ROW_HEIGHT);
    const crew = CREW[Math.min(CREW.length - 1, Math.max(0, rowIndex))];

    return shiftPlacement(job, minutes, crew.id);
  };

  const handlePointerDown = (e: PointerEvent, job: Job, isResize: boolean) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      job,
      isResize,
      startX: e.clientX,
      startY: e.clientY,
      placement: null,
    });
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!drag) return;

    const distance = Math.hypot(
      e.clientX - drag.startX,
      e.clientY - drag.startY,
    );

    if (drag.placement || distance > DRAG_THRESHOLD)
      setDrag({ ...drag, placement: getPlacement(drag, e) });
  };

  const handlePointerUp = () => {
    if (drag?.placement) onDrop(drag.job, drag.placement);
    setDrag(null);
  };

  return {
    drag,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel: () => setDrag(null),
  };
};

export type JobDrag = ReturnType<typeof useJobDrag>;
