'use client';

import { FC, useEffect, useRef, useState } from 'react';

import { CITY, City, Fleet, VehicleStatus } from 'entities/vehicle';
import { ID, Nullable } from 'shared/types';
import {
  Camera,
  fitCanvas,
  Point,
  toScreen,
  useAnimationFrame,
  useCamera,
} from 'shared/lib';
import { ZoomButtons } from 'shared/ui';

import { createPointsRenderer } from '../lib/create-points-renderer';
import { drawCity } from '../lib/draw-city';
import { VehiclePanel } from './vehicle-panel';

const MAX_ZOOM = 1.6;
const FOLLOW_ZOOM = 0.7;
const MIN_POINT_SIZE = 1.6;
const MAX_POINT_SIZE = 11;
const VEHICLE_LENGTH = 14;
const TAP_RADIUS = 18;
const MAX_STEP = 0.1;
const COUNT_INTERVAL = 300;

interface MapViewProps {
  city: City;
  fleet: Fleet;
  statuses: VehicleStatus[];
  onCountsChange: (counts: number[]) => void;
}

export const MapView: FC<MapViewProps> = ({
  city,
  fleet,
  statuses,
  onCountsChange,
}) => {
  const viewRef = useRef<HTMLDivElement>(null);
  const cityCanvasRef = useRef<HTMLCanvasElement>(null);
  const pointsCanvasRef = useRef<HTMLCanvasElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<ReturnType<typeof createPointsRenderer>>(null);
  const drawnCameraRef = useRef<Nullable<Camera>>(null);
  const sinceCountRef = useRef(COUNT_INTERVAL);
  const [selectedId, setSelectedId] = useState<Nullable<ID>>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  const handleTap = (point: Point, { zoom }: Camera) =>
    setSelectedId(fleet.findNearest(point, TAP_RADIUS / zoom, statuses));

  const { cameraRef, moveCamera, zoomBy } = useCamera({
    viewRef,
    world: CITY,
    maxZoom: MAX_ZOOM,
    isCovering: true,
    onTap: handleTap,
    onPan: () => setIsFollowing(false),
  });

  useEffect(() => {
    if (!pointsCanvasRef.current) return;

    rendererRef.current = createPointsRenderer(pointsCanvasRef.current);
    setIsSupported(rendererRef.current !== null);
  }, []);

  useEffect(() => {
    setSelectedId(null);
    setIsFollowing(false);
  }, [fleet]);

  const drawMarker = (camera: Camera, view: HTMLElement) => {
    if (!markerRef.current || selectedId === null) return;

    const { x, y } = toScreen(fleet.getPosition(selectedId), camera, {
      width: view.clientWidth,
      height: view.clientHeight,
    });

    markerRef.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const updateCounts = (
    delta: number,
    { x, y, zoom }: Camera,
    view: HTMLElement,
  ) => {
    sinceCountRef.current += delta;

    if (sinceCountRef.current < COUNT_INTERVAL) return;

    const halfWidth = view.clientWidth / zoom / 2;
    const halfHeight = view.clientHeight / zoom / 2;

    sinceCountRef.current = 0;
    onCountsChange(
      fleet.countInside({
        left: x - halfWidth,
        right: x + halfWidth,
        top: y - halfHeight,
        bottom: y + halfHeight,
      }),
    );
  };

  useAnimationFrame((delta) => {
    const view = viewRef.current;
    const cityCanvas = cityCanvasRef.current;
    const pointsCanvas = pointsCanvasRef.current;
    const seconds = Math.min(MAX_STEP, delta / 1000);

    fleet.move(seconds);
    fleet.changeStatuses(seconds);

    if (!view || !cityCanvas || !pointsCanvas) return;

    if (isFollowing && selectedId !== null)
      moveCamera({
        ...fleet.getPosition(selectedId),
        zoom: Math.max(FOLLOW_ZOOM, cameraRef.current.zoom),
      });

    const camera = cameraRef.current;
    const { ratio, isResized } = fitCanvas(cityCanvas);

    fitCanvas(pointsCanvas);

    if (isResized || drawnCameraRef.current !== camera) {
      drawCity(cityCanvas, city, camera, ratio);
      drawnCameraRef.current = camera;
    }

    rendererRef.current?.draw({
      fleet,
      camera,
      ratio,
      statuses,
      pointSize: Math.min(
        MAX_POINT_SIZE,
        Math.max(MIN_POINT_SIZE, VEHICLE_LENGTH * camera.zoom),
      ),
    });
    drawMarker(camera, view);
    updateCounts(delta, camera, view);
  });

  return (
    <div className='relative overflow-hidden rounded-lg border border-solid'>
      <div
        ref={viewRef}
        role='img'
        aria-label='City map with every van'
        className='relative h-[26rem] cursor-grab touch-none overflow-hidden active:cursor-grabbing lg:h-[38rem]'
      >
        <canvas ref={cityCanvasRef} className='absolute inset-0 size-full' />
        <canvas ref={pointsCanvasRef} className='absolute inset-0 size-full' />
        {selectedId !== null && (
          <div ref={markerRef} className='absolute left-0 top-0 size-0'>
            <span className='absolute -left-4 -top-4 size-8 rounded-full border-[3px] border-solid border-foreground' />
          </div>
        )}
      </div>
      <ZoomButtons onZoom={zoomBy} />
      {!isSupported && (
        <p className='absolute inset-0 grid place-items-center bg-background p-6 text-center'>
          This browser has graphics acceleration turned off, so the vans can’t
          be drawn.
        </p>
      )}
      {selectedId !== null && (
        <VehiclePanel
          fleet={fleet}
          id={selectedId}
          isFollowing={isFollowing}
          onFollow={() => setIsFollowing(true)}
          onClose={() => {
            setSelectedId(null);
            setIsFollowing(false);
          }}
        />
      )}
    </div>
  );
};
