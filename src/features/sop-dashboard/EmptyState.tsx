interface EmptyStateProps {
  windowWeeks: number;
  generatedAt: string;
}

/**
 * 空数据态：四个图表位置一律换成明确的空态文案，不渲染空白画布。
 * 每个空态都带 data-testid，供单测与截图复核。
 */
export function EmptyState({ windowWeeks, generatedAt }: EmptyStateProps) {
  return (
    <div className="sop-panel sop-panel--empty" data-testid="sop-dashboard-empty" data-state="empty">
      <header className="panel-header">
        <div>
          <h1 className="panel-title">SOP 执行面板</h1>
          <p className="panel-subtitle">
            {`统计窗口：近 ${windowWeeks} 周 · 数据生成于 ${generatedAt.slice(0, 16).replace('T', ' ')} · 数据来源：本地 mock`}
          </p>
        </div>
        <span className="panel-badge">近 {windowWeeks} 周无数据</span>
      </header>

      <div className="empty-banner" role="status" data-testid="empty-banner">
        <strong className="empty-banner__title">近 {windowWeeks} 周暂无 SOP 执行数据</strong>
        <p className="empty-banner__hint">
          该时间窗口内没有任何模板被执行，四个图表均无可绘制的数据点。可切换到「正常数据」查看示例，或调整统计窗口后重试。
        </p>
      </div>

      <div className="empty-grid">
        <section className="panel-card panel-card--empty" data-testid="empty-card-template-table">
          <h2 className="card-title">按模板执行情况</h2>
          <p className="chart-empty" data-testid="empty-chart-table">
            暂无模板统计数据
          </p>
        </section>
        <section className="panel-card panel-card--empty" data-testid="empty-card-timeout-steps">
          <h2 className="card-title">超时最多的 5 个步骤</h2>
          <p className="chart-empty" data-testid="empty-chart-timeout-steps">
            暂无超时步骤，无条形可绘制
          </p>
        </section>
        <section className="panel-card panel-card--empty" data-testid="empty-card-role-execution">
          <h2 className="card-title">按岗位的执行率</h2>
          <p className="chart-empty" data-testid="empty-chart-role-execution">
            暂无岗位执行记录
          </p>
        </section>
        <section className="panel-card panel-card--empty" data-testid="empty-card-weekly-trend">
          <h2 className="card-title">近 12 周执行率与超时率</h2>
          <p className="chart-empty" data-testid="empty-chart-weekly-trend">
            暂无周度趋势数据
          </p>
        </section>
      </div>
    </div>
  );
}
