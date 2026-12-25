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
    const stream = name === "readings";
    let loopSeen = false;
    for (const [i, line] of source.split("\n").entries()) {
      if (
        name === "first and second" &&
        /^readings *= *\[ *(?:first|second) *, *(?:first|second) *\] *$/.test(
          line,
        )
      )
        continue;
      if (stream) {
        if (/^for +reading +in +readings *:$/.test(line)) {
          if (loopSeen) throw Error("Use one loop over readings.");
          loopSeen = true;
          continue;
        }
        if (
          /^ *(?:count *= *count *[+] *1|(?:print *[(] *readings\[[0-9]\] *[)]|[a-z_]+ *= *readings\[[0-9]\])) *$/.test(
            line,
          )
        )
          continue;
      }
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
      if (name === "first and second") {
        py.globals.set("first", n[0]);
        py.globals.set("second", n[1]);
      } else if (stream) py.runPython("readings = " + JSON.stringify(n));
      else py.globals.set(name, n);
      try {
        py.runPython(source);
      } catch (error) {
        const hint = String(error).includes("IndexError")
          ? " Count from index 0. A single item has no index 1."
          : "";
        throw Error(
          "Input " + JSON.stringify(n) + " · " + String(error) + hint,
        );
      }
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
