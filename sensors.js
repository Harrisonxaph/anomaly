// Small fictional fixtures independent of the station's seeded timeline.
export const modes = ["Complete", "Delayed", "Delayed with a zero"];
export const ticks = ["t1", "t2", "t3", "t4"];
const engine = { t1: 72, t2: 95, t3: 76, t4: 74 };
const streams = [
  { t1: 62, t2: 61, t3: 59, t4: 58 },
  { t2: 61, t3: 59, t4: 58 },
  { t2: 0, t3: 59, t4: 58 },
];

export function sensorRows(mode = 0) {
  const charge = streams[mode];
  return ticks.map((tick) => ({
    tick,
    temperature: engine[tick],
    charge: charge[tick] ?? null,
  }));
}

export function pythonText(value) {
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "True" : "False";
  if (Array.isArray(value)) return "[" + value.map(pythonText).join(", ") + "]";
  if (typeof value === "object")
    return (
      "{" +
      Object.entries(value)
        .map(([key, item]) => pythonText(key) + ": " + pythonText(item))
        .join(", ") +
      "}"
    );
  if (typeof value === "string") return '"' + value + '"';
  return String(value);
}

export const sensorLessons = [
  [
    "Label readings with keys",
    "Create a dictionary",
    "A labelled drawer lets you keep items with different names together. A dictionary groups values by name. Each pair has a key and a value. Curly braces enclose the pairs. A colon links a key to its value, and commas separate the pairs. Quotation marks mark a key as text (a str).",
    "Step once to create the dictionary. Find both keys and both numbers in the variable inspector.",
    "Use distinct keys to store related readings together.",
  ],
  [
    "Look up a key",
    "Retrieve one value by name",
    "A list index picks a position. A dictionary key picks a label. Put the quoted key inside square brackets after the dictionary name. Python is exact about spelling. An unknown key with brackets raises KeyError.",
    "Find the charge key on line 2. Predict what will print before you step.",
    "Square brackets with a text key retrieve the matching dictionary value.",
  ],
  [
    "Read a nested record",
    "Follow one key at a time",
    "A filing cabinet can hold folders, and each folder can hold labelled readings. A dictionary value can itself be a dictionary. Use the first pair of brackets to pick a folder, then the second to pick its reading.",
    "Change the selected time. Follow the two lookups and compare the new engine value.",
    "Each bracket lookup returns a value. If that value is another dictionary, you can look inside it.",
  ],
  [
    "Align by time",
    "Match two readings using a shared timestamp",
    "Two trains may arrive in a different order. Match their tickets by time rather than by place in the queue. Here the engine and battery streams use the same clock. The dictionary method get takes a key inside round brackets. It returns None when the key is absent. None is Python’s value for no observation.",
    "Select Delayed and t1. The first battery reading arrived at t2. Predict what get returns for t1.",
    "Pair measurements by timestamp. Joining by position can pair different moments.",
  ],
  [
    "Keep zero, skip missing",
    "Check whether a reading exists",
    "A gauge can read zero. A blank gauge tells you nothing. Python’s is not None tests whether you have a value. The indented print runs only when the check is True. Here we skip rows with missing charge so both features will have measured values.",
    "Choose Delayed with a zero. Compare t1 and t2. Predict which reading the code will print.",
    "A measured zero stays in the data. Skipping missing rows can bias results when readings go missing during faults.",
  ],
  [
    "Build a feature table",
    "Put numeric features in a fixed column order",
    "A spreadsheet gives each sensor a column and each moment a row. A feature is an input used by a detector. Build a Python list with temperature first and charge second. Repeat that rule for each complete observation. Store timestamps for traceability and keep any verified outcomes in a separate evaluation record.",
    "Step through the selected row. Change its time or the battery stream. Compare the resulting list with the table and the recorded Pandas matrix.",
    "Freeze feature names, units and order. Exclude evaluation labels and preserve time so later experiments can split chronologically.",
  ],
];

