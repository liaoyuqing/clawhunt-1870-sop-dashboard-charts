import { Table } from 'tdesign-react';
import { Sparkline } from './Sparkline';
import type { TemplateRow } from './types';
import { formatMinutes, formatPercent } from './types';

interface TemplateTableProps {
  rows: TemplateRow[];
}

function rateTone(value: number, invert = false): string {
  const good = invert ? value <= 10 : value >= 90;
  const warn = invert ? value <= 20 : value >= 80;
  if (good) return 'rate rate--good';
  if (warn) return 'rate rate--warn';
  return 'rate rate--bad';
}

/**
 * 按模板的表格：执行率 / 超时率 / 跳过率 / 平均耗时 四列指标 + 近 12 周迷你趋势线。
 * 表格与迷你趋势线都是确定性 DOM，数值标签直接写在单元格里，截图可见。
 */
export function TemplateTable({ rows }: TemplateTableProps) {
  const columns = [
    {
      colKey: 'templateName',
      title: 'SOP 模板',
      width: 220,
      cell: ({ row }: { row: TemplateRow }) => (
        <div className="template-cell">
          <span className="template-name">{row.templateName}</span>
          <span className="template-scope">{row.scope}</span>
        </div>
      ),
    },
    {
      colKey: 'executionRate',
      title: '执行率',
      width: 96,
      cell: ({ row }: { row: TemplateRow }) => (
        <span className={rateTone(row.executionRate)} data-testid={`cell-exec-${row.templateId}`}>
          {formatPercent(row.executionRate)}
        </span>
      ),
    },
    {
      colKey: 'timeoutRate',
      title: '超时率',
      width: 96,
      cell: ({ row }: { row: TemplateRow }) => (
        <span className={rateTone(row.timeoutRate, true)} data-testid={`cell-timeout-${row.templateId}`}>
          {formatPercent(row.timeoutRate)}
        </span>
      ),
    },
    {
      colKey: 'skipRate',
      title: '跳过率',
      width: 96,
      cell: ({ row }: { row: TemplateRow }) => (
        <span className={rateTone(row.skipRate, true)} data-testid={`cell-skip-${row.templateId}`}>
          {formatPercent(row.skipRate)}
        </span>
      ),
    },
    {
      colKey: 'avgMinutes',
      title: '平均耗时',
      width: 120,
      cell: ({ row }: { row: TemplateRow }) => (
        <span data-testid={`cell-avg-${row.templateId}`}>{formatMinutes(row.avgMinutes)}</span>
      ),
    },
    {
      colKey: 'weeklyExecution',
      title: '近 12 周趋势',
      width: 150,
      cell: ({ row }: { row: TemplateRow }) => (
        <div className="sparkline-cell" data-testid={`cell-spark-${row.templateId}`}>
          <Sparkline values={row.weeklyExecution} testId={`spark-${row.templateId}`} />
          <span className="sparkline-latest">{formatPercent(row.weeklyExecution[row.weeklyExecution.length - 1])}</span>
        </div>
      ),
    },
    {
      colKey: 'runCount',
      title: '执行次数',
      width: 104,
      cell: ({ row }: { row: TemplateRow }) => <span data-testid={`cell-runs-${row.templateId}`}>{`${row.runCount} 次`}</span>,
    },
  ];

  return (
    <div className="sop-table" data-testid="table-template">
      <Table
        rowKey="templateId"
        data={rows}
        columns={columns}
        size="small"
        stripe
        bordered
        tableLayout="fixed"
        empty={<span data-testid="table-empty">近 12 周无模板执行记录</span>}
      />
    </div>
  );
}
