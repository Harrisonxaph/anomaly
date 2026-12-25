import { classify, tally } from "./evaluation.js";

export const history = [
  [64, 2],
  [66, 2.5],
  [68, 3],
  [70, 3.75],
  [72, 4],
  [74, 4.25],
  [76, 5],
  [80, 6],
];
export const validation = [
  [68, 3],
  [76, 5],
  [70, 5.5],
  [62, 2],
  [84, 7],
  [66, 2.5],
];
export const finalReadings = [
  [68, 2.75],
  [74, 4.5],
  [68, 5.5],
  [84, 7],
  [80, 3],
  [62, 1.5],
];
export const checkpoints = [0, 1, 10, 40, 120];
export const cutoffs = [0.002, 0.012, 0.05];
const truth = { validation: [11, 13], final: [17, 18, 19] };
export const teaching = [
  [0.25, 0.25],
  [0.25, 0.75],
  [0.75, 1],
  [0, 0.5],
];

export function transform(row) {
  return [(row[0] - 64) / 16, (row[1] - 2) / 4];
}

export function rebuild(input, weights) {
  const code = input[0] * weights.encode[0] + input[1] * weights.encode[1];
  const decoded = weights.decode.map((w) => code * w);
  const errors = decoded.map((v, i) => (input[i] - v) ** 2);
  return { input, code, decoded, errors, mse: (errors[0] + errors[1]) / 2 };
}

export function reconstructionReport(period, trained, cutoff, revealed) {
  const final = period === "final";
  const pairs = final ? finalReadings : validation;
  const rows = pairs.map(([heat, vibration], i) => {
    const time = i + (final ? 15 : 9);
    const mse = trained[period][i].mse;
    return {
      time,
      heat,
      vibration,
      mse,
      model: mse > cutoff,
      rule: heat > 78,
      ...(revealed ? { fault: truth[period].includes(time) } : {}),
    };
  });
  const count = (method) =>
    tally(rows.map((row) => ({ outcome: classify(row[method], row.fault) })));
  return {
    rows,
    ...(revealed ? { model: count("model"), rule: count("rule") } : {}),
  };
}

export const reconstructionLessons = [
  [
    "Give readings a shape",
    "Identify the rows and features of a tensor",
    "A spreadsheet has rows and columns. An input tensor is a rectangular array of numbers with a shape. Here each row is one observation and the two columns are scaled temperature and vibration. Start with a Python list of rows. In PyTorch a tensor can also track calculations for learning.",
    "Change the selected observation. Predict the number of input features. Compare a row with the whole batch.",
    "Shape tells you the number of observations and features. The column order must stay consistent.",
  ],
  [
    "Encode two readings as one number",
    "Apply two weights to make a one-number code",
    "You can combine two gauge readings into a weighted summary. Multiply each feature by a weight, then add the results. This encoder compresses two numbers into one. A small code limits what the model can remember.",
    "Use the classroom pair 0.25 and 0.75. Predict the code when both weights are 0.5.",
    "An encoder maps an input row to a smaller code. Weights determine what contributes to the code.",
  ],
  [
    "Decode the summary",
    "Reconstruct two features from the code",
    "A compressed summary can be expanded into an approximation. This decoder multiplies the one-number code by a separate weight for each output. The classroom decoder uses 1 for both weights. A learned decoder does not have to use equal weights.",
    "Change the input pair to get a different code. Predict both output values before stepping.",
    "The reconstructed row has the original shape. The bottleneck means some inputs cannot be recovered exactly.",
  ],
  [
    "Measure reconstruction error",
    "Average two squared reconstruction gaps",
    "A copy can capture one gauge better than another. Subtract each reconstructed value from its original, square each gap and take their mean. Squaring prevents positive and negative gaps from cancelling. Use the scaled features so temperature does not dominate simply because of units.",
    "Compare the equal pair with 0.25 and 0.75. Check both squared errors and the mean.",
    "Mean squared error (MSE) is the average squared gap. Zero means an exact match on this input.",
  ],
  [
    "Update a weight",
    "Follow one gradient descent update",
    "A gradient tells you how loss changes near a weight. Subtract the learning rate times the gradient to move in the direction that lowers loss locally. The learning rate sets the step size. This trace uses measured values for one encoder weight. PyTorch computes gradients from the full training batch and updates all four weights.",
    "Pick a recorded checkpoint. Predict whether the first encoder weight increases or decreases.",
    "An epoch here is one pass through all eight training rows. Lower training loss does not establish better fault detection.",
  ],
  [
    "Evaluate reconstruction warnings",
    "Compare reconstruction error with a validation cutoff",
    "An autoencoder can learn to reconstruct familiar relationships. A large error flags a reconstruction mismatch. A fault can still respect the learned relationship and reconstruct well. Compare the model with a fixed temperature rule on the same observations before revealing inspection outcomes.",
    "Choose t13 at 84 °C and 7 mm/s. At the middle cutoff, compare the two warnings against the inspection. Choose a cutoff on validation and lock it for the final period.",
    "Reconstruction measures fit to the learned pattern. Choose the cutoff separately and evaluate it with withheld inspection outcomes.",
  ],
];

