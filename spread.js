import { sensors } from "./model.js";
import { floatText } from "./statistics.js";
import { listText } from "./monitoring.js";

export const spreadLessons = [
  [
    "Signed deviations",
    "Measure how far a reading sits from the mean",
    "A thermometer reads 70 when the usual value is 72. Subtract 72 from 70 to get −2. A deviation keeps direction. Negative means below the mean, positive means above. The historical mean is our reference.",
    "Use the engine example. Change the test from 76 to 68. Which value changes sign? Try Empty and see why a mean needs data.",
    "Deviation = reading minus historical mean. Keep the test reading separate.",
  ],
  [
    "Squared deviations",
    "Prevent opposite gaps from cancelling",
    "Imagine two people standing two steps either side of a marker. Their signed positions −2 and +2 add to zero. Multiply each by itself instead. Both squares are 4. In Python * means multiplication.",
    "Compare the squares for 76 and 68 with the same reference of 72. Try 72 itself. Check the historical squares in the table.",
    "Squaring removes direction and gives large gaps more weight. Squared temperatures have units of °C².",
  ],
  [
    "Variance",
    "Combine all the historical squares",
    "For 70, 74, 70, 74 the mean is 72. Four squares of 4 total 16. Divide by 4 to get a population variance of 4. To estimate a wider population from a random sample, divide by 3 instead. Estimating the mean from these same readings leaves one fewer independent deviation.",
    "Switch between Population and Sample. Watch the divisor change while the total stays fixed. Try one reading in each mode.",
    "Population variance divides by the number of readings. Sample variance divides by one fewer and requires at least two. Sensor readings may be correlated, so a random sample assumption needs checking.",
  ],
  [
    "Standard deviation",
    "Return spread to the sensor’s units",
    "A square with area 4 has side length 2. The square root undoes squaring. A variance of 4 °C² gives a standard deviation of 2 °C. Python uses ** for a power. The power 0.5 takes the square root of a nonnegative number.",
    "Compare Narrow with Wide. Then try Flat. Check the recorded statistics and NumPy comparison below.",
    "Standard deviation describes spread in the original units. Flat observations have zero spread.",
  ],
  [
    "Z-scores",
    "Express a gap in standard deviations",
    "A reading of 76 is 4 above 72. With a standard deviation of 2 that is 2 steps above the mean. A Z-score divides the signed gap by the historical standard deviation. The sensor units cancel.",
    "Compare 76 and 68 on the engine example. Switch to Wide with the same reading. What happens to the score? Try Flat.",
    "A Z-score has direction but no units. When spread is zero, division is undefined. No score does not mean normal.",
  ],
  [
    "Statistical warnings",
    "Turn a score into a two-sided rule",
    "Two steps below the mean can matter as much as two above. Python’s built-in abs gives distance from zero. For example, abs(-2) gives 2. A rule using >= 2 flags both −2 and +2, including ties.",
    "Use 76, 75 and 68 with the narrow engine example. Change the cutoff to 3. Compare the result with the manual station rule. Try Flat and One reading.",
    "The mean and spread come from past data. A person chooses the cutoff. A score is neither a fault probability nor proof of a fault.",
  ],
];
export const profiles = ["Narrow", "Wide", "Flat", "One reading", "Empty"];
export function distribution(s) {
  const base = sensors[s.i][6];
  const past = [[-2, 2, -2, 2], [-4, 4, -4, 4], [0, 0, 0, 0], [0], []][
    s.pattern ?? 0
  ].map((n) => base + n);
  const mean = past.length ? past.reduce((a, b) => a + b) / past.length : null;
  const squares = past.map((v) => (v - mean) ** 2);
  const total = squares.reduce((a, b) => a + b, 0);
  const correction = s.k >= 22 ? (s.ddof ?? 0) : 0;
  const divisor = past.length - correction;
  const variance = divisor > 0 ? total / divisor : null;
  const sd = variance === null ? null : Math.sqrt(variance);
  const score = sd > 0 ? (s.value - mean) / sd : null;
  return {
    past,
    mean,
    squares,
    total,
    correction,
    divisor,
    variance,
    sd,
    score,
    cutoff: s.cutoff ?? 2,
  };
}

