import { Navigate, Route, Routes } from 'react-router-dom';
import { SopDashboardPage } from './pages/SopDashboardPage';
import { SopMonitorPage } from './pages/SopMonitorPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard/sop" replace />} />
      <Route path="/dashboard/sop" element={<SopDashboardPage />} />
      <Route path="/sop/monitor" element={<SopMonitorPage />} />
      <Route path="*" element={<Navigate to="/dashboard/sop" replace />} />
    </Routes>
  );
}