export function sensorTrace(k, state) {
  const rows = sensorRows(k < 29 ? 0 : state.telemetry);
  const row = rows[state.tick ?? 1];
  const { tick, temperature, charge } = row;
  const reading = { temperature, charge };
  const snapshot = Object.fromEntries(
    rows
      .slice(0, 2)
      .map(({ tick, temperature, charge }) => [tick, { temperature, charge }]),
  );
  snapshot[tick] = reading;
  const lines = [],
    steps = [];
  let vars = {},
    output = "";
  function add(code, note, change = {}, printed = "", condition = "") {
    const line = lines.push(code);
    if (note === null) return;
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({ line, note, vars, output, condition });
  }

  if (k <= 27) {
    // Use a complete two-reading fixture until the missing-data lesson.
    add(
      "readings = " + pythonText(reading),
      "Store two key–value pairs together.",
      { readings: reading },
    );
    if (k === 26)
      add(
        "print(readings)",
        "Display the dictionary with its keys and values.",
        {},
        pythonText(reading).replaceAll('"', "'"),
      );
    else {
      add('level = readings["charge"]', "Retrieve the value under charge.", {
        level: reading.charge,
      });
      add(
        "print(level)",
        "Display the retrieved number.",
        {},
        String(reading.charge),
      );
    }
  } else if (k === 28) {
    add(
      "station = " + pythonText(snapshot),
      "Store one inner dictionary for each timestamp shown.",
      { station: snapshot },
    );
    add(
      "readings = station[" + pythonText(tick) + "]",
      "Look up the dictionary for this time.",
      { readings: reading },
    );
    add(
      'heat = readings["temperature"]',
      "Look up temperature inside that dictionary.",
      { heat: temperature },
    );
    add("print(heat)", "Print one engine reading.", {}, String(temperature));
  } else if (k === 29) {
    add(
      "engine = " + pythonText(engine),
      "Store engine readings by timestamp.",
      { engine },
    );
    const battery = streams[state.telemetry ?? 0];
    add("battery = " + pythonText(battery), "Battery has its own timestamps.", {
      battery,
    });
    add("tick = " + pythonText(tick), "Use this same time for both lookups.", {
      tick,
    });
    add("heat = engine[tick]", "Get the engine reading at this time.", {
      heat: temperature,
    });
    add(
      "level = battery.get(tick)",
      charge === null
        ? "No key here, so get gives None."
        : "This key gives the matching battery reading.",
      { level: charge },
    );
    add(
      "print(heat, level)",
      "Show the pair from one moment.",
      {},
      temperature + " " + (charge ?? "None"),
    );
  } else {
    add(
      "readings = " + pythonText(reading),
      "Begin with the aligned record for this timestamp.",
      { readings: reading },
    );
    add('level = readings["charge"]', "Extract the value to check.", {
      level: charge,
    });
    const present = charge !== null;
    const result = present ? "True" : "False";
    add(
      "if level is not None:",
      present
        ? "A value is present. Enter the indented block."
        : "The reading is missing. Skip the block.",
      {},
      "",
      "level is not None → " + result,
    );
    if (k === 31)
      add(
        '    features = [readings["temperature"], level]',
        present ? "Build the feature row in column order." : null,
        { features: [temperature, charge] },
      );
    add(
      k === 30 ? "    print(level)" : "    print(features)",
      present ? "Print the selected data." : null,
      {},
      k === 30 ? String(charge) : pythonText([temperature, charge]),
    );
  }
  return { lines, steps };
}

export function sensorExercise(k, task) {
  const lesson = task === 2 ? 31 : k;
  const field = task === 2 ? "solar" : "temperature";
  const other = task === 2 ? "oxygen" : "charge";
  const pairs = [
    [72, 62],
    [95, null],
    [76, 0],
    [74, 18],
  ];
  let name = "readings",
    cases = pairs.map(([x, y]) => ({ [field]: x, [other]: y }));
  let prompt, broken, expected;
  if (lesson === 26) {
    name = "heat and level";
    cases = [
      [72, 62],
      [95, 61],
      [76, 0],
      [74, 18],
    ];
    prompt =
      'Make readings with the keys "temperature" and "charge", using heat and level. Print the temperature and charge values in that order with a comma between the arguments.';
    broken =
      'readings = {"temperature": level, "charge": heat}\nprint(readings["temperature"], readings["charge"])';
    expected = cases.map(([x, y]) => x + " " + y);
  } else if (lesson === 27) {
    prompt = "Print the charge value from readings.";
    broken = 'print(readings["temperature"])';
    expected = pairs.map(([, y]) => String(y ?? "None"));
  } else if (lesson === 28) {
    name = "station and tick";
    cases = pairs.map(([x, y], i) => ({
      station: {
        t1: { temperature: i % 2 ? 0 : x, charge: y },
        t2: { temperature: i % 2 ? x : 0, charge: y },
      },
      tick: i % 2 ? "t2" : "t1",
    }));
    prompt =
      "Use tick to find the inner dictionary in station. Print its temperature.";
    broken = 'readings = station["t1"]\nprint(readings["temperature"])';
    expected = pairs.map(([x]) => String(x));
  } else if (lesson === 29) {
    name = "battery and tick";
    cases = [
      { battery: { t1: 62 }, tick: "t1" },
      { battery: { t2: 51 }, tick: "t1" },
      { battery: { t2: 0 }, tick: "t2" },
      { battery: { t1: 61, t2: 18 }, tick: "t2" },
    ];
    prompt =
      "Use battery.get(tick) to print the reading at tick, or None when it is absent.";
    broken = 'print(battery.get("t1"))';
    expected = ["62", "None", "0", "18"];
  } else {
    const assignment = 'level = readings["' + other + '"]\n';
    const row = '[readings["' + field + '"], level]';
    prompt =
      lesson === 30
        ? "Print charge only when it is present. Keep zero."
        : "Print a feature row in this order: " +
          field +
          ", " +
          other +
          ". Skip the missing case and keep zero.";
    broken =
      assignment +
      "if level is not None:\n    print(" +
      (lesson === 30
        ? 'readings["temperature"]'
        : '[level, readings["' + field + '"]]') +
      ")";
    expected = pairs.map(([x, y]) =>
      y === null ? null : lesson === 30 ? String(y) : pythonText([x, y]),
    );
  }
  return { name, cases, expected, lesson, prompt, broken, key: task + "-" + k };
}
