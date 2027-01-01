from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    for width in [375,1280]:
        t=b.new_page(viewport=dict(width=width,height=850))
        t.set_default_timeout(3500)
        t.on("pageerror",lambda e:print(e))
        t.route("https://orbit.test/",lambda route:route.fulfill(path="dist/ORBIT.html",content_type="text/html"))
        t.goto("https://orbit.test/")
        t.click('h2 button')
        t.fill('textarea','Check local demand')
        t.select_option('.journal select','Pilot')
        t.reload()
        t.wait_for_selector('.stage')
        assert t.evaluate('document.body.scrollWidth<=innerWidth')
        for i in range(2): t.locator('article .compare').nth(i).click()
        t.click('aside button:last-child')
        assert 'Check local demand' in t.inner_text('.columns')
        with t.expect_download() as d: t.click('.wide .save')
        assert 'Pilot' in d.value.path().read_text()
        t.keyboard.press("Escape")
        t.click('.tabs button:last-child')
        t.fill('input','rust')
        assert t.locator('article').count()==1
        print(width,'passed')
