import { historyFor, ops, sensors } from "./model.js";

export const monitoringLessons = [
  [
    "Lists",
    "Keep several readings in order",
    "One number is like one entry in a logbook. A list holds an ordered sequence of entries. Square brackets enclose the whole list and commas separate entries. Repeated numbers keep their places. An empty list is written []. You can also use names inside brackets. If x is 3 and y is 7, [x, y] builds [3, 7].",
    "Switch from Mixed to Single. Compare 95 with [95] on the engine preset. Try Empty next.",
    "One integer and a list containing that integer have different types.",
  ],
  [
    "Indexing",
    "Pick one reading by its position",
    "Think of steps from the start of a queue. The first person is zero steps away. An index counts those steps. After a list name, [0] asks for the first item, [1] the second. A list of five ends at index 4.",
    "Select index 2, then 0. Predict which number will print each time. Try Single and see which index remains.",
    "An index selects one item. Reading beyond the last position raises IndexError.",
  ],
  [
    "Loops",
    "Visit each observation once",
    "Like reading a logbook aloud, a for loop takes one entry at a time. In for reading in readings, Python gives the next item the name reading. The colon starts the repeated block. Four spaces place print inside it.",
    "Use Mixed and count the visits by hand. Use Next observation to follow each one. Replay Single and Empty. Does the loop body always run?",
    "A loop follows list order and visits repeated values separately. Empty lists produce no visits.",
  ],
  [
    "Warning counter",
    "Count readings that meet a rule",
    "Imagine adding a tally mark for each reading above a line. Start count at 0 before the loop. The if line is inside the loop. Eight spaces put the update inside both blocks. In count = count + 1, add one to the old value on the right, then replace it. The final print has no indentation, so it runs once after the loop.",
    "Use the engine preset. Count values above 80 by hand, then replay. Change > to >= without changing the data. Try Empty. Why does the final print still run?",
    "Two consecutive warnings might describe one incident. This counter measures flagged readings, not verified faults.",
  ],
];
export const listText = (a) => "[" + a.join(", ") + "]";
export function samples(s) {
  const h = historyFor(s.i, s.seed);
  // Baseline and two adjacent copies of the selected reading expose repeated events.
  return [
    [h[0], sensors[s.i][4], s.value, s.value, h[1]],
    [s.value],
    [],
    h.slice(0, 5),
  ][s.series ?? 0];
}

export function monitoringTrace(k, s) {
  const a = samples(s),
    lines = [],
    steps = [],
    vars = {},
    printed = [];
  let index = -1;
  function add(line, note, condition = "") {
    steps.push({
      line,
      note,
      condition,
      vars: { ...vars },
      output: printed.join("\n"),
      index,
    });
  }
  if (k === 6) {
    lines.push(
      "reading = " + s.value,
      "readings = " + listText(a),
      "print(readings)",
    );
    vars.reading = s.value;
    add(1, "Bind reading to one whole number. Its type is int.");
    vars.readings = a;
    add(
      2,
      "Assign the entire list to readings. It contains " + a.length + " items.",
    );
    printed.push(listText(a));
    add(3, "Print the whole list, including its square brackets.");
    return { lines, steps };
  }
  lines.push("readings = " + listText(a));
  vars.readings = a;
  add(1, "Store all " + a.length + " entries in order under readings.");
  if (k === 7) {
    if (!a.length) throw new RangeError("An empty list has no valid index.");
    index = Math.min(s.pick ?? 0, a.length - 1);
    lines.push("reading = readings[" + index + "]", "print(reading)");
    vars.reading = a[index];
    add(
      2,
      "Move " +
        index +
        " places from the start. Assign item " +
        (index + 1) +
        " to reading.",
    );
    printed.push(a[index]);
    add(3, "Display the selected integer without the surrounding list.");
    return { lines, steps };
  }
  const counter = k === 9,
    header = counter ? 3 : 2;
  if (counter) {
    lines.push("count = 0");
    vars.count = 0;
    add(2, "Start at zero once, before visiting any readings.");
  }
  lines.push("for reading in readings:");
  if (counter)
    lines.push(
      "    if reading " + s.op + " " + s.limit + ":",
      "        count = count + 1",
      "print(count)",
    );
  else lines.push("    print(reading)");
  a.forEach((v, i) => {
    index = i;
    vars.reading = v;
    add(header, "Visit index " + i + ". Assign " + v + " to reading.");
    steps.at(-1).visit = true;
    if (!counter) {
      printed.push(v);
      add(3, "Print this reading. Return to the loop for the next item.");
      return;
    }
    const match = ops[s.op](v, s.limit);
    add(
      4,
      match
        ? "True. Enter the inner block."
        : "False. Skip the update and keep the count.",
      v + " " + s.op + " " + s.limit + " → " + (match ? "True" : "False"),
    );
    if (match) {
      const old = vars.count++;
      add(
        5,
        "Add one mark. " + old + " + 1 gives " + vars.count + ".",
        steps.at(-1).condition,
      );
    }
  });
  index = -1;
  add(
    header,
    a.length
      ? "No items remain. Leave the loop. The last reading keeps its value."
      : "No items to bind. Skip the entire loop body.",
  );
  if (counter) {
    printed.push(vars.count);
    add(6, "Outside the loop, print the total once.");
  }
  return { lines, steps };
}

export function monitoringExercise(k, task) {
  const battery = task === 2;
  if (k === 6) {
    const cases = battery
      ? [
          [30, 25],
          [18, 25],
          [24, 24],
          [50, 30],
        ]
      : [
          [72, 80],
          [80, 95],
          [81, 81],
          [75, 70],
        ];
    return {
      key: task + "-" + k,
      name: "first and second",
      cases,
      expected: cases.map(listText),
      prompt:
        "Build a list called readings from first and second in that order. Print the list.",
      broken: "readings = [second, first]\nprint(readings)",
    };
  }
  const cases = battery
    ? [[18, 25, 30, 18], [25], [24, 24, 26], [50, 30]]
    : [[72, 80, 95, 95], [80], [81, 81, 79], [70, 75]];
  if (k === 7) [cases[0], cases[1]] = [cases[1], cases[0]];
  else cases[3] = [];
  const expected = cases.map((a) => {
    if (k === 7) return String(a[0]);
    if (k === 8) return a.length ? a.join("\n") : null;
    return String(a.filter((n) => (battery ? n < 25 : n > 80)).length);
  });
  const prompt = [
    "Print only the first item using readings[0].",
    "Use a for loop to print each reading on its own line.",
    "Start count at zero. Loop over readings and print the final number of values " +
      (battery ? "below 25" : "above 80") +
      " once.",
  ][k - 7];
  const broken = [
    "print(readings[1])",
    "for reading in readings:\n    print(readings)",
    "count = 0\nfor reading in readings:\n    if reading >= 80:\n        count = count + 1\nprint(count)",
  ][k - 7];
  return {
    key: task + "-" + k,
    name: "readings",
    cases,
    expected,
    prompt,
    broken,
  };
}
