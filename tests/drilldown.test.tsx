import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SopDashboardPanel } from '../src/features/sop-dashboard/SopDashboardPanel';
import { NORMAL_DATA } from '../src/features/sop-dashboard/mockData';
import { TimeoutStepsChart } from '../src/features/sop-dashboard/TimeoutStepsChart';
import { buildMonitorPath } from '../src/features/sop-dashboard/types';
import { SopDashboardPage } from '../src/pages/SopDashboardPage';
import { SopMonitorPage } from '../src/pages/SopMonitorPage';

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location-probe">{`${location.pathname}${location.search}`}</div>;
}

function renderDrilldownApp(initial = '/dashboard/sop') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <LocationProbe />
      <Routes>
        <Route path="/dashboard/sop" element={<SopDashboardPage />} />
        <Route path="/sop/monitor" element={<SopMonitorPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('步骤条形下钻 URL（AC2）', () => {
  it('buildMonitorPath 同时带 template 与 step 两个参数', () => {
    const path = buildMonitorPath(NORMAL_DATA.topTimeoutSteps[0]);
    expect(path.startsWith('/sop/monitor?')).toBe(true);
    const query = new URLSearchParams(path.split('?')[1]);
    expect(query.get('template')).toBe('tpl-event-03');
    expect(query.get('step')).toBe('step-approve-room');
  });

  it('五条步骤条形逐条都能算出带模板与步骤的地址（参数不串行）', () => {
    const paths = NORMAL_DATA.topTimeoutSteps.map((step) => buildMonitorPath(step));
    expect(new Set(paths).size).toBe(paths.length);
    for (const step of NORMAL_DATA.topTimeoutSteps) {
      const query = new URLSearchParams(buildMonitorPath(step).split('?')[1]);
      expect(query.get('template')).toBe(step.templateId);
      expect(query.get('step')).toBe(step.stepId);
    }
  });

  it('面板里的步骤条目标注了模板与步骤两个 id，且 role=button 可键盘触发', () => {
    render(<SopDashboardPanel data={NORMAL_DATA} onDrillDown={() => {}} />);
    const row = screen.getByTestId('timeout-step-step-approve-room');
    expect(row.getAttribute('data-template-id')).toBe('tpl-event-03');
    expect(row.getAttribute('data-step-id')).toBe('step-approve-room');
    expect(row.getAttribute('role')).toBe('button');
    expect(row.getAttribute('tabindex')).toBe('0');
  });

  it('点击条形后真实路由跳到 /sop/monitor，地址栏带模板与步骤，监控页回显两个筛选', async () => {
    const user = userEvent.setup();
    renderDrilldownApp();
    const row = await screen.findByTestId('timeout-step-step-clue-verify');
    expect(screen.getByTestId('location-probe').textContent).toBe('/dashboard/sop');
    await user.click(row);
    expect(screen.getByTestId('location-probe').textContent).toBe(
      '/sop/monitor?template=tpl-lead-04&step=step-clue-verify',
    );
    expect(screen.getByTestId('sop-monitor-page')).toBeInTheDocument();
    expect(screen.getByTestId('monitor-template').textContent).toBe('tpl-lead-04');
    expect(screen.getByTestId('monitor-step').textContent).toBe('step-clue-verify');
  });

  it('键盘 Enter 同样触发下钻（无障碍等效路径）', async () => {
    const user = userEvent.setup();
    renderDrilldownApp();
    const row = await screen.findByTestId('timeout-step-step-approve-room');
    row.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByTestId('location-probe').textContent).toBe(
      '/sop/monitor?template=tpl-event-03&step=step-approve-room',
    );
  });

  it('监控页直接带参数进入时回显模板与步骤（下钻链接可分享）', () => {
    renderDrilldownApp('/sop/monitor?template=tpl-space-02&step=step-inspect-report');
    expect(screen.getByTestId('monitor-template').textContent).toBe('tpl-space-02');
    expect(screen.getByTestId('monitor-step').textContent).toBe('step-inspect-report');
  });

  it('条形点击回调把完整 step 传给上层（模板名与超时次数可用于下钻上下文）', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TimeoutStepsChart steps={NORMAL_DATA.topTimeoutSteps} onSelect={onSelect} />);
    const chart = screen.getByTestId('chart-timeout-steps');
    await user.click(within(chart).getByTestId('timeout-step-step-inspect-report'));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({
      stepId: 'step-inspect-report',
      templateId: 'tpl-space-02',
      timeoutCount: 28,
    });
  });
});
