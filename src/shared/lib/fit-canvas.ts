const MAX_PIXEL_RATIO = 2;

export const fitCanvas = (canvas: HTMLCanvasElement) => {
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  const isResized = canvas.width !== width || canvas.height !== height;

  if (isResized) {
    canvas.width = width;
    canvas.height = height;
  }

  return { ratio, isResized };
};
