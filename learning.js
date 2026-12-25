import { classify, tally } from "./evaluation.js";

export const trainingSets = [
  [66, 68, 70, 71, 72, 75, 79, 84],
  [66, 68, 70, 71, 72, 75, 89, 95],
];
export const contamination = [0, 25, 50];
export const validation = [63, 69, 74, 81, 88, 95];
export const finalReadings = [62, 72, 76, 84, 91, 100];
const inspections = { validation: [9, 13], final: [15, 19] };

export function nearest(past, reading) {
  return Math.min(...past.map((old) => Math.abs(reading - old)));
}

export function fitHistory(profile, percent) {
  const past = trainingSets[profile];
  const gaps = past.map((old, index) =>
    nearest(
      past.filter((_, i) => i !== index),
      old,
    ),
  );
  const ordered = [...gaps].sort((a, b) => a - b);
  const index = Math.ceil((ordered.length * (100 - percent)) / 100) - 1;
  return { past, gaps, ordered, index, cutoff: ordered[index] };
}

export function predictHistory(period, model) {
  const final = period === "final";
  return (final ? finalReadings : validation).map((reading, i) => {
    const score = nearest(model.past, reading);
    return {
      time: i + (final ? 15 : 9),
      reading,
      score,
      learned: score > model.cutoff,
      rule: reading > 85,
    };
  });
}

export function evaluateHistory(period, predictions) {
  const rows = predictions.map((prediction) => ({
    ...prediction,
    fault: inspections[period].includes(prediction.time),
  }));
  const countsFor = (method) =>
    tally(
      rows.map((row) => ({
        outcome: classify(row[method], row.fault),
      })),
    );
  return { rows, learned: countsFor("learned"), rule: countsFor("rule") };
}

export const learningLessons = [
  [
    "Choose a feature",
    "Give the detector one numeric input",
    "A person checking a machine can read its gauge without reading the inspection report. Give this detector one feature, the engine temperature in °C. Put each feature row in a list, even with one feature. The inspection outcome stays separate for evaluation.",
    "Change the validation observation and predict the one-item list.",
    "A feature is an input. An inspection label describes a verified outcome.",
  ],
  [
    "Fit to past readings",
    "Store a history the detector can query",
    "Think of keeping a small reference collection. Fit means construct a model from examples. Here the entire model is a stored list of older readings. In ordinary Python, [:] copies the list from start to end. Change the later reading to see that it cannot change the fitted history.",
    "Switch between the two histories. Then change the validation observation and check that the model stays the same.",
    "This unsupervised fit receives historical features only. A supervised model would also use labelled outcomes while fitting.",
  ],
  [
    "Measure distance",
    "Find the absolute difference between two readings",
    "A ruler gives the same distance between two marks whichever way you measure. Subtract the stored temperature from the new reading and use abs to remove the sign. The result is a distance in °C.",
    "Choose t9 at 63 °C and the historical point 66 °C. Predict the distance and check the signed gap.",
    "Distance here is absolute difference in one dimension.",
  ],
  [
    "Find the nearest example",
    "Reduce a list of gaps to its smallest value",
    "To find the closest shop, compare every distance and keep the shortest one. In Python, min returns the smallest value. The worked example uses three past temperatures so you can check each gap by hand. The full detector does the same for all eight.",
    "Pick another validation observation. Predict which of the three gaps min will return.",
    "The nearest distance is an anomaly score. Larger means farther from the examples, with no guarantee of a fault.",
  ],
  [
    "Set a score cutoff",
    "Choose a cutoff from ordered historical scores",
    "Imagine sorting old deliveries by how late they were. To check a new delivery you can choose a point near the end of that list. Each old reading here is scored against the other old readings, so it cannot be its own nearest neighbour. sorted returns a new list in ascending order.",
    "Compare the 0%, 25% and 50% settings. Inspect the selected index and the cutoff. Check whether repeated scores can affect how many points exceed it.",
    "This contamination setting chooses a historical tail. A strict greater-than check leaves ties unflagged. The percentage does not establish a fault rate.",
  ],
  [
    "Predict, then evaluate",
    "Apply the fitted cutoff without reading the outcome",
    "A screening check flags cases for review. The detector compares the nearest distance with its learned cutoff. A manual rule uses a fixed upper limit instead. Compare both predictions with validation inspections only after prediction. Select a setup using validation, then freeze it for the later period.",
    "Compare the two histories at t14. Keep the validation reading fixed while changing the fitted data. Find where a warning changes.",
    "Keep fitting, prediction and evaluation separate. A learned model may miss faults a simple rule catches.",
  ],
];

