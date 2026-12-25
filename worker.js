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
onmessage = async ({ data: { source, cases, name, required, lesson } }) => {
  try {
    if (source.length > 600 || source.split("\n").length > 12)
      throw Error("Use up to 12 short lines.");
    if (lesson >= 10) {
      await runFunction(source, lesson, cases);
      return;
    }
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
// Only fixed signatures, one expression and an optional zero-argument call.
// Calls are never permitted in the body, apart from the built-in print.
async function runFunction(source, lesson, cases) {
  const lines = source
    .trimEnd()
    .split("\n")
    .filter((line) => line.trim());
  const header = [
    "def show():",
    "def show(reading):",
    "def check(reading):",
    "def check(reading, limit):",
  ][lesson - 10];
  if (
    lines[0]?.replaceAll(" ", "") !== header.replaceAll(" ", "") ||
    !lines[0].startsWith("def ")
  )
    throw Error("Start with " + header);
  const atom = "(?:reading|limit|[0-9]{1,3}|True|False|None)";
  const expr = atom + "(?: *(?:>=?|<=?|==) *" + atom + ")?";
  const body = new RegExp(
    "^    (?:return +" + expr + "|print *[(] *" + expr + " *[)]) *$",
  );
  if (
    !body.test(lines[1] || "") ||
    lines.length > 3 ||
    (lines[2] &&
      (lesson !== 10 ||
        lines[2].trim() !== "show()" ||
        lines[2].startsWith(" ")))
  )
    throw Error(
      "Use four spaces, then one print or return line. Only the first lesson needs a separate show() call.",
    );
  const results = [];
  for (const n of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (t) => output.push(t),
    });
    py.runPython(source);
    if (lesson === 11) py.runPython("show(" + n + ")");
    if (lesson >= 12) {
      py.runPython("answer = check(" + [n].flat().join(",") + ")");
      const result = py.globals.get("answer");
      if (output.length || typeof result !== "boolean")
        throw Error(
          "At " +
            n +
            ", " +
            (output.length ? "printed " + output.join(" ") + " but " : "") +
            "the caller received " +
            (result ?? "None") +
            ". Use return followed by a comparison. False is a Boolean too.",
        );
      results.push(result ? "True" : "False");
    } else results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}
