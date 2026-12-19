"""Run from repo root with Playwright and Chromium installed."""
import os, tempfile, json, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    b=pw.chromium.launch(channel=os.getenv('CHANNEL') or None)
    errors=[]
    def page(path,width=390):
        p=b.new_page(viewport={'width':width,'height':780},has_touch=True)
        p.set_default_timeout(4000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('request',lambda r:errors.append(r.url[:100]) if r.url.startswith('http') else None)
        p.goto(path.resolve().as_uri())
        p.wait_for_selector('#stage .figure')
        assert p.evaluate("async()=>{await document.fonts.ready;return document.fonts.check('600 14px Inter')&&document.documentElement.scrollWidth<=innerWidth}")
        return p
    file=Path('docs/index.html')
    for width in (320,390,820,1366):
        p=page(file,width)
        assert p.locator('.pick').count()==58
        p.locator('#stage .angles button').nth(1).tap()
        assert p.evaluate('view===1')
        p.locator('#stage .angles button').nth(2).tap()
        assert p.evaluate('view===2')
        p.locator('.pick[data-key="69"]').tap()
        assert p.evaluate('look.includes(69)&&look.includes(33)&&!look.includes(63) && !!stage.querySelector(".board")')
        p.close()
        print(width,'OK')
    p=page(file)
    ev=p.evaluate
    p.locator('#mSave').tap()
    ev('wear()')
    p.reload()
    assert ev('db.sets.length===1 && !!db.days[today]')
    p.locator('#mGames').tap()
    p.locator('[onclick="startRoll()"]').tap()
    p.locator('#spin').tap()
    p.wait_for_timeout(950)
    assert ev('roll.set[1]===33')
    p.locator('#wearRoll').tap()
    for fn in ['duel','recreate','daily','chooseAnchor','todayStyle','shuffleLook','filters','menu']:
        ev('()=>{dlg.close();'+fn+'()}')
        assert ev('dlg.open && !!dlg.querySelector("button")')
        assert ev("document.documentElement.lang==='en' && !document.querySelector('[onclick*=switchLanguage]')")
    assert 'AI try-on' in p.locator('dialog').inner_text()
    p.locator('[onclick="addPiece()"]').click()
    p.locator('#filePiece').set_input_files('stella-closet/assets/logo.png')
    p.locator('#pieceName').fill('Test shirt')
    p.locator('#newPiece button').click()
    p.wait_for_selector('.pick[data-key="72"]')
    p.locator('#profile').tap()
    p.locator('[onclick="attachViews()"]').click()
    for field in p.locator('#attach input').all():
        field.set_input_files('stella-closet/assets/logo.png')
    p.locator('#attach button').click()
    p.wait_for_selector('#stage .studioView')
    p.locator('#stage .angles button').last.tap()
    assert ev('view===2 && customViews().length===3')
    p.locator('#profile').tap()
    p.on('dialog',lambda dialog:dialog.accept())
    p.locator('#closetTitle').fill('My test closet')
    with p.expect_download() as d:
        p.locator('[onclick="downloadCloset()"]').click()
    result=Path(tmp)/'mine.html'
    d.value.save_as(result)
    q=page(result)
    assert q.title()=='My test closet' and q.evaluate('customViews().length===3&&look.includes(72)&&items[72][0]==="Test shirt"&&db.sets.length===0')
    assert ev('async()=>{for(const item of config.pieces){const i=new Image();i.src=productURL(item.id);await i.decode();look=[item.id];for(view of [0,1,2])if(!picture(view).includes("image"))return false}return true}')
    path=Path(tmp)
    (path/'base.png').write_bytes(Path('stella-closet/assets/studio.png').read_bytes())
    import base64
    (path/'test.webp').write_bytes(base64.b64decode(json.loads(Path('stella-closet/assets/pictures.json').read_text())['63']))
    pack=path/'pack.json'
    pack.write_text(json.dumps({'base':'base.png','start':[63],'pieces':[{'id':63,'views':['test.webp']*3}]}))
    subprocess.run([sys.executable,'stella-closet/scripts/build.py','--pack',str(pack),'--out',str(path/'test.html'),'--lang','en'],check=True)
    x=page(path/'test.html')
    assert x.evaluate('hasViews()&&[0,1,2].every(v=>picture(v).includes("data-layer"))')
    assert not errors,errors
    print("Calendar, save, spin, games, filters, English menu, upload, standalone export, 61 images and layered pack passed.")
    b.close()
