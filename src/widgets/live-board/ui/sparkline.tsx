import { FC } from 'react';

const WIDTH = 96;
const HEIGHT = 24;

interface SparklineProps {
  values: Float32Array;
}

export const Sparkline: FC<SparklineProps> = ({ values }) => {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;

  const points = Array.from(
    values,
    (value, index) =>
      `${((index / (values.length - 1)) * WIDTH).toFixed(1)},${(
        HEIGHT -
        1 -
        ((value - min) / range) * (HEIGHT - 2)
      ).toFixed(1)}`,
  );

  return (
    <svg
      aria-hidden
      className='hidden w-full sm:block'
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio='none'
    >
      <polyline
        fill='none'
        stroke='currentColor'
        strokeWidth={1.5}
        vectorEffect='non-scaling-stroke'
        points={points.join(' ')}
      />
    </svg>
  );
};
