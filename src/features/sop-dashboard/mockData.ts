/**
 * 本单接口全部走本地 mock（订单要求「接口先用 mock」）。
 * 对接点：真实接口由 S2-WB 工作台框架提供的 `GET /api/v1/sop/dashboard/overview` 返回同样结构，
 * 切换时只需把 `fetchSopDashboard()` 换成真实 fetch，字段形状不变（见 README「对接点」）。
 * 所有数据均为虚构测试数据，不含任何真实企业或个人信息。
 */
import type { SopDashboardData, PanelState } from './types';

const weeks = [
  'W-11', 'W-10', 'W-09', 'W-08', 'W-07', 'W-06',
  'W-05', 'W-04', 'W-03', 'W-02', 'W-01', 'W-00',
];

function weeklyPair(execution: number[], timeout: number[]) {
  return weeks.map((week, index) => ({
    week,
    executionRate: execution[index],
    timeoutRate: timeout[index],
  }));
}

export const NORMAL_DATA: SopDashboardData = {
  generatedAt: '2026-03-16T09:00:00+08:00',
  windowWeeks: 12,
  templates: [
    {
      templateId: 'tpl-visit-01',
      templateName: '会员到访接待',
      scope: '前台 / 会务',
      executionRate: 96.4,
      timeoutRate: 3.6,
      skipRate: 1.2,
      avgMinutes: 18.5,
      runCount: 482,
      weeklyExecution: [95.1, 95.8, 96.0, 95.4, 96.9, 97.1, 96.6, 96.2, 96.8, 97.0, 96.5, 96.4],
    },
    {
      templateId: 'tpl-space-02',
      templateName: '共享空间巡检',
      scope: '物业 / 巡检',
      executionRate: 91.7,
      timeoutRate: 8.3,
      skipRate: 2.8,
      avgMinutes: 34.2,
      runCount: 361,
      weeklyExecution: [88.2, 89.4, 90.1, 90.8, 91.2, 90.6, 91.9, 92.3, 91.5, 92.0, 91.4, 91.7],
    },
    {
      templateId: 'tpl-event-03',
      templateName: '会员活动筹备',
      scope: '运营 / 活动',
      executionRate: 84.9,
      timeoutRate: 15.1,
      skipRate: 5.4,
      avgMinutes: 62.8,
      runCount: 214,
      weeklyExecution: [80.5, 81.9, 82.6, 83.4, 84.0, 83.1, 84.8, 85.6, 85.2, 84.7, 85.3, 84.9],
    },
    {
      templateId: 'tpl-lead-04',
      templateName: '商机线索跟进',
      scope: '招商 / 销售',
      executionRate: 78.3,
      timeoutRate: 21.7,
      skipRate: 8.9,
      avgMinutes: 44.6,
      runCount: 176,
      weeklyExecution: [72.4, 73.8, 75.1, 76.0, 77.2, 76.5, 77.8, 78.4, 79.1, 78.6, 78.9, 78.3],
    },
    {
      templateId: 'tpl-onboard-05',
      templateName: '新会员入驻办理',
      scope: '会员服务',
      executionRate: 88.6,
      timeoutRate: 11.4,
      skipRate: 3.1,
      avgMinutes: 51.3,
      runCount: 132,
      weeklyExecution: [85.0, 85.9, 86.4, 87.2, 87.8, 88.1, 87.6, 88.4, 89.0, 88.7, 88.9, 88.6],
    },
  ],
  topTimeoutSteps: [
    { stepId: 'step-approve-room', stepName: '场地确认审批', templateId: 'tpl-event-03', templateName: '会员活动筹备', timeoutCount: 41 },
    { stepId: 'step-clue-verify', stepName: '线索真实性核验', templateId: 'tpl-lead-04', templateName: '商机线索跟进', timeoutCount: 36 },
    { stepId: 'step-inspect-report', stepName: '巡检报告回填', templateId: 'tpl-space-02', templateName: '共享空间巡检', timeoutCount: 28 },
    { stepId: 'step-contract-review', stepName: '入会协议复核', templateId: 'tpl-onboard-05', templateName: '新会员入驻办理', timeoutCount: 19 },
    { stepId: 'step-reception-sign', stepName: '到访签到确认', templateId: 'tpl-visit-01', templateName: '会员到访接待', timeoutCount: 12 },
  ],
  weekly: weeklyPair(
    [88.4, 89.1, 89.9, 90.4, 91.2, 90.8, 91.6, 92.1, 91.7, 92.4, 92.0, 91.8],
    [11.6, 10.9, 10.1, 9.6, 8.8, 9.2, 8.4, 7.9, 8.3, 7.6, 8.0, 8.2],
  ),
  roles: [
    { role: '前台接待', executionRate: 97.2, runCount: 512 },
    { role: '会务执行', executionRate: 94.5, runCount: 388 },
    { role: '物业巡检', executionRate: 91.3, runCount: 356 },
    { role: '招商顾问', executionRate: 79.6, runCount: 201 },
    { role: '活动运营', executionRate: 83.8, runCount: 168 },
  ],
};

export const EMPTY_DATA: SopDashboardData = {
  generatedAt: '2026-03-16T09:00:00+08:00',
  windowWeeks: 12,
  templates: [],
  topTimeoutSteps: [],
  weekly: [],
  roles: [],
}

export const STUB_LATENCY_MS = 120;

export async function fetchSopDashboard(state: PanelState = 'normal'): Promise<SopDashboardData> {
  await new Promise((resolve) => setTimeout(resolve, STUB_LATENCY_MS));
  return state === 'empty' ? EMPTY_DATA : NORMAL_DATA;
}
