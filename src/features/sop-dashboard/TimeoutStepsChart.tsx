import type { TimeoutStep } from './types';
import { formatPercent } from './types';

interface TimeoutStepsChartProps {
  steps: TimeoutStep[];
  onSelect: (step: TimeoutStep) => void;
}

const BAR_HEIGHT = 26;
const ROW_GAP = 16;
const LABEL_WIDTH = 128;
const TRACK_WIDTH = 232;
const RIGHT_PAD = 148;

/**
 * 超时最多的 5 个步骤：横向条形图，每条右侧给数值标签；整条可点，触发下钻。
 * 纯 SVG 绘制，不依赖任何图表库。
 */
export function TimeoutStepsChart({ steps, onSelect }: TimeoutStepsChartProps) {
  if (steps.length === 0) {
    return <p className="chart-empty">近 12 周无超时步骤</p>;
  }
  const max = Math.max(...steps.map((step) => step.timeoutCount), 1);
  const height = steps.length * (BAR_HEIGHT + ROW_GAP);
  const width = LABEL_WIDTH + TRACK_WIDTH + RIGHT_PAD;
  const total = steps.reduce((sum, step) => sum + step.timeoutCount, 0);

  return (
    <svg
      className="timeout-steps-chart"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      role="img"
      aria-label={`超时最多的 ${steps.length} 个步骤，合计 ${total} 次超时`}
      data-testid="chart-timeout-steps"
      data-total-timeouts={total}
    >
      <title>{`超时最多的 ${steps.length} 个步骤`}</title>
      {steps.map((step, index) => {
        const y = index * (BAR_HEIGHT + ROW_GAP) + ROW_GAP / 2;
        const barWidth = Math.max(6, (step.timeoutCount / max) * TRACK_WIDTH);
        const share = total === 0 ? 0 : (step.timeoutCount / total) * 100;
        return (
          <g
            key={step.stepId}
            className="timeout-step-row"
            data-testid={`timeout-step-${step.stepId}`}
            data-step-id={step.stepId}
            data-template-id={step.templateId}
            role="button"
            tabIndex={0}
            aria-label={`${step.stepName}（${step.templateName}）超时 ${step.timeoutCount} 次，占 ${share.toFixed(1)}%，点击查看 SOP 监控`}
            onClick={() => onSelect(step)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(step);
              }
            }}
          >
            <rect
              x={0}
              y={y - 4}
              width={width}
              height={BAR_HEIGHT + 8}
              fill="transparent"
              className="timeout-step-hit"
            />
            <text x={0} y={y + 14} className="bar-label" data-label-kind="step-name">
              {step.stepName}
            </text>
            <rect x={LABEL_WIDTH} y={y} width={TRACK_WIDTH} height={BAR_HEIGHT} rx={4} className="bar-track" />
            <rect x={LABEL_WIDTH} y={y} width={barWidth} height={BAR_HEIGHT} rx={4} className="bar-fill" />
            <text
              x={LABEL_WIDTH + TRACK_WIDTH + 8}
              y={y + 17}
              className="bar-value"
              data-label-kind="timeout-count"
              data-value={step.timeoutCount}
            >
              {`${step.timeoutCount} 次（${formatPercent(share)}）`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
