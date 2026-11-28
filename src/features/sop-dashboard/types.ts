export interface WeeklyPoint {
  week: string;
  executionRate: number;
  timeoutRate: number;
}

export interface TemplateRow {
  templateId: string;
  templateName: string;
  scope: string;
  executionRate: number;
  timeoutRate: number;
  skipRate: number;
  avgMinutes: number;
  runCount: number;
  weeklyExecution: number[];
}

export interface TimeoutStep {
  stepId: string;
  stepName: string;
  templateId: string;
  templateName: string;
  timeoutCount: number;
}

export interface RoleRow {
  role: string;
  executionRate: number;
  runCount: number;
}

export interface SopDashboardData {
  generatedAt: string;
  windowWeeks: number;
  templates: TemplateRow[];
  topTimeoutSteps: TimeoutStep[];
  weekly: WeeklyPoint[];
  roles: RoleRow[];
}

export type PanelState = 'normal' | 'empty';

export function isPanelEmpty(data: SopDashboardData): boolean {
  return (
    data.templates.length === 0 &&
    data.topTimeoutSteps.length === 0 &&
    data.weekly.length === 0 &&
    data.roles.length === 0
  );
}

export const MONITOR_PATH = '/sop/monitor';

/** 步骤条形下钻：跳 SOP 监控页时必须带模板与步骤两个筛选参数。 */
export function buildMonitorPath(step: TimeoutStep): string {
  const params = new URLSearchParams();
  params.set('template', step.templateId);
  params.set('step', step.stepId);
  return `${MONITOR_PATH}?${params.toString()}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatMinutes(value: number): string {
  return `${value.toFixed(1)} 分钟`;
}
