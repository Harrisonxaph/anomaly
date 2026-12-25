# Verification

From the project root with Node 24 and Python 3.12 run `python verify.py`. The script checks seeded histories and 1,680 combinations across eight sensors, five tests, six readings and seven template variants. CPython executes only trusted generated sources. sys.settrace records line and return events. The next event supplies the previous line's post-state. Compare visited lines, names, values, conditions and accumulated output. The test covers equal, lower and higher readings, including zero and skipped blocks.

Install Python Playwright and its Chromium and WebKit browsers with their system dependencies. Run `python test_ui.py` on Linux. It uses system chromium when available and supports WEBKIT_BIN for a local WebKit launcher. Temporary loopback servers shut down before the offline reload. Chromium additionally emulates disconnected networking. WebKit's offline emulation produced an internal reload error, so the WebKit test uses server shutdown alone. No paid CI is needed.

Inspect the resulting /tmp browser screenshots and evidence/ files. Check 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels. Confirm chart labels, station selection, visible focus and warning text. The suite checks viewport overflow, reduced motion, keyboard activation, reset, comparison boundaries, predictions, traces, practice output and assignment checks, restricted syntax, draft/progress persistence, JSON round trip and offline lessons and Python. It refreshes the original three tracked Chromium images.

For release review also use touch and screen readers on real devices, verify offline installation, test constrained storage and run usability sessions with beginners. Browser widths alone do not certify those behaviours.

## M2 coverage

The same verifier now runs 920 more traces, bringing the total to 2,600. It compares list values, index selection, loop exhaustion, repeated line visits, old and new counter values and accumulated output across the four profiles, all sensors and all comparison operators. Empty list indexing is deliberately excluded from successful traces. The live browser test exercises the resulting IndexError with a singleton and index 1.

After shutting down the server, test_ui.py also builds lists from named inputs, checks the first item, visits readings, replays, pauses, jumps to a specific index, counts ties under two different rules, tests singleton and empty windows, checks the distinction between warnings and faults, runs battery transfer and round-trips M2 evidence. It captures two additional tracked counter images.

## M3 coverage

The verifier adds 720 function examples across eight sensors, five comparisons and three positions relative to the boundary. It captures CPython call and return events, caller state, parameters, comparisons and printed text. The cumulative suite covers 3,320 traces. Browser tests now serve the project from /anomaly/ and run function practice offline, including missing calls, missing returns, changed thresholds, rejection of recursive syntax and battery transfer. Screenshots include both function calls and local state. Check that the public release serves functions.js and the matching service worker before reporting deployment.

## M4 coverage

The six templates add 1,680 CPython comparisons across all sensors, three profiles, seven test positions and each applicable width. The verifier checks printed decimals, Python float types, skipped calculations and an explicit seven-row hand table. It changes the candidate and checks that the earlier window is invariant. The cumulative total is 5,000 traces.

Browser checks include an empty mean, zero spread, a short window, moving the test point, a changed candidate and the past-only recognition question. All six repair starters and independent solutions run offline in MicroPython. Test battery transfer, guard syntax, division by zero, unsupported imports and the version 1 evidence round trip. Review history screenshots across all seven widths.

## M5 coverage

Run `python verify.py` for 7,800 authored traces including 2,800 M5 examples covering eight sensors, five profiles, both relevant divisor conventions, signed gaps and threshold choices. Confirm that changing the candidate leaves all historical summaries unchanged.

Run `python record_libraries.py` with NumPy installed (tested with 2.3.5). It checks 56 defined combinations against Python statistics and NumPy, verifies the unavailable combinations and compares recorded display text. After reviewing deliberate changes, regenerate with `python record_libraries.py --write`. The browser does not need NumPy installed.

The Playwright suite checks recorded decimal formatting, sample variance, singleton and empty history, the flat-history guard, negative cutoff ties, disagreement with a manual rule, all repair starters and independent solutions, real division errors, guarded battery transfer and export/import. Screenshots cover the statistical warning view in both engines.

## M6 coverage

Run `python verify.py` for 7,872 CPython trace comparisons, including 72 M6 examples across six lessons, four timestamps and three stream scenarios. Run `python record_pandas.py` with Pandas 2.2.3 to compare three recorded tables and arrays with plain Python, including feature order, chronological row identifiers, missing-value filtering and zero retention.

The browser suite tests timestamp selection, absent keys, dictionary and None state, feature-label choices, skipped branches, offline repair and independent work, and transfer to solar and oxygen. It also checks keyboard entry, progress persistence and responsive screenshots in both engines. Learner performance, screen reader use and physical devices require separate evaluation.

## M7 coverage

Run `python verify.py` for 8,448 authored traces, including 576 M7 combinations across Boolean operations, thresholds, observations, selected outcomes and denominator cases. Verify the hand tallies for the 80 °C limit and ensure final prediction objects exclude inspection outcomes.

