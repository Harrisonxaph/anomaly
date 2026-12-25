import { classify, tally } from "./evaluation.js";
import { nearest } from "./learning.js";

export const historical = [67, 69, 70, 71, 72, 73, 74, 90];
export const validationReadings = [62, 68, 74, 79, 88, 91];
export const finalReadings = [63, 69, 75, 83, 89, 95];
export const seeds = [7, 19];
export const tails = [25, 50];
const outcomes = { validation: [9, 13], final: [15, 19] };

// Each list sets an order of candidate cuts. For any group use the first
// cut strictly inside its range. Every historical value ends in its own leaf.
const splitOrders = [
  [82, 70.5, 68, 69.5, 72.5, 71.5, 73.5],
  [71.5, 74.5, 69.5, 68, 70.5, 72.5, 73.5],
  [69.5, 72.5, 82, 68, 70.5, 71.5, 73.5],
];

export function partitionPath(reading, tree) {
  let members = historical;
  const path = [];
  while (members.length > 1) {
    const cut = splitOrders[tree].find(
      (v) => v > members[0] && v < members.at(-1),
    );
    const left = reading <= cut;
    members = members.filter((v) => (left ? v <= cut : v > cut));
    path.push({ cut, left, members });
  }
  return path;
}

export function forestCutoff(record, tail) {
  const ordered = [...record.training].sort((a, b) => a - b);
  return ordered[Math.ceil((ordered.length * (100 - tail)) / 100) - 1];
}

const trainingDistances = historical.map((old, index) =>
  nearest(
    historical.filter((_, i) => i !== index),
    old,
  ),
);

export function forestReport(period, record, tail, reveal) {
  const later = period === "final";
  const readings = later ? finalReadings : validationReadings;
  const cutoff = forestCutoff(record, tail);
  const nearestCutoff = forestCutoff({ training: trainingDistances }, tail);
  const rows = readings.map((reading, i) => {
    const time = i + (later ? 15 : 9);
    const score = record[period][i];
    const forest = score > cutoff;
    const rule = reading > 85;
    const near = nearest(historical, reading) > nearestCutoff;
    return {
      time,
      reading,
      score,
      forest,
      rule,
      near,
      ...(reveal ? { fault: outcomes[period].includes(time) } : {}),
    };
  });
  const count = (method) =>
    tally(rows.map((row) => ({ outcome: classify(row[method], row.fault) })));
  return {
    rows,
    cutoff,
    nearestCutoff,
    ...(reveal
      ? { forest: count("forest"), rule: count("rule"), near: count("near") }
      : {}),
  };
}

export const isolationLessons = [
  [
    "Split a group of readings",
    "Send one reading through a decision",
    "A shelf divider separates items into two groups. In a tree, a split does the same with readings. At this divider a value at or below the cut goes left. A value above it goes right. Follow the condition and watch the selected reading keep one side.",
    "Choose the 90 °C example in tree A. Predict which side of the first cut will keep it.",
    "A split compares one feature against a threshold and keeps one branch.",
  ],
  [
    "Count the path",
    "Count the splits needed to isolate one example",
    "Counting doors along a corridor tells you how far you walked. In a tree each split takes one step. The path stops at a leaf when this teaching tree has one stored example left. The list in the worked example contains only the cuts the chosen reading visits.",
    "Step through tree A with 90 °C, then with 71 °C. Compare the number of splits.",
    "Sparse readings often need fewer splits. In a real forest a tree can also stop at a depth limit or with identical points.",
  ],
  [
    "Average several paths",
    "Combine path lengths from different trees",
    "One route can be unusually short by chance. Here three trees use different cut orders. Combine their path lengths with sum and divide by len, the number of paths. A real Isolation Forest uses seeded random choices to grow many trees.",
    "Compare the three lengths for 90 °C and 71 °C. Predict the average before stepping.",
    "An average reduces the effect of an unusually short or long path in one tree.",
  ],
  [
    "Turn a short path into a high score",
    "Read the direction of an isolation score",
    "A score can make short paths easier to flag. Divide the average path by a positive reference length, flip its sign, then use it as the exponent of 2. As the average path gets shorter, this score gets larger. The reference length in a real forest depends on its sample size.",
    "Change the selected reading. Compute the mean path first and predict the displayed score rounded to three decimals.",
    "A larger isolation score means easier to isolate under this convention. It does not give the probability of a fault.",
  ],
  [
    "Evaluate the fitted forest",
    "Convert a measured score into a warning",
    "The recorded scikit-learn forest fits only historical temperatures. Its score_samples values are more negative for more unusual readings, so this lab flips the sign. Use a cutoff chosen from historical scores and compare with the fixed rule and nearest model on the same validation observations.",
    "Switch seeds or historical tails. See which warnings change on validation. Lock a setting before seeing final inspections.",
    "Judge each method on held-out outcomes. Short paths and high scores still need an independent check.",
  ],
];

