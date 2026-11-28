# -*- coding: utf-8 -*-
# 用 Playwright Chromium 对面板三个状态截图，并把真实 DOM 里的图表数值标签抓出来落成
# docs/checks/chart-labels.json —— AC1「四个图表均可见且带数值标签」由此可复核。
# 前置：npm run build && npx vite preview --port 4173（另起终端）。
# 用法：python scripts/shots.py  [BASE_URL]
import json
import pathlib
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173'
ROOT = pathlib.Path(__file__).resolve().parents[1]
SHOTS = ROOT / 'docs' / 'shots'
CHECKS = ROOT / 'docs' / 'checks'
SHOTS.mkdir(parents=True, exist_ok=True)
CHECKS.mkdir(parents=True, exist_ok=True)

VIEWPORT = {'width': 1280, 'height': 1100}
evidence = {'baseUrl': BASE, 'viewport': VIEWPORT, 'states': []}


def labels(page, selector):
    return [t.strip() for t in page.eval_on_selector_all(selector, 'ns => ns.map(n => n.textContent)') if t and t.strip()]


with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # 1) 正常数据态
    page = browser.new_page(viewport=VIEWPORT, device_scale_factor=2)
    errors = []
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(BASE + '/dashboard/sop', wait_until='networkidle')
    page.wait_for_selector('[data-testid="chart-timeout-steps"]', timeout=20000)
    page.wait_for_selector('[data-testid="chart-role-execution"]', timeout=20000)
    page.wait_for_selector('[data-testid="chart-weekly-trend"]', timeout=20000)
    page.screenshot(path=str(SHOTS / 'ac1-panel-normal.png'), full_page=True)
    normal = {
        'state': 'normal',
        'screenshot': 'docs/shots/ac1-panel-normal.png',
        'charts': {
            'table_rows': len(page.query_selector_all('[data-testid="table-template"] tbody tr')),
            'table_exec_labels': labels(page, '[data-testid^="cell-exec-"]'),
            'table_timeout_labels': labels(page, '[data-testid^="cell-timeout-"]'),
            'table_skip_labels': labels(page, '[data-testid^="cell-skip-"]'),
            'table_avg_labels': labels(page, '[data-testid^="cell-avg-"]'),
            'sparklines': len(page.query_selector_all('.sparkline')),
            'timeout_bars': len(page.query_selector_all('[data-testid="chart-timeout-steps"] [data-label-kind="timeout-count"]')),
            'timeout_bar_labels': labels(page, '[data-testid="chart-timeout-steps"] [data-label-kind="timeout-count"]'),
            'legend_items': labels(page, '[data-testid="weekly-trend-legend"] .legend-label'),
            'legend_values': labels(page, '[data-testid="weekly-trend-legend"] .legend-value'),
            'line_end_labels': labels(page, '[data-testid^="line-end-label-"]'),
            'role_bars': len(page.query_selector_all('[data-testid="chart-role-execution"] [data-label-kind="role-rate"]')),
            'role_labels': labels(page, '[data-testid="chart-role-execution"] [data-label-kind="role-rate"]'),
        },
        'console_errors': errors,
    }
    evidence['states'].append(normal)

    # 2) 下钻：点击第一条步骤条形
    page2 = browser.new_page(viewport=VIEWPORT, device_scale_factor=2)
    page2.goto(BASE + '/dashboard/sop', wait_until='networkidle')
    page2.wait_for_selector('[data-testid="timeout-step-step-approve-room"]', timeout=20000)
    row = page2.query_selector('[data-testid="timeout-step-step-approve-room"]')
    box = row.bounding_box()
    page2.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    page2.wait_for_selector('[data-testid="sop-monitor-page"]', timeout=20000)
    page2.wait_for_timeout(300)
    page2.screenshot(path=str(SHOTS / 'ac2-drilldown-monitor.png'), full_page=True)
    evidence['states'].append({
        'state': 'drilldown',
        'screenshot': 'docs/shots/ac2-drilldown-monitor.png',
        'clicked_step': 'step-approve-room',
        'url': page2.url,
        'monitor_template': page2.inner_text('[data-testid="monitor-template"]'),
        'monitor_step': page2.inner_text('[data-testid="monitor-step"]'),
        'filters': page2.inner_text('[data-testid="monitor-filters"]'),
    })

    # 3) 空数据态
    page3 = browser.new_page(viewport=VIEWPORT, device_scale_factor=2)
    page3.goto(BASE + '/dashboard/sop?state=empty', wait_until='networkidle')
    page3.wait_for_selector('[data-testid="sop-dashboard-empty"]', timeout=20000)
    page3.screenshot(path=str(SHOTS / 'ac3-panel-empty.png'), full_page=True)
    evidence['states'].append({
        'state': 'empty',
        'screenshot': 'docs/shots/ac3-panel-empty.png',
        'empty_nodes': len(page3.query_selector_all('[data-testid="sop-dashboard-empty"]')),
        'svg_count': len(page3.query_selector_all('svg')),
        'banner': page3.inner_text('[data-testid="empty-banner"]'),
        'empty_texts': labels(page3, '[data-testid^="empty-chart-"]'),
    })

    browser.close()

(CHECKS / 'chart-labels.json').write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

lines = []
for state in evidence['states']:
    lines.append('== ' + state['state'] + ' == ' + state.get('screenshot', ''))
    for key, value in state.items():
        if key in ('state', 'screenshot'):
            continue
        if isinstance(value, list):
            lines.append('  ' + key + ': ' + str(len(value)) + ' -> ' + json.dumps(value, ensure_ascii=False))
        elif isinstance(value, dict):
            for sub_key, sub_value in value.items():
                lines.append('  ' + key + '.' + sub_key + ': ' + json.dumps(sub_value, ensure_ascii=False))
        else:
            lines.append('  ' + key + ': ' + str(value))
(CHECKS / 'screenshots.log').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('\n'.join(lines))
