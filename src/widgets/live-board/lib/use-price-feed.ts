'use client';

import { useEffect, useRef, useState } from 'react';

import { Nullable } from 'shared/types';
import { useAnimationFrame } from 'shared/lib';

import { createPriceFeed, PriceFeed } from '../api/price-feed';

const HISTORY_INTERVAL = 400;
const STATS_INTERVAL = 500;

export const usePriceFeed = (rate: number, isPaused: boolean) => {
  const [feed, setFeed] = useState<Nullable<PriceFeed>>(null);
  const [stats, setStats] = useState({ received: 0, perSecond: 0, delay: 0 });
  const sampleRef = useRef({ received: 0, duration: 0, delay: 0 });

  useEffect(() => {
    const nextFeed = createPriceFeed();

    setFeed(nextFeed);

    return () => nextFeed.close();
  }, []);

  useEffect(() => feed?.setRate(rate), [feed, rate]);

  useEffect(() => {
    if (!feed || isPaused) return;

    const timer = setInterval(feed.saveHistory, HISTORY_INTERVAL);

    return () => clearInterval(timer);
  }, [feed, isPaused]);

  useAnimationFrame((delta) => {
    if (!feed) return;

    if (!isPaused) feed.showLatest();

    const sample = sampleRef.current;

    sample.duration += delta;
    sample.delay = Math.max(sample.delay, feed.getDelay());

    if (sample.duration < STATS_INTERVAL) return;

    const received = feed.getReceivedCount();

    setStats({
      received,
      perSecond: ((received - sample.received) * 1000) / sample.duration,
      delay: sample.delay,
    });
    sampleRef.current = { received, duration: 0, delay: 0 };
  });

  return { feed, stats };
};
