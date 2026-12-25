import { historyFor, sensors } from "./model.js";
import { listText } from "./monitoring.js";

export const statisticsLessons = [
  [
    "Running totals",
    "Add readings one at a time",
    "Imagine tallying points. Start at zero. In total = total + reading the plus sign adds the next value to the old total. Python stores the answer back in total. For 2 and 4 the tally goes 0 → 2 → 6.",
    "Use the engine example and select point 3. Add 70 and 72 on paper. Step through each visit, then try point 1 with no past readings.",
    "A total of zero can mean no readings. Check how many observations you have.",
  ],
  [
    "Arithmetic mean",
    "Share a total equally",
    "Two friends share 6 tokens equally and get 3 each. The mean of 2 and 4 is (2 + 4) / 2. Here / divides. Python gives a float, a number that can include a fractional part, even for 3.0. sum(past) adds the entries and len(past) counts them.",
    "Use point 3 of the engine example. Divide 142 by 2. Change to point 1. Why does the if test prevent division by zero?",
    "A mean describes the centre of past values. One extreme value can pull it away from most observations.",
  ],
  [
    "Minimum and maximum",
    "Find both ends of a history",
    "Think of the coolest and warmest days in a diary. In [4, 2, 4], the lowest is 2 and the highest is 4. Python’s built-in min and max inspect all entries and give back those two values separately.",
    "Compare point 2 with point 4. Switch to a flat history and check whether the minimum and maximum can be equal.",
    "An empty list has no smallest or largest item. Historical extremes are observations, not safety limits.",
  ],
  [
    "Range",
    "Measure the width of the history",
    "A ruler measures the gap between two marks. Subtract the low mark from the high mark with -. For 2 and 7, the range is 7 − 2 = 5. The answer has the same units as the readings.",
    "Use the engine example at point 4. Calculate 74 − 70. Try a flat history. Compare a zero range with no history.",
    "A range of zero means all available values agree. A single observation also gives zero, so check sample size.",
  ],
  [
    "Moving average",
    "Move a fixed window through time",
    "Imagine a bookmark covering the last two entries. For [2, 4, 8], the first pair averages 3 and the next averages 6. In past[1:3], the colon takes a slice starting at index 1 and stopping before index 3. The stop index is the number of past entries.",
    "Select the engine example, a width of 2 and point 3. Move forward one point. Check the two means against the hand table. Try a width larger than the available history.",
    "Use only complete windows here. A short window follows changes quickly. A longer one retains older readings.",
  ],
  [
    "Compare with history",
    "Measure a signed difference",
    "A train arriving 3 minutes late has a +3 difference from its timetable. Subtract the past mean from the current reading. A negative answer means below that mean. A positive answer means above it.",
    "At the last point, change the current reading. Check that the past mean stays fixed. Then change the window width. The result can change even with the same reading.",
    "This baseline comes from history. The manual limit in Mission Control comes from an engineer. Neither one verifies a fault.",
  ],
];
export const sum = (a) => a.reduce((total, n) => total + n, 0);
export const floatText = (n) => (Number.isInteger(n) ? n + ".0" : String(n));
export function historyWindow(s) {
  const centre = sensors[s.i][6];
  const pastSeries = [
    [-2, 0, 2, 4, 6, 8].map((d) => centre + d),
    historyFor(s.i, s.seed).slice(-6),
    Array(6).fill(centre),
  ][s.profile ?? 0];
  const series = [...pastSeries, s.value],
    stop = s.point ?? 6,
    width = s.width ?? 2;
  const past = series.slice(0, stop),
    start = Math.max(0, stop - width);
  return {
    series,
    stop,
    width,
    past,
    start,
    recent: past.slice(start),
    current: series[stop],
  };
}
export function statisticsTrace(k, s) {
  const { past, current, width, stop, start, recent } = historyWindow(s);
  const lines = [],
    steps = [],
    vars = {},
    floats = [];
  const line = (text) => lines.push(text);
  function step(n, note, condition = "", index = -1, output = "") {
    steps.push({
      line: n,
      note,
      condition,
      index,
      output,
      vars: { ...vars },
      floats: [...floats],
    });
  }
  function assign(code, key, value, note, isFloat = false) {
    vars[key] = value;
    if (isFloat) floats.push(key);
    step(line(code), note);
  }
  assign(
    "past = " + listText(past),
    "past",
    past,
    "Collect only the earlier readings. Leave the point under test out.",
  );
  if (k === 14) {
    assign("total = 0", "total", 0, "Start the tally at zero, once.");
    line("for reading in past:");
    line("    total = total + reading");
    past.forEach((v, i) => {
      vars.reading = v;
      step(3, "Visit index " + i + " and bind " + v + " to reading.", "", i);
      const old = vars.total;
      vars.total += v;
      step(
        4,
        old + " + " + v + " gives " + vars.total + ". Replace the old tally.",
        "",
        i,
      );
    });
    step(3, "No more items. Leave the loop.");
    step(
      line("print(total)"),
      "Show the final tally.",
      "",
      -1,
      String(vars.total),
    );
  } else {
    const rolling = k >= 18,
      needed = rolling ? width : 1;
    if (rolling) {
      assign(
        "window = past[" + start + ":" + stop + "]",
        "window",
        recent,
        "Copy entries from index " +
          start +
          " up to but excluding " +
          stop +
          ".",
      );
    }
    const data = rolling ? recent : past,
      key = rolling ? "window" : "past";
    assign(
      "count = len(" + key + ")",
      "count",
      data.length,
      "len counts entries, including duplicates.",
    );
    const ok = data.length >= needed;
    step(
      line("if count >= " + needed + ":"),
      ok
        ? "Enough history. Enter the indented block."
        : "Insufficient history. Skip the calculation and print nothing.",
      data.length + " >= " + needed + " → " + (ok ? "True" : "False"),
    );
    function guarded(code, key, value, note, isFloat = false) {
      if (ok) assign("    " + code, key, value, note, isFloat);
      else line("    " + code);
    }
    let answer, output;
    if (k === 16 || k === 17) {
      const low = ok ? Math.min(...past) : null,
        high = ok ? Math.max(...past) : null;
      guarded(
        "low = min(past)",
        "low",
        low,
        "Compare all past entries. Keep the smallest, " + low + ".",
      );
      guarded(
        "high = max(past)",
        "high",
        high,
        "Keep the largest, " + high + ".",
      );
      if (k === 17)
        guarded(
          "spread = high - low",
          "spread",
          high - low,
          high + " minus " + low + " measures the width.",
        );
      answer = k === 17 ? "spread" : "low, high";
      output = k === 17 ? String(high - low) : low + " " + high;
    } else {
      const total = sum(data),
        mean = ok ? total / data.length : null;
      guarded(
        "total = sum(" + key + ")",
        "total",
        total,
        "sum performs the tally from lesson 15. The total is " + total + ".",
      );
      guarded(
        "mean = total / count",
        "mean",
        mean,
        total +
          " divided by " +
          data.length +
          " gives " +
          floatText(mean) +
          ".",
        true,
      );
      if (k === 19)
        guarded(
          "gap = " + current + " - mean",
          "gap",
          current - mean,
          "Subtract the historical mean from the separate test reading.",
          true,
        );
      answer = k === 19 ? "gap" : "mean";
      output = ok ? floatText(vars[answer]) : "";
    }
    const n = line("    print(" + answer + ")");
    if (ok)
      step(
        n,
        k === 16
          ? "The comma passes two arguments to print. Python puts a space between them."
          : "Display " + answer + " after the calculation.",
        "",
        -1,
        output,
      );
  }
  return { lines, steps };
}