export function learningTrace(k, state) {
  const model = fitHistory(state.learnProfile ?? 0, state.learnPercent ?? 25);
  const reading = validation[state.learnRow ?? 0];
  const old = model.past[state.learnPast ?? 0];
  const list = (values) => "[" + values.join(", ") + "]";
  const lines = [],
    steps = [];
  let vars = {},
    output = "";
  function add(code, note, change = {}, printed = "", condition = "") {
    const line = lines.push(code);
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({ line, note, vars, output, condition });
  }
  if (k === 39) {
    add(
      'sample = {"temperature": ' + reading + "}",
      "Save the numeric reading in a record.",
      { sample: { temperature: reading } },
    );
    add(
      'features = [sample["temperature"]]',
      "Select one number and put it in a row.",
      { features: [reading] },
    );
    add("print(features)", "Print the feature row.", {}, list([reading]));
  } else if (k === 40) {
    add("past = " + list(model.past), "Provide the historical readings.", {
      past: model.past,
    });
    add(
      "model = past[:]",
      "Copy every historical value into the fitted reference.",
      { model: model.past },
    );
    add("print(model)", "Inspect the stored reference.", {}, list(model.past));
  } else if (k <= 42) {
    add("reading = " + reading, "Set the later reading to score.", { reading });
    if (k === 41) {
      add("old = " + old, "Select one older reading.", { old });
      add("gap = reading - old", "Subtract to find the signed gap.", {
        gap: reading - old,
      });
      add("distance = abs(gap)", "Keep the size of the gap.", {
        distance: Math.abs(reading - old),
      });
      add(
        "print(distance)",
        "Print the distance in degrees.",
        {},
        String(Math.abs(reading - old)),
      );
    } else {
      for (const [i, past] of model.past.slice(0, 3).entries()) {
        const name = ["first", "second", "third"][i];
        add(
          name + " = abs(reading - " + past + ")",
          "Measure the distance to " + past + " °C.",
          { [name]: Math.abs(reading - past) },
        );
      }
      const gaps = [vars.first, vars.second, vars.third];
      add(
        "distances = [first, second, third]",
        "Collect the three distances.",
        { distances: gaps },
      );
      add("score = min(distances)", "Keep the smallest distance.", {
        score: Math.min(...gaps),
      });
      add(
        "print(score)",
        "Print the score for this three-reading example.",
        {},
        String(Math.min(...gaps)),
      );
    }
  } else if (k === 43) {
    add(
      "gaps = " + list(model.gaps),
      "Use historical distances with each point excluded from its own search.",
      { gaps: model.gaps },
    );
    add(
      "ordered = sorted(gaps)",
      "Order the distances from smallest to largest.",
      { ordered: model.ordered },
    );
    add(
      "index = " + model.index,
      "Use the selected tail to pick a zero-based index.",
      { index: model.index },
    );
    add("cutoff = ordered[index]", "Read the cutoff at that position.", {
      cutoff: model.cutoff,
    });
    add(
      "print(cutoff)",
      "Display the cutoff applied to later scores.",
      {},
      String(model.cutoff),
    );
  } else {
    const score = nearest(model.past, reading);
    const warning = score > model.cutoff ? "True" : "False";
    add(
      "score = " + score,
      "Use the nearest distance to all eight older examples.",
      { score },
    );
    add(
      "cutoff = " + model.cutoff,
      "Use the cutoff set from the historical scores.",
      { cutoff: model.cutoff },
    );
    add(
      "warning = score > cutoff",
      "Warn only if the score exceeds the cutoff.",
      { warning },
      "",
      "score > cutoff → " + warning,
    );
    add(
      "print(warning)",
      "Display the prediction before checking the inspection.",
      {},
      warning,
    );
  }
  return { lines, steps };
}

export function learningExercise(k, task) {
  const kind = task === 2 ? 45 : k;
  const fixtures = {
    39: [
      "sample",
      [[63], [95], [68], [0]],
      "Print a one-item feature list using the temperature in sample.",
      'print(sample["temperature"])',
      (v) => "[" + v + "]",
    ],
    40: [
      "past",
      [[66, 68], [], [70], [70, 71, 72]],
      "Copy past with a full slice and print model.",
      "model = past[1:]\nprint(model)",
      (...v) => "[" + v.join(", ") + "]",
    ],
    41: [
      "reading and old",
      [
        [63, 66],
        [72, 71],
        [71, 71],
        [73, 80],
      ],
      "Print the absolute distance between reading and old.",
      "print(reading - old)",
      (a, b) => String(Math.abs(a - b)),
    ],
    42: [
      "distances",
      [
        [3, 5, 7],
        [8, 1, 5],
        [5, 2, 0],
        [2, 2, 2],
      ],
      "Print the smallest value in distances.",
      "print(distances[0])",
      (...v) => String(Math.min(...v)),
    ],
    43: [
      "gaps and index",
      [
        [[2, 1, 3], 0],
        [[3, 0, 2], 1],
        [[2, 4, 2], 2],
        [[5, 1, 7, 2], 1],
      ],
      "Sort gaps and print the value at index.",
      "print(gaps[index])",
      (gaps, index) => String([...gaps].sort((a, b) => a - b)[index]),
    ],
    44: [
      "score and cutoff",
      [
        [4, 3],
        [3, 3],
        [2, 3],
        [0, 0],
      ],
      "Print whether the score strictly exceeds cutoff.",
      "print(score >= cutoff)",
      (score, cutoff) => (score > cutoff ? "True" : "False"),
    ],
    45: [
      "vibration and old and cutoff",
      [
        [7, 3, 3],
        [0, 3, 3],
        [3, 3, 0],
        [1, 5, 2],
      ],
      "Print whether the absolute difference between vibration and old exceeds cutoff.",
      "distance = vibration - old\nprint(distance > cutoff)",
      (v, old, cutoff) => (Math.abs(v - old) > cutoff ? "True" : "False"),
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
    runtime: "learning",
    key: task + "-" + k,
  };
}