export function isolationTrace(k, state, records) {
  const point = state.isoPoint ?? 0;
  const reading = [90, 71, 67, 74][point];
  const path = partitionPath(reading, state.isoTree ?? 0);
  const lengths = splitOrders.map((_, t) => partitionPath(reading, t).length);
  const lines = [];
  const steps = [];
  let vars = {},
    output = "";
  const bool = (v) => (v ? "True" : "False");
  const decimal = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  function step(
    line,
    note,
    change = {},
    printed = "",
    floats = [],
    depth = 0,
    condition = "",
  ) {
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({ line, note, vars, output, floats, depth, condition });
  }
  if (k === 50) {
    const { cut, left } = path[0];
    lines.push(
      "reading = " + reading,
      "cut = " + cut,
      "left = reading <= cut",
      "print(left)",
    );
    const floats = Number.isInteger(cut) ? [] : ["cut"];
    step(1, "Load the fictional temperature.", { reading });
    step(
      2,
      "Set the partition threshold for the first split.",
      { cut },
      "",
      floats,
    );
    step(
      3,
      left
        ? "Keep the readings on the left."
        : "Keep the readings on the right.",
      { left: bool(left) },
      "",
      floats,
      1,
      "reading <= cut → " + bool(left),
    );
    step(
      4,
      "Display whether the left branch was selected.",
      {},
      bool(left),
      floats,
      1,
    );
  } else if (k === 51) {
    lines.push(
      "cuts = [" + path.map((p) => p.cut).join(", ") + "]",
      "count = 0",
      "for cut in cuts:",
      "    count = count + 1",
      "print(count)",
    );
    step(1, "Keep the chosen path in order.", { cuts: path.map((p) => p.cut) });
    step(2, "Start with zero splits.", { count: 0 });
    for (const [i, split] of path.entries()) {
      const floats = Number.isInteger(split.cut) ? [] : ["cut"];
      step(3, "Visit the next cut.", { cut: split.cut }, "", floats, i);
      step(
        4,
        "Count this split and keep the " +
          (split.left ? "left" : "right") +
          " group.",
        { count: i + 1 },
        "",
        floats,
        i + 1,
      );
    }
    const floats = Number.isInteger(path.at(-1).cut) ? [] : ["cut"];
    step(
      3,
      "The list is exhausted. One historical point remains.",
      {},
      "",
      floats,
      path.length,
    );
    step(
      5,
      "Print the path length.",
      {},
      String(path.length),
      floats,
      path.length,
    );
  } else if (k === 52) {
    const total = lengths.reduce((a, b) => a + b, 0);
    lines.push(
      "lengths = [" + lengths.join(", ") + "]",
      "total = sum(lengths)",
      "trees = len(lengths)",
      "mean = total / trees",
      "print(mean)",
    );
    step(1, "Collect the length from each teaching tree.", { lengths });
    step(2, "Add the lengths together.", { total });
    step(3, "Count the number of lengths.", { trees: lengths.length });
    step(
      4,
      "Divide the total by the tree count.",
      { mean: total / lengths.length },
      "",
      ["mean"],
    );
    step(
      5,
      "Display the average path length.",
      {},
      decimal(total / lengths.length),
      ["mean"],
    );
  } else if (k === 53) {
    const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const score = 2 ** (-mean / 4);
    lines.push(
      "mean = " + decimal(mean),
      "reference = 4",
      "exponent = -mean / reference",
      "score = 2 ** exponent",
      "print(round(score, 3))",
    );
    step(1, "Use the average from the three teaching trees.", { mean }, "", [
      "mean",
    ]);
    step(
      2,
      "Set the illustrative positive reference length.",
      { reference: 4 },
      "",
      ["mean"],
    );
    step(
      3,
      "Divide by the reference and reverse the sign.",
      { exponent: -mean / 4 },
      "",
      ["mean", "exponent"],
    );
    step(4, "Raise two to the negative exponent.", { score }, "", [
      "mean",
      "exponent",
      "score",
    ]);
    step(
      5,
      "Round for display. The stored score keeps full precision.",
      {},
      decimal(Number(score.toFixed(3))),
      ["mean", "exponent", "score"],
    );
  } else {
    const record = records[state.isoSeed ?? 0];
    const score = record.validation[state.isoRow ?? 0];
    const cutoff = forestCutoff(record, state.isoTail ?? 25);
    const alert = bool(score > cutoff);
    lines.push(
      "score = " + decimal(score),
      "cutoff = " + decimal(cutoff),
      "warning = score > cutoff",
      "print(warning)",
    );
    step(
      1,
      "Read the sign-flipped score recorded from the seeded forest.",
      { score },
      "",
      ["score"],
    );
    step(
      2,
      "Read the cutoff chosen from the recorded historical scores.",
      { cutoff },
      "",
      ["score", "cutoff"],
    );
    step(
      3,
      "Flag the reading only if the score exceeds the cutoff.",
      { warning: alert },
      "",
      ["score", "cutoff"],
      0,
      "score > cutoff → " + alert,
    );
    step(
      4,
      "Display the decision before joining inspection outcomes.",
      {},
      alert,
      ["score", "cutoff"],
    );
  }
  return { lines, steps };
}

