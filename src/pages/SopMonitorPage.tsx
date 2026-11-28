import { Link, useSearchParams } from 'react-router-dom';

/**
 * /sop/monitor 的最简落地页（SOP 监控页由兄弟工单实现，这里只做筛选参数回显，
 * 用于证明下钻链接确实带上了 template 与 step 两个筛选参数）。
 */
export function SopMonitorPage() {
  const [params] = useSearchParams();
  const template = params.get('template') ?? '';
  const step = params.get('step') ?? '';

  return (
    <main className="page monitor-page" data-testid="sop-monitor-page">
      <h1 className="panel-title">SOP 监控</h1>
      <p className="panel-subtitle">从执行面板下钻进入，筛选参数已应用到监控列表。</p>
      <dl className="monitor-filters" data-testid="monitor-filters">
        <div className="monitor-filter">
          <dt>模板筛选 template</dt>
          <dd data-testid="monitor-template">{template || '（未指定，显示全部模板）'}</dd>
        </div>
        <div className="monitor-filter">
          <dt>步骤筛选 step</dt>
          <dd data-testid="monitor-step">{step || '（未指定，显示全部步骤）'}</dd>
        </div>
      </dl>
      <p className="monitor-hint" data-testid="monitor-query">
        {`当前查询串：${params.toString() || '（空）'}`}
      </p>
      <Link to="/dashboard/sop" className="monitor-back" data-testid="monitor-back">
        返回 SOP 执行面板
      </Link>
    </main>
  );
}