export const hints = [
  "Start total at zero and add every entry once.",
  "Divide the sum by the number of entries.",
  "Print the smallest value first and the largest second.",
  "Subtract the smallest value from the largest.",
  "Take only the last two past entries. The stop index is excluded.",
  "Subtract the past mean from current. Keep the sign.",
];
export function statisticsExercise(k, task) {
  const base = task === 2 ? 25 : 70;
  const cases = [
    [0, 2, 4, 8],
    [2, 2, 2, 2],
    [7, 1, 3, 0],
    [1, 4, 2, 5],
  ].map((a) => a.map((v) => base + v));
  const current = task === 2 ? 22 : 75;
  const expected = cases.map((a) => {
    const total = sum(a),
      lo = Math.min(...a),
      hi = Math.max(...a),
      mean = sum(a.slice(2)) / 2;
    return [
      String(total),
      floatText(total / 4),
      lo + " " + hi,
      String(hi - lo),
      floatText(mean),
      floatText(current - mean),
    ][k - 14];
  });
  const prompt = [
    "Use a loop to add all four entries of past and print the total.",
    "Print the mean of past using sum, len and division.",
    "Print the minimum and maximum of past together, low first.",
    "Print the range of past.",
    "Use a slice to print the mean of the last two entries of past.",
    "Print current minus the mean of the last two entries of past. The separate current value is " +
      current +
      ".",
  ][k - 14];
  const broken = [
    "total = 1\nfor reading in past:\n    total = total + reading\nprint(total)",
    "total = sum(past)\ncount = len(past)\nprint(total / 2)",
    "low = min(past)\nhigh = max(past)\nprint(high, low)",
    "low = min(past)\nhigh = max(past)\nprint(low - high)",
    "window = past[1:4]\ntotal = sum(window)\nprint(total / len(window))",
    "window = past[2:4]\nmean = sum(window) / len(window)\nprint(mean - current)",
  ][k - 14];
  return {
    key: task + "-" + k,
    lesson: k,
    name: "past",
    cases,
    expected,
    prompt,
    broken,
    current,
  };
}
