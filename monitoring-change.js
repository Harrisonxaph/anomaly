import { classify, tally } from "./evaluation.js";

export const scenarios = [
  [
    "Reference cycle",
    "A small repeating engine cycle with no injected disturbance.",
  ],
  [
    "Seasonal cycle",
    "A six-step orbital temperature cycle begins at t9. It is a change in normal operation.",
  ],
  [
    "Sensor noise",
    "Seeded measurement jitter begins at t9. The underlying engine stays healthy.",
  ],
  [
    "Gradual deterioration",
    "Temperature drifts upward from t9. The simulator records a fault from t14 onward.",
  ],
  [
    "Sudden spikes",
    "Short temperature bursts interrupt the cycle. The engine returns to the original range afterward.",
  ],
  [
    "Missing samples",
    "The feed goes silent at t12–t15 and t19. A missing sample is not zero.",
  ],
  [
    "Faulty samples",
    "The sensor reports impossible values at t12 and t19. A data-quality check rejects those samples.",
  ],
  [
    "Distribution shift",
    "A stable change in operating load adds 9 °C from t13. The engine remains healthy.",
  ],
  [
    "Concept drift",
    "Readings stay identical to the reference cycle. A changed cooling regime alters which readings indicate a fault in the final period.",
  ],
];
export const monitorWidths = [3, 4, 6];
export const monitorCutoffs = [4, 6, 8];
export const validationEnd = 16;
const trainEnd = 8;
const base = [70, 71, 72, 73, 74, 73, 72, 71];
const orbit = [0, 4, 8, 0, -4, -8];

export function changeSettings(state) {
  return {
    scenario: state.changeScenario ?? 0,
    seed: state.changeSeed ?? 13,
    width: state.changeWidth ?? 3,
    cutoff: state.changeCutoff ?? 6,
  };
}

export function stream(scenario, seed) {
  let random = seed;
  return Array.from({ length: 24 }, (_, i) => {
    const t = i + 1;
    let value = base[i % base.length];
    let event = "";
    let quality = "Valid";
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    if (scenario === 1 && t >= 9) {
      value += orbit[(t - 9) % orbit.length];
      if ([9, 11, 14, 17, 20, 23].includes(t)) event = "Orbital cycle";
    }
    if (scenario === 2 && t >= 9) {
      value += Math.floor((random / 4294967296) * 13) - 6;
      if (Math.abs(value - base[i % base.length]) >= 5)
        event = "Large noise sample";
    }
    if (scenario === 3 && t >= 9) {
      value += t - 8;
      if (t === 9) event = "Deterioration starts";
      if (t === 14) event = "Deterioration progresses";
    }
    if (scenario === 4 && (t === 12 || t === 19)) {
      value += t === 12 ? 20 : 15;
      event = "Temperature spike";
    }
    if (scenario === 5 && ((t >= 12 && t <= 15) || t === 19)) {
      value = null;
      event = "Missing sample";
      quality = "Missing";
    }
    if (scenario === 6 && (t === 12 || t === 19)) {
      value = t === 12 ? 140 : -20;
      event = "Sensor data rejected";
      quality = "Rejected";
    }
    if (scenario === 7 && t >= 13) {
      value += 9;
      if (t === 13) event = "Operating load changes";
    }
    if (scenario === 8 && t === 17) event = "Cooling regime changes";
    return { t, value, quality, event };
  });
}

function faultFor(scenario, row) {
  if (scenario === 3) return row.t >= 14;
  if (scenario === 4) return row.t === 12 || row.t === 19;
  if (scenario === 8) return row.t >= 17 && row.value <= 71;
  return false;
}

const validRows = (rows) => rows.filter((row) => row.quality === "Valid");
const average = (rows) =>
  rows.length
    ? rows.reduce((sum, row) => sum + row.value, 0) / rows.length
    : null;

