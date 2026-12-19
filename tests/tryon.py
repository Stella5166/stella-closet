"""Exercise the handoff using the real synthetic male reference, polo and rendered result."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,subprocess,sys,tempfile,os

assets=Path('stella-closet/assets')
tool=[sys.executable,'stella-closet/scripts/tryon.py']
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    t=Path(tmp)
    b=w.chromium.launch(channel=os.getenv('CHANNEL') or None)
    errors=[]
    p=b.new_page(viewport={'width':390,'height':790},has_touch=True)
    p.set_default_timeout(7000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:errors.append(r.url[:50]) if r.url.startswith('http') else None)
    url=Path('docs/index.html').resolve().as_uri()
    p.goto(url+'?model=man')
    def views():
        renders=set()
        for i in range(3):
            p.locator('#stage .angles button').nth(i).tap()
            p.wait_for_timeout(350)
            assert p.locator('#stage .aiView image').get_attribute('x')==str(-512*i)
            renders.add(p.locator('#stage .aiView').screenshot())
        assert len(renders)==3
    views()
    p.goto(url+'?lang=zh')
    p.locator('#profile').tap()
    p.locator('.tryActions button').last.tap()
    assert p.evaluate('look.join()==="4"')
    p.locator('#profile').tap()
    p.locator('.tryActions button').first.tap()
    p.locator('#person').set_input_files(assets/'man-reference.png')
    p.locator('#product').set_input_files(assets/'polo.png')
    with p.expect_download() as dl:
        p.locator('#requestAI .primary').click()
    dl.value.save_as(t/'job.json')
    subprocess.run(tool+['unpack',str(t/'job.json'),str(t/'work')],check=True)
    assert (t/'work/reference.webp').exists()
    p.locator('#casting').select_option('man')
    p.locator('#productMode').select_option('rack')
    with p.expect_download() as dl:
        p.locator('#requestAI .primary').click()
    dl.value.save_as(t/'stock.json')
    obj=json.loads((t/'stock.json').read_text())
    assert not obj['reference'] and obj['model']=='man' and len(obj['products'])==1
    job=t/'work'
    (job/'sheet.png').write_bytes((assets/'mens.png').read_bytes())
    plan=json.loads((job/'plan.json').read_text())
    plan['products'][0].update(name='绿色上衣',en='Green polo')
    plan['looks']=[{'products':[0],'sheet':'sheet.png'}]
    (job/'plan.json').write_text(json.dumps(plan))
    subprocess.run(tool+['build',str(job/'plan.json'),'--out',str(t/'result.html')],check=True)
    assert base64.b64encode((job/'reference.webp').read_bytes()) not in (t/'result.html').read_bytes()
    p.goto((t/'result.html').as_uri())
    assert p.evaluate('look.join()==="72"')
    views()
    p.locator('.pick[data-key="33"]').tap()
    assert p.locator('#stage .board').count()==1
    p.locator('#mUndo').tap()
    assert p.locator('#stage .aiView').count()==1
    assert not errors,errors
    print('PASS • offline, 3 real views, model choice, upload, request, build, privacy, undo')
    b.close()
