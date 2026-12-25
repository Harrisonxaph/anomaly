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
onmessage = async ({
  data: { source, cases, name, required, lesson, current, runtime },
}) => {
  try {
    if (source.length > 600 || source.split("\n").length > 12)
      throw Error("Use up to 12 short lines.");
    if (runtime === "change") {
      await runChange(source, cases, lesson);
      return;
    }
    if (runtime === "reconstruction") {
      await runReconstruction(source, cases, lesson);
      return;
    }
    if (runtime === "isolation") {
      await runIsolation(source, cases, lesson);
      return;
    }
    if (runtime === "clustering") {
      await runClustering(source, cases, lesson);
      return;
    }
    if (runtime === "learning") {
      await runLearning(source, cases, lesson);
      return;
    }
    if (runtime === "evaluation") {
      await runEvaluation(source, cases, lesson);
      return;
    }
    if (lesson >= 26) {
      await runSensors(source, cases, lesson);
      return;
    }
    if (lesson >= 20) {
      await runSpread(source, cases, lesson);
      return;
    }
    if (lesson >= 14) {
      await runStatistics(source, cases, current);
      return;
    }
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

// Numeric expressions over a four-element fixture. No user-defined calls,
// mutation, attribute lookups or arbitrary iteration.
async function runStatistics(source, cases, current) {
  const name = "(?:total|count|mean|low|high|spread|gap|reading|current)";
  const list = "(?:past|window)";
  const atom =
    "(?:" + name + "|[0-9]{1,3}|(?:min|max|sum|len) *[(] *" + list + " *[)])";
  const expr = atom + "(?: *[+/-] *" + atom + ")?";
  const statement = new RegExp(
    "^(?:" +
      name +
      " *= *" +
      expr +
      "|print *[(] *" +
      expr +
      "(?: *, *" +
      expr +
      ")? *[)]|window *= *past\\[[0-4]:[0-4]\\]) *$",
  );
  let loop = false,
    inside = false;
  for (const [i, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (!loop && /^for +reading +in +past *: *$/.test(line)) {
      loop = inside = true;
      continue;
    }
    if (/^if +count *>= *[1-4] *: *$/.test(line)) {
      inside = true;
      continue;
    }
    if (!line.startsWith(" ")) inside = false;
    if (
      !statement.test(inside && line.startsWith("    ") ? line.slice(4) : line)
    )
      throw Error(
        "Line " +
          (i + 1) +
          ". Use the names from the example, one arithmetic operation per line and four spaces inside a block. Check editor help.",
      );
  }
  const results = [];
  for (const past of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (t) => output.push(t),
    });
    py.runPython("past = " + JSON.stringify(past));
    py.globals.set("current", current);
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        "For past = [" +
          past.join(", ") +
          "], " +
          String(error) +
          (String(error).includes("ZeroDivision")
            ? " Count the entries before dividing."
            : " Check the first line named in the error."),
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// M5 uses numeric scalars only. The only exponent is the square root.
async function runSpread(source, cases, lesson) {
  const names = [
    ["current", "mean"],
    ["gap"],
    ["total", "count"],
    ["variance"],
    ["gap", "sd"],
    cases[0].length === 4
      ? ["current", "mean", "sd", "cutoff"]
      : ["score", "cutoff"],
  ][lesson - 20];
  const id =
    "(?:current|mean|gap|square|count|total|variance|sd|score|cutoff|warning|distance)";
  const atom = "(?:" + id + "|[0-9]{1,3}|0[.]5|abs[(]" + id + "[)])";
  const expression =
    atom + "(?: *[*][*] *0[.]5| *(?:>=|>|<=|<|[+*/-]) *" + atom + ")?";
  const statement = new RegExp(
    "^(?:" +
      id +
      " *= *" +
      expression +
      "|print *[(] *" +
      expression +
      " *[)]) *$",
  );
  let guarded = false;
  for (const [i, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (/^if +sd *> *0 *: *$/.test(line)) {
      guarded = true;
      continue;
    }
    if (!line.startsWith(" ")) guarded = false;
    if (
      !statement.test(guarded && line.startsWith("    ") ? line.slice(4) : line)
    )
      throw Error(
        "Line " +
          (i + 1) +
          ". Use the supplied names and one calculation per line. Check the editor help for supported expressions.",
      );
  }
  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    names.forEach((name, i) => py.globals.set(name, values[i]));
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        "Input [" +
          values.join(", ") +
          "]. " +
          String(error) +
          (String(error).includes("ZeroDivision")
            ? " Check if sd > 0 before dividing."
            : ""),
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// Validate a bounded expression grammar before executing it in MicroPython.
// Only the dictionary get method is exposed, on the supplied battery fixture.
async function runSensors(source, cases, lesson) {
  const name =
    "(?:readings|station|battery|tick|heat|level|features|temperature|charge|value|row|solar|oxygen)";
  const key = "[\"'](?:temperature|charge|solar|oxygen|t[1-4]|missing)[\"']";
  const choice = "(?:tick|" + key + ")";
  const lookup = name + "(?: *\\[ *" + choice + " *\\]){0,2}";
  const atom =
    "(?:" +
    lookup +
    "|None|[0-9]{1,3}|battery *[.]get *[(] *" +
    choice +
    " *[)])";
  const pair = atom + " *, *" + atom;
  const dictionary =
    "{ *" + key + " *: *" + atom + " *, *" + key + " *: *" + atom + " *}";
  const expression =
    "(?:" + atom + "|\\[ *" + pair + " *\\]|" + dictionary + ")";
  const statement = new RegExp(
    "^(?:" +
      name +
      " *= *" +
      expression +
      "|print *[(] *" +
      expression +
      "(?: *, *" +
      expression +
      ")? *[)]) *$",
  );
  const guard = new RegExp("^if +" + lookup + " +is +not +None *: *$");
  let guarded = false;
  for (const [i, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (guard.test(line)) {
      guarded = true;
      continue;
    }
    if (!line.startsWith(" ")) guarded = false;
    if (
      !statement.test(guarded && line.startsWith("    ") ? line.slice(4) : line)
    )
      throw Error(
        "Line " +
          (i + 1) +
          ". Use the supplied names, quoted keys, print or an if check for None. See editor help.",
      );
  }
  // All fixtures have text keys, ints, and nulls. JSON strings also form
  // Python literals here. The missing-value token needs Python spelling.
  const literal = (value) => JSON.stringify(value).replace(/\bnull\b/g, "None");
  const results = [];
  for (const input of cases) {
    const bindings =
      lesson === 26
        ? { heat: input[0], level: input[1] }
        : lesson === 28 || lesson === 29
          ? input
          : { readings: input };
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    for (const [key, value] of Object.entries(bindings))
      py.runPython(key + " = " + literal(value));
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        String(error) +
          (String(error).includes("KeyError")
            ? " Check the spelling or use battery.get(tick) for a missing timestamp."
            : " Check the named line and the indentation."),
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// Bounded scalar expressions and at most one loop over a supplied short list.
async function runEvaluation(source, cases, lesson) {
  const id =
    "(?:hot|low|warning|fault|result|match|count|total|tp|fp|fn|score)";
  const atom = "(?:" + id + "|True|False|[0-9]{1,3})";
  const clause = "(?:not +)?" + atom;
  const expression =
    "(?:" +
    clause +
    "(?: +(?:and|or) +" +
    clause +
    ")?|" +
    atom +
    " *[+/] *" +
    atom +
    ")";
  const statement = new RegExp(
    "^(?:" +
      id +
      " *= *" +
      expression +
      "|print *[(] *" +
      expression +
      " *[)]) *$",
  );
  const block = new RegExp("^if +(?:" + clause + "|" + atom + " *> *0) *: *$");
  let loop = false;
  for (const [i, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (!loop && lesson === 36 && /^for +match +in +matches *: *$/.test(line)) {
      loop = true;
      continue;
    }
    const indentation = line.match(/^ */)[0].length;
    const body = line.trim();
    if (
      (indentation === 0 || indentation === 4 || (loop && indentation === 8)) &&
      (statement.test(body) || block.test(body))
    )
      continue;
    throw Error(
      "Line " +
        (i + 1) +
        ". Use the supplied names and the operations shown in the lesson. Check the spaces in each block.",
    );
  }
  const names =
    lesson === 32 || lesson === 33
      ? ["hot", "low"]
      : lesson === 37
        ? ["tp", "fp"]
        : lesson === 38
          ? ["tp", "fn"]
          : ["warning", "fault"];
  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    if (lesson === 36)
      py.runPython(
        "matches = [" +
          values.map((v) => (v ? "True" : "False")).join(", ") +
          "]",
      );
    else names.forEach((name, i) => py.globals.set(name, values[i]));
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        String(error) +
          (String(error).includes("ZeroDivision")
            ? " Check the denominator before dividing."
            : ""),
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// Small numeric/list subset for the M8 plain Python exercises.
async function runLearning(source, cases, lesson) {
  const id =
    "(?:sample|features|past|model|reading|old|gap|distance|distances|score|gaps|ordered|index|cutoff|warning|vibration)";
  const number = "(?:" + id + "|[0-9]{1,3})";
  const subtraction = number + "(?: *- *" + number + ")?";
  const lookup =
    "(?:sample *\\[ *[\"']temperature[\"'] *\\]|(?:gaps|ordered|distances) *\\[ *(?:index|[0-3]) *\\])";
  const atom =
    "(?:" +
    number +
    "|" +
    lookup +
    "|abs *[(] *" +
    subtraction +
    " *[)]|min *[(] *distances *[)]|sorted *[(] *gaps *[)]|past *\\[ *[01]? *: *\\]|\\[ *(?:" +
    lookup +
    "|" +
    number +
    ") *\\])";
  const expr = atom + "(?: *(?:>=|>|<|-) *" + atom + ")?";
  const statement = new RegExp(
    "^(?:" + id + " *= *" + expr + "|print *[(] *" + expr + " *[)]) *$",
  );
  for (const [i, line] of source.split("\n").entries()) {
    if (line.trim() && !statement.test(line))
      throw Error(
        "Line " +
          (i + 1) +
          ". Use the supplied names and the operations from the lesson.",
      );
  }

  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    const fixture = [
      () => ({ sample: { temperature: values[0] } }),
      () => ({ past: values }),
      () => ({ reading: values[0], old: values[1] }),
      () => ({ distances: values }),
      () => ({ gaps: values[0], index: values[1] }),
      () => ({ score: values[0], cutoff: values[1] }),
      () => ({ vibration: values[0], old: values[1], cutoff: values[2] }),
    ][lesson - 39]();
    for (const [key, value] of Object.entries(fixture))
      py.runPython(key + " = " + JSON.stringify(value));
    try {
      py.runPython(source);
      if (lesson === 40)
        py.runPython(
          'assert model is not past, "Copy the whole list with a full slice."',
        );
    } catch (error) {
      throw Error(
        String(error) + " Check the named line and the supplied values.",
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// Small arithmetic subset for distance, scaling and neighbourhood drills.
async function runClustering(source, cases, lesson) {
  const id =
    "(?:dx|dy|gap|eps|squared|distance|reading|low|high|span|scaled|count|minimum|core|near|label|noise)";
  const atom = "(?:" + id + "|-?[0-9]{1,3}(?:[.][0-9]{1,3})?|True|False)";
  const power = atom + "(?: *[*][*] *(?:2|0[.]5))?";
  const difference = "[(] *" + atom + " *- *" + atom + " *[)]";
  const value =
    "(?:" +
    power +
    " *(?:[+/-]|==|>=|<=|>|<) *" +
    power +
    "|" +
    difference +
    " */ *" +
    atom +
    "|" +
    power +
    ")";
  const statement = new RegExp(
    "^(?:" + id + " *= *" + value + "|print *[(] *" + value + " *[)]) *$",
  );
  const guard = new RegExp("^if +" + atom + " +(?:>|==) *0 *: *$");
  let inside = false;
  for (const [i, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (guard.test(line)) {
      inside = true;
      continue;
    }
    if (!line.startsWith(" ")) inside = false;
    if (
      !statement.test(inside && line.startsWith("    ") ? line.slice(4) : line)
    )
      throw Error(
        "Line " +
          (i + 1) +
          ". Use the supplied names and the distance, scaling or comparison operations in the lesson.",
      );
  }

  const names = [
    ["dx", "dy"],
    ["reading", "low", "high"],
    ["gap", "eps"],
    ["count", "minimum"],
    ["label"],
    ["dx", "dy", "eps"],
  ][lesson - 45];
  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    names.forEach((name, i) => py.globals.set(name, values[i]));
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        String(error) +
          (String(error).includes("ZeroDivision")
            ? " Check whether the historical range is positive before dividing."
            : ""),
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// Scalar path arithmetic and one loop over the supplied short cut list.
async function runIsolation(source, cases, lesson) {
  const id =
    "(?:reading|cut|left|count|total|trees|mean|reference|exponent|score|cutoff|warning|average)";
  const atom =
    "(?:-?" +
    id +
    "|-?[0-9]{1,3}(?:[.][0-9]{1,3})?|True|False|sum *[(] *lengths *[)]|len *[(] *(?:lengths|cuts) *[)]|round *[(] *score *, *3 *[)])";
  const expr = atom + "(?: *(?:[+/-]|<=|>=|<|>|[*][*]) *" + atom + ")?";
  const statement = new RegExp(
    "^(?:" + id + " *= *" + expr + "|print *[(] *" + expr + " *[)]) *$",
  );
  let loop = false;
  for (const [i, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (!loop && lesson === 51 && /^for +cut +in +cuts *: *$/.test(line)) {
      loop = true;
      continue;
    }
    if (!statement.test(loop && line.startsWith("    ") ? line.slice(4) : line))
      throw Error(
        "Line " +
          (i + 1) +
          ". Use the supplied names and the arithmetic or comparisons in this lesson.",
      );
  }
  const fixtures = [
    (v) => ({ reading: v[0], cut: v[1] }),
    (v) => ({ cuts: v }),
    (v) => ({ lengths: v }),
    (v) => ({ mean: v[0], reference: v[1] }),
    (v) => ({ score: v[0], cutoff: v[1] }),
    (v) => ({ mean: v[0], reference: v[1], cutoff: v[2] }),
  ];
  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    for (const [key, value] of Object.entries(fixtures[lesson - 50](values)))
      py.runPython(key + " = " + JSON.stringify(value));
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        String(error) + " Check the named line and the supplied values.",
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// Bounded numeric expressions for the ordinary Python reconstruction exercises.
async function runReconstruction(source, cases, lesson) {
  const id =
    "(?:batch|rows|features|heat|vibration|code|w_heat|w_vibration|heat_back|vibration_back|gap_heat|gap_vibration|gap_solar|gap_charge|mse|weight|rate|gradient|updated|cutoff|warning)";
  const atom =
    "(?:" +
    id +
    "|-?[0-9]{1,3}(?:[.][0-9]{1,4})?|len *[(] *batch(?: *\\[ *0 *\\])? *[)])";
  const term = atom + "(?: *(?:[*][*] *2|[*] *" + atom + "))?";
  const pair = term + " *[+/-] *" + term;
  const expr =
    "(?:" +
    term +
    "|" +
    pair +
    "|[(] *" +
    pair +
    " *[)] */ *2|" +
    atom +
    " *(?:>=|>) *" +
    atom +
    ")";
  const statement = new RegExp(
    "^(?:" +
      id +
      " *= *" +
      expr +
      "|print *[(] *" +
      expr +
      "(?: *, *" +
      expr +
      ")? *[)]) *$",
  );
  for (const [index, line] of source.split("\n").entries()) {
    if (line.trim() && !statement.test(line))
      throw Error(
        "Line " +
          (index + 1) +
          ". Use the supplied names and the list or arithmetic operations from this lesson.",
      );
  }
  const fixtures = [
    (v) => ({ batch: v }),
    (v) => ({ heat: v[0], vibration: v[1] }),
    (v) => ({ code: v[0], w_heat: v[1], w_vibration: v[2] }),
    (v) => ({ gap_heat: v[0], gap_vibration: v[1] }),
    (v) => ({ weight: v[0], rate: v[1], gradient: v[2] }),
    (v) => ({ mse: v[0], cutoff: v[1] }),
    (v) => ({ gap_solar: v[0], gap_charge: v[1], cutoff: v[2] }),
  ];
  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    for (const [key, value] of Object.entries(fixtures[lesson - 55](values))) {
      // Feature inputs are floats even when the particular reading is integral.
      const literal =
        typeof value === "number" && lesson !== 55 && Number.isInteger(value)
          ? value.toFixed(1)
          : JSON.stringify(value);
      py.runPython(key + " = " + literal);
    }
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        String(error) + " Check the named line and the supplied values.",
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}

// A small Python subset for chronological means and quality guards.
async function runChange(source, cases, lesson) {
  const id =
    "(?:times|readings|index|past|count|baseline|reading|valid|fixed_gap|rolling_gap|cutoff|warning|fault|current|gap)";
  const atom =
    "(?:" +
    id +
    "|[0-9]{1,3}|None|True|False|(?:times|readings) *\\[ *(?:index|0) *\\]|(?:len|sum) *[(] *past *[)]|abs *[(] *current *- *baseline *[)])";
  const expression =
    "(?:" +
    atom +
    "(?: *(?:[+/-]|>=|>) *" +
    atom +
    ")?|fault +and +not +warning)";
  const statement = new RegExp(
    "^(?:" +
      id +
      " *= *" +
      expression +
      "|print *[(] *" +
      expression +
      "(?: *, *" +
      expression +
      ")? *[)]) *$",
  );
  const guard =
    /^if +(?:count *> *0|len *[(] *past *[)] *> *0|reading +is +not +None(?: +and +valid)?|warning +is +not +None) *: *$/;
  let guarded = false;
  for (const [index, line] of source.split("\n").entries()) {
    if (!line.trim()) continue;
    if (guard.test(line)) {
      guarded = true;
      continue;
    }
    if (!line.startsWith(" ")) guarded = false;
    if (
      !statement.test(guarded && line.startsWith("    ") ? line.slice(4) : line)
    )
      throw Error(
        "Line " +
          (index + 1) +
          ". Use the supplied names and the indexing, mean or quality check from this lesson.",
      );
  }
  const fixtures = [
    (v) => ({ times: v[0], readings: v[1], index: v[2] }),
    (v) => ({ past: v }),
    (v) => ({ past: v }),
    (v) => ({ reading: v[0], valid: v[1] }),
    (v) => ({ fixed_gap: v[0], rolling_gap: v[1], cutoff: v[2] }),
    (v) => ({ warning: v[0], fault: v[1] }),
    (v) => ({ current: v[0], past: v[1], cutoff: v[2] }),
  ];
  const results = [];
  for (const values of cases) {
    const output = [];
    const py = await loadMicroPython({
      heapsize: 131072,
      stdout: (line) => output.push(line),
    });
    for (const [key, value] of Object.entries(fixtures[lesson - 61](values))) {
      const literal = JSON.stringify(value).replace(
        /\b(null|true|false)\b/g,
        (token) => ({ null: "None", true: "True", false: "False" })[token],
      );
      py.runPython(key + " = " + literal);
    }
    try {
      py.runPython(source);
    } catch (error) {
      throw Error(
        String(error) +
          (String(error).includes("ZeroDivision")
            ? " Count valid earlier readings before dividing."
            : " Check the supplied names and block indentation."),
      );
    }
    results.push(output.length ? output.join("\n") : null);
  }
  postMessage({ results });
}
