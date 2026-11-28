# AC 逐条证据表（订单 1870）

验收标准逐字原文取自 `delivery/work/1870/REQUIREMENT.md`（平台 `acceptance_criteria` 原样落盘），未改写。

## AC1　面板截图中四个图表均可见且带数值标签

| 项 | 内容 |
| --- | --- |
| 怎么验 | 构建后打开 `/dashboard/sop`，整页截图；同时从真实 DOM 抓取所有数值标签落 JSON |
| 验到了什么 | 四个图表容器同时存在：`card-template-table`、`chart-timeout-steps`、`chart-weekly-trend`、`chart-role-execution`；模板表格 5 行 × 4 列指标全部带数值；超时步骤 5 条条形每条右侧带「N 次（占比）」；双折线图例 2 条 + 线尾标签 2 条；岗位条形 5 条每条带百分比 |
| 证据文件 | `docs/shots/ac1-panel-normal.png`、`docs/checks/chart-labels.json`、`docs/checks/screenshots.log` |
| 单测覆盖 | `tests/panel.test.tsx`（10 个用例，逐图表断言标签文本与条数） |

抓到的标签原文：

```
table_exec_labels      96.4% 91.7% 84.9% 78.3% 88.6%
table_timeout_labels   3.6% 8.3% 15.1% 21.7% 11.4%
table_skip_labels      1.2% 2.8% 5.4% 8.9% 3.1%
table_avg_labels       18.5 分钟 34.2 分钟 62.8 分钟 44.6 分钟 51.3 分钟
sparklines             5 条（每条 12 个点）
timeout_bar_labels     41 次（30.1%） 36 次（26.5%） 28 次（20.6%） 19 次（14.0%） 12 次（8.8%）
legend_items           执行率 / 超时率
legend_values          91.8% / 8.2%
line_end_labels        执行率 91.8% / 超时率 8.2%
role_labels            97.2% 94.5% 91.3% 79.6% 83.8%
console_errors         0
```

## AC2　点击步骤条形跳转的 URL 带模板与步骤参数（单元测试）

| 项 | 内容 |
| --- | --- |
| 怎么验 | `npm test` 跑 `tests/drilldown.test.tsx`；点击第一条步骤条形后断言路由地址 |
| 验到了什么 | `/sop/monitor?template=tpl-lead-04&step=step-clue-verify`；五条步骤逐条断言参数不串行；Enter 键路径同样成立；监控页回显两个筛选 |
| 证据文件 | `docs/checks/vitest-results.json`、`docs/shots/ac2-drilldown-monitor.png`、`docs/checks/screenshots.log` |
| 单测覆盖 | `tests/drilldown.test.tsx`（7 个用例） |

实测 URL（Playwright 点击真实构建产物后取 `page.url`）：

```
http://localhost:4173/sop/monitor?template=tpl-event-03&step=step-approve-room
monitor_template  tpl-event-03
monitor_step      step-approve-room
```

## AC3　空数据时显示空态而不是空白图表（截图）

| 项 | 内容 |
| --- | --- |
| 怎么验 | 打开 `/dashboard/sop?state=empty`，整页截图；DOM 断言空态节点存在且 `svg` 数量为 0 |
| 验到了什么 | 顶部横幅「近 12 周暂无 SOP 执行数据」+ 四个图表位置各自的空态文案：暂无模板统计数据 / 暂无超时步骤，无条形可绘制 / 暂无岗位执行记录 / 暂无周度趋势数据；`svg_count = 0`，证明不是把数据清空后的空白画布 |
| 证据文件 | `docs/shots/ac3-panel-empty.png`、`docs/checks/chart-labels.json` |
| 单测覆盖 | `tests/panel.test.tsx` 的空态 4 个用例 |

## 需求原文其余项的落点

| 本单范围原文 | 落点 |
| --- | --- |
| 按模板的表格（执行率、超时率、跳过率、平均耗时，并带近 12 周迷你趋势线） | `TemplateTable.tsx` + `Sparkline.tsx` |
| 超时最多的 5 个步骤条形图，点击跳转 SOP 监控页（/sop/monitor）并带上模板与步骤筛选 | `TimeoutStepsChart.tsx` + `buildMonitorPath()` |
| 12 周执行率与超时率双折线（图例与线尾标签同时标注） | `WeeklyTrendChart.tsx` |
| 按岗位的执行率条形图 | `RoleExecutionChart.tsx` |
| 接口先用 mock | `mockData.ts`（`fetchSopDashboard`，README 写明对接点） |
| TDesign 工作台前端 | 表格用 `tdesign-react` 的 `Table`，构建引入 `tdesign-react/es/style/index.css` |
| 不得引入向境外发送数据的第三方 SDK | 四个图表全部手写 SVG，无任何图表库；无网络请求 |
