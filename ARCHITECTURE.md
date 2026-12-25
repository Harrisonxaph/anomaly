# Static architecture

The browser loads index.html, style.css and native modules. app.js owns page renderers, shared sensor state, input handling and version 1 evidence. model.js exports data, comparison functions, seeded history and a pure step builder. New detectors should consume explicit historical inputs, never the progress log. The Sensor Workshop begins with Mission Control controls. Future AI Laboratory and Incident Simulator can add renderers and model modules without inert tabs.

The lesson renderer consumes ordered steps containing line, explanation, variables, condition and cumulative output. Browser calculations are immediate. verify.py executes only trusted template combinations and compares the Python line events and post-line state. Author new templates and add them to verification together.

Challenges launches worker.js as a module for each submission. The small grammar admits assignments, integer and name comparisons, if and print. Reject unsupported syntax before execution. Use fresh MicroPython instances for four cases, each with a 128 KiB Python heap. No imported modules, arbitrary calls, attributes, unrestricted loops or network operations in the accepted subset. Terminate on cancellation, edit, navigation, completion or six seconds. The heap cap excludes JS and WebAssembly overhead. The worker alone is not a sandbox for unrestricted code. Never broaden syntax without a security review.

LocalStorage key anomaly holds a validated JSON object. Drafts enter textarea.value, errors go to textContent. Import validates before replacement and asks for confirmation. No analytics, network submission or server persistence. Settings imports up to 5 MB. Storage quotas vary.

sw.js precaches the static shell and offline practice assets. Runtime bytes download in the background but instantiation waits for Run. Bump the cache version for every release. No backend routes or secrets. PWA installation depends on browser support.

## M2 extension

monitoring.js adds pure sequence generation, four lesson templates and exercise cases. app.js selects either trace builder. An index marks the active sample and visit marks a successful loop binding. Jumping reads the stored post-line snapshot, so repeated values at different positions remain distinct. Exhaustion executes the loop header once more. Observation jumps do not create a second simulation clock or automatically grant guided completion.

The worker additionally permits a two-name list literal in the list-building task. Later tasks allow single-digit indexing into readings, one top-level for loop over the supplied short list and the exact counter increment. The exercise runner creates Python lists from trusted numeric fixtures. It still runs actual submitted statements in MicroPython. Unsupported syntax is rejected before execution. No nested loops, methods, user-controlled imports or general calls are enabled.

## M3 and hosting

functions.js supplies four authored lesson traces. Each call records definition, entry, body and resumption separately. The viewer highlights the calling line twice because the caller must wait for the function to finish. Caller names persist while parameter bindings disappear on resumption. A value returned to the caller is distinct from the accumulated output.

The M3 worker permits the requested signature, a single print or return expression and a separate show() call in lesson 11. Its harness supplies numeric arguments in later exercises. It inspects the actual Boolean returned by MicroPython and independently captures print output. No calls within expressions, recursion, new libraries or increased resource limits.

Pages serves a static release at /anomaly/ with relative URLs. The service worker caches the subdirectory shell and local interpreter assets. Each release preserves the complete public source tree, documentation, tests and screenshots. The publishing commit has the previous gh-pages tip as its only parent. The release helper stops if tracked published files would be deleted. Keep offline assets in sw.js aligned with new modules.

## M4 history windows

statistics.js builds deterministic sequences, historical slices, six authored Python templates, predictions and test cases. The current selector is a zero-based offset internally. The interface numbers observations starting at one. The renderer shows the Python type of division results even for whole-valued floats. The manual table slices the series independently at each test position. The service worker precaches the module for offline use.

The worker admits bounded numeric expressions, sum, len, min, max, a single loop over four integers, a count guard, simple list slices and print. It checks the supported grammar before executing the submitted text in a fresh MicroPython instance. Only the supplied data and the current reading are injected. The existing cancellation and resource limits apply. No new dependencies or external code submission.

## M5 statistical detection

spread.js constructs historical populations and the held-out score. The lesson inspector traces a one-pass tally over previously centred observations and shows the input variance explicitly in later templates. The scale uses full precision for decisions and caps only the marker position at ±3. A prediction or completing the trace opens the scale. Values and verdicts remain readable as text.

