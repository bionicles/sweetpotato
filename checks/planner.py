"""Exercise the offline app, including local file round trips in Chromium."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

WORK=Path('.build')
WORK.mkdir(exist_ok=True)
AXE=WORK/'a11y/node_modules/axe-core/axe.min.js'


def open_tab(page,name):
    page.locator(f'nav a[href="#{name}"]').click()
    page.locator('#'+name).wait_for(state='visible')
    assert page.evaluate('document.body.scrollWidth<=innerWidth'),name


def download(page,which):
    with page.expect_download() as job:
        page.locator(f'[data-save={which}]:visible').first.click()
    return job.value.path().read_text()


def upload(page,which,text):
    with page.expect_file_chooser() as request:
        page.locator(f'[data-load={which}]').click()
    file='example.'+('json' if which=='plan' else 'csv')
    request.value.set_files(dict(name=file,mimeType='text/plain',buffer=text.encode()))


def station_check(page,width,theme):
    open_tab(page,'audit')
    page.locator('#audit .historyLink').click()
    page.locator('#stations').wait_for(state='visible')
    assert page.evaluate('document.body.scrollWidth<=innerWidth')
    assert '14.55' in page.inner_text('#stationScores')
    assert '80.48' in page.inner_text('#stationPairs')
    page.screenshot(path=str(WORK/f'stations-{width}-{theme}.png'))
    page.select_option('#stationMode','test')
    assert '12.86' in page.inner_text('#stationScores')
    page.select_option('#stationMode','partial')
    assert '14.89' in page.inner_text('#stationScores')
    page.select_option('#stationTrait','total')
    assert '13.30' in page.inner_text('#stationScores')
    page.select_option('#stationMode','grades')
    assert '12.65' in page.inner_text('#stationScores')
    if AXE.exists():
        assert not page.evaluate('''async()=> (await axe.run(document,{runOnly:{
          type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
          }})).violations.map(x=>[x.id,x.nodes.map(n=>n.target).slice(0,5)])''')
    example=download(page,'history')
    upload(page,'history',example)
    page.locator('#stationExport').wait_for(state='visible')
    assert len(download(page,'lineReview').splitlines())==25
    upload(page,'history',example+example.splitlines()[1]+'\n')
    page.wait_for_function("document.querySelector('#notice').textContent.includes('Repeated plot')")
    page.click('#stationClear')
    assert '14.55' in page.inner_text('#stationScores')
    open_tab(page,'plan')


def local_check(page,width,theme):
    page.set_default_timeout(12000)
    page.locator('.localLink').click()
    page.locator('#local').wait_for(state='visible')
    assert page.evaluate('document.body.scrollWidth<=innerWidth')
    assert '12,093' in page.inner_text('#localResult')
    assert '11,733' in page.inner_text('#ruleNote')
    page.select_option('#localRule','uninjured')
    assert '14,513' in page.inner_text('#localResult')
    assert '3 of 3' in page.inner_text('#localResult')
    page.screenshot(path=str(WORK/f'local-{width}-{theme}.png'))
    page.locator('#localRows input:checked').first.uncheck()
    assert '2 of 3' in page.inner_text('#localResult')
    page.locator('#localRows input:not(:checked)').last.check()
    assert page.locator('#localRule').input_value()=='manual'
    page.select_option('#localTrait','total')
    assert page.locator('#localRows input:checked').count()==3
    assert '6,460' in page.inner_text('#localErrors')
    page.select_option('#forecastTrait','uninjured')
    assert '8.8' in page.inner_text('#localErrors')
    assert 'automatic' not in page.inner_text('#localErrors')
    assert '$713' in page.inner_text('#weedResult') and '−$187' in page.inner_text('#weedResult')
    page.fill('#weedPrice','0.40')
    page.click('#weedForm button')
    assert '$284' in page.inner_text('#weedResult')
    if AXE.exists():
        violations=page.evaluate("""async()=> (await axe.run(document,{runOnly:{
          type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
          }})).violations.map(x=>[x.id,x.nodes.map(n=>n.target).slice(0,5)])""")
        assert not violations,('local',theme,violations)
    open_tab(page,'plan')
    page.select_option('select[name=start]','06-19')
    page.fill('input[name=days]','120')
    page.click('#settings button')
    assert 'Oct 17' in page.inner_text('#timeline')
    page.click('#find')
    assert '1,792' in page.inner_text('#best')
    assert 'Charleston results' in page.inner_text('#best')
    page.click('#rainPlan')
    assert 'Rain only' in page.inner_text('#caption')


def calendar_check(page,width,theme):
    page.set_default_timeout(12000)
    open_tab(page,'jobs')
    assert page.locator('#monthDays button').count()==31
    page.fill('#decisionDate','2027-05-01')
    page.locator('#workOptions button').first.click()
    assert 'before planning date' in page.inner_text('#workStatus')
    page.fill('#decisionDate','2027-04-01')
    page.locator('#workOptions button').first.click()
    page.screenshot(path=str(WORK/f'operations-{width}-{theme}.png'))
    page.click('#prevMonth')
    assert 'April' in page.inner_text('#monthName')
    page.click('#nextMonth')
    page.click('[data-iso="2027-05-01"]')
    page.click('#goDate')
    assert page.input_value('#workFrom')=='2027-05-01'
    page.select_option('#workKind','closed')
    page.fill('#source','Storm')
    page.click('#bookingForm button')
    assert 'Storm' in page.inner_text('#workStatus')
    page.check('#flexWork')
    page.click('#workOptions button[type=button]')
    assert not page.is_checked('#flexWork')
    page.check('#flexWork')
    page.locator('#workOptions button').first.click()
    assert 'Moved from May 1' in page.inner_text('#work')
    assert '2027-04-30' in download(page,'jobs')
    assert 'DTSTART;VALUE=DATE:20270430' in download(page,'calendar')
    page.click('[data-drop="0"]')
    page.click('#sampleStock')
    assert 'SP01' in page.inner_text('#workStatus')
    page.locator('summary').filter(has_text='Use files from other trials').click()
    booked=download(page,'commitments')
    assert 'harvester' in booked and '2027-05-12,2027-08-28,land,2400' in booked
    page.fill('#trialName','Trial B')
    page.check('#weekdays')
    page.locator('#workOptions button').first.click()
    upload(page,'bookings',booked)
    page.wait_for_function("document.querySelector('#workStatus').innerText.includes('800 sq ft short')")
    upload(page,'bookings',booked)
    page.wait_for_function("document.querySelector('#notice').innerText.includes('already exists')")
    assert page.locator('#bookingList button').count()==26
    assert page.evaluate('document.body.scrollWidth<=innerWidth')
    open_tab(page,'plan')
    page.click('#find')
    assert '0 of 1,008' in page.inner_text('#best')
    page.locator('details').filter(has=page.locator('input[name=land]')).locator('summary').click()
    page.fill('input[name=land]','4800')
    page.click('#settings button')
    page.click('#find')
    assert '70 of 1,008' in page.inner_text('#best')
    page.click('#accept')
    open_tab(page,'jobs')
    assert 'Fits the work' in page.inner_text('#workStatus')
    assert '1 job moved' in page.inner_text('#workStatus')
    assert 'Moved from May 30' in page.inner_text('#work')
    open_tab(page,'records')
    saved=download(page,'plan')
    upload(page,'plan',saved)
    page.locator('#plan').wait_for(state='visible')
    open_tab(page,'jobs')
    assert '26 entries' in page.inner_text('#workStatus')
    assert 'DTSTART;VALUE=DATE:20270531' in download(page,'calendar')


def buyer_check(page,width,theme):
    open_tab(page,'trials')
    page.click('#example')
    assert '4 of 8' in page.inner_text('#buyerStatus')
    assert 'SP05' in page.inner_text('#checks')
    page.screenshot(path=str(WORK/f'buyer-{width}-{theme}.png'))
    page.click('#sampling summary')
    page.click('#sample')
    assert 'SP05 · 1 in 1' in page.inner_text('#pickedAudit')
    assert '1 in 3' in page.inner_text('#pickedAudit')
    with page.expect_download() as job:
        page.click('#sampleLog')
    assert job.value.path().read_text().count(',yes')==2
    assert page.locator('#sample').is_disabled()
    records=download(page,'checks')
    assert 'missing values' in records and len(records.splitlines())==17
    page.click('#qualityFiles summary')
    assert len(download(page,'qualities').splitlines())==17
    assert len(download(page,'currentQuality').splitlines())==33
    open_tab(page,'plan')
    page.click('#find')
    page.click('#accept')
    open_tab(page,'records')
    saved=download(page,'plan')
    chosen=json.loads(saved)
    assert set(chosen['p']['picks'])<={'SP02','SP04','SP06','SP08'}
    open_tab(page,'trials')
    page.click('#editBuyer summary')
    page.fill('#ruleMin','36')
    page.click('#ruleForm button')
    assert '0 of 8' in page.inner_text('#buyerStatus')
    open_tab(page,'plan')
    page.click('#find')
    assert 'Fewer than three' in page.inner_text('#best') and page.locator('#accept').count()==0
    open_tab(page,'trials')
    page.click('#clearQuality')
    upload(page,'quality',chosen['quality'])
    page.wait_for_function("document.querySelector('#fileStatus').innerText.startsWith('32 rows')")
    for key in ('dry_pct','sweetness'):
        page.click('[data-remove='+key+']')
    assert 'No buyer' in page.inner_text('#buyerStatus')
    open_tab(page,'records')
    upload(page,'plan',saved)
    page.locator('#plan').wait_for(state='visible')
    assert '4 of 8' in page.inner_text('#ruleSummary')
    open_tab(page,'audit')
    page.select_option('#studyFloor','35')
    assert '1.40' in page.inner_text('#comparison')
    assert '0 of 21 kept' in page.inner_text('#missed')
    page.select_option('#studyZeros','exclude')
    page.select_option('#studyFloor','25')
    assert 'or more' in page.inner_text('#comparison')
    assert page.evaluate('document.body.scrollWidth<=innerWidth')


def exercise(page):
    page.set_default_timeout(5000)
    page.click('#find')
    assert '1,008' in page.inner_text('#best')
    page.click('#accept')
    assert 'Automatic' in page.inner_text('#caption')
    page.locator('input[name=days]').fill('110')
    page.click('#settings button')
    assert 'updated' in page.inner_text('#notice')
    open_tab(page,'trials')
    assert page.locator('.bed').count()==12
    page.locator('#drySlider').fill('0')
    assert 'Atacana' in page.locator('#frontier .call').inner_text()
    page.locator('#drySlider').fill('100')
    assert 'Sumaia' in page.locator('#frontier .call').inner_text()
    page.click('#shuffle')
    page.locator('input[name=nursery]').fill('1')
    page.click('#pipeline button')
    assert '0.0%' in page.inner_text('#throughput')
    open_tab(page,'jobs')
    page.fill('input[data-owner="0"]','Field team 1')
    page.keyboard.press('Tab')
    page.locator('.job input[type=checkbox]').first.check()
    assert 'Field team 1' in download(page,'calendar')
    assert 'Field team 1' in download(page,'jobs')
    open_tab(page,'records')
    assert 'probability' in download(page,'forecast')
    initial=download(page,'plan')
    assert json.loads(initial)['done']==[0]
    template=download(page,'plots').strip().splitlines()
    rows=[s[:-5]+'2027-10-03,ok,60,45,31,41' for s in template[1:]]
    rows[0]=template[1][:-5]+'2027-10-03,failed,0,0,,0'
    rows[1]=template[2][:-5]+'2027-10-03,missing,,,,'
    sample='\n'.join([template[0],*rows])
    upload(page,'plots',sample.replace('60,45','60,90'))
    page.wait_for_function("document.querySelector('#notice').innerText.includes('passing pounds')")
    assert page.locator('#advance').count()==0
    upload(page,'plots',sample)
    page.click('#advance')
    assert '11 measured' in page.locator('#log').text_content()
    rolled=download(page,'plan')
    assert json.loads(rolled)['p']['year']==2028
    upload(page,'plan',initial)
    page.locator('#plan').wait_for(state='visible')
    assert '2027' in page.inner_text('#site')
    open_tab(page,'records')
    upload(page,'plan',rolled)
    page.locator('#plan').wait_for(state='visible')
    assert '2028' in page.inner_text('#site')
    open_tab(page,'records')
    forecast=download(page,'forecast')
    assert 'prior_total_lb_acre' in forecast and 'site_total_lb_acre' in forecast
    assert all(len(r.split(','))==18 for r in forecast.splitlines())
    template=download(page,'plots').strip().splitlines()
    second='\n'.join([template[0]]+[s[:-5]+'2028-10-03,ok,50,40,31,36' for s in template[1:]])
    upload(page,'plots',second)
    page.click('#advance')
    assert 'Previous harvest' in page.inner_text('#historyCheck')
    assert len(download(page,'agreement').splitlines())==25
    page.locator('#records summary').first.click()
    upload(page,'lines','line,markers\nControl,\nA,\nB,\nC,')
    page.locator('#plan').wait_for(state='visible')
    assert 'missing' in page.inner_text('#limits')
    page.locator('input[name=minVariety]').fill('0')
    page.click('#settings button')
    page.click('#find')
    assert '18 of 18' in page.inner_text('#best')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,theme in [(390,'light'),(1280,'dark'),(320,'dark'),(1280,'light')]:
        page=browser.new_page(viewport=dict(width=width,height=960),offline=True,color_scheme=theme)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(Path('docs/index.html').read_text())
        assert not errors,errors
        page.screenshot(path=str(WORK/f'field-{width}-{theme}.png'))
        if AXE.exists():
            page.add_script_tag(path=str(AXE))
        for name in ('trials','jobs','records','audit','plan'):
            open_tab(page,name)
            assert 'NaN' not in page.inner_text('body')
            if AXE.exists():
                violations=page.evaluate("""async()=> (await axe.run(document,{runOnly:{
                  type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
                  }})).violations.map(x=>[x.id,x.nodes.map(n=>n.target).slice(0,5)])""")
                assert not violations,(name,theme,violations)
        station_check(page,width,theme)
        local_check(page,width,theme)
        page.goto('about:blank')
        page.set_content(Path('docs/index.html').read_text())
        if width in (390,320):
            calendar_check(page,width,theme)
            page.goto('about:blank')
            page.set_content(Path('docs/index.html').read_text())
            buyer_check(page,width,theme)
            open_tab(page,'plan')
            page.goto('about:blank')
            page.set_content(Path('docs/index.html').read_text())
        if width in (390,1280):
            exercise(page)
        assert not errors,errors
        print('Passed',width,theme,'axe',AXE.exists(),flush=True)
        page.close()
    browser.close()