export function reconstructionTrace(k, state, record) {
  const pair = teaching[state.aePoint ?? 0];
  const hand = rebuild(pair, { encode: [0.5, 0.5], decode: [1, 1] });
  const lines = [],
    steps = [];
  let vars = {},
    output = "";
  const decimal = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  function add(
    code,
    note,
    change = {},
    printed = "",
    floats = [],
    condition = "",
  ) {
    const line = lines.push(code);
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({ line, note, vars, output, floats, condition });
  }
  if (k === 55) {
    const batch = [pair, [0.75, 1]];
    add(
      "batch = [[" + pair.map(decimal).join(", ") + "], [0.75, 1.0]]",
      "Keep two rows in feature order.",
      { batch },
    );
    add("rows = len(batch)", "Count the outer list entries.", { rows: 2 });
    add("features = len(batch[0])", "Count values in the first row.", {
      features: 2,
    });
    add(
      "print(rows, features)",
      "Display rows and columns of this rectangular batch.",
      {},
      "2 2",
    );
  } else if (k === 56) {
    add(
      "heat = " + decimal(pair[0]),
      "Read the scaled temperature.",
      { heat: pair[0] },
      "",
      ["heat"],
    );
    add(
      "vibration = " + decimal(pair[1]),
      "Read the scaled vibration.",
      { vibration: pair[1] },
      "",
      ["heat", "vibration"],
    );
    add(
      "code = heat * 0.5 + vibration * 0.5",
      "Multiply each input by its weight and add.",
      { code: hand.code },
      "",
      ["heat", "vibration", "code"],
    );
    add(
      "print(code)",
      "Show the one-number representation.",
      {},
      decimal(hand.code),
      ["heat", "vibration", "code"],
    );
  } else if (k === 57) {
    add(
      "code = " + decimal(hand.code),
      "Start from the encoded value.",
      { code: hand.code },
      "",
      ["code"],
    );
    add(
      "heat_back = code * 1.0",
      "Reconstruct temperature.",
      { heat_back: hand.decoded[0] },
      "",
      ["code", "heat_back"],
    );
    add(
      "vibration_back = code * 1.0",
      "Reconstruct vibration.",
      { vibration_back: hand.decoded[1] },
      "",
      ["code", "heat_back", "vibration_back"],
    );
    add(
      "print(heat_back, vibration_back)",
      "Display the reconstructed pair in feature order.",
      {},
      hand.decoded.map(decimal).join(" "),
      ["code", "heat_back", "vibration_back"],
    );
  } else if (k === 58) {
    const fmt = (v) => decimal(v);
    add(
      "gap_heat = " + fmt(pair[0]) + " - " + fmt(hand.decoded[0]),
      "Compare original with reconstructed temperature.",
      { gap_heat: pair[0] - hand.decoded[0] },
      "",
      ["gap_heat"],
    );
    add(
      "gap_vibration = " + fmt(pair[1]) + " - " + fmt(hand.decoded[1]),
      "Compare original with reconstructed vibration.",
      { gap_vibration: pair[1] - hand.decoded[1] },
      "",
      ["gap_heat", "gap_vibration"],
    );
    add(
      "mse = (gap_heat ** 2 + gap_vibration ** 2) / 2",
      "Square each gap, add and divide by two.",
      { mse: hand.mse },
      "",
      ["gap_heat", "gap_vibration", "mse"],
    );
    add(
      "print(mse)",
      "Print this observation's mean squared error.",
      {},
      fmt(hand.mse),
      ["gap_heat", "gap_vibration", "mse"],
    );
  } else if (k === 59) {
    const model = record.checkpoints[state.aeCheckpoint ?? 0];
    const weight = model.encode[0];
    const next = weight - record.rate * model.gradient;
    add(
      "weight = " + decimal(weight),
      "Read the encoder's first weight at this checkpoint.",
      { weight },
      "",
      ["weight"],
    );
    add(
      "gradient = " + decimal(model.gradient),
      "Use the measured gradient for that weight.",
      { gradient: model.gradient },
      "",
      ["weight", "gradient"],
    );
    add(
      "rate = " + record.rate,
      "Set the learning rate used in the recorded run.",
      { rate: record.rate },
      "",
      ["weight", "gradient", "rate"],
    );
    add(
      "updated = weight - rate * gradient",
      "Subtract the gradient times the rate.",
      { updated: next },
      "",
      ["weight", "gradient", "rate", "updated"],
    );
    add(
      "print(updated)",
      "Display the value after one update.",
      {},
      decimal(next),
      ["weight", "gradient", "rate", "updated"],
    );
  } else {
    const error = record.validation[state.aeRow ?? 0].mse;
    const cutoff = cutoffs[state.aeCutoff ?? 1];
    const answer = error > cutoff ? "True" : "False";
    add(
      "mse = " + decimal(error),
      "Use the recorded reconstruction error.",
      { mse: error },
      "",
      ["mse"],
    );
    add(
      "cutoff = " + decimal(cutoff),
      "Set the chosen validation threshold.",
      { cutoff },
      "",
      ["mse", "cutoff"],
    );
    add(
      "warning = mse > cutoff",
      "Warn only above the threshold.",
      { warning: answer },
      "",
      ["mse", "cutoff"],
      "mse > cutoff → " + answer,
    );
    add(
      "print(warning)",
      "Show the decision before joining the inspection.",
      {},
      answer,
      ["mse", "cutoff"],
    );
  }
  return { lines, steps };
}

