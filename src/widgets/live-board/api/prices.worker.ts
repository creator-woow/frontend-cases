import { createStocks, STOCKS_COUNT } from 'entities/stock';

import { PriceBatch } from './types';

const BATCH_INTERVAL = 10;
const MAX_CATCH_UP = 100;
const VOLATILITY = 0.0025;
const PULL_TO_TARGET = 0.04;
const MAX_DRIFT = 0.09;
const TARGET_CHANGE_CHANCE = 0.02;

const openPrices = createStocks().map(({ openPrice }) => openPrice);

const createTarget = (openPrice: number) =>
  openPrice * (1 + (Math.random() - 0.5) * 2 * MAX_DRIFT * Math.random());

const livePrices = Float32Array.from(openPrices, createTarget);
const targets = Float32Array.from(livePrices);

let rate = 0;
let prevTime = performance.now();

const createBatch = (size: number): PriceBatch => {
  const ids = new Uint16Array(size);
  const prices = new Float32Array(size);
  const updatesPerStock = Math.max(1, rate / STOCKS_COUNT);
  const noise = VOLATILITY / Math.sqrt(updatesPerStock);
  const pull = PULL_TO_TARGET / updatesPerStock;

  for (let index = 0; index < size; index += 1) {
    const id = Math.floor(Math.random() * STOCKS_COUNT);
    const price = livePrices[id];

    livePrices[id] =
      price +
      (targets[id] - price) * pull +
      price * (Math.random() - 0.5) * noise;
    ids[index] = id;
    prices[index] = livePrices[id];
  }

  return { ids, prices, sentAt: Date.now() };
};

const moveTargets = () =>
  openPrices.forEach((openPrice, id) => {
    if (Math.random() < TARGET_CHANGE_CHANCE)
      targets[id] = createTarget(openPrice);
  });

const postBatch = (batch: PriceBatch) =>
  self.postMessage(batch, {
    transfer: [batch.ids.buffer, batch.prices.buffer],
  });

const sendNextBatch = () => {
  const time = performance.now();
  const duration = Math.min(MAX_CATCH_UP, time - prevTime);
  const size = Math.round((rate * duration) / 1000);

  prevTime = time;

  if (size > 0) postBatch(createBatch(size));
};

self.onmessage = ({ data }: MessageEvent<number>) => {
  rate = data;
};

postBatch({
  ids: Uint16Array.from(openPrices, (_, id) => id),
  prices: Float32Array.from(livePrices),
  sentAt: Date.now(),
});
setInterval(sendNextBatch, BATCH_INTERVAL);
setInterval(moveTargets, 1000);
