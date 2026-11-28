import type { WeeklyPoint } from './types';

interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
  testId?: string;
}

/** 近 12 周迷你趋势线：纯 SVG，不引第三方图表库（避免任何向境外发送数据的 SDK）。 */
export function Sparkline({ values, width = 96, height = 24, testId }: SparklineProps) {
  if (values.length < 2) {
    return <span className="sparkline-empty">—</span>;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const stepX = width / (values.length - 1);
  const points = values
    .map((value, index) => {
      const x = index * stepX;
      const y = height - 2 - ((value - min) / span) * (height - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const last = values[values.length - 1];
  const first = values[0];
  const rising = last >= first;
  return (
    <svg
      className="sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`近 ${values.length} 周执行率迷你趋势线，最新 ${last.toFixed(1)}%`}
      data-testid={testId}
      data-points={values.length}
    >
      <polyline
        points={points}
        fill="none"
        stroke={rising ? '#0052d9' : '#e34d59'}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={width} cy={height - 2 - ((last - min) / span) * (height - 4)} r={1.8} fill={rising ? '#0052d9' : '#e34d59'} />
    </svg>
  );
}

export type { WeeklyPoint };
