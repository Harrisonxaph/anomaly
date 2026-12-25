# M0 decisions

- Native modules, CSS, HTML and SVG keep the small deterministic lab inspectable without React, TypeScript, Vite or a package build. Reconsider typed components when multiple simulation views share a complex state model.
- LocalStorage supports this small synchronous record. Move to IndexedDB before adding long histories, large datasets or multiple projects.
- Pyodide offers broad CPython package support but adds distribution and startup cost for a handful of statements. Chose the smaller WebAssembly MicroPython build with a guarded worker. Reassess compatibility and isolation before adding libraries.
- Use Python 3.12 with standard tracing and Node for deterministic checks. Playwright covers real engines. Vitest and pytest would add runners without a current need for fixtures or mocking. No paid CI.
- An adjustable latest reading keeps the learner in control. Seeded historical context stays still during predictions. Continuous replay belongs to M2. Numerical and ML packages are deferred to their teaching gates.