record_libraries.py uses CPython statistics and NumPy to check the historical data produced by the app. library-records.js contains recorded text keyed by sensor, profile and denominator correction. Records use strings to retain decimal distinctions such as 2.0. The app skips unavailable combinations. Neither library is emulated or downloaded in the browser.

The restricted M5 MicroPython editor receives scalar inputs only. It allows numeric assignments, a single arithmetic or comparison operation per expression, abs, square root by a fixed exponent, a positive-spread guard and print. No imports, attributes, loops, recursion or arbitrary exponents. The existing worker timeout, input and heap limits still apply.

M6 keeps the four-timestamp fixture, plain Python trace templates and practice cases in sensors.js. The worker validates a bounded set of dictionary expressions and executes practice in MicroPython. pandas-records.js stores the verified results generated by record_pandas.py. Both modules are precached with the core application. Optional timestamp and fixture fields extend existing version 1 progress files with defaults for older exports.

M7 stores deterministic readings and independent inspection flags in evaluation.js. The predictor consumes only temperature and the selected limit. The scorer joins inspection truth by timestamp after prediction. The final report stores its locked limit independently of the earlier controls and persists the reveal state with optional version 1 progress fields. As a static offline lesson, it withholds inspection labels in the interface while the fixture data remains visible in source.

M8 keeps the historical reference, prediction and scoring phases separate in learning.js. Six authored configurations are checked against actual scikit-learn fits by record_sklearn.py. The generated sklearn-records.js file provides offline library output. The interactive model and CPython-verified inspector use the equivalent browser calculations. Live exercises remain in the restricted local MicroPython worker. Optional version 1 progress fields retain validation reveal and the locked final configuration.

M9 adds a deterministic historical fixture, Min–Max coordinates and plain DBSCAN expansion in clustering.js. The browser groups core chains, attaches border neighbours and labels unassigned points as noise. dbscan-records.js is generated from actual scikit-learn fits for all 18 setting combinations. The SVG plot has text equivalents through the point picker, coordinate table and selected-point summary. Version 1 local progress accepts optional cluster controls so earlier exports continue to load.

M10 uses three fixed teaching partition orders in isolation.js. The visualizer reads the executed split count to render the retained side, and the CSS animation is disabled when reduced motion is requested. isolation-records.js stores actual fitted forest scores and mean corrected paths by seed and period. The browser consumes those scores to evaluate configuration choices and locks the final setup through optional version 1 progress fields. Inspection labels are joined only after prediction.

M11 keeps the fixtures, plain scalar replay and reporting in reconstruction.js. record_autoencoder.py trains a deterministic CPU PyTorch model and records five loss and weight checkpoints, gradients and later reconstructions. torch-records.js is a small offline record. The browser uses the saved values for reports and plain replay for training-checkpoint probes. Measured inspection outcomes remain separate from model inputs. Optional version 1 fields preserve checkpoint, validation state and the locked final cutoff.

M12 adds the deterministic fixture and chronological scoring logic in monitoring-change.js. Stream generation and detector inputs exclude physical inspection outcomes. Comparison joins scripted truth after warning generation. Timeline playback is controlled separately from Python stepping and pauses on navigation. The chart includes text equivalents and the final report stores a frozen scenario, seed, window and cutoff in optional version 1 progress fields. No external library is required.

M13 adds a separate independent engineering page under Challenges. engineering.js holds task contracts and validates optional version 1 evidence. engineering-cases.js contains distinct offline assessment fixtures. engineering-language.js validates a bounded function subset and engineering-worker.js runs fresh MicroPython cases with typed returns, unchanged-input checks and a six-second cancellation limit. The UI withholds hidden inputs and outputs. Bundled cases remain inspectable in source. A review references a passing record by index and its code stays available in the evidence history. Learner text is rendered as text, and exporting progress neither transmits nor executes it.

M14 uses qualification.js for aligned fictional feeds, fit-only feature scales, prediction and post-prediction assessment. The frozen profile and optional qualification fields extend the version 1 progress record. The engineering worker runs seven distinct function cases and one final batch check using the frozen limits. Qualification records can be exported as local JSON. The PWA manifest has raster install icons. Service worker activation removes older Anomaly caches only when they contain this scope's app script.
