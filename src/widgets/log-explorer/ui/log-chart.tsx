'use client';

import { FC, useMemo } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart,
  ChartOptions,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

import { LOGS_DURATION, LOGS_START } from 'entities/log';
import { formatInteger } from 'shared/lib';

import { HISTOGRAM_LENGTH, SearchProgress } from '../api/types';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

const COLUMN_DURATION = LOGS_DURATION / HISTOGRAM_LENGTH;
const COLUMN_MINUTES = COLUMN_DURATION / 60_000;

const LABELS = Array.from({ length: HISTOGRAM_LENGTH }, (_, index) => {
  const minutes = index * COLUMN_MINUTES;

  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(
    minutes % 60,
  ).padStart(2, '0')}`;
});

interface LogChartProps {
  progress: SearchProgress;
  onTimeSelect: (time: number) => void;
}

export const LogChart: FC<LogChartProps> = ({ progress, onTimeSelect }) => {
  const data = useMemo(
    () => ({
      labels: LABELS,
      datasets: [
        {
          label: 'Errors',
          data: progress.errorHistogram,
          backgroundColor: 'hsl(1 75% 42%)',
        },
        {
          label: 'Other lines',
          data: progress.histogram,
          backgroundColor: 'hsl(212 50% 72%)',
        },
      ],
    }),
    [progress],
  );

  const options = useMemo<ChartOptions<'bar'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: 'index', intersect: false },
      datasets: { bar: { barPercentage: 1, categoryPercentage: 0.9 } },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { maxTicksLimit: 9, maxRotation: 0 },
        },
        y: {
          stacked: true,
          border: { display: false },
          ticks: { maxTicksLimit: 4, precision: 0 },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: ({ dataset, parsed }) =>
              `${dataset.label}: ${formatInteger(parsed.y ?? 0)}`,
          },
        },
      },
      onClick: (_, [element]) => {
        if (element) onTimeSelect(LOGS_START + element.index * COLUMN_DURATION);
      },
    }),
    [onTimeSelect],
  );

  return (
    <div className='relative h-36 cursor-pointer'>
      <Bar
        aria-label='Found lines by time of day'
        data={data}
        options={options}
      />
    </div>
  );
};
