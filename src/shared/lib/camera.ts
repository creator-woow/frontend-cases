export interface Point {
  x: number;
  y: number;
}

export interface Camera extends Point {
  zoom: number;
}

export interface Size {
  width: number;
  height: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const clampAxis = (value: number, visible: number, total: number) =>
  visible >= total ? total / 2 : clamp(value, visible / 2, total - visible / 2);

export const getFitZoom = (view: Size, world: Size) =>
  Math.min(view.width / world.width, view.height / world.height);

export const toWorld = (
  { x, y }: Point,
  camera: Camera,
  view: Size,
): Point => ({
  x: camera.x + (x - view.width / 2) / camera.zoom,
  y: camera.y + (y - view.height / 2) / camera.zoom,
});

export const toScreen = (
  { x, y }: Point,
  camera: Camera,
  view: Size,
): Point => ({
  x: (x - camera.x) * camera.zoom + view.width / 2,
  y: (y - camera.y) * camera.zoom + view.height / 2,
});

export const clampCamera = (
  { x, y, zoom }: Camera,
  view: Size,
  world: Size,
  zoomRange: [min: number, max: number],
): Camera => {
  const nextZoom = clamp(zoom, ...zoomRange);

  return {
    x: clampAxis(x, view.width / nextZoom, world.width),
    y: clampAxis(y, view.height / nextZoom, world.height),
    zoom: nextZoom,
  };
};

export const zoomAt = (
  camera: Camera,
  point: Point,
  factor: number,
  view: Size,
): Camera => {
  const anchor = toWorld(point, camera, view);
  const zoom = camera.zoom * factor;

  return {
    x: anchor.x - (point.x - view.width / 2) / zoom,
    y: anchor.y - (point.y - view.height / 2) / zoom,
    zoom,
  };
};
