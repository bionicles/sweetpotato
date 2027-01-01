"""Produce the print edition of the grower review and study manuscripts."""
from pathlib import Path
import subprocess
import re
from playwright.sync_api import sync_playwright

version = Path('VERSION').read_text().strip()
base = f'https://github.com/bionicles/sweetpotato/blob/v{version}/research/'
pages = []
for section, file in [('Field planning', 'field'), ('Farm questions', 'grower-needs'), ('Two groups', 'islands'), ('Long-run simulations', 'long'), ('Simulation results', 'paper'), ('Selection rules', 'exploration'), ('Next experiment', 'next'), ('Buyer requirements', 'quality'), ('Shared work', 'operations'), ('Charleston trials', 'charleston'), ('North Carolina trials', 'carolina')]:
    md = Path(f'research/{file}.md').read_text()
    md = re.sub(r'\]\(([\w.-]+\.md)\)', r']('+base+r'\1)', md)
    for part in re.split(r'(?=^## )', md, flags=re.M):
        body = subprocess.check_output(['pandoc', '-f', 'gfm', '-t', 'html5'],
                                       input=part, text=True)
        n = len(pages)+1
        pages.append(f'''<article><header><b>SWEETPOTATO</b> &nbsp; / &nbsp; {section}
              <span>RESEARCH DRAFT &nbsp; · &nbsp; {n:02d}</span></header>
              <main>{body}</main><footer>Hypothetical Charleston program &nbsp; · &nbsp; v{version}
              <span><a href="https://bionicles.github.io/sweetpotato/">bionicles.github.io/sweetpotato/</a></span></footer></article>''')
style = '''
@page {size:A4;margin:0} *{box-sizing:border-box}body{margin:0;color:#193631}
article{position:relative;width:210mm;height:296.8mm;padding:16mm 18mm;break-after:page;
font:11.2pt/1.46 "Liberation Sans",sans-serif;background:#fffefa}
article:last-child{break-after:auto}
header,footer{color:#44635b;font-size:9pt;border-bottom:1px solid #a3b6a8;padding:0 0 3mm}
header b{letter-spacing:1.2px;color:#007466}
header span,footer span{float:right}
footer{position:absolute;bottom:12mm;width:174mm;border:0;border-top:1px solid #a3b6a8;padding:3mm 0 0}
h1,h2{font:normal 27pt/1.05 "Liberation Serif",serif;letter-spacing:-.7pt;margin:8mm 0 5mm}
h1{font-size:31pt}h3{margin:6mm 0 2mm;font-size:13pt;color:#964222}p{margin:0 0 3.4mm}
table{border-collapse:collapse;width:100%;font-size:10pt;margin:5mm 0}
td,th{vertical-align:top;padding:2.3mm;border-bottom:1px solid #c3d2c8}
th{background:#1a504a;color:white;text-align:left;line-height:1.25}
tr:nth-child(even){background:#eaf3eb}a{color:#00695d;text-decoration:none}
ul{padding-left:6mm}li{margin-bottom:2mm}
article:is(:nth-child(11),:nth-child(12),:nth-child(n+25)){font-size:10.8pt;line-height:1.36}article:is(:nth-child(11),:nth-child(12),:nth-child(n+25)) td{padding:1.6mm 2mm}
'''
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(offline=True)
    page.set_content('<!doctype html><meta charset="utf-8"><title>Sweetpotato trial planner</title><style>'+style+'</style>'+''.join(pages))
    page.emulate_media(media='print')
    gaps = page.evaluate('''[...document.querySelectorAll("article")].map(a=>
       a.querySelector("footer").getBoundingClientRect().top-a.querySelector("main").getBoundingClientRect().bottom)''')
    print('Clearance above footers in pixels', gaps)
    page.pdf(path='reports/research.pdf', print_background=True, prefer_css_page_size=True)
    browser.close()
    Path('docs/research.pdf').write_bytes(Path('reports/research.pdf').read_bytes())
    assert len(gaps) == 32 and min(gaps) > 12
