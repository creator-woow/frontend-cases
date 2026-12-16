'use client';

import { useRef, useState } from 'react';

import { useAnimationFrame } from './use-animation-frame';

const SAMPLE_DURATION = 500;

export const useFrameRate = () => {
  const sampleRef = useRef({ frames: 0, duration: 0 });
  const [frameRate, setFrameRate] = useState(0);

  useAnimationFrame((delta) => {
    const sample = sampleRef.current;

    sample.frames += 1;
    sample.duration += delta;

    if (sample.duration < SAMPLE_DURATION) return;

    setFrameRate(Math.round((sample.frames * 1000) / sample.duration));
    sampleRef.current = { frames: 0, duration: 0 };
  });

  return frameRate;
};