export function scan(settings) {
  const rows = stream(settings.scenario, settings.seed);
  const fixedHistory = validRows(rows.slice(0, trainEnd));
  const fixed = average(fixedHistory);
  return rows.map((row, i) => {
    // Prior time slots only. A missing slot doesn't extend the window.
    const slots = rows.slice(Math.max(0, i - settings.width), i);
    const rollingHistory = validRows(slots);
    const rolling = average(rollingHistory);
    const score = (baseline) =>
      row.quality === "Valid" && i >= trainEnd && baseline !== null
        ? Math.abs(row.value - baseline) > settings.cutoff
        : null;
    return {
      ...row,
      slots,
      rollingHistory,
      rolling,
      fixedHistory,
      fixed,
      fixedWarning: score(fixed),
      rollingWarning: score(rolling),
    };
  });
}

export function comparison(settings, period, reveal) {
  const rows = scan(settings).slice(
    period === "final" ? 16 : 8,
    period === "final" ? 24 : 16,
  );
  if (!reveal) return { rows };
  const labelled = rows.map((row) => ({
    ...row,
    fault: faultFor(settings.scenario, row),
  }));
  const count = (method) => {
    const scored = labelled.filter((row) => row[method] !== null);
    return {
      ...tally(
        scored.map((row) => ({ outcome: classify(row[method], row.fault) })),
      ),
      scored: scored.length,
      unscored: labelled.length - scored.length,
      unscoredFaults: labelled.filter(
        (row) => row[method] === null && row.fault,
      ).length,
    };
  };
  return {
    rows: labelled,
    fixed: count("fixedWarning"),
    rolling: count("rollingWarning"),
  };
}

export const changeLessons = [
  [
    "Read a time series",
    "Keep the reading and its time together",
    "A logbook keeps entries in order. A time series adds a timestamp to each reading, even when the sensor returns nothing. The lists in this example share positions. Index zero corresponds to the first time slot, t1.",
    "Choose a scenario and jump to an event. Predict which timestamp and reading will print for that slot.",
    "Keep the original order and preserve gaps. A missing slot still has a timestamp.",
  ],
  [
    "Keep a fixed baseline",
    "Fit one historical mean and leave it frozen",
    "Set a reference from a typical stretch of readings. A fixed baseline keeps that reference even when the station changes. Use the first eight samples to calculate a mean. A later reading cannot alter those eight inputs.",
    "Choose Operating load shift, then jump to its event. Predict whether the frozen mean changes after the load changes.",
    "A fixed baseline makes long-term change visible. It can raise repeated alerts after a healthy shift.",
  ],
  [
    "Roll the reference window",
    "Use only valid samples from recent earlier slots",
    "A rolling reference remembers a few time slots and moves forward with the station. Take the recent earlier slots, skip unavailable readings and average the samples that remain. The current observation cannot score itself.",
    "Choose Missing samples and inspect t16 with a three-slot window. Then try six slots and compare which observations become available.",
    "A rolling baseline tracks change. A window with no valid earlier reading has no mean.",
  ],
  [
    "Check a reading before scoring",
    "Keep missing or rejected readings out of a detector",
    "A blank reading and a broken gauge need investigation before either can guide a detector. Missing readings become None. A rejected sensor value is kept in the log but its quality flag is False. The score block runs only when a reading exists and passes the quality check.",
    "Choose Faulty samples. Jump to the rejected reading, then step to the next valid reading and compare the branch.",
    "Unscored means no decision. It cannot count as a correct quiet prediction.",
  ],
  [
    "Compare the two warnings",
    "Apply the same cutoff to both baseline gaps",
    "Two references can disagree about the same observation. Both methods compute the absolute gap and warn only above the same cutoff. A rolling mean can follow a slowly developing fault until the gap looks small.",
    "Choose Gradual deterioration, window 3 and cutoff 6. Jump to t14 and compare warnings. Then try Operating load shift.",
    "Adaptation can reduce false alarms and hide faults. The choice depends on what changes are acceptable.",
  ],
  [
    "Detect a change in the relationship",
    "Compare alerts with independently verified outcomes over time",
    "The input distribution changes when the readings themselves move. Concept drift changes what a reading means for the outcome. Here the concept-drift scenario repeats the same cycle, but after t16 low readings become faults under a changed cooling regime. The detector never receives those outcome labels.",
    "Choose Concept drift. Reveal validation inspections, lock the setup and reveal final inspections. Compare t9 at 70 °C and t17 at the same temperature.",
    "Stable readings can hide changing fault risk. Use later verified outcomes to monitor the relationship and preserve a separate evaluation period.",
  ],
];