The browser suite checks keyboard entry, false alarm and missed fault classification, correct hand tallies, precision and recall guards, live Python repair and independent work, offline cooling transfer, and the final report lock and reload. Chromium and WebKit exercise seven viewport widths. Review the screenshots, then check the live Pages deployment and offline practice using a fresh browser context.

## M8 coverage

Run `python verify.py` for 8,916 authored traces. The 468 new cases cover both training histories, all tail settings, every validation observation and every historical reference where applicable. Verify chronological boundaries, cutoff ties, an explicit historical distance table, feature-only prediction records and a score of zero for a contaminated reference match.

Run `OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python record_sklearn.py` with scikit-learn 1.8.0. It verifies six trained configurations and 72 holdout predictions against the plain detector, including both count tables for each period. The browser suite covers fit independence from validation input, the contamination control, the recorded comparison, lock and reveal, offline repair, independent implementation, vibration transfer and responsive screenshots. Use a fresh Chromium context to verify the Pages deployment and offline exercises.

## M9 coverage

Run `python verify.py` for 9,711 CPython traces, with 795 new cases for every raw pair, three scaling probes and all selected points across 18 neighbourhood settings. Run `OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python record_dbscan.py` with scikit-learn 1.8.0 to verify the historical scaler, later probe transforms, labels and core points.

The browser suite verifies fixed historical anchors, raw/scaled neighbour changes, an exact radius tie, core count changes, noise and border classifications, the recorded comparison, keyboard entry, offline Python repair and transfer, and progress reload. Check the SVG and point table across seven viewport widths in both engines.

## M10 coverage

Run `python verify.py` for 9,783 CPython traces, including 72 new combinations covering illustrated trees, paths, average and score controls. Run `OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python record_isolation.py` with scikit-learn 1.8.0 to reconstruct 40 recorded scores from fitted tree paths and verify eight chronological report configurations for all three detectors.

The browser suite checks synchronized split rendering and rewind, reduced motion, predictions, offline repair and cooling transfer, seed controls, the final lock and reload, and seven viewport widths. Check the deployed site in a fresh browser context and repeat the transfer after going offline.

## M11 coverage

Run `python verify.py` for 9,822 CPython traces, including 39 reconstruction examples covering shapes, weighted calculations, checkpoints and strict warning decisions.

Run `python record_autoencoder.py` in a local Python environment with CPU-only PyTorch 2.7.1 to retrain and compare the measured output. The generator verifies five training losses against plain numerical replay, the first recorded weight update, all 12 later reconstructions with their per-feature errors, six comparison reports and the known low-error miss. The browser suite exercises the training plot and textual values, later probe, validation cutoff, frozen final report, local practice and solar/charge transfer after an offline reload. Inspect the rendered outputs across seven widths.

## M12 coverage

Run `python verify.py` for 11,118 CPython traces, including 1,296 new chronological and quality-gate examples. Run `python verify_change.py` to compare 243 scenario, seed, window and cutoff settings and 5,832 observations with exact rational arithmetic in plain Python. It checks historical ranges, exclusions, no-score handling, forecasts and separated comparison periods.

Browser tests cover replay, speed, event jumps, quality rejections, empty windows, deterioration, a locked concept-drift report and local solar transfer after an offline reload. Review the chart, result table and labels at seven viewport widths in Chromium and WebKit.

## M13 coverage

Run `python verify_engineering.py` to check the four public and 32 distinct unseen cases with reference implementations executed in CPython. The verifier also checks that the learner language rejects unsupported operations and that the starter demonstrates its stated boundary bug. Run `python verify.py` to retain the 11,118 prior trace checks.

The browser suite exercises starter predictions, public diagnosis, unseen failure from a hard-coded public result, exact return types, successful implementations, worker cancellation, hint exposure, review binding, progress export/import, and offline execution. Check the editor and evidence at seven widths in Chromium and WebKit. Case behavior and learner review are finite-scope evidence.

## M14 coverage

Run `python verify_qualification.py` for the capstone predictions, confusion counts, independent diagnosis, persisted lock and reference program. It compares 96 detector decisions on three settings across validation and final and 11 function cases across the public example, held-out cases and actual final batches. Run all earlier verifiers to preserve the curriculum.

The browser suite checks the entire offline qualification, unsupported program output, revision and review binding, downloaded receipt and export/import. Final checks cover Chromium and WebKit at seven viewport widths. Run `audit_release.py` with `AXE_SCRIPT` pointing at axe-core 4.10.3. It scans 79 views, checks skip-link keyboard focus, tests app-scoped cache cleanup and budgets, and exercises iPhone 13 and iPad Pro 11 emulation with WebKit. See [RELEASE_AUDIT.md](RELEASE_AUDIT.md) for results and measured limitations.
