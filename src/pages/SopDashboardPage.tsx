import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loading } from 'tdesign-react';
import { SopDashboardPanel } from '../features/sop-dashboard/SopDashboardPanel';
import { fetchSopDashboard } from '../features/sop-dashboard/mockData';
import type { PanelState, SopDashboardData, TimeoutStep } from '../features/sop-dashboard/types';
import { buildMonitorPath } from '../features/sop-dashboard/types';

function parseState(raw: string | null): PanelState {
  return raw === 'empty' ? 'empty' : 'normal';
}

export function SopDashboardPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const state = parseState(params.get('state'));
  const [data, setData] = useState<SopDashboardData | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    fetchSopDashboard(state).then((payload) => {
      if (active) setData(payload);
    });
    return () => {
      active = false;
    };
  }, [state]);

  const handleDrillDown = (step: TimeoutStep) => {
    navigate(buildMonitorPath(step));
  };

  if (!data) {
    return (
      <div className="panel-loading" data-testid="panel-loading">
        <Loading loading text="正在加载 SOP 执行面板数据…" />
      </div>
    );
  }

  return (
    <main className="page">
      <nav className="state-switch" aria-label="面板状态切换">
        <span className="state-switch__label">演示状态：</span>
        <button
          type="button"
          className={state === 'normal' ? 'state-switch__btn is-active' : 'state-switch__btn'}
          onClick={() => navigate('/dashboard/sop?state=normal')}
          data-testid="switch-normal"
        >
          正常数据
        </button>
        <button
          type="button"
          className={state === 'empty' ? 'state-switch__btn is-active' : 'state-switch__btn'}
          onClick={() => navigate('/dashboard/sop?state=empty')}
          data-testid="switch-empty"
        >
          空数据
        </button>
      </nav>
      <SopDashboardPanel data={data} onDrillDown={handleDrillDown} />
    </main>
  );
}