export function changeTrace(k, state) {
  const settings = changeSettings(state);
  const rows = scan(settings).slice(0, validationEnd);
  const index = state.changePoint ?? 8;
  const row = rows[index];
  const lines = [],
    steps = [];
  let vars = {},
    output = "";
  const bool = (v) => (v ? "True" : "False");
  const decimal = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const literal = (v) => (v === null ? "None" : String(v));
  const list = (values) => "[" + values.map(literal).join(", ") + "]";
  function add(
    code,
    note,
    change = {},
    printed = "",
    floats = [],
    condition = "",
  ) {
    const line = lines.push(code);
    if (note === null) return;
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({ line, note, vars, output, floats, condition });
  }
  if (k === 61) {
    const time = rows.map((r) => r.t);
    const readings = rows.map((r) => r.value);
    add("times = " + list(time), "Keep one time entry for every slot.", {
      times: time,
    });
    add("readings = " + list(readings), "Keep readings in the same order.", {
      readings,
    });
    add(
      "index = " + index,
      "Use the zero-based position of the selected sample.",
      { index },
    );
    add(
      "print(times[index], readings[index])",
      "Print the paired time and value.",
      {},
      row.t + " " + literal(row.value),
    );
  } else if (k === 62 || k === 63) {
    const past = (k === 62 ? row.fixedHistory : row.rollingHistory).map(
      (r) => r.value,
    );
    add(
      "past = " + list(past),
      k === 62
        ? "Use only the original fit period."
        : "Use the valid samples in the selected earlier time window.",
      { past },
    );
    add("count = len(past)", "Count available samples.", {
      count: past.length,
    });
    add(
      "if count > 0:",
      past.length
        ? "A mean is available. Enter the block."
        : "Mean is unavailable. Skip division.",
      {},
      "",
      [],
      "count > 0 → " + bool(past.length > 0),
    );
    const mean = k === 62 ? row.fixed : row.rolling;
    add(
      "    baseline = sum(past) / count",
      past.length ? "Average the historical samples." : null,
      { baseline: mean },
      "",
      ["baseline"],
    );
    add(
      "    print(baseline)",
      past.length ? "Display the mean used as reference." : null,
      {},
      mean === null ? "" : decimal(mean),
      ["baseline"],
    );
  } else if (k === 64) {
    const valid = row.quality === "Valid";
    add(
      "reading = " + literal(row.value),
      "Keep the raw value or None in the log.",
      { reading: row.value },
    );
    add("valid = " + bool(valid), "Read the simulated data-quality check.", {
      valid: bool(valid),
    });
    add(
      "if reading is not None and valid:",
      valid
        ? "Run the block for a valid measurement."
        : "Skip scoring for this slot.",
      {},
      "",
      [],
      "reading is not None and valid → " + bool(valid),
    );
    add(
      "    print(reading)",
      valid ? "Display the value available to the detector." : null,
      {},
      literal(row.value),
    );
  } else if (k === 65) {
    const eligible = row.fixedWarning !== null && row.rollingWarning !== null;
    const fixedGap = eligible ? Math.abs(row.value - row.fixed) : null;
    const rollingGap = eligible ? Math.abs(row.value - row.rolling) : null;
    const fixedWarning = bool(row.fixedWarning),
      rollingWarning = bool(row.rollingWarning);
    add(
      "fixed_gap = " + (eligible ? decimal(fixedGap) : "None"),
      "Use the distance to the fixed baseline when both decisions are available.",
      { fixed_gap: fixedGap },
      "",
      eligible ? ["fixed_gap"] : [],
    );
    add(
      "rolling_gap = " + (eligible ? decimal(rollingGap) : "None"),
      "Use the distance to the rolling baseline.",
      { rolling_gap: rollingGap },
      "",
      eligible ? ["fixed_gap", "rolling_gap"] : [],
    );
    add(
      "cutoff = " + settings.cutoff,
      "Set the same cutoff for both methods.",
      { cutoff: settings.cutoff },
      "",
      eligible ? ["fixed_gap", "rolling_gap"] : [],
    );
    add(
      "if fixed_gap is not None:",
      eligible
        ? "Both decisions are available."
        : "The paired comparison cannot be scored.",
      {},
      "",
      eligible ? ["fixed_gap", "rolling_gap"] : [],
      "fixed_gap is not None → " + bool(eligible),
    );
    add(
      "    print(fixed_gap > cutoff, rolling_gap > cutoff)",
      eligible
        ? "Print the fixed result followed by the rolling result."
        : null,
      {},
      fixedWarning + " " + rollingWarning,
      ["fixed_gap", "rolling_gap"],
    );
  } else {
    // This example uses revealed earlier labels. Final inspection data is
    // available only in the separate locked report.
    const warning = row.fixedWarning;
    const fault = faultFor(settings.scenario, row);
    add(
      "warning = " + (warning === null ? "None" : bool(warning)),
      "Read the previously generated fixed warning.",
      { warning: warning === null ? null : bool(warning) },
    );
    add("fault = " + bool(fault), "Join the independent inspection outcome.", {
      fault: bool(fault),
    });
    add(
      "if warning is not None:",
      warning === null
        ? "Do not include unscored slots."
        : "Compare the decision with the inspection.",
      {},
      "",
      [],
      "warning is not None → " + bool(warning !== null),
    );
    add(
      "    print(fault and not warning)",
      warning === null ? null : "Print whether this was a missed fault.",
      {},
      bool(fault && !warning),
    );
  }
  return { lines, steps };
}

