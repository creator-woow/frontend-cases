'use client';

import { useEffect, useRef } from 'react';

export const useAnimationFrame = (onFrame: (delta: number) => void) => {
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    let prevTime = performance.now();
    let frame = 0;

    const handleFrame = (time: number) => {
      onFrameRef.current(Math.max(0, time - prevTime));
      prevTime = time;
      frame = requestAnimationFrame(handleFrame);
    };

    frame = requestAnimationFrame(handleFrame);

    return () => cancelAnimationFrame(frame);
  }, []);
};
