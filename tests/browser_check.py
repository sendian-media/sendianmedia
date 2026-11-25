"""Offline browser smoke check using inlined copies of the generated static resources.
This intentionally does not claim network/deployment verification.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,re,json
ROOT=Path(__file__).resolve().parents[1]; DIST=ROOT/'dist'; OUT=ROOT/'verification'; OUT.mkdir(exist_ok=True)
css=(DIST/'styles/site.css').read_text(); js=(DIST/'scripts/site.js').read_text()
def html(route, script=True):
    text=(DIST/route/'index.html').read_text()
    text=text.replace('<link rel="stylesheet" href="/styles/site.css">', '<style>'+css+'</style>')
    text=re.sub(r'src="(/assets/[^" ]+)"',lambda m:'src="data:image/svg+xml;base64,'+base64.b64encode((DIST/m.group(1).lstrip('/')).read_bytes()).decode()+'"',text)
    text=text.replace('<script type="module" src="/scripts/site.js"></script>', '<script>(()=>{'+js+'})()</script>' if script else '')
    return text
checks=[]
def check(name,condition):
    checks.append({'test':name,'pass':bool(condition)})
    if not condition: raise AssertionError(name)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1); errors=[];page.set_default_timeout(2500);page.on('pageerror',lambda err:errors.append(str(err)))
    page.set_content(html('en')); page.screenshot(path=str(OUT/'home-desktop.png'),full_page=True)
    check('English homepage one H1',page.locator('h1').count()==1)
    page.locator('[data-channel="website"]').click();check('Touchpoint selection changes visible panel',page.locator('[data-panel="website"]').is_visible() and not page.locator('[data-panel="identity"]').is_visible())
    for width in (320,390,768,1024,1440):
        for locale in ('en','ar'):
            page.set_viewport_size({'width':width,'height':844}); page.set_content(html(locale));check(f'{locale} {width}px no horizontal overflow',page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
    page.set_viewport_size({'width':390,'height':844}); page.set_content(html('en'));page.screenshot(path=str(OUT/'home-mobile.png'),full_page=True);page.locator('.menu-toggle').click();check('Mobile navigation opens',page.locator('#navigation').is_visible());page.keyboard.press('Escape');check('Escape closes mobile navigation',not page.locator('#navigation').is_visible())
    page.set_content(html('ar'));page.screenshot(path=str(OUT/'home-arabic.png'),full_page=True);check('Arabic direction',page.locator('html').get_attribute('dir')=='rtl')
    page.set_content(html('en/work'));check('19 portfolio projects',page.locator('[data-count]').inner_text()=='19');page.locator('[data-filter="industry"]').select_option('Technology');check('Industry filter applies',int(page.locator('[data-count]').inner_text())==2);page.locator('[data-reset]').click();check('Reset restores all cards',page.locator('[data-count]').inner_text()=='19')
    page.set_content(html('en/contact'));form=page.locator('[data-demo-form]');form.locator('input').nth(0).fill('Test');form.locator('input').nth(1).fill('Company');form.locator('input').nth(2).fill('test@example.invalid');form.locator('select').select_option(index=1);form.locator('textarea').fill('Preview only');form.locator('button').click();check('Demo form confirms no submission', 'No data was sent' in page.locator('[data-demo-status]').inner_text())
    page.set_content(html('en',False));check('No-JS channels all readable',all(page.locator('[data-panel]').nth(i).is_visible() for i in range(6)));check('No-JS navigation available',page.locator('#navigation').is_visible());check('No browser JS errors',not errors);b.close()
(OUT/'browser-check.json').write_text(json.dumps(checks,indent=2));print(f'{len(checks)} browser checks passed')