export function changeExercise(k, task) {
  const kind = task === 2 ? 67 : k;
  const decimal = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const fixtures = {
    61: [
      "times, readings and index",
      [
        [[1, 2], [70, 71], 0],
        [[3, 4, 5], [69, 70, 80], 2],
        [[7, 8], [72, 74], 1],
        [[9], [81], 0],
      ],
      "Print the selected timestamp and reading, in that order.",
      "print(times[0], readings[index])",
      (times, readings, index) => times[index] + " " + readings[index],
    ],
    62: [
      "past",
      [[70, 74], [72, 72, 72], [80], [61, 65, 69, 73]],
      "Print the mean of the supplied fixed history.",
      "print(sum(past))",
      (...values) => decimal(values.reduce((a, b) => a + b, 0) / values.length),
    ],
    63: [
      "past",
      [[71, 73], [], [78], [70, 72, 74]],
      "Print the rolling mean only when the valid history has at least one reading.",
      "print(sum(past) / len(past))",
      (...values) =>
        values.length
          ? decimal(values.reduce((a, b) => a + b, 0) / values.length)
          : null,
    ],
    64: [
      "reading and valid",
      [
        [73, true],
        [null, false],
        [140, false],
        [0, true],
      ],
      "Print the reading only if it exists and passes the quality check.",
      "if reading is not None:\n    print(reading)",
      (reading, valid) => (reading !== null && valid ? String(reading) : null),
    ],
    65: [
      "fixed_gap, rolling_gap and cutoff",
      [
        [8, 4, 6],
        [6, 6, 6],
        [0, 8, 6],
        [8, 9, 6],
      ],
      "Print the two warnings, using the same strict cutoff for both gaps.",
      "print(fixed_gap >= cutoff, rolling_gap >= cutoff)",
      (a, b, c) => [a > c, b > c].map((v) => (v ? "True" : "False")).join(" "),
    ],
    66: [
      "warning and fault",
      [
        [false, true],
        [true, true],
        [false, false],
        [null, true],
      ],
      "If a warning decision exists, print whether it missed a fault.",
      "print(fault and not warning)",
      (warning, fault) =>
        warning === null ? null : fault && !warning ? "True" : "False",
    ],
    67: [
      "current, past and cutoff",
      [
        [66, [68, 70], 3],
        [60, [68, 70], 4],
        [0, [], 4],
        [70, [68, 70], 3],
      ],
      "If there is at least one earlier valid solar reading, print whether the current absolute gap exceeds cutoff.",
      "baseline = sum(past) / len(past)\nprint(abs(current - baseline) > cutoff)",
      (value, past, cutoff) =>
        past.length
          ? Math.abs(value - past.reduce((a, b) => a + b, 0) / past.length) >
            cutoff
            ? "True"
            : "False"
          : null,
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
    runtime: "change",
    key: task + "-" + k,
  };
}
