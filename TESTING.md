# Verification

From the project root with Node 24 and Python 3.12 run `python verify.py`. The script checks seeded histories and 1,680 combinations across eight sensors, five tests, six readings and seven template variants. CPython executes only trusted generated sources. sys.settrace records line and return events. The next event supplies the previous line's post-state. Compare visited lines, names, values, conditions and accumulated output. The test covers equal, lower and higher readings, including zero and skipped blocks.

Install Python Playwright and its Chromium and WebKit browsers with their system dependencies. Run `python test_ui.py` on Linux. It uses system chromium when available and supports WEBKIT_BIN for a local WebKit launcher. Temporary loopback servers shut down before the offline reload. Chromium additionally emulates disconnected networking. WebKit's offline emulation produced an internal reload error, so the WebKit test uses server shutdown alone. No paid CI is needed.

Inspect the resulting /tmp browser screenshots and evidence/ files. Check 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels. Confirm chart labels, station selection, visible focus and warning text. The suite checks viewport overflow, reduced motion, keyboard activation, reset, comparison boundaries, predictions, traces, practice output and assignment checks, restricted syntax, draft/progress persistence, JSON round trip and offline lessons and Python. It refreshes the three tracked Chromium images.

For release review also use touch and screen readers on real devices, verify offline installation, test constrained storage and run usability sessions with beginners. Browser widths alone do not certify those behaviours.
