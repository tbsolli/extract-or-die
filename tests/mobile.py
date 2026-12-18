"""Optional Playwright smoke test. Always uses a fresh, disposable profile."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def smoke(browser, width, height):
    errors = []
    page = browser.new_page(
        viewport=dict(width=width, height=height),
        is_mobile=True, has_touch=True, reduced_motion="reduce"
    )
    page.on("pageerror", lambda error: errors.append(str(error)))
    docs = Path(__file__).resolve().parents[1] / "docs"
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(docs))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            page.wait_for_selector(".zone")
            page.wait_for_function("!!navigator.serviceWorker.controller")
        finally:
            server.shutdown()

    # Everything below runs with the origin server stopped.
    def tap(selector):
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), selector
        page.locator(selector).first.tap()

    page.reload()
    page.wait_for_selector(".zone")
    tap(".career")
    assert page.locator("[data-action=train]").count() == 12
    tap(".milestone summary")
    assert "Lv 50" in page.locator(".milestone").inner_text()
    tap(".trials summary")
    tap('[data-action=trial][data-id="1"]')
    assert "Gantry" in page.locator(".trial").inner_text()
    tap("[data-action=fieldLocker]")
    assert page.locator(".fieldItem:disabled").count() == 3
    tap(".lockerHead button")
    tap(".chapters > summary")
    assert page.locator(".chapters .route").count() == 3
    tap(".chapters > summary")
    tap('.zone[data-id="1"]')
    before = page.evaluate("localStorage['eod-v1']")
    tap(".inspectGun")
    for name in ["Makarov", "MP5", "AK-74", "M4A1", "SVD"]:
        assert page.locator("#weaponTitle").inner_text() == name
        assert page.locator("#weaponView img").evaluate("async el=>{await el.decode();return el.naturalWidth>500}")
        tap("#weaponView button:last-child[data-action=inspectWeapon]")
    tap("[data-action=closeWeapon]")
    assert page.evaluate("localStorage['eod-v1']") == before
    page.evaluate("Math.random=()=>0")
    tap("[data-action=deploy]")
    tap(".pathPin")
    tap(".fieldHint .route")
    tap(".mainFind")
    page.locator(".found button").filter(has_text="Antique Compass").first.tap()
    saved = page.evaluate("localStorage['eod-v1']")
    assert saved and page.evaluate("localStorage['eod-v1-copy']") == saved
    page.evaluate("localStorage['eod-v1']='{'")
    page.set_viewport_size(dict(width=height, height=width))
    page.reload()
    page.wait_for_selector("aside:has-text('Recovered')")
    tap("[data-action=leave]")
    tap('[data-action=review][data-id="1"]')
    tap("dialog[open] .primary")
    page.wait_for_selector(".debrief")
    assert "Net worth" in page.locator(".debrief").inner_text()
    page.reload()
    tap(".chapters > summary")
    assert "Establishing Base" in page.locator(".chapters").inner_text()
    tap("[data-action=collectChapters]")
    page.reload()
    page.wait_for_selector(".zone")
    assert page.evaluate("JSON.parse(localStorage['eod-v1']).chaptersPaid") == 1
    assert not page.locator("[data-action=collectChapters]").count()
    tap(".chapters > summary")
    tap(".badge")
    tap('[data-action=lockerTab][data-id="2"]')
    assert page.locator(".trend").count() == 1
    tap(".lockerHead button")
    tap(".chapters > summary")
    tap(".chapters [data-action=Hideout]")
    tap('[data-action=baseTab][data-id="3"]')
    tap(".specimen.secured summary")
    assert "Raid #1" in page.locator(".gallery").inner_text()
    assert not errors, errors
    page.close()
    print(width, "offline raid, save recovery and collection OK")


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=which("chromium")) as browser:
            for viewport in [(320, 568), (390, 844), (820, 1180)]:
                smoke(browser, *viewport)
