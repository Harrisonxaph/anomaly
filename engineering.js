export const engineeringTasks = [
  {
    id: "boundary",
    title: "Repair the warning counter",
    level: "Guided repair",
    sensor: "Engine temperature · °C",
    name: "count_warnings",
    params: ["readings", "limit"],
    brief:
      "The operator asks for a count of readings strictly above the limit. Skip missing readings (None). An empty list gives zero. Return an integer from the function without changing the readings.",
    example: [[72, 80, 81, null], 80],
    expected: 1,
    contract: "integer",
    starter:
      "def count_warnings(readings, limit):\n    count = 0\n    for reading in readings:\n        if reading is not None and reading >= limit:\n            count = count + 1\n    return count",
    cues: [
      "Trace the reading exactly equal to the limit before checking the next one.",
      "The rule says strictly above. Revisit the comparison used on the indented line.",
    ],
    review:
      "Identify the faulty comparison. Explain what it did at equality and name one check that would catch the regression.",
    lesson: 9,
    lessonLink: "Review threshold counting",
    practice:
      "Start with the supplied faulty function. Predict what it returns for the example, run it, then repair it.",
    predict: ["1", "2", "3"],
    prediction: "2",
  },
  {
    id: "baseline",
    title: "Implement a past-only warning",
    level: "Guided implementation",
    sensor: "Solar generation · kW",
    name: "rolling_warning",
    params: ["past", "current", "cutoff"],
    brief:
      "Average the available values in past. Ignore None and keep a measured zero. If no past values remain or current is None, return None. Otherwise return whether the absolute gap between current and the mean strictly exceeds cutoff. The past list already ends before current.",
    example: [[60, null, 64], 72, 8],
    expected: true,
    contract: "nullable flag",
    starter:
      "def rolling_warning(past, current, cutoff):\n    # Collect the total and the count of valid historical values.\n    # Guard the missing cases before dividing.\n    # Return the strict comparison.",
    cues: [
      "Keep two names while looping: the total and the number of usable values.",
      "Check current and the valid count before dividing. The comparison uses the same cutoff on either side of the mean.",
    ],
    review:
      "Explain which samples were used in the mean and what the function returns when the window has no usable readings.",
    lesson: 63,
    lessonLink: "Review a past-only mean",
    practice:
      "Use the plan in the starter to write your own function body. The supplied example is only the first check.",
  },
  {
    id: "evaluation",
    title: "Audit an evaluation report",
    level: "Independent implementation",
    sensor: "Station inspections · verified outcomes",
    name: "count_outcomes",
    params: ["warnings", "faults"],
    brief:
      "Return a list of four integer counts in this order: true positives, false positives, true negatives, false negatives. Each position pairs a warning with its verified outcome. Skip None warnings because they were unscored. The two lists are aligned and have equal length.",
    example: [
      [true, false, null, true],
      [false, true, true, true],
    ],
    expected: [1, 1, 0, 1],
    contract: "integer counts",
    starter: "",
    cues: [
      "First decide whether the warning was scored, then choose exactly one outcome for that pair.",
      "Use zip(warnings, faults) to visit matching positions together, or use a common integer index.",
    ],
    review:
      "Explain why an unscored fault is excluded from these four counts. Describe how you would report those unscored cases alongside recall.",
    lesson: 36,
    lessonLink: "Review outcome counts",
    practice:
      "Start with a blank editor. Write the required definition and choose your own control flow.",
  },
  {
    id: "transfer",
    title: "Detect a low coolant-flow event",
    level: "Transfer challenge",
    sensor: "Coolant flow · fictional L/min",
    name: "coolant_alert",
    params: ["past", "current", "margin"],
    brief:
      "Use the mean of the valid earlier flow readings. A leak investigation starts only if current is strictly more than margin below that mean. A high reading stays quiet in this task. Return None if current is missing or no earlier value is usable, and otherwise return a Boolean. Keep valid zeros.",
    example: [[10, 12, null], 8, 2],
    expected: true,
    contract: "nullable flag",
    starter: "",
    cues: [
      "Decide the direction of the gap before comparing it with the margin.",
      "Use the past mean minus current. An absolute gap would also warn for a high flow.",
    ],
    review:
      "Explain why a high reading stays quiet here. Give one boundary check and one case that should return None.",
    lesson: 63,
    lessonLink: "Review the rolling baseline principle",
    practice:
      "Adapt the previous history-and-cutoff idea to a one-sided alert in an unfamiliar sensor.",
  },
];

export const engineeringById = Object.fromEntries(
  engineeringTasks.map((task) => [task.id, task]),
);
export const SOURCE_LIMIT = 1600;
export const NOTE_LIMIT = 480;
export const HIDDEN_TOTAL = 8;

export function validEngineering(data) {
  if (data === undefined) return true;
  if (
    !data ||
    !Object.hasOwn(engineeringById, data.selected) ||
    !Array.isArray(data.events) ||
    !data.drafts ||
    Array.isArray(data.drafts) ||
    typeof data.drafts !== "object"
  )
    return false;
  const short = (v, n) => typeof v === "string" && v.length <= n;
  if (
    !Object.entries(data.drafts).every(
      ([key, value]) =>
        Object.hasOwn(engineeringById, key) && short(value, SOURCE_LIMIT),
    )
  )
    return false;
  return data.events.every((event, index) => {
    if (!event || !Object.hasOwn(engineeringById, event.task)) return false;
    if (event.kind === "hint") return event.level === 0 || event.level === 1;
    if (event.kind === "prediction")
      return (
        engineeringById[event.task].predict?.includes(event.answer) &&
        typeof event.correct === "boolean"
      );
    if (event.kind === "review") {
      const previous = data.events[event.check];
      return (
        Number.isInteger(event.check) &&
        event.check >= 0 &&
        event.check < index &&
        previous?.kind === "check" &&
        previous.task === event.task &&
        previous.passed === HIDDEN_TOTAL &&
        short(event.note, NOTE_LIMIT) &&
        event.note.trim().length > 0
      );
    }
    if (event.kind === "example" || event.kind === "check") {
      const total = event.kind === "example" ? 1 : HIDDEN_TOTAL;
      return (
        short(event.source, SOURCE_LIMIT) &&
        short(event.feedback, 500) &&
        Number.isInteger(event.passed) &&
        event.passed >= 0 &&
        event.passed <= total &&
        Number.isInteger(event.hints) &&
        event.hints >= 0 &&
        event.hints <= 2 &&
        typeof event.starter === "boolean"
      );
    }
    return false;
  });
}
