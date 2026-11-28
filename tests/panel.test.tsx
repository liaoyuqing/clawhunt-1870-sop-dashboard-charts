import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { SopDashboardPanel } from '../src/features/sop-dashboard/SopDashboardPanel';
import { EMPTY_DATA, NORMAL_DATA } from '../src/features/sop-dashboard/mockData';
import { isPanelEmpty } from '../src/features/sop-dashboard/types';

describe('四个图表与数值标签（AC1 DOM 层）', () => {
  it('四个图表的容器都渲染出来（表格 / 超时步骤 / 周趋势 / 岗位）', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    expect(screen.getByTestId('card-template-table')).toBeInTheDocument();
    expect(screen.getByTestId('chart-timeout-steps')).toBeInTheDocument();
    expect(screen.getByTestId('chart-weekly-trend')).toBeInTheDocument();
    expect(screen.getByTestId('chart-role-execution')).toBeInTheDocument();
  });

  it('模板表格四列指标都带数值文本，且每行都有迷你趋势线', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    for (const row of NORMAL_DATA.templates) {
      expect(screen.getByTestId(`cell-exec-${row.templateId}`).textContent).toBe(`${row.executionRate.toFixed(1)}%`);
      expect(screen.getByTestId(`cell-timeout-${row.templateId}`).textContent).toBe(`${row.timeoutRate.toFixed(1)}%`);
      expect(screen.getByTestId(`cell-skip-${row.templateId}`).textContent).toBe(`${row.skipRate.toFixed(1)}%`);
      expect(screen.getByTestId(`cell-avg-${row.templateId}`).textContent).toBe(`${row.avgMinutes.toFixed(1)} 分钟`);
      const spark = screen.getByTestId(`spark-${row.templateId}`);
      expect(spark.getAttribute('data-points')).toBe('12');
      expect(spark.querySelectorAll('polyline').length).toBe(1);
    }
  });

  it('超时步骤条形每条右侧都有「N 次」数值标签，共 5 条', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    const chart = screen.getByTestId('chart-timeout-steps');
    const labels = chart.querySelectorAll('[data-label-kind="timeout-count"]');
    expect(labels.length).toBe(5);
    const texts = Array.from(labels).map((node) => (node.textContent ?? '').trim());
    // 每条标签 = 「N 次（占比）」，次数与数据源逐条对齐
    expect(texts.map((text) => text.split('（')[0])).toEqual(['41 次', '36 次', '28 次', '19 次', '12 次']);
    expect(texts.every((text) => /^\d+ 次（\d+\.\d%）$/.test(text))).toBe(true);
    const values = Array.from(labels).map((node) => Number(node.getAttribute('data-value')));
    expect(values).toEqual(NORMAL_DATA.topTimeoutSteps.map((step) => step.timeoutCount));
  });

  it('周趋势双折线：图例两条 + 线尾标签两条，数值与末周一致', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    const legendItems = screen.getByTestId('weekly-trend-legend').querySelectorAll('li');
    expect(legendItems.length).toBe(2);
    const last = NORMAL_DATA.weekly[NORMAL_DATA.weekly.length - 1];
    expect(screen.getByTestId('legend-value-executionRate').textContent).toBe(`${last.executionRate.toFixed(1)}%`);
    expect(screen.getByTestId('legend-value-timeoutRate').textContent).toBe(`${last.timeoutRate.toFixed(1)}%`);
    const endExec = screen.getByTestId('line-end-label-executionRate');
    const endTimeout = screen.getByTestId('line-end-label-timeoutRate');
    expect(endExec.textContent).toBe(`执行率 ${last.executionRate.toFixed(1)}%`);
    expect(endTimeout.textContent).toBe(`超时率 ${last.timeoutRate.toFixed(1)}%`);
    expect(screen.getByTestId('series-executionRate').querySelectorAll('path').length).toBe(1);
    expect(screen.getByTestId('series-timeoutRate').querySelectorAll('path').length).toBe(1);
  });

  it('岗位条形图每个岗位都有执行率数值标签', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    const chart = screen.getByTestId('chart-role-execution');
    expect(chart.getAttribute('data-role-count')).toBe(String(NORMAL_DATA.roles.length));
    const labels = chart.querySelectorAll('[data-label-kind="role-rate"]');
    expect(labels.length).toBe(NORMAL_DATA.roles.length);
    NORMAL_DATA.roles.forEach((role, index) => {
      expect((labels[index].textContent ?? '').trim()).toBe(`${role.executionRate.toFixed(1)}%`);
    });
  });

  it('KPI 汇总条四项都带数值', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    const kpi = screen.getByTestId('kpi-row');
    expect(within(kpi).getAllByText(/%/).length).toBeGreaterThanOrEqual(2);
    // 期望值由数据现算，不手写常数
    const totalRuns = NORMAL_DATA.templates.reduce((sum, row) => sum + row.runCount, 0);
    const totalTimeouts = NORMAL_DATA.templates.reduce(
      (sum, row) => sum + Math.round((row.timeoutRate / 100) * row.runCount),
      0,
    );
    expect(kpi.textContent).toContain(String(totalRuns));
    expect(kpi.textContent).toContain(String(totalTimeouts));
  });
});

describe('空数据空态（AC3 DOM 层）', () => {
  it('空数据判定成立，面板切到空态而不是空白画布', () => {
    expect(isPanelEmpty(EMPTY_DATA)).toBe(true);
    render(<SopDashboardPanel data={EMPTY_DATA} onDrillDown={() => {}} />);
    expect(screen.getByTestId('sop-dashboard-empty')).toBeInTheDocument();
    expect(screen.queryByTestId('chart-timeout-steps')).toBeNull();
    expect(screen.queryByTestId('chart-weekly-trend')).toBeNull();
    expect(screen.queryByTestId('chart-role-execution')).toBeNull();
  });

  it('四个图表位置各自给出明确空态文案', () => {
    render(<SopDashboardPanel data={EMPTY_DATA} onDrillDown={() => {}} />);
    expect(screen.getByTestId('empty-chart-table').textContent).toBe('暂无模板统计数据');
    expect(screen.getByTestId('empty-chart-timeout-steps').textContent).toBe('暂无超时步骤，无条形可绘制');
    expect(screen.getByTestId('empty-chart-role-execution').textContent).toBe('暂无岗位执行记录');
    expect(screen.getByTestId('empty-chart-weekly-trend').textContent).toBe('暂无周度趋势数据');
    expect(screen.getByTestId('empty-banner')).toBeInTheDocument();
  });

  it('空态无任何 svg 图表残留（证明不是把数据清空后的空白图表）', () => {
    const { container } = render(<SopDashboardPanel data={EMPTY_DATA} onDrillDown={() => {}} />);
    expect(container.querySelectorAll('svg').length).toBe(0);
  });

  it('正常数据时不会出现空态节点', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    expect(screen.queryByTestId('sop-dashboard-empty')).toBeNull();
  });
});
