"""Verify the offline page with Chromium at two viewport widths."""
from pathlib import Path
from playwright.sync_api import sync_playwright

Path('.build').mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width in (1380,390):
        page=browser.new_page(viewport=dict(width=width,height=940),offline=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(Path('docs/research.html').read_text())
        assert not errors,errors
        assert page.locator('#terrain polygon').count()==525
        assert page.locator('#graph polyline').count()==2
        assert page.locator('#rival option').count()==47
        assert page.locator('#rank tbody tr').count()==48
        assert page.locator("#lag tbody tr").count()==6
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.screenshot(path=f'.build/atlas-{width}.png',full_page=True)
        assert 'B leaves $280.50' in page.inner_text('#money'),page.inner_text('#money')
        page.locator('#inputs input').first.fill('0')
        assert '—' in page.inner_text('#ledger')
        page.locator('#inputs input').nth(2).fill('101')
        assert 'Percentages' in page.inner_text('#money')
        page.click('#reset')
        assert 'B leaves $280.50' in page.inner_text('#money')
        for name in ['mode','rival','metric']:
            for key in page.locator('#'+name+' option').evaluate_all('els=>els.map(t=>t.value)'):
                page.select_option('#'+name,key)
                assert 'NaN' not in page.locator('#graph').inner_html()
                assert 'undefined' not in page.inner_text('#selection')
        page.locator('#block').fill('47')
        assert '2351–2400' in page.inner_text('#readout')
        page.locator('#selection summary',has_text='48 rules').click()
        page.click('button[data-choice="tournament"]')
        assert 'contest' in page.inner_text('#other')
        for i,(name,n) in enumerate([('old',21),('short',12)]):
            page.locator('#earlier summary').nth(i).click()
            for key in page.locator('#'+name+'Mode option').evaluate_all('els=>els.map(t=>t.value)'):
                page.select_option('#'+name+'Mode',key)
                assert page.locator('#'+name+'Rows tbody tr').count()==n
                assert 'undefined' not in page.inner_text('#'+name+'Rows')
        page.mouse.move(0,0)
        page.locator('#year').fill('2025')
        page.locator('#month').fill('9')
        assert '24.9 mm' in page.inner_text('#climate')
        page.locator('#angle').fill('42')
        page.click('#flat')
        assert page.locator('#terrain polygon').count()==350
        page.click('#flat')
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        assert not errors,errors
        print('Offline interactions passed at',width)
    browser.close()
