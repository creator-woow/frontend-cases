'use client';

import { RefObject, useCallback, useEffect, useRef } from 'react';

import { Nullable } from 'shared/types';

import {
  Camera,
  clampCamera,
  getFitZoom,
  Point,
  Size,
  toWorld,
  zoomAt,
} from './camera';
import { useAnimationFrame } from './use-animation-frame';

const TAP_DISTANCE = 6;
const WHEEL_SPEED = 0.01;
const FLIGHT_DURATION = 110;
const FLIGHT_END = 0.01;

interface UseCameraParams {
  viewRef: RefObject<Nullable<HTMLElement>>;
  world: Size;
  maxZoom: number;
  isCovering?: boolean;
  onTap: (point: Point, camera: Camera) => void;
  onPan?: () => void;
}

const getSize = ({ clientWidth, clientHeight }: HTMLElement): Size => ({
  width: clientWidth,
  height: clientHeight,
});

const getCenter = (points: Point[]): Point => ({
  x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
  y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
});

const getSpread = ([first, second]: Point[]) =>
  second ? Math.hypot(first.x - second.x, first.y - second.y) : 0;

export const useCamera = ({
  viewRef,
  world,
  maxZoom,
  isCovering,
  onTap,
  onPan,
}: UseCameraParams) => {
  const cameraRef = useRef<Camera>({
    x: world.width / 2,
    y: world.height / 2,
    zoom: 0,
  });
  const flightTargetRef = useRef<Nullable<Camera>>(null);
  const handlersRef = useRef({ onTap, onPan });

  useEffect(() => {
    handlersRef.current = { onTap, onPan };
  }, [onTap, onPan]);

  const moveCamera = useCallback(
    (camera: Camera) => {
      if (!viewRef.current) return;

      const view = getSize(viewRef.current);
      const minZoom = isCovering
        ? Math.max(view.width / world.width, view.height / world.height)
        : getFitZoom(view, world);

      cameraRef.current = clampCamera(camera, view, world, [minZoom, maxZoom]);
    },
    [viewRef, world, maxZoom, isCovering],
  );

  const flyTo = useCallback((camera: Camera) => {
    flightTargetRef.current = camera;
  }, []);

  const zoomBy = useCallback(
    (factor: number) => {
      const { zoom, ...center } = flightTargetRef.current ?? cameraRef.current;

      flyTo({
        ...center,
        zoom: Math.min(maxZoom, zoom * factor),
      });
    },
    [flyTo, maxZoom],
  );

  useAnimationFrame((delta) => {
    const target = flightTargetRef.current;

    if (!target) return;

    const { x, y, zoom } = cameraRef.current;
    const zoomRatio = target.zoom / zoom;
    const isArrived = Math.abs(zoomRatio - 1) < FLIGHT_END;
    const step = isArrived ? 1 : 1 - Math.exp(-delta / FLIGHT_DURATION);

    if (isArrived) flightTargetRef.current = null;

    moveCamera({
      x: x + (target.x - x) * step,
      y: y + (target.y - y) * step,
      zoom: zoom * zoomRatio ** step,
    });
  });

  useEffect(() => {
    const element = viewRef.current;

    if (!element) return;

    const pointers = new Map<number, Point>();
    let distance = 0;

    const getPoint = ({ clientX, clientY }: MouseEvent): Point => {
      const { left, top } = element.getBoundingClientRect();

      return { x: clientX - left, y: clientY - top };
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (pointers.size === 0) distance = 0;

      flightTargetRef.current = null;
      pointers.set(e.pointerId, getPoint(e));
      element.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;

      const prevPoints = [...pointers.values()];

      pointers.set(e.pointerId, getPoint(e));

      const points = [...pointers.values()];
      const prevCenter = getCenter(prevPoints);
      const center = getCenter(points);
      const factor = points[1] ? getSpread(points) / getSpread(prevPoints) : 1;

      distance += Math.hypot(center.x - prevCenter.x, center.y - prevCenter.y);

      if (distance < TAP_DISTANCE && factor === 1) return;

      const { x, y, zoom } = cameraRef.current;

      moveCamera(
        zoomAt(
          {
            x: x - (center.x - prevCenter.x) / zoom,
            y: y - (center.y - prevCenter.y) / zoom,
            zoom,
          },
          center,
          factor,
          getSize(element),
        ),
      );
      handlersRef.current.onPan?.();
    };

    const handlePointerUp = (e: PointerEvent) => {
      const isTap = pointers.size === 1 && distance < TAP_DISTANCE;

      pointers.delete(e.pointerId);

      if (isTap && e.type === 'pointerup')
        handlersRef.current.onTap(
          toWorld(getPoint(e), cameraRef.current, getSize(element)),
          cameraRef.current,
        );
    };

    const handleWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;

      e.preventDefault();
      flightTargetRef.current = null;
      moveCamera(
        zoomAt(
          cameraRef.current,
          getPoint(e),
          Math.exp(-e.deltaY * WHEEL_SPEED),
          getSize(element),
        ),
      );
    };

    const observer = new ResizeObserver(() => moveCamera(cameraRef.current));

    observer.observe(element);
    element.addEventListener('pointerdown', handlePointerDown);
    element.addEventListener('pointermove', handlePointerMove);
    element.addEventListener('pointerup', handlePointerUp);
    element.addEventListener('pointercancel', handlePointerUp);
    element.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      observer.disconnect();
      element.removeEventListener('pointerdown', handlePointerDown);
      element.removeEventListener('pointermove', handlePointerMove);
      element.removeEventListener('pointerup', handlePointerUp);
      element.removeEventListener('pointercancel', handlePointerUp);
      element.removeEventListener('wheel', handleWheel);
    };
  }, [viewRef, moveCamera]);

  return { cameraRef, moveCamera, flyTo, zoomBy };
};