export function reconstructionExercise(k, task) {
  const kind = task === 2 ? 61 : k;
  const decimal = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const fixtures = {
    55: [
      "batch",
      [
        [
          [1, 2],
          [2, 4],
        ],
        [
          [1, 2],
          [1, 2],
          [1, 2],
        ],
        [[1, 2, 3]],
        [[1], [2], [3], [4]],
      ],
      "Print the number of rows, then the number of features.",
      "print(len(batch[0]), len(batch))",
      (...rows) => rows.length + " " + rows[0].length,
    ],
    56: [
      "heat and vibration",
      [
        [0.25, 0.25],
        [0.25, 0.75],
        [0.75, 1],
        [0, 0.5],
      ],
      "Print the code using weights of 0.5 for both inputs.",
      "print(heat + vibration)",
      (h, v) => decimal(h * 0.5 + v * 0.5),
    ],
    57: [
      "code and w_heat and w_vibration",
      [
        [0.25, 1, 1],
        [0.5, 1, 0.5],
        [1, 0.5, 1.5],
        [0.75, 1.5, 0.5],
      ],
      "Print both reconstructed values in feature order.",
      "print(code * w_vibration, code * w_heat)",
      (code, h, v) => [code * h, code * v].map(decimal).join(" "),
    ],
    58: [
      "gap_heat and gap_vibration",
      [
        [0.25, -0.25],
        [0, 0],
        [0.5, 0],
        [0.75, -0.25],
      ],
      "Print the mean of the two squared gaps.",
      "print((gap_heat + gap_vibration) / 2)",
      (h, v) => decimal((h * h + v * v) / 2),
    ],
    59: [
      "weight and rate and gradient",
      [
        [0.5, 0.25, -0.5],
        [0.5, 0.25, 0.5],
        [0.75, 0.25, 0],
        [0.25, 0.5, 0.25],
      ],
      "Print one updated weight after a gradient descent step.",
      "print(weight + rate * gradient)",
      (w, r, g) => decimal(w - r * g),
    ],
    60: [
      "mse and cutoff",
      [
        [0.25, 0.125],
        [0.125, 0.125],
        [0.0625, 0.125],
        [0, 0],
      ],
      "Print whether the error strictly exceeds cutoff.",
      "print(mse >= cutoff)",
      (m, c) => (m > c ? "True" : "False"),
    ],
    61: [
      "gap_solar and gap_charge and cutoff",
      [
        [0.5, 0, 0.125],
        [0.75, 0.25, 0.125],
        [0, 0, 0],
        [0.5, 0.5, 0.125],
      ],
      "Find MSE for the solar and charge reconstruction gaps. Print whether it strictly exceeds cutoff.",
      "mse = (gap_solar + gap_charge) / 2\nprint(mse >= cutoff)",
      (s, b, c) => ((s * s + b * b) / 2 > c ? "True" : "False"),
    ],
  };
  const [name, cases, prompt, broken, answer] = fixtures[kind];
  return {
    name,
    cases,
    prompt,
    broken,
    expected: cases.map((v) => answer(...v)),
    lesson: kind,
    runtime: "reconstruction",
    key: task + "-" + k,
  };
}
