import { loadMicroPython } from "./runtime/micropython.mjs";
// Accept a small, non-recursive language. No attribute access, imports or user calls.
const atom = "(?:[a-z][a-z_]{0,24}|[0-9]{1,3})";
const expression = atom + "(?: *(?:==|>=?|<=?) *" + atom + ")?";
const allowed = new RegExp(
  "^ *(?:[a-z][a-z_]{0,24} *= *" +
    expression +
    "|if +" +
    expression +
    " *:|print *\\( *(?:" +
    expression +
    '|"[A-Za-z ]{0,40}") *\\)) *$',
);
onmessage = async ({ data: { source, cases, name, required } }) => {
  try {
    if (source.length > 600 || source.split("\n").length > 12)
      throw Error("Use up to 12 short lines.");
    for (const [i, line] of source.split("\n").entries()) {
      if (
        line.trim() &&
        (!allowed.test(line) ||
          /\b(?:import|from|raise|exec|eval|global|del|yield|lambda|print *=)\b/.test(
            line,
          ))
      )
        throw Error(
          "Line " +
            (i + 1) +
            ' is outside this lab. Use a name = value, comparison, if test: or print("Warning"). Check the colon and double quotes.',
        );
    }
    const results = [];
    for (const n of cases) {
      let output = [];
      const py = await loadMicroPython({
        heapsize: 131072,
        stdout: (line) => output.push(line),
      });
      py.globals.set(name, n);
      py.runPython(source);
      if (required) {
        const assigned = py.globals.get(required);
        const expected = required === "alert" ? n > 80 : n;
        if (assigned !== expected)
          throw Error(
            "For " +
              name +
              " = " +
              n +
              ", assign " +
              (required === "alert"
                ? expected
                  ? "True"
                  : "False"
                : expected) +
              " to " +
              required +
              " before printing. Check the name to the left of =.",
          );
      }
      results.push(output.length ? output.join("\n") : null);
    }
    postMessage({ results });
  } catch (e) {
    postMessage({ error: String(e).slice(0, 450) });
  }
};
