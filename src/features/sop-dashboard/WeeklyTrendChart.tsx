import type { WeeklyPoint } from './types';
import { formatPercent } from './types';

interface WeeklyTrendChartProps {
  weekly: WeeklyPoint[];
}

const WIDTH = 760;
const HEIGHT = 280;
const PAD = { top: 28, right: 96, bottom: 40, left: 52 };

const SERIES = [
  { key: 'executionRate', label: '执行率', color: '#0052d9' },
  { key: 'timeoutRate', label: '超时率', color: '#e37318' },
] as const;

function buildPath(values: number[], innerWidth: number, innerHeight: number) {
  if (values.length === 0) return '';
  const stepX = values.length > 1 ? innerWidth / (values.length - 1) : 0;
  return values
    .map((value, index) => {
      const x = PAD.left + index * stepX;
      const y = PAD.top + innerHeight - (value / 100) * innerHeight;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * 12 周执行率 / 超时率双折线：图例（legend）与线尾标签同时标注，两条线都带端点数值。
 * 纯 SVG，零外部图表库。
 */
export function WeeklyTrendChart({ weekly }: WeeklyTrendChartProps) {
  if (weekly.length === 0) {
    return <p className="chart-empty">近 12 周无执行记录</p>;
  }
  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const stepX = weekly.length > 1 ? innerWidth / (weekly.length - 1) : 0;
  const ticks = [0, 25, 50, 75, 100];

  return (
    <div className="weekly-trend" data-testid="chart-weekly-trend">
      <ul className="weekly-trend__legend" data-testid="weekly-trend-legend">
        {SERIES.map((series) => {
          const last = weekly[weekly.length - 1][series.key];
          return (
            <li key={series.key} className="legend-item" data-testid={`legend-${series.key}`}>
              <span className="legend-swatch" style={{ background: series.color }} aria-hidden="true" />
              <span className="legend-label">{series.label}</span>
              <span className="legend-value" data-testid={`legend-value-${series.key}`}>
                {formatPercent(last)}
              </span>
            </li>
          );
        })}
      </ul>
      <svg
        className="weekly-trend__svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        role="img"
        aria-label={`近 ${weekly.length} 周执行率与超时率双折线`}
        data-week-count={weekly.length}
      >
        <title>近 12 周执行率与超时率</title>
        {ticks.map((tick) => {
          const y = PAD.top + innerHeight - (tick / 100) * innerHeight;
          return (
            <g key={tick}>
              <line x1={PAD.left} y1={y} x2={PAD.left + innerWidth} y2={y} className="grid-line" />
              <text x={PAD.left - 10} y={y + 4} textAnchor="end" className="axis-label">
                {`${tick}%`}
              </text>
            </g>
          );
        })}
        {weekly.map((point, index) => (
          <text
            key={point.week}
            x={PAD.left + index * stepX}
            y={HEIGHT - 14}
            textAnchor="middle"
            className="axis-label"
          >
            {point.week}
          </text>
        ))}
        {SERIES.map((series) => {
          const values = weekly.map((point) => point[series.key]);
          const lastIndex = values.length - 1;
          const lastValue = values[lastIndex];
          const lastX = PAD.left + lastIndex * stepX;
          const lastY = PAD.top + innerHeight - (lastValue / 100) * innerHeight;
          return (
            <g key={series.key} data-testid={`series-${series.key}`}>
              <path
                d={buildPath(values, innerWidth, innerHeight)}
                fill="none"
                stroke={series.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {values.map((value, index) => (
                <circle
                  key={`${series.key}-${index}`}
                  cx={PAD.left + index * stepX}
                  cy={PAD.top + innerHeight - (value / 100) * innerHeight}
                  r={2.4}
                  fill={series.color}
                />
              ))}
              <text
                x={lastX + 8}
                y={lastY + 4}
                className="line-end-label"
                fill={series.color}
                data-testid={`line-end-label-${series.key}`}
                data-value={lastValue}
              >
                {`${series.label} ${formatPercent(lastValue)}`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
