# 验证命令与原始输出（订单 1870）

以下所有命令都在本仓库根目录执行，日期 2026-11-28，Node.js 26.13.1 / npm 11.20.0。

## 1. 依赖安装

```bash
npm install
# added 206 packages in 1m
```

## 2. 类型检查

```bash
npx tsc --noEmit
# 退出码 0，无输出
```

原始输出：`docs/checks/tsc.log`（内容 `tsc_exit=0`）。

## 3. 单元测试

```bash
npm test        # = vitest run
```

```
 ✓ tests/panel.test.tsx (10 tests)
 ✓ tests/drilldown.test.tsx (7 tests)

 Test Files  2 passed (2)
      Tests  17 passed (17)
```

原始输出：`docs/checks/npm-test.log`；机器可读报告 `docs/checks/vitest-results.json`
（`numTotalTests=17`、`numPassedTests=17`、`numFailedTests=0`）。

## 4. 生产构建

```bash
npx vite build
# 退出码 0
# dist/index.html     0.40 kB | gzip 0.32 kB
# dist/assets/*.css 178.45 kB | gzip 19.61 kB
# dist/assets/*.js  675.89 kB | gzip 206.98 kB
# ✓ built in 28.18s
```

原始输出：`docs/checks/build.log`。

## 5. 截图与 DOM 标签抓取（可选，重建证据时才需要）

```bash
npx vite preview --port 4173     # 另起终端
python scripts/shots.py http://localhost:4173
```

需要 Python 3.11+ 与 Python 版 Playwright；查看已提交的三张截图不需要这一步。
产出 `docs/shots/` 三张 PNG 与 `docs/checks/chart-labels.json`、`docs/checks/screenshots.log`。
抓到的标签统计：模板表格 5 行 × 4 列指标、迷你趋势线 5 条、超时条形 5 条、图例 2 条 + 线尾标签 2 条、岗位条形 5 条、浏览器 console 错误 0 条。
