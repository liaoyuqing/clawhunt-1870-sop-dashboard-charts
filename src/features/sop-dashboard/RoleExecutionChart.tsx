import type { RoleRow } from './types';
import { formatPercent } from './types';

interface RoleExecutionChartProps {
  roles: RoleRow[];
}

const BAR_HEIGHT = 26;
const ROW_GAP = 16;
const LABEL_WIDTH = 132;
const TRACK_WIDTH = 300;
const RIGHT_PAD = 84;

/** 按岗位的执行率条形图，每条带数值标签（执行率 + 执行次数）。 */
export function RoleExecutionChart({ roles }: RoleExecutionChartProps) {
  if (roles.length === 0) {
    return <p className="chart-empty">近 12 周无岗位执行记录</p>;
  }
  const height = roles.length * (BAR_HEIGHT + ROW_GAP);
  const width = LABEL_WIDTH + TRACK_WIDTH + RIGHT_PAD;

  return (
    <svg
      className="role-execution-chart"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      role="img"
      aria-label={`按岗位的执行率，共 ${roles.length} 个岗位`}
      data-testid="chart-role-execution"
      data-role-count={roles.length}
    >
      <title>按岗位的执行率</title>
      {roles.map((role, index) => {
        const y = index * (BAR_HEIGHT + ROW_GAP) + ROW_GAP / 2;
        const barWidth = Math.max(6, (role.executionRate / 100) * TRACK_WIDTH);
        return (
          <g key={role.role} data-testid={`role-row-${role.role}`} data-role={role.role}>
            <text x={0} y={y + 17} className="bar-label">
              {role.role}
            </text>
            <rect x={LABEL_WIDTH} y={y} width={TRACK_WIDTH} height={BAR_HEIGHT} rx={4} className="bar-track" />
            <rect x={LABEL_WIDTH} y={y} width={barWidth} height={BAR_HEIGHT} rx={4} className="bar-fill bar-fill--role" />
            <text
              x={LABEL_WIDTH + TRACK_WIDTH + 8}
              y={y + 17}
              className="bar-value"
              data-label-kind="role-rate"
              data-value={role.executionRate}
            >
              {formatPercent(role.executionRate)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
