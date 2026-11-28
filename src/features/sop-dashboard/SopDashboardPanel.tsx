import { useMemo } from 'react';
import type { SopDashboardData, TimeoutStep } from './types';
import { formatPercent, isPanelEmpty } from './types';
import { TemplateTable } from './TemplateTable';
import { TimeoutStepsChart } from './TimeoutStepsChart';
import { WeeklyTrendChart } from './WeeklyTrendChart';
import { RoleExecutionChart } from './RoleExecutionChart';
import { EmptyState } from './EmptyState';

interface SopDashboardPanelProps {
  data: SopDashboardData;
  onDrillDown: (step: TimeoutStep) => void;
}

function KpiCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="kpi-card">
      <span className="kpi-card__label">{label}</span>
      <strong className="kpi-card__value">{value}</strong>
      <span className="kpi-card__hint">{hint}</span>
    </div>
  );
}

export function SopDashboardPanel({ data, onDrillDown }: SopDashboardPanelProps) {
  const summary = useMemo(() => {
    const runs = data.templates.reduce((sum, row) => sum + row.runCount, 0);
    const weighted = data.templates.reduce((sum, row) => sum + row.executionRate * row.runCount, 0);
    const timeouts = data.templates.reduce((sum, row) => sum + Math.round((row.timeoutRate / 100) * row.runCount), 0);
    const bothRates = data.weekly.length > 0 ? data.weekly[data.weekly.length - 1] : null;
    return {
      runs,
      executionRate: runs === 0 ? 0 : weighted / runs,
      timeouts,
      latestExecution: bothRates ? bothRates.executionRate : 0,
      latestTimeout: bothRates ? bothRates.timeoutRate : 0,
    };
  }, [data]);

  if (isPanelEmpty(data)) {
    return <EmptyState windowWeeks={data.windowWeeks} generatedAt={data.generatedAt} />;
  }

  return (
    <div className="sop-panel" data-testid="sop-dashboard-panel" data-state="normal">
      <header className="panel-header">
        <div>
          <h1 className="panel-title">SOP 执行面板</h1>
          <p className="panel-subtitle">
            {`统计窗口：近 ${data.windowWeeks} 周 · 数据生成于 ${data.generatedAt.slice(0, 16).replace('T', ' ')} · 数据来源：本地 mock`}
          </p>
        </div>
        <span className="panel-badge" data-testid="panel-badge">
          {`${data.templates.length} 个模板 / ${data.roles.length} 个岗位`}
        </span>
      </header>

      <section className="kpi-row" data-testid="kpi-row">
        <KpiCard label="执行次数" value={`${summary.runs}`} hint="近 12 周累计" />
        <KpiCard label="加权执行率" value={formatPercent(summary.executionRate)} hint="按执行次数加权" />
        <KpiCard label="超时次数" value={`${summary.timeouts}`} hint="近 12 周累计" />
        <KpiCard
          label="最新一周"
          value={`${formatPercent(summary.latestExecution)} / ${formatPercent(summary.latestTimeout)}`}
          hint="执行率 / 超时率"
        />
      </section>

      <section className="panel-card" data-testid="card-template-table">
        <div className="card-head">
          <h2 className="card-title">按模板执行情况</h2>
          <span className="card-note">执行率 / 超时率 / 跳过率 / 平均耗时 + 近 12 周迷你趋势线</span>
        </div>
        <TemplateTable rows={data.templates} />
      </section>

      <div className="panel-grid">
        <section className="panel-card" data-testid="card-timeout-steps">
          <div className="card-head">
            <h2 className="card-title">超时最多的 5 个步骤</h2>
            <span className="card-note">点击条形跳转 SOP 监控（/sop/monitor，带模板与步骤筛选）</span>
          </div>
          <TimeoutStepsChart steps={data.topTimeoutSteps} onSelect={onDrillDown} />
        </section>

        <section className="panel-card" data-testid="card-role-execution">
          <div className="card-head">
            <h2 className="card-title">按岗位的执行率</h2>
            <span className="card-note">横轴 0–100%，右侧为执行率标签</span>
          </div>
          <RoleExecutionChart roles={data.roles} />
        </section>
      </div>

      <section className="panel-card" data-testid="card-weekly-trend">
        <div className="card-head">
          <h2 className="card-title">近 12 周执行率与超时率</h2>
          <span className="card-note">图例与线尾标签同时标注</span>
        </div>
        <WeeklyTrendChart weekly={data.weekly} />
      </section>
    </div>
  );
}
