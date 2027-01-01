from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    for width in (1280, 375):
        page = browser.new_page(viewport={"width":width, "height":850})
        page.set_default_timeout(3000)
        page.goto("http://localhost:8190")
        page.wait_for_selector("article")
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
        page.select_option("select:first-of-type >> nth=0", "Kenya")
        assert page.locator("article").count()==1
        page.get_by_text("Jobs",exact=False).first.click()
        page.fill("input","Rust")
        page.click("article .row button")
        page.reload()
        page.click("nav button:last-of-type")
        page.click("h2 button")
        page.wait_for_selector("dialog[open]")
        assert "Rust backend" in page.inner_text("dialog")
        print(width,"passed")
