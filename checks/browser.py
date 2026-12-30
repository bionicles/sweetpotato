"""Optional local verification using Chromium and Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright

Path('.build').mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width in (1380, 390):
        page = browser.new_page(viewport=dict(width=width, height=940), offline=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_content(Path('docs/index.html').read_text())
        assert not errors, errors
        assert page.locator('#terrain polygon').count() == 525
        assert page.locator('#trajectory polyline').count() == 4
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.screenshot(path=f'.build/atlas-{width}.png', full_page=True)
        assert page.locator('#results button').count() == 5
        assert '+4.6%' in page.inner_text('#selectedRule')
        assert '50%' in page.inner_text('#weightGrid')
        page.click('#allrules')
        assert page.locator('#results button').count() == 12
        page.click('[data-policy="lottery-2"]')
        assert '+10.2%' in page.inner_text('#selectedRule')
        for scenario in ['stable-0.45', 'shift-0.45', 'stable-1.10', 'shift-1.10']:
            page.select_option('#compareCell', scenario)
            for cycle in ['1', '12', '13', '24']:
                page.select_option('#compareCycle', cycle)
                assert 'NaN' not in page.inner_text('#selection')
        page.click('[data-policy="spread"]')
        assert 'Pareto spread' in page.inner_text('#selectedRule')
        page.click('#mixes')
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.click('#second')
        assert page.locator('#trajectory polyline').count() == 2
        for field in ('exceed', 'diversity', 'brier', 'value'):
            page.select_option('#metric', field)
            for i in range(4):
                page.select_option('#cell', str(i))
                assert 'NaN' not in page.locator('#trajectory').inner_html()
        page.locator('#pos').fill('13')
        assert page.inner_text('#cycle') == '13'
        page.mouse.move(0, 0)
        page.locator('#year').fill('2025')
        page.locator('#month').fill('9')
        assert '24.9 mm' in page.inner_text('#climate')
        page.locator('#angle').fill('42')
        page.click("#flat")
        assert page.locator("#terrain polygon").count() == 350
        page.click("#flat")
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        assert not errors, errors
    browser.close()
