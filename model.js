export const sensors = [
  // label, name, units, reading, limit, operator, past centre, x%, y%
  ["Engine temperature", "temperature", "°C", 95, 80, ">", 72, 84, 37],
  ["Solar generation", "solar", "kW", 64, 40, "<", 65, 21, 24],
  ["Battery charge", "charge", "%", 68, 25, "<", 66, 33, 55],
  ["Cabin oxygen", "oxygen", "%", 21, 19, "<", 21, 48, 41],
  ["Atmospheric pressure", "pressure", "kPa", 96, 90, "<", 96, 13, 58],
  ["Cooling efficiency", "cooling", "%", 89, 70, "<", 88, 62, 40],
  ["Robot vibration", "vibration", "mm/s", 4, 9, ">", 4, 39, 44],
  ["Computer utilisation", "usage", "%", 52, 85, ">", 55, 49, 59],
];
export const ops = {
  ">": (a, b) => a > b,
  ">=": (a, b) => a >= b,
  "==": (a, b) => a === b,
  "<": (a, b) => a < b,
  "<=": (a, b) => a <= b,
};
export const words = {
  ">": "greater than",
  ">=": "greater than or equal to",
  "==": "equal to",
  "<": "less than",
  "<=": "less than or equal to",
};
export function historyFor(i, seed) {
  let n = seed + i;
  return Array.from({ length: 23 }, () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return (
      sensors[i][6] +
      Math.floor((n / 4294967296) * (i === 3 ? 3 : 9)) -
      (i === 3 ? 1 : 4)
    );
  });
}
export function baseline(i = 0) {
  const [, , , value, limit, op] = sensors[i];
  return { i, value, limit, op, seed: 13 };
}
export const lessons = [
  [
    "Name a reading",
    "Give a number a name",
    "Imagine a labelled box on a desk. The label lets you find the number again. A variable is a name referring to a value.",
    "Point to the name on line 1. Change the reading by one. Which part stays the same?",
    "A name lets Python reuse a value.",
  ],
  [
    "Assignment",
    "Store a whole number",
    "Copy a dial reading onto a sticky note. Python reads the right side of = first and binds the name on the left. A whole number has type int (integer).",
    "Set the reading to 42. Step twice to see a second name refer to the same value.",
    "One = assigns a value. It does not ask a question.",
  ],
  [
    "Comparison",
    "Ask a yes or no question",
    "A height check asks whether you are taller than a mark. A comparison returns a Boolean (bool), either True or False. Two equals signs (==) ask whether the values match.",
    "Choose == and make the numbers match. Predict first, then change the reading by one.",
    "A comparison makes a Boolean. Assignment saves it.",
  ],
  [
    "Conditions",
    "Decide when to print",
    "Like a door that opens only with a valid pass, if lets Python enter a group of lines only when the test is True. A colon ends the test.",
    "Use 95 > 80. Step through the decision. Now use 80 > 80 and watch the last line get skipped.",
    "A false test skips the controlled lines.",
  ],
  [
    "Indentation",
    "See which lines belong to if",
    "Like items tucked under a heading, four leading spaces group the print call under if. A line back at the left margin runs regardless.",
    "Try 60 > 80. Move the last line left using the switch. Compare the two outputs.",
    "Spaces at the start of lines control grouping.",
  ],
  [
    "Boundary rules",
    "Decide whether a tie counts",
    "Think of a ticket for ages 12 and up. Exactly 12 qualifies. >= includes a tie and > excludes it. Likewise <= includes a tie and < excludes it.",
    "Compare 80 > 80 with 80 >= 80. Then lower the limit to 79. Which decisions change?",
    "You wrote the boundary. A learned model would derive behaviour from examples.",
  ],
];
export function trace(k, { i, value: v, op, limit: l }, outside = false) {
  const name = sensors[i][1],
    q = name + " " + op + " " + l,
    test = ops[op](v, l),
    b = test ? "True" : "False";
  const lines = [name + " = " + v],
    steps = [];
  function add(line, note, vars = {}, condition = "", output = "") {
    steps.push({ line, note, vars, condition, output });
  }
  const a = { [name]: v };
  add(
    1,
    "Read " +
      v +
      " first. Create the name " +
      name +
      " and assign that integer to it.",
    a,
  );
  if (k < 2) {
    const key = k ? "copy" : "reading";
    lines.push(key + " = " + name, "print(" + key + ")");
    let both = { ...a, [key]: v };
    add(
      2,
      "Look up " +
        name +
        " and assign its value to a second name, " +
        key +
        ".",
      both,
    );
    add(
      3,
      "Call print. The parentheses hold its input (argument). Without quotes, Python looks up " +
        key +
        " and displays " +
        v +
        ".",
      both,
      "",
      String(v),
    );
  } else {
    const decision = v + " " + op + " " + l + " → " + b;
    const why =
      "Is " +
      v +
      " " +
      words[op] +
      " " +
      l +
      "? " +
      b +
      ". " +
      (v === l
        ? test
          ? "This test accepts ties."
          : "This strict test excludes ties."
        : "");
    if (k === 2) {
      lines.push("alert = " + q, "print(alert)");
      let both = { ...a, alert: b };
      add(2, why + " Assign the result to alert.", both, decision);
      add(3, "print displays the Boolean stored in alert.", both, decision, b);
    } else {
      lines.push("if " + q + ":", '    print("Warning")');
      if (k === 4) lines.push((outside ? "" : "    ") + 'print("Checked")');
      add(
        2,
        why +
          (test ? " Enter the indented block." : " Skip the indented block."),
        a,
        decision,
      );
      if (test)
        add(
          3,
          "Four spaces place this call inside if. Quotes mark literal text (a string). Display Warning.",
          a,
          decision,
          "Warning",
        );
      if (k === 4 && (test || outside))
        add(
          4,
          outside
            ? "Back at the margin, print runs for either result."
            : "This call also belongs to if.",
          a,
          decision,
          (test ? "Warning\n" : "") + "Checked",
        );
    }
  }
  return { lines, steps };
}