export function spreadTrace(k, s) {
  const {
    past,
    mean,
    squares,
    correction,
    divisor,
    variance,
    sd,
    score,
    cutoff,
  } = distribution({ ...s, k });
  const lines = [],
    steps = [],
    vars = {},
    floats = new Set();
  let indent = "";
  function step(line, note, { condition = "", output = "", index = -1 } = {}) {
    steps.push({
      line,
      note,
      condition,
      output,
      index,
      vars: { ...vars },
      floats: [...floats],
    });
  }
  function assign(name, expression, value, note, float = false) {
    const n = lines.push(indent + name + " = " + expression);
    if (value === null) return;
    vars[name] = value;
    if (float) floats.add(name);
    step(
      n,
      note,
      name === "warning"
        ? { condition: Math.abs(score) + " >= " + cutoff + " → " + value }
        : {},
    );
  }
  function guard(name, note) {
    const ok = vars[name] > 0;
    const n = lines.push(indent + "if " + name + " > 0:");
    step(n, ok ? "Positive. Enter the indented block." : note, {
      condition: vars[name] + " > 0 → " + (ok ? "True" : "False"),
    });
    indent += "    ";
    return ok;
  }
  function print(name) {
    const n = lines.push(indent + "print(" + name + ")");
    if (Object.hasOwn(vars, name))
      step(n, "Display " + name + ".", {
        output: floats.has(name) ? floatText(vars[name]) : String(vars[name]),
      });
  }
  if (k <= 22 || variance === null) {
    assign(
      "past",
      listText(past),
      past,
      "Use earlier observations only. The current value is held out.",
    );
    assign("count", "len(past)", past.length, "Count the historical entries.");
    if (k >= 22)
      assign(
        "divisor",
        correction ? "count - 1" : "count",
        divisor,
        correction
          ? "Allow for estimating the mean by subtracting one."
          : "Use the whole population count.",
      );
    const ok = guard(
      k >= 22 ? "divisor" : "count",
      "Too little history. Skip the calculation. There is no result to print.",
    );
    assign(
      "mean",
      "sum(past) / count",
      ok ? mean : null,
      "Divide the total by the full count, even for a sample.",
      true,
    );
    if (k < 22) {
      const gap = mean === null ? null : s.value - mean;
      assign(
        "gap",
        s.value + " - mean",
        gap,
        "Subtract the reference from the test value.",
        true,
      );
      if (k === 21)
        assign(
          "square",
          "gap * gap",
          gap === null ? null : gap * gap,
          "Multiply the gap by itself. Two negative factors give a positive result.",
          true,
        );
      print(k === 20 ? "gap" : "square");
    } else {
      assign(
        "total",
        "0.0",
        ok ? 0 : null,
        "Start a decimal tally at zero.",
        true,
      );
      const loop =
        lines.push(
          "    for reading in past:",
          "        gap = reading - mean",
          "        total = total + gap * gap",
        ) - 2;
      if (ok) {
        past.forEach((reading, index) => {
          vars.reading = reading;
          step(loop, "Visit past item " + (index + 1) + ".", { index });
          vars.gap = reading - mean;
          floats.add("gap");
          step(loop + 1, "Subtract " + mean + " from " + reading + ".", {
            index,
          });
          vars.total += squares[index];
          step(
            loop + 2,
            "Multiply first, then add " + squares[index] + " to the tally.",
            { index },
          );
        });
        step(loop, "All past readings have been visited.");
      }
      assign(
        "variance",
        "total / divisor",
        variance,
        "Divide the squared total by " + divisor + ".",
        true,
      );
      print("variance");
    }
  } else {
    assign(
      "variance",
      floatText(variance),
      variance,
      "Reuse the variance calculated from the historical table.",
      true,
    );
    assign(
      "sd",
      "variance ** 0.5",
      sd,
      "Take the square root to restore the original units.",
      true,
    );
    if (k === 23) print("sd");
    else {
      assign("mean", floatText(mean), mean, "Reuse the historical mean.", true);
      assign(
        "gap",
        s.value + " - mean",
        s.value - mean,
        "Compare the separate test reading with the mean.",
        true,
      );
      guard(
        "sd",
        "Zero spread. Skip division. This case needs review, not a normal verdict.",
      );
      assign(
        "score",
        "gap / sd",
        score,
        "Divide by standard deviation to measure the gap in units of spread.",
        true,
      );
      if (k === 25)
        assign(
          "warning",
          "abs(score) >= " + cutoff,
          score === null ? null : Math.abs(score) >= cutoff ? "True" : "False",
          "Compare the unsigned distance with the chosen cutoff.",
        );
      print(k === 24 ? "score" : "warning");
    }
  }
  return { lines, steps };
}

