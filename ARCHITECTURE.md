# Static architecture

The browser loads index.html, style.css and native modules. app.js owns page renderers, shared sensor state, input handling and version 1 evidence. model.js exports data, comparison functions, seeded history and a pure step builder. New detectors should consume explicit historical inputs, never the progress log. The Sensor Workshop begins with Mission Control controls. Future AI Laboratory and Incident Simulator can add renderers and model modules without inert tabs.

The lesson renderer consumes ordered steps containing line, explanation, variables, condition and cumulative output. Browser calculations are immediate. verify.py executes only trusted template combinations and compares the Python line events and post-line state. Author new templates and add them to verification together.

Challenges launches worker.js as a module for each submission. The small grammar admits assignments, integer and name comparisons, if and print. Reject unsupported syntax before execution. Use fresh MicroPython instances for four cases, each with a 128 KiB Python heap. No imported modules, arbitrary calls, attributes, loops or network operations in the accepted subset. Terminate on cancellation, edit, navigation, completion or six seconds. The heap cap excludes JS and WebAssembly overhead. The worker alone is not a sandbox for unrestricted code. Never broaden syntax without a security review.

LocalStorage key anomaly holds a validated JSON object. Drafts enter textarea.value, errors go to textContent. Import validates before replacement and asks for confirmation. No analytics, network submission or server persistence. Settings imports up to 5 MB. Storage quotas vary.

sw.js precaches the static shell and offline practice assets. Runtime bytes download in the background but instantiation waits for Run. Bump the cache version for every release. No backend routes or secrets. PWA installation depends on browser support.
