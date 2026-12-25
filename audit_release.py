"""Reproducible browser checks for the M14 release (optional local axe-core)."""

import json
import os
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def audit(axe_path):
    with TemporaryDirectory() as directory, sync_playwright() as playwright:
        root = Path(directory)
        (root / "anomaly").symlink_to(Path.cwd(), target_is_directory=True)
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=root))
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        page.set_default_timeout(10000)
        traffic = []
        page.on("request", lambda request: traffic.append(request.url))
        url = f"http://127.0.0.1:{server.server_port}/anomaly/"
        # Seed one stale release owned by this scope and one unrelated cache.
        bootstrap = url + "audit-bootstrap"
        page.route(bootstrap, lambda route: route.fulfill(content_type="text/html", body="<title>Audit setup</title>"))
        page.goto(bootstrap)
        page.evaluate("""async () => {
            await (await caches.open('anomaly-m1-v1')).put('app.js',new Response('old'));
            await (await caches.open('anomaly-m2-v1')).put('/other-app/app.js',new Response('other'));
        }""")
        traffic.clear()
        page.goto(url)
        page.wait_for_selector(".pin")
        page.wait_for_load_state("load")
        timing = page.evaluate("""() => {
            const navigation = performance.getEntriesByType('navigation')[0];
            const resources = performance.getEntriesByType('resource').filter(r =>
                !r.name.includes('worker') && !r.name.includes('micropython'));
            return { bytes: navigation.encodedBodySize + resources.reduce((a,r)=>a+r.encodedBodySize,0),
              load_ms: Math.round(navigation.loadEventEnd) };
        }""")
        assert timing["bytes"] < 800_000, timing
        page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        page.wait_for_function("navigator.serviceWorker.controller !== null")
        cache = page.evaluate("""async () => {
          const keys=await caches.keys();
          const active=await caches.open('anomaly-m14-v1');
          const entries=await active.keys();
          const bytes=(await Promise.all(entries.map(async r=>(await (await active.match(r)).blob()).size)))
            .reduce((a,b)=>a+b,0);
          return {keys,files:entries.length,bytes};
        }""")
        assert "anomaly-m1-v1" not in cache["keys"] and "anomaly-m2-v1" in cache["keys"], cache
        assert cache["bytes"] < 1_500_000, cache
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.className") == "skip-link"
        page.keyboard.press("Enter")
        assert page.evaluate("document.activeElement.id") == "main-content"
        if axe_path:
            page.add_script_tag(path=axe_path)
        violations = []
        checked = []

        def click(action):
            page.click(f'[data-act="{action}"]')

        def scan(label):
            checked.append(label)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), label
            if axe_path:
                result = page.evaluate("""async () => (await axe.run(document, {
                    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}
                })).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))""")
                violations.extend({"view": label, **item} for item in result)

        scan("Mission Control")
        click("go6")
        scan("Start Here")
        click("go1")
        for lesson in range(page.locator("#lesson option").count()):
            page.select_option("#lesson", str(lesson))
            scan(f"Python lesson {lesson+1}")
        for action, label in [("go2","Lesson Practice"),("go7","Engineering"),("go3","Progress"),("go4","Reference")]:
            click(action)
            scan(label)
        click("go0")
        click("go8")
        scan("Qualification workshop")
        click("qualStage1")
        scan("Qualification validation")
        click("qualValidate")
        click("qualFreeze")
        scan("Qualification predictions")
        click("qualReveal")
        scan("Qualification final comparison")
        click("qualStage3")
        scan("Qualification assessment")
        page.click("#settings")
        scan("Settings")
        assert all(request.startswith(url) for request in traffic), traffic
        browser.close()
        webkit = playwright.webkit.launch(executable_path=os.environ.get("WEBKIT_BIN"))
        devices = {}
        for name in ("iPhone 13", "iPad Pro 11"):
            context = webkit.new_context(**playwright.devices[name], reduced_motion="reduce")
            touch_page = context.new_page()
            touch_page.goto(url)
            touch_page.tap('[data-act="go8"]')
            touch_page.tap('[data-act="qualInspect"]')
            assert "1 observations" in touch_page.inner_text("#qualificationInspection")
            touch_page.tap('[data-act="qualStage1"]')
            assert touch_page.locator("h2",has_text="AI Laboratory").is_visible()
            assert touch_page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            devices[name] = touch_page.viewport_size
            context.close()
        webkit.close()
        print(json.dumps({"checked": len(checked), "axe": bool(axe_path),
                          "violations": violations, "cold_load": timing, "offline_cache": cache,
                          "touch_emulation": devices}, indent=2))
        server.shutdown()
        server.server_close()
        if violations:
            raise SystemExit(1)


if __name__ == "__main__":
    audit(os.environ.get("AXE_SCRIPT"))