export const spreadHints = [
  "Subtract mean from current.",
  "Multiply gap by itself.",
  "Divide total by count for the population.",
  "Use ** 0.5 to take the square root.",
  "Divide gap by sd only when sd is positive.",
  "Use abs and include ties.",
];
export function spreadExercise(k, task) {
  const battery = task === 2,
    b = battery ? 66 : 72,
    d = battery ? 3 : 2;
  if (k === 25 && battery) {
    const cases = [
      [60, 66, 3, 2],
      [67, 66, 2, 2],
      [72, 66, 3, 2],
      [66, 66, 0, 2],
    ];
    return {
      lesson: k,
      key: task + "-" + k,
      name: "current, mean, sd, cutoff",
      cases,
      expected: cases.map(([current, mean, sd, cutoff]) =>
        sd > 0
          ? Math.abs((current - mean) / sd) >= cutoff
            ? "True"
            : "False"
          : null,
      ),
      prompt:
        "Build a battery detector. When sd is positive, subtract mean from current, divide the gap by sd and print whether the absolute score reaches or exceeds cutoff. Print nothing for zero spread.",
    };
  }
  const sets = [
    [
      [b - 2, b],
      [b + 1, b],
      [b, b],
      [b - 4, b],
    ],
    [[-d], [0], [d], [d + 2]],
    [
      [4 * d * d, 4],
      [0, 4],
      [18, 2],
      [16, 4],
    ],
    [[d * d], [0], [1], [16]],
    [
      [-2 * d, d],
      [0, d],
      [3 * d, d],
      [1, 0],
    ],
    [
      [-2, 2],
      [1, 2],
      [2, 2],
      [2, 3],
    ],
  ];
  const i = k - 20,
    cases = sets[i];
  const expected = cases.map(([x, y]) =>
    [
      () => String(x - y),
      () => String(x * x),
      () => floatText(x / y),
      () => floatText(Math.sqrt(x)),
      () => (y ? floatText(x / y) : null),
      () => (Math.abs(x) >= y ? "True" : "False"),
    ][i](),
  );
  return {
    lesson: k,
    key: task + "-" + k,
    name: [
      "current, mean",
      "gap",
      "total, count",
      "variance",
      "gap, sd",
      "score, cutoff",
    ][i],
    cases,
    expected,
    prompt: [
      "Print the signed gap between current and mean.",
      "Print the square of gap.",
      "Print population variance. total is the sum of squared deviations.",
      "Print the standard deviation from variance.",
      "Print the Z-score only when sd is positive. Otherwise print nothing.",
      "Print True when the absolute score reaches or exceeds cutoff. Otherwise print False.",
    ][i],
    broken: [
      "print(mean - current)",
      "print(gap + gap)",
      "print(total / 2)",
      "print(variance * 0.5)",
      "if sd > 0:\n    print(gap * sd)",
      "print(score >= cutoff)",
    ][i],
  };
}
