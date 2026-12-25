import os
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial
import shutil
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as p:
    for engine in ["chromium", "webkit"]:
        browser = getattr(p, engine).launch(
            **(
                {"executable_path": shutil.which("chromium")}
                if engine == "chromium"
                else {"executable_path": os.getenv("WEBKIT_BIN")}
            )
        )
        page = browser.new_page(reduced_motion="reduce")
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(error))
        site = TemporaryDirectory()
        (Path(site.name) / "anomaly").symlink_to(Path.cwd(), target_is_directory=True)
        server = ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=site.name)
        )
        Thread(target=server.serve_forever, daemon=True).start()
        page.goto(f"http://127.0.0.1:{server.server_port}/anomaly/")
        page.wait_for_selector(".pin")
        for width in [375, 390, 430, 768, 820, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 1000})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.screenshot(path=f"/tmp/{engine}{width}.png", full_page=True)
            if width in [390, 1440] and engine == "chromium":
                page.screenshot(path=f"evidence/station-{width}.jpg", full_page=True)
        print(engine, "layouts")

        def click(a):
            page.click(f'[data-act="{a}"]')

        def txt(sel):
            return page.inner_text(sel)

        assert (
            page.eval_on_selector(".big", "e=>getComputedStyle(e).animationName")
            == "none"
        )
        page.focus("[data-act=pin2]")
        page.keyboard.press("Enter")
        assert "68" in txt(".big")
        click("reset")
        page.fill("#value", "80")
        page.keyboard.press("Tab")
        assert "In rule range" in txt(".pill")
        page.select_option("#op", ">=")
        assert "Warning" in txt(".pill")
        click("go1")
        page.select_option("#lesson", "3")
        click("play")
        click("pause")
        assert "Current 1" in txt("#trace")
        click("restart")
        page.select_option("#speed", "2")
        click("false")
        assert "Revisit" in txt("#feedback")
        click("true")
        assert "Correct" in txt("#feedback")
        for _ in range(3):
            click("step")
        assert "Warning" in txt("#trace code:last-child")
        page.screenshot(path="/tmp/lab.png", full_page=True)
        if engine == "chromium":
            page.screenshot(path="evidence/lesson.jpg", full_page=True)
        page.reload()
        assert page.input_value("#lesson") == "3"
        click("go2")

        def run(source):
            page.fill("textarea", source)
            click("run")
            page.wait_for_function(
                "!document.querySelector('#output').textContent.includes('Running')"
            )
            print(txt("#output"))
            return txt("#output")

        assert "First difference" in run('if temperature >= 80:\n    print("Warning")')
        assert "passed" in run('if temperature > 80:\n    print("Warning")')
        assert "First difference" in run(
            'if temperature > 80:\n    print("Warning")\nif temperature < 80:\n    print("")'
        )
        assert "outside" in run("import js")
        click("task2")
        assert "passed" in run('if charge < 25:\n    print("Warning")')
        click("go1")
        page.select_option("#lesson", "0")
        page.locator(".strip [data-act=go2]").click()
        assert "assign" in run("print(temperature)")
        assert "passed" in run("reading = temperature\nprint(reading)")
        click("go1")
        page.select_option("#lesson", "2")
        page.locator(".strip [data-act=go2]").click()
        assert "passed" in run("alert = temperature > 80\nprint(alert)")
        click("go1")
        page.select_option("#lesson", "3")
        page.select_option("#lesson", "4")
        page.select_option("#op", ">")
        click("step")
        click("step")
        assert "Skip the indented block" in txt("#trace")
        page.check("#outside")
        for _ in range(3):
            click("step")
        assert "Checked" in txt("#trace code:last-child")
        page.select_option("#lesson", "3")
        page.click("#settings")
        with page.expect_download() as download:
            click("export")
        data = json.loads(download.value.path().read_text())
        assert ["Prediction", 3, False, None] in data["events"]
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click("#settings")
        page.on("dialog", lambda d: d.accept())
        page.set_input_files("#file", download.value.path())
        page.wait_for_function("JSON.parse(localStorage.anomaly).events.length>0")
        assert json.loads(page.evaluate("localStorage.anomaly")) == data
        page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
        server.shutdown()
        server.server_close()
        if engine == "chromium":
            page.context.set_offline(True)
        page.reload()
        click("go1")
        assert "Conditions" in txt("h1")
        click("go2")
        assert "passed" in run('if temperature > 80:\n    print("Warning")')
        click("go0")
        click("reset")
        click("monitor")
        assert "Lists" in txt("h1")
        page.select_option("#series", "2")
        for _ in range(3):
            click("step")
        assert "[]" in txt("#trace")
        click("go2")
        assert "First difference" in run(page.input_value("textarea"))
        assert "passed" in run("readings = [first, second]\nprint(readings)")
        click("go1")
        click("next")
        page.select_option("#pick", "2")
        click("step")
        click("step")
        assert "95 (int)" in txt("#trace")
        click("go2")
        assert "IndexError" in run(page.input_value("textarea"))
        assert "passed" in run("print(readings[0])")
        click("go1")
        click("next")
        click("observe")
        assert "Visit index 0" in txt("#trace")
        click("observe")
        assert "Visit index 1" in txt("#trace")
        click("replay")
        click("pause")
        assert "Current 1" in txt("#trace")
        click("go2")
        assert "passed" in run("for reading in readings:\n    print(reading)")
        click("go1")
        click("next")
        page.fill("#guess", "2")
        click("guess")
        assert "Correct" in txt("#feedback")
        click("visit2")
        for _ in range(2):
            click("step")
        assert "0 → 1" in txt("#trace")
        for width in [375, 390, 430, 768, 820, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 900})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.screenshot(path=f"/tmp/m2-{engine}{width}.png", full_page=True)
            if width in (390, 1440) and engine == "chromium":
                page.screenshot(path=f"evidence/counter-{width}.jpg", full_page=True)
        click("finish")
        assert "›  2" in page.text_content("#trace")
        page.select_option("#op", ">=")
        click("finish")
        assert "›  3" in page.text_content("#trace")
        for series, count in [("1", 1), ("2", 0), ("0", 3)]:
            page.select_option("#series", series)
            click("finish")
            assert f"›  {count}" in page.text_content("#trace")
        click("two")
        click("uncertain")
        assert "Correct" in txt("#reason")
        page.reload()
        assert page.input_value("#lesson") == "9"
        click("go2")
        code = page.input_value("textarea")
        assert "First difference" in run(code)
        click("task1")
        assert "passed" in run(code.replace(">=", ">"))
        click("task2")
        assert "passed" in run(code.replace(">= 80", "< 25"))
        page.click("#settings")
        with page.expect_download() as download:
            click("export")
        data = json.loads(download.value.path().read_text())
        assert ["Verified cases", 9, True, 2] in data["events"]
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click("#settings")
        page.set_input_files("#file", download.value.path())
        page.wait_for_function("JSON.parse(localStorage.anomaly).k===9")
        assert json.loads(page.evaluate("localStorage.anomaly")) == data
        click("go0")
        click("reset")
        click("functions")
        page.check("#omitCall")
        click("predictNo")
        assert "Correct" in txt("#feedback")
        click("step")
        click("step")
        assert "Ready" in txt("#trace code:last-child")
        click("go2")
        code = page.input_value("textarea")
        assert "First difference" in run(code)
        assert "passed" in run(code + "\nshow()")
        click("go1")
        click("next")
        click("go2")
        assert "passed" in run("def show(reading):\n    print(reading)")
        click("go1")
        click("next")
        page.check("#printOnly")
        click("predictNone")
        for _ in range(5):
            click("step")
        assert "True\nNone" in page.text_content("#trace")
        click("go2")
        assert "None" in run(page.input_value("textarea"))
        assert "passed" in run("def check(reading):\n    return reading > 80")
        click("go1")
        click("next")
        click("predictTrue")
        for _ in range(7):
            click("step")
        assert "Return → False" in txt("#trace")
        for width in [375, 390, 430, 768, 820, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 900})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.screenshot(path=f"/tmp/m3-{engine}{width}.png", full_page=True)
            if width in (390, 1440) and engine == "chromium":
                page.screenshot(path=f"evidence/functions-{width}.jpg", full_page=True)
        click("go2")
        assert "First difference" in run(page.input_value("textarea"))
        click("task1")
        detector = "def check(reading, limit):\n    return reading > limit"
        assert "passed" in run(detector)
        assert "one print or return" in run(
            "def check(reading, limit):\n    return check(reading, limit)"
        )
        click("task2")
        assert "passed" in run(detector.replace(">", "<"))
        page.reload()
        assert page.input_value("textarea") == detector.replace(">", "<")
        click("go1")
        click("go0")
        click("reset")
        click("history")
        assert page.input_value("#lesson") == "14"
        answers = [
            "total = 0\nfor reading in past:\n    total = total + reading\nprint(total)",
            "total = sum(past)\ncount = len(past)\nprint(total / count)",
            "low = min(past)\nhigh = max(past)\nprint(low, high)",
            "print(max(past) - min(past))",
            "window = past[2:4]\nprint(sum(window) / len(window))",
            "window = past[2:4]\nmean = sum(window) / len(window)\nprint(current - mean)",
        ]
        for k, code in enumerate(answers, 14):
            page.select_option("#lesson", str(k))
            if k == 15:
                click("point0")
                click("zero")
                assert "false test" in txt("#feedback")
                click("nothing")
                assert "Correct" in txt("#feedback")
                click("point2")
                for _ in range(6):
                    click("step")
                assert "71.0" in txt("#trace code:last-child")
            if k == 17:
                page.select_option("#profile", "2")
                page.fill("#guess", "0")
                click("statGuess")
                assert "Correct" in txt("#feedback")
                click("historyReset")
            if k == 18:
                click("point2")
                page.select_option("#width", "3")
                click("nothing")
                assert "Correct" in txt("#feedback")
                page.select_option("#width", "2")
                click("point3")
                page.fill("#guess", "73")
                click("statGuess")
                assert "Correct" in txt("#feedback")
                click("historyReset")
            if k == 19:
                page.fill("#value", "90")
                page.keyboard.press("Tab")
                for _ in range(8):
                    click("step")
                assert "11.0" in txt("#trace code:last-child")
                assert "79.0 (float)" in txt("#trace")
                click("includeTest")
                assert "Remove" in txt("#reason")
                click("pastOnly")
                assert "Correct" in txt("#reason")
                page.locator(".historyPanel summary").click()
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate(
                        "document.documentElement.scrollWidth<=innerWidth"
                    )
                    page.screenshot(path=f"/tmp/m4-{engine}{width}.png", full_page=True)
                    if width in (390, 1440) and engine == "chromium":
                        page.screenshot(
                            path=f"evidence/history-{width}.jpg", full_page=True
                        )
            page.locator(".strip [data-act=go2]").click()
            assert "First difference" in run(page.input_value("textarea"))
            click("task1")
            assert "passed" in run(code)
            if k == 15:
                assert "passed" in run(
                    "count = len(past)\nif count >= 1:\n    print(sum(past) / count)"
                )
                assert "ZeroDivision" in run("print(sum(past) / 0)")
            if k == 19:
                click("task2")
                assert "passed" in run(code)
                assert "Line 1" in run("import os")
            click("go1")
        page.reload()
        assert page.input_value("#lesson") == "19"
        assert page.input_value("#value") == "90"
        page.click("#settings")
        with page.expect_download() as download:
            click("export")
        data = json.loads(download.value.path().read_text())
        assert ["Verified cases", 19, True, 2] in data["events"]
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click("#settings")
        page.set_input_files("#file", download.value.path())
        page.wait_for_function("JSON.parse(localStorage.anomaly).k===19")
        assert json.loads(page.evaluate("localStorage.anomaly")) == data
        click("go1")
        click("go0")
        click("spread")
        click("spreadReset")
        solutions = [
            "gap = current - mean\nprint(gap)",
            "square = gap * gap\nprint(square)",
            "variance = total / count\nprint(variance)",
            "sd = variance ** 0.5\nprint(sd)",
            "if sd > 0:\n    print(gap / sd)",
            "warning = abs(score) >= cutoff\nprint(warning)",
        ]
        for k, code in enumerate(solutions, 20):
            page.select_option("#lesson", str(k))
            if k == 20:
                page.fill("#guess", "4")
                click("spreadNumber")
                assert "Correct" in txt("#feedback")
                page.select_option("#pattern", "4")
                click("spreadAnswer0")
                assert "Correct" in txt("#feedback")
                click("spreadReset")
            if k == 22:
                page.select_option("#ddof", "1")
                page.fill("#guess", "5.33")
                click("spreadNumber")
                assert "Correct" in txt("#feedback")
                page.select_option("#pattern", "3")
                click("spreadAnswer0")
                assert "Correct" in txt("#feedback")
                click("spreadReset")
            if k == 23:
                page.locator("#libraries summary").click()
                assert "2.0" in txt("#libraries")
                page.select_option("#ddof", "1")
                page.locator("#libraries summary").click()
                assert "ddof=1" in txt("#libraries")
                click("spreadReset")
            if k == 24:
                page.select_option("#pattern", "2")
                for _ in range(5):
                    click("step")
                assert "Zero spread" in txt("#trace")
                click("spreadReset")
            if k == 25:
                page.fill("#value", "68")
                page.keyboard.press("Tab")
                click("spreadAnswer0")
                assert "Correct" in txt("#feedback")
                for _ in range(8):
                    click("step")
                assert "True" in txt("#trace code:last-child")
                assert "-2.0" in txt("#trace")
                click("verifiedFault")
                assert "cannot verify" in txt("#reason")
                click("reviewFlag")
                assert "Correct" in txt("#reason")
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate(
                        "document.documentElement.scrollWidth<=innerWidth"
                    )
                    page.screenshot(path=f"/tmp/m5-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(
                            path=f"evidence/spread-{width}.jpg", full_page=True
                        )
                page.select_option("#cutoff", "3")
                click("spreadAnswer1")
                assert "Correct" in txt("#feedback")
            page.locator(".strip [data-act=go2]").click()
            assert "First difference" in run(page.input_value("textarea"))
            click("task1")
            assert "passed" in run(code)
            if k == 24:
                assert "ZeroDivision" in run("print(gap / sd)")
            if k == 25:
                click("task2")
                assert "passed" in run(
                    "if sd > 0:\n    gap = current - mean\n    score = gap / sd\n    print(abs(score) >= cutoff)"
                )
                assert "Line 1" in run("import numpy")
            click("go1")
        page.reload()
        assert page.input_value("#cutoff") == "3"
        page.click("#settings")
        with page.expect_download() as download:
            click("export")
        data = json.loads(download.value.path().read_text())
        assert ["Verified cases", 25, True, 2] in data["events"]
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click("#settings")
        page.set_input_files("#file", download.value.path())
        page.wait_for_function("JSON.parse(localStorage.anomaly).k===25")
        assert json.loads(page.evaluate("localStorage.anomaly")) == data

        click("go0")
        page.focus('[data-act="multi"]')
        page.keyboard.press("Enter")
        assert "Label readings" in txt("h1")
        solutions = [
            'readings = {"temperature": heat, "charge": level}\nprint(readings["temperature"], readings["charge"])',
            'print(readings["charge"])',
            'readings = station[tick]\nprint(readings["temperature"])',
            'print(battery.get(tick))',
            'level = readings["charge"]\nif level is not None:\n    print(level)',
            'level = readings["charge"]\nif level is not None:\n    print([readings["temperature"], level])',
        ]
        for k, code in enumerate(solutions, 26):
            page.select_option("#lesson", str(k))
            if k == 28:
                page.select_option("#tick", "2")
                for _ in range(4):
                    click("step")
                assert "(dict)" in txt("#trace")
                assert txt("#trace code:last-child").split("›")[-1].strip() == "76"
            if k == 29:
                page.select_option("#telemetry", "1")
                page.select_option("#tick", "0")
                page.select_option("#multiAnswer", "72 None")
                click("multiGuess")
                assert "Correct" in txt("#feedback")
                for _ in range(6):
                    click("step")
                assert "(NoneType)" in txt("#trace")
                assert "(str)" in txt("#trace")
                assert txt("#trace code:last-child").split("›")[-1].strip() == "72 None"
            if k == 30:
                for _ in range(4):
                    click("step")
                assert "Skip the block" in txt("#trace")
                page.select_option("#telemetry", "2")
                page.select_option("#tick", "1")
                for _ in range(4):
                    click("step")
                assert txt("#trace code:last-child").split("›")[-1].strip() == "0"
            if k == 31:
                page.select_option("#multiAnswer", "[95, 0]")
                click("multiGuess")
                assert "Correct" in txt("#feedback")
                for _ in range(5):
                    click("step")
                page.click(".multi-panel summary")
                assert "95." in txt("#pandasMatrix")
                assert "72." not in txt("#pandasMatrix")
                click("multiLabels")
                assert "leak" in txt("#reason")
                click("multiFeatures")
                assert "Correct" in txt("#reason")
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m6-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/multiple-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            assert "First difference" in run(page.input_value("textarea"))
            click("task1")
            assert "passed" in run(code)
            if k == 29:
                assert "KeyError" in run("print(battery[tick])")
            if k == 31:
                click("task2")
                assert "passed" in run(
                    'level = readings["oxygen"]\nif level is not None:\n    print([readings["solar"], level])'
                )
                assert "Line 1" in run("import pandas")
            click("go1")
        page.reload()
        assert page.input_value("#lesson") == "31"
        assert page.input_value("#telemetry") == "2"
        evidence = json.loads(page.evaluate("localStorage.anomaly"))["events"]
        assert ["Verified cases", 31, True, 2] in evidence
        click("go0")
        page.focus('[data-act="evaluation"]')
        page.keyboard.press("Enter")
        assert "Require both checks" in txt("h1")
        solutions = [
            "print(hot and low)",
            "print(hot or low)",
            "print(not warning)",
            "print(warning and not fault)",
            "count = 0\nfor match in matches:\n    if match:\n        count = count + 1\nprint(count)",
            "total = tp + fp\nif total > 0:\n    print(tp / total)",
            "total = tp + fn\nif total > 0:\n    print(tp / total)",
        ]
        for k, code in enumerate(solutions, 32):
            page.select_option("#lesson", str(k))
            if k == 32:
                page.select_option("#evalAnswer", "True")
                click("evalGuess")
                assert "Correct" in txt("#feedback")
            if k == 35:
                page.select_option("#evalRow", "3")
                page.select_option("#evalAnswer", "fp")
                click("evalGuess")
                assert "inspection agreed" in txt("#feedback")
                page.select_option("#evalAnswer", "fn")
                click("evalGuess")
                assert "Correct" in txt("#feedback")
            if k == 36:
                for kind, count in zip(("tp", "fp", "tn", "fn"), ("1", "2", "2", "1")):
                    page.fill("#tally-" + kind, count)
                click("evalTally")
                assert "six observations" in txt("#tallyFeedback")
                page.select_option("#evalKind", "fp")
                for _ in range(18):
                    click("step")
                assert "› 2" in " ".join(txt("#trace code:last-child").split())
            if k == 37:
                page.select_option("#evalLimit", "100")
                page.fill("#evalAnswer", "undefined")
                click("evalGuess")
                assert "Correct" in txt("#feedback")
                for _ in range(4):
                    click("step")
                assert "skip division" in txt("#trace").lower()
                page.select_option("#evalLimit", "80")
            if k == 38:
                page.check("#evalQuiet")
                page.fill("#evalAnswer", "undefined")
                click("evalGuess")
                assert "Correct" in txt("#feedback")
                page.uncheck("#evalQuiet")
                assert page.locator("#finalMetrics").count() == 0
                click("evalLock")
                assert "t7" in txt("main")
                assert "Inspection" not in page.locator("table").last.inner_text()
                click("evalReveal")
                assert "2/3 = 0.667" in txt("#finalMetrics")
                assert "2/4 = 0.5" in txt("#finalMetrics")
                page.select_option("#evalLimit", "70")
                assert "2/3 = 0.667" in txt("#finalMetrics")
                assert page.locator('[data-act="evalLock"]').count() == 0
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m7-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/evaluation-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            diagnosis = run(page.input_value("textarea"))
            assert ("ZeroDivision" if k >= 37 else "First difference") in diagnosis
            click("task1")
            assert "passed" in run(code)
            if k == 38:
                click("task2")
                assert "passed" in run("print(not warning and fault)")
                assert "Line 1" in run("import math")
            click("go1")
        page.reload()
        assert page.input_value("#evalLimit") == "70"
        assert "2/3 = 0.667" in txt("#finalMetrics")
        evidence = json.loads(page.evaluate("localStorage.anomaly"))
        assert evidence["evalLocked"] == 80
        assert ["Verified cases", 38, True, 2] in evidence["events"]
        click("go0")
        page.focus('[data-act="learning"]')
        page.keyboard.press("Enter")
        assert "Choose a feature" in txt("h1")
        solutions = [
            'print([sample["temperature"]])',
            "model = past[:]\nprint(model)",
            "print(abs(reading - old))",
            "print(min(distances))",
            "ordered = sorted(gaps)\nprint(ordered[index])",
            "print(score > cutoff)",
        ]
        for k, code in enumerate(solutions, 39):
            page.select_option("#lesson", str(k))
            if k == 39:
                page.fill("#learnGuess", "63")
                click("learnCheck")
                assert "Correct" in txt("#feedback")
            if k == 40:
                for _ in range(3):
                    click("step")
                first = txt("#trace code:last-child")
                page.select_option("#learnRow", "5")
                for _ in range(3):
                    click("step")
                assert txt("#trace code:last-child") == first
                page.select_option("#learnRow", "0")
            if k == 41:
                page.select_option("#learnPast", "1")
                for _ in range(5):
                    click("step")
                assert txt("#trace code:last-child").split("›")[-1].strip() == "5"
            if k == 43:
                page.select_option("#learnPercent", "50")
                page.fill("#learnGuess", "2")
                click("learnCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#learnPercent", "25")
                page.click("summary:has-text('recorded scikit-learn')")
                assert "cutoff 3 °C" in txt("#learnRecorded")
            if k == 44:
                page.select_option("#learnRow", "5")
                page.select_option("#learnGuess", "True")
                click("learnCheck")
                assert "Correct" in txt("#feedback")
                assert page.locator(".learning-metrics").count() == 0
                page.select_option("#learnProfile", "1")
                page.select_option("#learnGuess", "False")
                click("learnCheck")
                assert "Correct" in txt("#feedback")
                click("learnReveal")
                assert "Nearest model" in txt(".learning-metrics")
                click("learnFreeze")
                assert "Fault" not in page.locator(".evaluation-table").last.inner_text()
                click("learnFinalReveal")
                assert "Fault" in page.locator(".evaluation-table").last.inner_text()
                final_table = page.locator(".evaluation-table").last.inner_text()
                page.select_option("#learnProfile", "0")
                page.select_option("#learnPercent", "50")
                assert page.locator(".evaluation-table").last.inner_text() == final_table
                assert page.locator('[data-act="learnFreeze"]').count() == 0
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m8-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/learning-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            assert "First difference" in run(page.input_value("textarea"))
            click("task1")
            assert "passed" in run(code)
            if k == 40:
                assert "Copy the whole list" in run("model = past\nprint(model)")
            if k == 44:
                click("task2")
                assert "passed" in run("distance = abs(vibration - old)\nprint(distance > cutoff)")
                assert "Line 1" in run("import sklearn")
            click("go1")
        page.reload()
        assert page.input_value("#learnPercent") == "50"
        assert page.locator(".evaluation-table").last.inner_text() == final_table
        evidence = json.loads(page.evaluate("localStorage.anomaly"))
        assert evidence["learnLocked"] == [1, 25]
        assert ["Verified cases", 44, True, 2] in evidence["events"]
        click("go0")
        page.focus('[data-act="clustering"]')
        page.keyboard.press("Enter")
        assert "Measure distance" in txt("h1")
        solutions = [
            "squared = dx ** 2 + dy ** 2\nprint(squared ** 0.5)",
            "span = high - low\nscaled = 0.0\nif span > 0:\n    scaled = (reading - low) / span\nprint(scaled)",
            "print(gap <= eps)",
            "print(count >= minimum)",
            "print(label == -1)",
        ]
        for k, code in enumerate(solutions, 45):
            page.select_option("#lesson", str(k))
            if k == 45:
                page.fill("#clusterGuess", "4")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#clusterOther", "3")
                page.fill("#clusterGuess", "1")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#clusterOther", "2")
            if k == 46:
                page.fill("#clusterGuess", "1.25")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                for _ in range(6):
                    click("step")
                assert "1.25" in txt("#trace code:last-child")
                anchors = txt("#clusterAnchors")
                page.select_option("#clusterProbe", "0")
                assert txt("#clusterAnchors") == anchors
            if k == 47:
                page.select_option("#clusterGuess", "True")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                for _ in range(4):
                    click("step")
                assert "True" in txt("#trace code:last-child")
                page.select_option("#clusterScale", "0")
                page.select_option("#clusterGuess", "False")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#clusterScale", "1")
            if k == 48:
                page.select_option("#clusterPoint", "5")
                page.select_option("#clusterGuess", "False")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#clusterMin", "2")
                page.select_option("#clusterGuess", "True")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#clusterMin", "3")
            if k == 49:
                assert "Border" in txt("#clusterSelected")
                page.select_option("#clusterPoint", "6")
                assert "Noise" in txt("#clusterSelected")
                page.select_option("#clusterPoint", "11")
                assert "Noise" in txt("#clusterSelected")
                page.select_option("#clusterRadius", "2")
                assert "Border" in txt("#clusterSelected")
                page.select_option("#clusterRadius", "0")
                page.select_option("#clusterPoint", "6")
                page.select_option("#clusterGuess", "True")
                click("clusterCheck")
                assert "Correct" in txt("#feedback")
                for _ in range(3):
                    click("step")
                click("clusterFault")
                assert "Inspect" in txt("#clusterReason")
                click("clusterInvestigate")
                assert "Correct" in txt("#clusterReason")
                page.click("summary:has-text('compare with scikit-learn')")
                assert "Recorded scikit-learn" in txt("#clusterRecorded")
                assert "−1" in txt("#clusterSelected")
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m9-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/clustering-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            diagnosis = run(page.input_value("textarea"))
            assert ("ZeroDivision" if k == 46 else "First difference") in diagnosis
            click("task1")
            assert "passed" in run(code)
            if k == 49:
                click("task2")
                assert "passed" in run("squared = dx ** 2 + dy ** 2\ngap = squared ** 0.5\nprint(gap <= eps)")
                assert "Line 1" in run("import sklearn")
            click("go1")
        page.reload()
        assert page.input_value("#clusterScale") == "1"
        assert page.input_value("#clusterPoint") == "6"
        assert "Noise" in txt("#clusterSelected")
        evidence = json.loads(page.evaluate("localStorage.anomaly"))
        assert ["Verified cases", 49, True, 2] in evidence["events"]
        click("go0")
        page.focus('[data-act="isolation"]')
        page.keyboard.press("Enter")
        assert "Split a group" in txt("h1")
        solutions = [
            "print(reading <= cut)",
            "count = 0\nfor cut in cuts:\n    count = count + 1\nprint(count)",
            "total = sum(lengths)\ntrees = len(lengths)\nprint(total / trees)",
            "exponent = -mean / reference\nscore = 2 ** exponent\nprint(round(score, 3))",
            "print(score > cutoff)",
        ]
        for k, code in enumerate(solutions, 50):
            page.select_option("#lesson", str(k))
            if k == 50:
                for _ in range(3):
                    click("step")
                assert "Right of 82" in txt("#isolation-status")
                assert "90 °C" in txt("#isolation-status")
                assert page.eval_on_selector(".iso-latest", "e => getComputedStyle(e).animationName") == "none"
                click("back")
                assert "0 splits" in txt("#isolation-status")
            if k == 51:
                page.select_option("#isoPoint", "1")
                page.fill("#isoGuess", "4")
                click("isoCheck")
                assert "Correct" in txt("#feedback")
                for _ in range(12):
                    click("step")
                assert "4 splits" in txt("#isolation-status")
                assert "71 °C" in txt("#isolation-status")
                page.set_viewport_size({"width": 1440, "height": 950})
                if engine == "chromium":
                    page.screenshot(path="evidence/isolation-path.jpg", full_page=True)
                page.select_option("#isoPoint", "0")
            if k == 52:
                page.fill("#isoGuess", "2")
                click("isoCheck")
                assert "Correct" in txt("#feedback")
            if k == 53:
                page.fill("#isoGuess", "0.707")
                click("isoCheck")
                assert "Correct" in txt("#feedback")
            if k == 54:
                page.select_option("#isoRow", "5")
                score = txt("#isoMeasured")
                page.select_option("#isoSeed", "1")
                assert txt("#isoMeasured") != score
                click("isoReveal")
                click("isoFreeze")
                assert "Fault" not in page.locator(".evaluation-table").last.inner_text()
                click("isoFinalReveal")
                assert "Fault" in page.locator(".evaluation-table").last.inner_text()
                final = page.locator(".evaluation-table").last.inner_text()
                page.select_option("#isoSeed", "0")
                page.select_option("#isoTail", "50")
                assert page.locator(".evaluation-table").last.inner_text() == final
                assert "Locked seed 19" in txt("#iso-locked")
                assert page.get_by_role("heading", name="Nearest model", exact=True).count() == 2
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m10-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/isolation-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            assert "First difference" in run(page.input_value("textarea"))
            click("task1")
            assert "passed" in run(code)
            if k == 54:
                click("task2")
                assert "passed" in run("exponent = -mean / reference\nscore = 2 ** exponent\nprint(score > cutoff)")
                assert "Line 1" in run("import sklearn")
            click("go1")
        page.reload()
        assert page.input_value("#isoTail") == "50"
        assert page.locator(".evaluation-table").last.inner_text() == final
        evidence = json.loads(page.evaluate("localStorage.anomaly"))
        assert evidence["isoLocked"] == [1, 25]
        assert ["Verified cases", 54, True, 2] in evidence["events"]
        click("go0")
        page.focus('[data-act="reconstruction"]')
        page.keyboard.press("Enter")
        assert "Give readings a shape" in txt("h1")
        solutions = [
            "print(len(batch), len(batch[0]))",
            "code = heat * 0.5 + vibration * 0.5\nprint(code)",
            "print(code * w_heat, code * w_vibration)",
            "mse = (gap_heat ** 2 + gap_vibration ** 2) / 2\nprint(mse)",
            "updated = weight - rate * gradient\nprint(updated)",
            "print(mse > cutoff)",
        ]
        for k, code in enumerate(solutions, 55):
            page.select_option("#lesson", str(k))
            if k == 55:
                page.fill("#aeGuess", "2")
                click("aeCheck")
                assert "Correct" in txt("#feedback")
            if k == 56:
                page.select_option("#aePoint", "1")
                page.fill("#aeGuess", "0.5")
                click("aeCheck")
                assert "Correct" in txt("#feedback")
            if k == 58:
                page.fill("#aeGuess", "0.0625")
                click("aeCheck")
                assert "Correct" in txt("#feedback")
                for _ in range(4):
                    click("step")
                assert "0.0625" in txt("#trace code:last-child")
            if k == 59:
                start_loss = txt("#aeTraining")
                assert "0.3216" in start_loss
                page.select_option("#aeCheckpoint", "4")
                assert "0.0002669" in txt("#aeTraining")
                page.select_option("#aeGuess", "Decreases")
                click("aeCheck")
                assert "Correct" in txt("#feedback")
                page.click("summary:has-text('Inspect the later probe')")
                assert "Squared gap" in txt('table:has(caption:has-text("Per-feature errors"))')
                page.set_viewport_size({"width": 1440, "height": 950})
                if engine == "chromium":
                    page.screenshot(path="evidence/autoencoder-loss.jpg", full_page=True)
            if k == 60:
                page.select_option("#aeRow", "4")
                page.select_option("#aeGuess", "False")
                click("aeCheck")
                assert "Correct" in txt("#feedback")
                click("aeReveal")
                assert "t13" in txt("#aeFailure") and "fixed rule flags" in txt("#aeFailure")
                t13 = page.get_by_role("row").filter(has=page.get_by_role("rowheader", name="t13", exact=True))
                assert t13.get_by_role("cell").all_inner_texts()[-3:] == ["No", "Yes", "Yes"]
                click("aeFreeze")
                assert "Fault" not in page.locator(".evaluation-table").last.inner_text()
                click("aeFinalReveal")
                final = page.locator(".evaluation-table").last.inner_text()
                assert "Fault" in final
                page.select_option("#aeCutoff", "0")
                assert page.locator(".evaluation-table").last.inner_text() == final
                assert "Locked cutoff 0.012" in txt("#ae-locked")
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m11-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/autoencoder-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            assert "First difference" in run(page.input_value("textarea"))
            click("task1")
            assert "passed" in run(code)
            if k == 60:
                click("task2")
                assert "passed" in run("mse = (gap_solar ** 2 + gap_charge ** 2) / 2\nprint(mse > cutoff)")
                assert "Line 1" in run("import torch")
            click("go1")
        page.reload()
        assert page.input_value("#aeCutoff") == "0"
        assert page.locator(".evaluation-table").last.inner_text() == final
        evidence = json.loads(page.evaluate("localStorage.anomaly"))
        assert evidence["aeLocked"] == 1
        assert ["Verified cases", 60, True, 2] in evidence["events"]
        click("go0")
        page.focus('[data-act="change"]')
        page.keyboard.press("Enter")
        assert "Read a time series" in txt("h1")
        solutions = [
            "print(times[index], readings[index])",
            "print(sum(past) / len(past))",
            "count = len(past)\nif count > 0:\n    print(sum(past) / count)",
            "if reading is not None and valid:\n    print(reading)",
            "print(fixed_gap > cutoff, rolling_gap > cutoff)",
            "if warning is not None:\n    print(fault and not warning)",
        ]
        for k, code in enumerate(solutions, 61):
            page.select_option("#lesson", str(k))
            if k == 61:
                click("changeReplay")
                assert page.input_value("#changePoint") == "0"
                click("changeNext")
                assert "t2" in txt("#monitorReading")
                page.select_option("#changeSpeed", "2")
                click("changePlay")
                page.wait_for_function('document.querySelector("#changePoint").value === "2"')
                click("changePause")
                assert "Paused" in txt("#changePlayback")
                page.select_option("#changeScenario", "2")
                page.fill("#changeSeed", "14")
                page.keyboard.press("Tab")
                assert page.input_value("#changeSeed") == "14"
                click("changeReset")
                assert page.input_value("#changeScenario") == "0"
            if k == 62:
                page.select_option("#changeScenario", "7")
                click("changeEvent")
                assert "t13" in txt("#monitorReading")
                page.fill("#changeGuess", "72")
                click("changeCheck")
                assert "Correct" in txt("#feedback")
            if k == 63:
                page.select_option("#changeScenario", "5")
                page.select_option("#changePoint", "15")
                assert "Unavailable" in txt(".change-comparison")
                page.fill("#changeGuess", "unavailable")
                click("changeCheck")
                assert "Correct" in txt("#feedback")
                page.select_option("#changeWidth", "6")
                assert "t10" in txt("#monitorHistory")
                page.select_option("#changeWidth", "3")
            if k == 64:
                page.select_option("#changeScenario", "6")
                click("changeEvent")
                assert "140" in txt("#monitorReading")
                assert "Rejected" in txt("#monitorReading")
                click("changeNext")
                assert "140" not in txt("#monitorHistory")
            if k == 65:
                page.select_option("#changeScenario", "3")
                click("changeEvent")
                assert "t14" in txt("#monitorReading")
                page.select_option("#changeGuess", "True False")
                click("changeCheck")
                assert "Correct" in txt("#feedback")
                for _ in range(5):
                    click("step")
                assert "True False" in txt("#trace code:last-child")
                page.set_viewport_size({"width":1440,"height":950})
                if engine == "chromium":
                    page.screenshot(path="evidence/change-baselines.jpg", full_page=True)
            if k == 66:
                page.select_option("#changeScenario", "8")
                click("changeReveal")
                t9 = page.get_by_role("row").filter(has=page.get_by_role("rowheader",name="t9",exact=True))
                assert t9.get_by_role("cell").all_inner_texts()[0] == "70"
                assert t9.get_by_role("cell").all_inner_texts()[-1] == "No"
                click("changeFreeze")
                assert "Fault" not in page.locator(".evaluation-table").last.inner_text()
                click("changeFinalReveal")
                t17 = page.get_by_role("row").filter(has=page.get_by_role("rowheader",name="t17",exact=True))
                assert t17.get_by_role("cell").all_inner_texts()[0] == "70"
                assert t17.get_by_role("cell").all_inner_texts()[-1] == "Yes"
                final = page.locator(".evaluation-table").last.inner_text()
                page.select_option("#changeCutoff", "4")
                assert page.locator(".evaluation-table").last.inner_text() == final
                assert "cutoff 6 °C" in txt("#change-locked")
                for width in [375, 390, 430, 768, 820, 1024, 1440]:
                    page.set_viewport_size({"width": width, "height": 950})
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                    page.screenshot(path=f"/tmp/m12-{engine}{width}.png", full_page=True)
                    if engine == "chromium" and width in [390, 1440]:
                        page.screenshot(path=f"evidence/change-{width}.jpg", full_page=True)
            page.locator(".strip [data-act=go2]").click()
            diagnostic = run(page.input_value("textarea"))
            assert ("ZeroDivision" if k == 63 else "First difference") in diagnostic
            click("task1")
            assert "passed" in run(code)
            if k == 66:
                click("task2")
                assert "passed" in run(
                    "count = len(past)\nif count > 0:\n    baseline = sum(past) / count\n    print(abs(current - baseline) > cutoff)"
                )
                assert "Line 1" in run("import math")
            click("go1")
        page.reload()
        assert page.input_value("#changeCutoff") == "4"
        assert page.locator(".evaluation-table").last.inner_text() == final
        evidence = json.loads(page.evaluate("localStorage.anomaly"))
        assert evidence["changeLocked"]["scenario"] == 8
        assert ["Verified cases", 66, True, 2] in evidence["events"]
        click("go2")
        page.focus('[data-act="go7"]')
        page.keyboard.press("Enter")
        assert "Independent Engineering" in txt("h1")
        assert 'reading >= limit' in page.input_value("#engineeringEditor")
        page.select_option("#engPrediction", "1")
        click("engPredict")
        assert "Trace the reading" in txt("#engPredictionStatus")
        page.select_option("#engPrediction", "2")
        click("engPredict")
        assert "Correct" in txt("#engPredictionStatus")

        def engineering_run(action):
            click(action)
            page.wait_for_function("!document.querySelector('#engineeringOutput').textContent.includes('Running')")
            result = txt("#engineeringOutput")
            print(result)
            return result

        assert "Returned 2" in engineering_run("engExample")
        assert "8/8" not in engineering_run("engCheck")
        editor = page.locator("#engineeringEditor")
        editor.fill(editor.input_value().replace("reading >= limit","reading > limit"))
        assert "8/8" in engineering_run("engCheck")
        page.fill("#engReview", "The old comparison included equality. Use 80 and 81 at a limit of 80.")
        click("engReviewSave")
        assert "Review saved" in txt("#engReviewFeedback")
        editor.fill(editor.input_value()+"\n    # reviewed")
        assert page.locator('[data-act="engReviewSave"]').is_disabled()
        page.select_option("#engineeringTask","baseline")
        click("engHint0")
        assert "number of usable values" in txt(".engineering-grid")
        editor.fill(
            "def rolling_warning(past, current, cutoff):\n"
            "    total = 0\n    count = 0\n    for value in past:\n"
            "        if value is not None:\n            total += value\n            count += 1\n"
            "    if current is None or count == 0:\n        return None\n"
            "    return abs(current - total / count) > cutoff"
        )
        assert "8/8" in engineering_run("engCheck")
        page.select_option("#engineeringTask","evaluation")
        assert not editor.input_value()
        editor.fill("def count_outcomes(warnings, faults):\n    return [1, 1, 0, 1]")
        assert "Example passed" in engineering_run("engExample")
        assert "8/8" not in engineering_run("engCheck")
        editor.fill("def count_outcomes(warnings, faults):\n    return [1, True, 0, 1]")
        assert "Return type" in engineering_run("engExample")
        editor.fill(
            "def count_outcomes(warnings, faults):\n"
            "    tp = 0\n    fp = 0\n    tn = 0\n    fn = 0\n"
            "    for warning, fault in zip(warnings, faults):\n"
            "        if warning is not None:\n            if warning and fault:\n"
            "                tp += 1\n            elif warning:\n                fp += 1\n"
            "            elif fault:\n                fn += 1\n            else:\n                tn += 1\n"
            "    return [tp, fp, tn, fn]"
        )
        assert "8/8" in engineering_run("engCheck")
        assert "8/8" in engineering_run("engCheck")
        page.fill("#engReview", "None means unscored. Report coverage separately.")
        click("engReviewSave")
        page.select_option("#engineeringTask","transfer")
        assert not editor.input_value()
        click("engIndent")
        assert editor.input_value() == "    "
        editor.fill("import math\ndef coolant_alert(past, current, margin):\n    return True")
        assert "required function definition" in engineering_run("engCheck")
        editor.fill(
            "def coolant_alert(past, current, margin):\n"
            "    total = 0\n    count = 0\n    for value in past:\n"
            "        if value is not None:\n            total += value\n            count += 1\n"
            "    if current is None or count == 0:\n        return None\n"
            "    return total / count - current > margin"
        )
        before = page.evaluate("JSON.parse(localStorage.anomaly).engineering.events.length")
        page.evaluate('''() => {
          document.querySelector('[data-act="engCheck"]').click();
          document.querySelector('[data-act="engCancel"]').click();
        }''')
        assert "cancelled" in txt("#engineeringOutput")
        assert page.evaluate("JSON.parse(localStorage.anomaly).engineering.events.length") == before
        assert "8/8" in engineering_run("engCheck")
        page.fill("#engReview", "Use mean minus current. High values are quiet. A missing current returns None.")
        click("engReviewSave")
        for width in [375, 390, 430, 768, 820, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 950})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.screenshot(path=f"/tmp/m13-{engine}{width}.png", full_page=True)
            if engine == "chromium" and width in [390, 1440]:
                page.screenshot(path=f"evidence/engineering-{width}.jpg", full_page=True)
        page.reload()
        assert page.input_value("#engineeringTask") == "transfer"
        assert "8/8" in txt("#engineeringOutput")
        assert "return total / count - current > margin" in editor.input_value()
        data = json.loads(page.evaluate("localStorage.anomaly"))
        evidence = data["engineering"]["events"]
        checks = [e for e in evidence if e["kind"] == "check"]
        assert [e["hints"] for e in checks if e["task"] == "baseline"] == [1]
        assert any(e["task"] == "evaluation" and not e["starter"] and e["passed"] == 8 for e in checks)
        assert any(e["kind"] == "review" and evidence[e["check"]]["task"] == "transfer" for e in evidence)
        click("go3")
        assert "Independent engineering evidence" in txt("main")
        page.click("#settings")
        with page.expect_download() as engineering_download:
            click("export")
        exported = engineering_download.value.path()
        assert json.loads(exported.read_text())["engineering"] == data["engineering"]
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click("#settings")
        page.set_input_files("#file", exported)
        page.wait_for_function("JSON.parse(localStorage.anomaly).engineering?.selected === 'transfer'")
        assert json.loads(page.evaluate("localStorage.anomaly"))["engineering"] == data["engineering"]
        click("go0")
        page.focus('[data-act="go8"]')
        page.keyboard.press("Enter")
        assert "Final Qualification" in txt("h1")
        click("qualInspect")
        page.select_option("#qualificationPoint", "14")
        assert "Missing" in txt("#qualificationSample")
        click("qualInspect")
        assert "Workshop evidence recorded" in txt("#qualificationInspection")
        click("qualStage2")
        assert "freeze a detector" in txt("main")
        click("qualStage1")
        assert "Fit scales" in txt("main")
        assert page.get_by_role("columnheader", name="Inspection outcome").count() == 0
        page.select_option("#qualificationMethod", "1")
        click("qualValidate")
        assert page.get_by_role("columnheader", name="Inspection outcome").count() == 1
        click("qualFreeze")
        assert page.get_by_role("columnheader", name="Inspection outcome").count() == 0
        click("qualReveal")
        assert page.get_by_role("columnheader", name="Inspection outcome").count() == 1
        assert "unscored faults 1" in txt("main")
        page.select_option("#qualificationMiss", "18")
        page.select_option("#qualificationUnknown", "22")
        click("qualDiagnose")
        assert "Compare" in txt("#qualificationDiagnosis")
        page.select_option("#qualificationMiss", "20")
        click("qualDiagnose")
        assert "Diagnosis verified" in txt("#qualificationDiagnosis")
        click("qualStage1")
        assert page.locator("#qualificationBand").is_disabled()
        assert page.locator("#qualificationMethod").is_disabled()
        click("qualStage3")
        editor = page.locator("#qualificationEditor")
        assert not editor.input_value()

        def qualification_run(action):
            click(action)
            page.wait_for_function("!document.querySelector('#qualificationOutput').textContent.includes('Running')")
            result = txt("#qualificationOutput")
            print(result)
            return result

        editor.fill("def station_flags(samples, heat_limit, vibration_limit):\n    return [2, 1, 1]")
        assert "Example passed" in qualification_run("qualExample")
        assert "8/8" not in qualification_run("qualCheck")
        assert page.locator('[data-act="qualSaveReview"]').is_disabled()
        solution = (
            "def station_flags(samples, heat_limit, vibration_limit):\n"
            "    unscored = 0\n    warned = 0\n    quiet = 0\n"
            "    for pair in samples:\n        heat = pair[0]\n        vibration = pair[1]\n"
            "        if heat is None or vibration is None:\n            unscored += 1\n"
            "        elif heat < 0 or heat > 120 or vibration < 0 or vibration > 12:\n"
            "            unscored += 1\n        elif heat > heat_limit or vibration > vibration_limit:\n"
            "            warned += 1\n        else:\n            quiet += 1\n"
            "    return [unscored, warned, quiet]"
        )
        editor.fill(solution)
        assert "8/8" in qualification_run("qualCheck")
        page.fill("#qualificationReview", "t20 matched known features despite a verified fault. Review independent inspections before changing a threshold.")
        click("qualSaveReview")
        assert "Qualification evidence complete" in txt("main")
        editor.fill(solution + "\n    # revised")
        assert "Qualification evidence complete" not in txt("main")
        editor.fill(solution)
        assert "Qualification evidence complete" in txt("main")
        with page.expect_download() as qualification_download:
            click("qualDownload")
        receipt = json.loads(qualification_download.value.path().read_text())
        assert receipt["setup"] == {"band": 1, "method": 1}
        assert receipt["check"]["source"] == solution and receipt["check"]["passed"] == 8
        click("qualStage2")
        for width in [375, 390, 430, 768, 820, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 950})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.screenshot(path=f"/tmp/m14-{engine}{width}.png", full_page=True)
            if engine == "chromium" and width in [390,1440]:
                page.screenshot(path=f"evidence/qualification-{width}.jpg", full_page=True)
        click("qualStage3")
        if engine == "chromium":
            page.screenshot(path="evidence/qualification-editor.jpg", full_page=True)
        page.reload()
        assert "Qualification evidence complete" in txt("main")
        q = json.loads(page.evaluate("localStorage.anomaly"))["qualification"]
        page.click("#settings")
        with page.expect_download() as progress_download:
            click("export")
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click("#settings")
        page.set_input_files("#file", progress_download.value.path())
        page.wait_for_function("JSON.parse(localStorage.anomaly).qualification?.final === true")
        assert json.loads(page.evaluate("localStorage.anomaly"))["qualification"] == q
        click("go1")
        page.select_option("#lesson", "3")
        for width in [375, 390, 430, 768, 820, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 850})
            for area in [1, 2, 3, 4, 5, 6, 0]:
                page.evaluate(
                    f"document.querySelector('[data-act=go{area}]')?.click()"
                    if area != 5
                    else "document.querySelector('#settings').click()"
                )
                if area == 6:
                    click("go0")
                    click("go6")
                assert page.evaluate(
                    "document.documentElement.scrollWidth<=innerWidth"
                ), (width, area)
        assert not errors, errors
        site.cleanup()
        browser.close()
        print(engine, "passed")
