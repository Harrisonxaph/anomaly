import { sensors, ops } from "./model.js";

export const functionLessons = [
  [
    "Define and call",
    "Run a named group of instructions",
    "A recipe can sit on a shelf until you use it. def gives a group of steps a name. Here show is that name. Empty parentheses mean it needs no inputs. The colon introduces its indented body. The line that asks it to run is the caller. Calling show() runs that body.",
    "Step past the definition. Does anything print yet? Turn off the call and step again. Change the sensor reading and watch the number inside the definition change.",
    "Defining a function stores instructions. Writing its name with parentheses calls it.",
  ],
  [
    "Parameters and arguments",
    "Pass a reading into a function",
    "Think of an empty box on a form. A parameter is the name of the box in the definition. An argument is the value supplied when calling. Python binds the argument to the local name reading during the call.",
    "Try 95 and then 80. Which line changes? Watch reading appear inside show and disappear when the call finishes.",
    "The same body can process many inputs. Each call gets its own local names.",
  ],
  [
    "Print or return",
    "Keep a result for later use",
    "Imagine a colleague announcing a decision or handing you a written answer. print displays a value. return sends a value back to the calling line. The caller stores it in result. Without an explicit return, Python gives back None, a special value meaning no result.",
    "Step through return first. Then switch to print inside check. Compare the text in the output with the value assigned to result.",
    "Printing a Boolean and returning one have different effects. False is a decision. None means no value was supplied.",
  ],
  [
    "Reusable detectors",
    "Use one rule with two sensors",
    "A size gauge can check different parts if you give it the right limit each time. Commas separate the two parameters. Python pairs arguments by position. First comes the reading, then its limit. Each call returns a Boolean to its own caller.",
    "Use the engine preset. Compare 79, 80 and 81 with a limit of 80. Then select >=. Watch how the second call uses a different limit without changing the definition.",
    "A function packages a human decision rule. Its thresholds still come from people. A warning alone cannot verify a fault.",
  ],
];

export function peer(s) {
  const candidates = s.op.startsWith("<") ? [2, 1] : [6, 0];
  return candidates.find((i) => i !== s.i);
}
const bool = (v) => (v ? "True" : "False");
export function functionTrace(k, s) {
  const simple = k < 12,
    name = simple ? "show" : "check",
    v = s.value,
    l = s.limit;
  const parameters = ["", "reading", "reading", "reading, limit"][k - 10];
  const body =
    k === 10
      ? String(v)
      : k === 11
        ? "reading"
        : "reading " + s.op + " " + (k === 12 ? l : "limit");
  const prints = simple || (k === 12 && s.printOnly);
  const lines = [
    "def " + name + "(" + parameters + "):",
    "    " + (prints ? "print(" + body + ")" : "return " + body),
  ];
  const steps = [],
    globals = { [name]: "function" },
    output = [];
  function step(
    line,
    note,
    locals = {},
    condition = "",
    phase = "Caller",
    returned,
  ) {
    steps.push({
      line,
      note,
      vars: { ...globals, ...locals },
      condition,
      phase,
      returned,
      output: output.join("\n"),
    });
  }
  step(
    1,
    "Define " + name + ". Store the instructions and skip the indented body.",
    {},
    "",
    "Definition",
  );
  if (k === 10 && s.omitCall) {
    lines.push('print("Ready")');
    output.push("Ready");
    step(3, "Only this separate print runs. No line called show.");
    return { lines, steps };
  }
  function call(i, value, limit, target) {
    const args = k === 10 ? [] : k === 13 ? [value, limit] : [value];
    const line = lines.push(
      (target ? target + " = " : "") + name + "(" + args.join(", ") + ")",
    );
    const local =
      k === 10 ? {} : k === 13 ? { reading: value, limit } : { reading: value };
    const result = simple ? value : bool(ops[s.op](value, limit));
    const condition = simple
      ? ""
      : value + " " + s.op + " " + limit + " → " + result;
    const returned = prints ? "None" : result;
    step(
      line,
      "Call " +
        name +
        " for " +
        sensors[i][0] +
        ". " +
        (args.length
          ? "Bind " +
            args.join(" and ") +
            " to " +
            parameters +
            " inside the function."
          : "Jump to the body with no arguments."),
      local,
      "",
      "Call",
    );
    if (prints) output.push(result);
    step(
      2,
      prints
        ? "Display " +
            result +
            ". Reach the end without return, so the call gives back None."
        : "Evaluate the comparison and return " + result + " without printing.",
      local,
      condition,
      "Inside " + name,
      returned,
    );
    if (target) globals[target] = returned;
    step(
      line,
      "Resume the calling line. " +
        (target
          ? "Assign " + returned + " to " + target + "."
          : "The caller ignores None.") +
        " Names created inside the call now go out of scope. The caller cannot use them.",
      {},
      "",
      "Resume",
    );
    if (target) {
      lines.push("print(" + target + ")");
      output.push(returned);
      step(line + 1, "Display the value saved in " + target + ".");
    }
  }
  call(s.i, v, l, simple ? "" : k === 12 ? "result" : "first");
  if (k === 13) {
    const i = peer(s);
    call(i, sensors[i][3], sensors[i][4], "second");
  }
  return { lines, steps };
}

export function functionExercise(k, task) {
  const battery = task === 2,
    limit = battery ? 25 : 80,
    op = battery ? "<" : ">";
  const cases = [limit - 1, limit, limit + 1, battery ? 68 : 95].map((v, i) =>
    k === 13 ? [v, i === 3 ? (battery ? 70 : 100) : limit] : v,
  );
  const expected = cases.map((n) =>
    k === 10
      ? String(limit)
      : k === 11
        ? String(n)
        : bool(k === 12 ? ops[op](n, limit) : ops[op](...n)),
  );
  const prompt = [
    "Define show() to print " + limit + " and call it once.",
    "Define show(reading) to print the supplied reading.",
    "Define check(reading) to return whether reading " +
      op +
      " " +
      limit +
      ". Do not print inside check.",
    "Define check(reading, limit) to return whether reading " +
      op +
      " limit. Use both arguments and leave printing to the caller.",
  ][k - 10];
  const broken = [
    "def show():\n    print(80)",
    "def show(reading):\n    print(95)",
    "def check(reading):\n    print(reading > 80)",
    "def check(reading, limit):\n    return reading > 80",
  ][k - 10];
  return {
    name: k === 13 ? "reading, limit" : "reading",
    key: task + "-" + k,
    cases,
    expected,
    prompt,
    broken,
    lesson: k,
  };
}
