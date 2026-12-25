# Project Anomaly · Final release audit

This release completes the M0–M14 curriculum for AI Engineering Academy Build 04, Catalogue 13. The application runs on [GitHub Pages](https://harrisonxaph.github.io/anomaly/). Learners can start in Mission Control, revisit any of the 67 Python lessons, work through independent engineering exercises and complete the final station qualification.

## Qualification

1. In Sensor Workshop, inspect a historical reading and a missing or rejected pair. The two feeds align by timestamp.
2. In AI Laboratory, compare the fixed rule and nearest model on validation. Reveal validation inspections, choose a configuration and freeze the setup.
3. In Incident Simulator, review predictions before revealing final inspections. Diagnose a quiet fault and a separate unscored fault for the selected detector.
4. In Independent assessment, write a new batch monitor. Run the public example, then seven distinct unseen cases and one check over the actual locked final batch. Save a technical review against the exact passing draft.
5. Download the local qualification record. It identifies the locked setup, the held-out check, the evidence-based diagnosis and the learner's review. Learning Progress and the version 1 export also preserve the assessment.

## Scientific integrity

The qualification splits one fictional clock into t1–t8 for fit, t9–t16 for validation and t17–t24 for final evaluation. Scaling bounds and the nearest model use only fit features. Final rows and later inspection labels do not appear in the qualification interface during tuning. The detector configuration freezes before final predictions are shown. Labels are joined for evaluation after prediction. Missing or rejected pairs are reported as unscored. Coverage and unscored faults accompany precision and recall on scored observations.

The fixed control inspects the same usable pairs as the nearest model. At the Balanced setting, each detects two scored final faults. Both miss t20, which repeats a historical feature pair, and cannot score the missing t22 pair. The fixed rule produces one false alarm and the nearest model two. A more complex detector therefore does not automatically improve this fixture. Recorded library comparisons are replayed from verified local Python runs and the browser labels them as recordings.

## Verification

| Area | Evidence |
| --- | --- |
| Python reference | 11,118 CPython trace checks, 36 independent-engineering reference cases and 11 qualification function cases across all final cutoff settings |
| Scientific checks | 5,832 independently checked chronological observations, 96 capstone decisions, and reproducible statistics, NumPy, Pandas, scikit-learn and PyTorch checks |
| Browser regression | Chromium and WebKit across 375, 390, 430, 768, 820, 1024 and 1440 px |
| Accessibility | axe-core 4.10.3 reported zero WCAG 2.0 A/AA or 2.1 AA violations across 79 tested Chromium views. Manually inspected rendered figures and layouts, with browser automation for skip-link focus, keyboard entry, reduced motion, touch controls and text alternatives. |
| Touch layouts | WebKit iPhone 13 and iPad Pro 11 device profiles used touch gestures to enter the workshop, record an inspection and open the AI laboratory. These were emulated profiles. |
| Offline and storage | Fresh browser coverage for cache population, offline qualification and Python, progress/receipt download and progress import. Older Anomaly caches are removed only when they match the app scope. |
| Local performance sample | 675,638 encoded bytes for the initial page resources sampled on local Chromium, with a 1,018 ms load event in that run. The active offline cache contained 36 files and 1,319,749 body bytes including MicroPython. The audit enforces 800,000 and 1,500,000 byte caps for these respective measurements. |

The performance sample excludes service-worker prefetch and optional runtime execution from the initial page measurement. It is a local sample and does not represent mobile network latency. The install manifest has 192 px and 512 px icons plus an Apple touch icon. Actual Add to Home Screen behaviour on physical devices remains unverified.

## Scope and limits

The assessment is a local self-guided qualification over small synthetic fixtures. Its case checks verify the tested behaviour and do not certify professional competence. Bundled final fixtures can be inspected in source. Learner notes, code and progress remain on the device unless exported. The app needs an initial successful visit for offline use. Clearing site data clears progress and cached files, so export first. Screen reader testing, physical device testing and measured learning outcomes remain open. The automated accessibility scan does not establish full accessibility conformance.

## Reproduce

Use the commands in [TESTING.md](TESTING.md) for the browser and library checks. Run the audit with a local axe-core 4.10.3 script, installed Chromium, and Playwright WebKit. For example, set the `AXE_SCRIPT` environment variable to the installed package's `axe.min.js` path before running `python audit_release.py`. Use `WEBKIT_BIN` if the system needs an explicit WebKit executable. The audit prints machine-readable results and checks that observed page requests stay under the app URL.
