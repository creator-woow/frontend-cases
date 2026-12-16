'use client';

import { FC, useEffect, useMemo, useRef, useState } from 'react';
import {
  Chart,
  ChartOptions,
  Filler,
  LinearScale,
  LineElement,
  Plugin,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

import {
  ChartPoint,
  formatMinute,
  getTickFormat,
  getTimeTicks,
  LOAD_LIMIT,
  MinuteRange,
} from 'entities/sensor';
import { formatDecimal, useIsMobile } from 'shared/lib';

Chart.register(Filler, LinearScale, LineElement, PointElement, Tooltip);

const LINE_COLOR = 'hsl(212 82% 38%)';
const LIMIT_COLOR = 'hsl(1 75% 42%)';
const GAP_COLOR = 'hsl(34 70% 50% / 0.16)';
const AXIS_COLOR = 'hsl(207 16% 35%)';
const GRID_COLOR = 'hsl(207 20% 90%)';
const CHART_MAX = 180;

const getGaps = (points: ChartPoint[]) =>
  points.reduce<[number, number][]>((gaps, { x, y }, index) => {
    if (y !== null) return gaps;

    const end = points[index + 1]?.x ?? x;
    const last = gaps[gaps.length - 1];

    if (last?.[1] === x) {
      last[1] = end;
      return gaps;
    }

    return [...gaps, [x, end]];
  }, []);

const backgroundPlugin: Plugin<'line'> = {
  id: 'sensorBackground',
  beforeDatasetsDraw: ({ ctx, chartArea, scales, data }) => {
    const { left, right, top, bottom } = chartArea;
    const limitY = scales.y.getPixelForValue(LOAD_LIMIT);

    ctx.save();
    ctx.fillStyle = GAP_COLOR;
    getGaps(data.datasets[0].data as ChartPoint[]).forEach(([from, to]) => {
      const start = Math.max(left, scales.x.getPixelForValue(from));
      const end = Math.min(right, scales.x.getPixelForValue(to));

      ctx.fillRect(start, top, Math.max(2, end - start), bottom - top);
    });
    ctx.strokeStyle = LIMIT_COLOR;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(left, limitY);
    ctx.lineTo(right, limitY);
    ctx.stroke();
    ctx.restore();
  },
};

const PLUGINS = [backgroundPlugin];

interface SensorChartProps {
  points: ChartPoint[];
  range: MinuteRange;
  onRangeChange: (range: MinuteRange) => void;
}

export const SensorChart: FC<SensorChartProps> = ({
  points,
  range,
  onRangeChange,
}) => {
  const isMobile = useIsMobile();
  const [isReady, setIsReady] = useState(false);
  const onRangeChangeRef = useRef(onRangeChange);

  useEffect(() => {
    onRangeChangeRef.current = onRangeChange;
  }, [onRangeChange]);

  useEffect(() => {
    import('chartjs-plugin-zoom').then(({ default: zoomPlugin }) => {
      Chart.register(zoomPlugin);
      setIsReady(true);
    });
  }, []);

  const data = useMemo(
    () => ({
      datasets: [
        {
          data: points as { x: number; y: number }[],
          borderColor: LINE_COLOR,
          borderWidth: 1.25,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointBackgroundColor: LINE_COLOR,
        },
      ],
    }),
    [points],
  );

  const options = useMemo<ChartOptions<'line'>>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      parsing: false,
      normalized: true,
      interaction: { intersect: false, mode: 'nearest', axis: 'x' },
      scales: {
        x: {
          type: 'linear',
          min: range.from,
          max: range.to,
          grid: { color: GRID_COLOR },
          ticks: {
            color: AXIS_COLOR,
            maxRotation: 0,
            autoSkip: false,
            callback: (value) => formatMinute(+value, getTickFormat(range)),
          },
          afterBuildTicks: (axis) => {
            axis.ticks = getTimeTicks(range, isMobile ? 4 : 9).map((value) => ({
              value,
            }));
          },
        },
        y: {
          min: 0,
          max: CHART_MAX,
          grid: { color: GRID_COLOR },
          ticks: { color: AXIS_COLOR, stepSize: 30 },
        },
      },
      plugins: {
        tooltip: {
          displayColors: false,
          callbacks: {
            title: ([item]) =>
              formatMinute(Math.round(item.parsed.x ?? 0), 'D MMM YYYY, HH:mm'),
            label: ({ parsed }) => `${formatDecimal(parsed.y ?? 0)} kW`,
          },
        },
        zoom: {
          zoom: {
            mode: 'x',
            drag: { enabled: true, backgroundColor: 'hsl(212 82% 38% / 0.15)' },
            wheel: { enabled: true, modifierKey: 'ctrl' },
            onZoomComplete: ({ chart }) => {
              const { min, max } = chart.scales.x;

              onRangeChangeRef.current({ from: min, to: max });
            },
          },
        },
      },
    }),
    [range, isMobile],
  );

  return (
    <div className='relative h-72 md:h-96'>
      {isReady && (
        <Line
          aria-label='Load by minute, in kilowatts'
          data={data}
          options={options}
          plugins={PLUGINS}
        />
      )}
    </div>
  );
};
