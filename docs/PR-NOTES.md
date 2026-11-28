# 交付说明（PR #1）

订单 1870 · SOP 执行面板的图表与步骤下钻。`main` 是功能提交（`481d75c`）与其后的文档提交；本 PR 在 `main` 之上补这份交付说明与验收矩阵，供审核时按条对照。

## 测试命令与原始输出

```bash
npm install
npx tsc --noEmit          # 退出码 0
npm test                  # = vitest run
npx vite build            # 退出码 0
```

```
 ✓ tests/panel.test.tsx (10 tests)
 ✓ tests/drilldown.test.tsx (7 tests)

 Test Files  2 passed (2)
      Tests  17 passed (17)
   Duration  25.37s
```

原始日志（均在 `main` 上）：

| 文件 | 关键行 |
| --- | --- |
| `docs/checks/tsc.log` | `tsc_exit=0` |
| `docs/checks/npm-test.log` | `Tests  17 passed (17)`、`vitest_exit=0` |
| `docs/checks/build.log` | `built in 28.55s`、`dist/assets/*.js 675.82 kB` |
| `docs/checks/vitest-results.json` | `numTotalTests=17`、`numPassedTests=17`、`numFailedTests=0` |
| `docs/CHECKS-RUN.md` | 逐条命令与预期输出汇总 |
| `docs/AC-MATRIX.csv` | AC 序号 / 需求原文 / 产物 / 证据 / 用例数 / 判定 + 实测数字 |

## 验收标准对照

| AC（原文） | 产物 | 证据 | 用例 |
| --- | --- | --- | --- |
| 1. 面板截图中四个图表均可见且带数值标签 | `SopDashboardPanel.tsx` + 四个图表组件 | `docs/shots/ac1-panel-normal.png`、`docs/checks/chart-labels.json` | `tests/panel.test.tsx` 10 条 |
| 2. 点击步骤条形跳转的 URL 带模板与步骤参数（单元测试） | `TimeoutStepsChart.tsx`、`types.ts:buildMonitorPath` | `docs/checks/vitest-results.json`、`docs/shots/ac2-drilldown-monitor.png` | `tests/drilldown.test.tsx` 7 条 |
| 3. 空数据时显示空态而不是空白图表（截图） | `EmptyState.tsx` | `docs/shots/ac3-panel-empty.png`、`docs/checks/chart-labels.json`（`svg_count=0`） | `tests/panel.test.tsx` 空态 4 条 |

实测 URL：`/sop/monitor?template=tpl-lead-04&step=step-clue-verify`。

## 约定

- 数据全部为虚构测试数据；仓库内无任何凭证、机构名或个人姓名。
- 四个图表均为手写 SVG，未引入任何图表库，也未引入会向境外发送数据的组件。
- 面板不需要后端即可验收（mock 先行），真实接口对接点写在 `README.md` 的「对接点」一节。
