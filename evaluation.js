export const limits = [70, 80, 100];
export const outcomes = {
  tp: "True positive",
  fp: "False positive",
  tn: "True negative",
  fn: "False negative",
};

// Fictional readings and independent simulated inspection outcomes.
// Threshold experiments use only the earlier period.
const periods = {
  tuning: [
    [1, 68, 64],
    [2, 92, 18],
    [3, 87, 62],
    [4, 80, 21],
    [5, 77, 56],
    [6, 83, 50],
  ],
  final: [
    [7, 84, 61],
    [8, 97, 19],
    [9, 75, 49],
    [10, 69, 72],
    [11, 80, 22],
    [12, 89, 17],
  ],
};
const verifiedFaults = new Set([2, 4, 8, 9, 11, 12]);

export function predictions(period, limit) {
  return periods[period].map(([time, heat, charge]) => ({
    time,
    heat,
    charge,
    warning: heat > limit,
  }));
}
export function scoreRows(readings) {
  return readings.map((row) => {
    const fault = verifiedFaults.has(row.time);
    return { ...row, fault, outcome: classify(row.warning, fault) };
  });
}
export function classify(warning, fault) {
  if (warning) return fault ? "tp" : "fp";
  return fault ? "fn" : "tn";
}
export function tally(rows) {
  const counts = { tp: 0, fp: 0, tn: 0, fn: 0 };
  for (const row of rows) counts[row.outcome]++;
  return counts;
}

export const evaluationLessons = [
  [
    "Require both checks",
    "Combine two Boolean checks with and",
    "A maintenance hatch may need two keys. Both checks must pass. A Boolean value is either True or False. Python’s and gives True here only when the engine is hot and the battery is low.",
    "Compare t2 with t3. Find the first check whose result changes.",
    "With Boolean inputs, and needs both values to be True.",
  ],
  [
    "Allow either check",
    "Combine two Boolean checks with or",
    "Either of two doors can let you into a room. Python’s or gives True here when at least one check is True. It also gives True when both checks pass.",
    "Use the same t2 and t3 inputs. Predict what changes when or replaces and.",
    "With Boolean inputs, or needs at least one True.",
  ],
  [
    "Reverse a check",
    "Flip a Boolean value with not",
    "A switch is either on or off. Ask whether it is off and the answer reverses. Python’s not turns True into False and False into True.",
    "Compare t2 with the boundary at t4 using an 80 °C limit.",
    "A False warning means the rule stayed quiet. The station can still have a fault.",
  ],
  [
    "Name the four outcomes",
    "Compare a warning with a verified outcome",
    "A detector is like a smoke alarm. Compare what the alarm said with a separate inspection. Positive means the rule warned. True means the rule agreed with the inspection. Read the four cases in the guide, then classify an observation yourself.",
    "At an 80 °C limit, inspect t3 and t4. Which had a warning without a fault? Which had a fault without a warning?",
    "The warning uses temperature alone. Inspection results are joined afterward to evaluate it.",
  ],
  [
    "Count outcomes",
    "Tally one type of result across a sequence",
    "Make one tally mark for each matching observation. Try counting each outcome in the table by hand first. Then choose an outcome and watch Python loop through the matching flags. Add one only where the flag is True.",
    "At an 80 °C limit, tally false alarms. Change the limit to 100 °C and try again.",
    "The four counts add up to the number of observations. Each observation belongs to one cell.",
  ],
  [
    "Calculate precision",
    "Find the fraction of warnings that were correct",
    "Of all the times an alarm rang, how many were real problems? Divide true positives by all warnings, which are true positives plus false positives. A ratio of 0.5 means one out of two. With zero warnings, there is no fraction to calculate.",
    "Count warnings at 80 °C. Then choose 100 °C and step through the denominator check.",
    "Precision uses warnings as its denominator. No warnings means precision is undefined.",
  ],
  [
    "Calculate recall",
    "Find the fraction of verified faults detected",
    "Of all the real problems, how many did the alarm catch? Divide true positives by all faults, which are true positives plus false negatives. If there were no faults, there is no fraction to calculate.",
    "Compare 70 and 80 °C on the earlier period. Then lock a limit and inspect the later period below.",
    "Recall measures fault coverage. Choose a limit on earlier data and keep it fixed for final evaluation.",
  ],
];