export function isolationExercise(k, task) {
  const kind = task === 2 ? 55 : k;
  const fixtures = {
    50: [
      "reading and cut",
      [
        [90, 82],
        [71, 82],
        [82, 82],
        [0, 1],
      ],
      "Print whether the reading goes left. A tie goes left.",
      "print(reading < cut)",
      (r, c) => (r <= c ? "True" : "False"),
    ],
    51: [
      "cuts",
      [[82], [], [71, 72, 73], [68, 70]],
      "Use a counter to print how many cuts are in the path.",
      "count = 0\nfor cut in cuts:\n    count = count + 2\nprint(count)",
      (...cuts) => String(cuts.length),
    ],
    52: [
      "lengths",
      [[1, 3, 2], [4, 4], [2, 4, 6], [1]],
      "Find and print the average path length.",
      "print(sum(lengths))",
      (...xs) => (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1),
    ],
    53: [
      "mean and reference",
      [
        [2, 4],
        [4, 4],
        [8, 4],
        [4, 8],
      ],
      "Print the isolation score rounded to three decimals. Use the negative ratio as the exponent of 2.",
      "exponent = mean / reference\nscore = 2 ** exponent\nprint(round(score, 3))",
      (m, r) => String(Number((2 ** (-m / r)).toFixed(3))),
    ],
    54: [
      "score and cutoff",
      [
        [0.68, 0.65],
        [0.65, 0.65],
        [0.42, 0.65],
        [0.5, 0.4],
      ],
      "Print whether the isolation score strictly exceeds the cutoff.",
      "print(score >= cutoff)",
      (score, cutoff) => (score > cutoff ? "True" : "False"),
    ],
    55: [
      "mean and reference and cutoff",
      [
        [2, 4, 0.6],
        [4, 4, 0.5],
        [8, 4, 0.3],
        [2, 4, 0.8],
      ],
      "Calculate the unrounded score from the cooling path average. Print whether it exceeds the cutoff.",
      "exponent = mean / reference\nscore = 2 ** exponent\nprint(score > cutoff)",
      (m, r, c) => (2 ** (-m / r) > c ? "True" : "False"),
    ],
  };
  const [name, cases, prompt, broken, answer] = fixtures[kind];
  return {
    name,
    cases,
    prompt,
    broken,
    expected: cases.map((values) => answer(...values)),
    lesson: kind,
    runtime: "isolation",
    key: task + "-" + k,
  };
}