export function evaluationTrace(k, state) {
  const rows = scoreRows(predictions("tuning", state.evalLimit ?? 80));
  const row = rows[state.evalRow ?? 1];
  const outcome = state.evalKind ?? "fp";
  let lines = [],
    steps = [],
    vars = {},
    output = "";
  const bool = (value) => (value ? "True" : "False");
  function step(line, note, change = {}, printed = "", condition = "", floats) {
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({
      line,
      note,
      vars,
      output,
      condition,
      ...(floats ? { floats } : {}),
    });
  }
  if (k < 36) {
    const low = row.charge < 25;
    const [symbol, expr, result] = [
      ["low", "warning and low", row.warning && low],
      ["low", "warning or low", row.warning || low],
      ["low", "not warning", !row.warning],
      ["fault", "warning and not fault", row.warning && !row.fault],
    ][k - 32];
    const other = symbol === "low" ? low : row.fault;
    lines = [
      "warning = " + row.heat + " > " + (state.evalLimit ?? 80),
      ...(k === 34
        ? []
        : [
            symbol +
              " = " +
              (symbol === "low" ? row.charge + " < 25" : bool(other)),
          ]),
      "result = " + expr,
      "print(result)",
    ];
    step(1, "Compare the engine temperature with the limit.", {
      warning: bool(row.warning),
    });
    if (k !== 34)
      step(
        2,
        symbol === "low"
          ? "Check for low battery charge."
          : "Read the separate inspection result.",
        { [symbol]: bool(other) },
      );
    step(
      lines.length - 1,
      k === 35
        ? "A false alarm needs a warning and no verified fault."
        : "Apply the Boolean operation.",
      { result: bool(result) },
    );
    step(lines.length, "Print the Boolean result.", {}, bool(result));
  } else if (k === 36) {
    const matches = rows.map((r) => r.outcome === outcome);
    lines = [
      "matches = [" + matches.map(bool).join(", ") + "]",
      "count = 0",
      "for match in matches:",
      "    if match:",
      "        count = count + 1",
      "print(count)",
    ];
    step(
      1,
      "Each flag shows whether one observation matches " +
        outcomes[outcome].toLowerCase() +
        ".",
      { matches },
    );
    step(2, "Begin with an empty tally.", { count: 0 });
    for (const [i, match] of matches.entries()) {
      step(3, "Visit t" + rows[i].time + ".", { match: bool(match) });
      step(
        4,
        match
          ? "This observation matches. Count it."
          : "Skip this observation.",
        {},
        "",
        "match → " + bool(match),
      );
      if (match) step(5, "Add one to the tally.", { count: vars.count + 1 });
    }
    step(3, "The iterator has reached the end of the list.");
    step(6, "Print the final tally.", {}, String(vars.count));
  } else {
    const { tp, fp, fn } = tally(
      k === 38 && state.evalQuiet ? rows.filter((row) => !row.fault) : rows,
    );
    const other = k === 37 ? "fp" : "fn";
    const counts = [tp, k === 37 ? fp : fn];
    const total = counts[0] + counts[1];
    lines = [
      "tp = " + counts[0],
      other + " = " + counts[1],
      "total = tp + " + other,
      "if total > 0:",
      "    score = tp / total",
      "    print(score)",
    ];
    step(1, "Save the true positive count.", { tp: counts[0] });
    step(2, "Save the " + outcomes[other].toLowerCase() + " count.", {
      [other]: counts[1],
    });
    step(3, "Count " + (k === 37 ? "all warnings." : "all verified faults."), {
      total,
    });
    step(
      4,
      total
        ? "The denominator is positive. Divide inside the block."
        : "The ratio is undefined. Skip division and print.",
      {},
      "",
      "total > 0 → " + bool(!!total),
    );
    if (total) {
      const score = counts[0] / total;
      step(5, "Divide correct warnings by the total.", { score }, "", "", [
        "score",
      ]);
      step(
        6,
        "Print the fraction as a decimal.",
        {},
        Number.isInteger(score) ? score.toFixed(1) : String(score),
        "",
        ["score"],
      );
    }
  }
  return { lines, steps };
}

export function evaluationExercise(k, task) {
  const lesson = task === 2 ? 39 : k;
  const pairs = [
    [true, false],
    [false, true],
    [true, true],
    [false, false],
  ];
  let name, cases, prompt, broken, expected;
  if (lesson <= 35 || lesson === 39) {
    const [left, right, expression, wrong, objective, check] = {
      32: [
        "hot",
        "low",
        "hot and low",
        "hot or low",
        "both checks pass",
        (a, b) => a && b,
      ],
      33: [
        "hot",
        "low",
        "hot or low",
        "hot and low",
        "either check passes",
        (a, b) => a || b,
      ],
      34: [
        "warning",
        "fault",
        "not warning",
        "warning",
        "warning is False",
        (a) => !a,
      ],
      35: [
        "warning",
        "fault",
        "warning and not fault",
        "warning and fault",
        "the observation is a false positive",
        (a, b) => a && !b,
      ],
      39: [
        "warning",
        "fault",
        "not warning and fault",
        "warning and fault",
        "the cooling observation is a missed fault",
        (a, b) => !a && b,
      ],
    }[lesson];
    name = left + " and " + right;
    cases = pairs;
    prompt =
      "Print True exactly when " + objective + ". Print False otherwise.";
    broken = "print(" + wrong + ")";
    expected = pairs.map(([a, b]) => (check(a, b) ? "True" : "False"));
  } else if (lesson === 36) {
    name = "matches";
    cases = [[true, false, true], [], [false], [true, true, true, true]];
    expected = ["2", "0", "0", "4"];
    prompt = "Count the True entries in matches, then print the final count.";
    broken =
      "count = 0\nfor match in matches:\n    count = count + 1\nprint(count)";
  } else {
    const other = lesson === 37 ? "fp" : "fn";
    name = "tp and " + other;
    cases = [
      [1, 1],
      [0, 0],
      [3, 0],
      [0, 3],
    ];
    expected = ["0.5", null, "1.0", "0.0"];
    prompt =
      "Print " +
      (lesson === 37 ? "precision" : "recall") +
      " from the supplied counts. Print nothing if the denominator is zero.";
    broken = "total = tp + " + other + "\nprint(tp / total)";
  }
  return {
    name,
    cases,
    prompt,
    broken,
    expected,
    lesson,
    runtime: "evaluation",
    key: task + "-" + k,
  };
}
