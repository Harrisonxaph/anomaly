import { classify, tally } from "./evaluation.js";

// Independent fictional payload coolant-pump observations. Feeds omit missing
// values; the alignment uses an explicit station clock rather than array positions.
const temperatures = [
  68,
  69,
  70,
  72,
  73,
  74,
  75,
  76,
  70,
  79,
  74,
  81,
  78,
  77,
  140,
  72,
  70,
  82,
  82,
  76,
  84,
  null,
  85,
  74,
];
const vibrations = [
  2,
  2.5,
  3,
  4,
  4.5,
  5,
  5.5,
  6,
  3,
  5,
  10,
  7,
  6,
  null,
  4,
  4,
  3,
  9,
  6,
  6,
  8,
  5,
  5,
  5,
];
export const bands = [
  { name: "Sensitive", heat: 78, vibration: 6, distance: 0.22 },
  { name: "Balanced", heat: 82, vibration: 7, distance: 0.42 },
  { name: "Restrained", heat: 86, vibration: 8, distance: 0.68 },
];
export const methods = ["Fixed rule", "Nearest model"];
export const stages = [
  "Sensor Workshop",
  "AI Laboratory",
  "Incident Simulator",
  "Independent assessment",
];
export const periods = { fit: [1, 8], validation: [9, 16], final: [17, 24] };
const fitEnd = periods.fit[1];
const labels = new Set([11, 13, 18, 20, 22, 23]);

function byTime(values) {
  return new Map(
    values.flatMap((value, i) => (value === null ? [] : [[i + 1, value]])),
  );
}
const heatFeed = byTime(temperatures);
const vibrationFeed = byTime(vibrations);
const aligned = Array.from({ length: 24 }, (_, i) => {
  const t = i + 1;
  return {
    t,
    heat: heatFeed.get(t) ?? null,
    vibration: vibrationFeed.get(t) ?? null,
  };
});

export function quality(heat, vibration) {
  if (heat === null || vibration === null) return "Missing";
  return heat < 0 || heat > 120 || vibration < 0 || vibration > 12
    ? "Rejected"
    : "Ready";
}
export const fitRows = aligned.slice(0, fitEnd);
const range = (key) => {
  const values = fitRows.map((row) => row[key]);
  return [Math.min(...values), Math.max(...values)];
};
export const fitRanges = { heat: range("heat"), vibration: range("vibration") };
const scaled = (value, [lo, hi]) => (hi === lo ? 0 : (value - lo) / (hi - lo));
export function features(row) {
  return [
    scaled(row.heat, fitRanges.heat),
    scaled(row.vibration, fitRanges.vibration),
  ];
}
const training = fitRows.map(features);

export function predictions(period, band) {
  const [start, end] = periods[period];
  const limits = bands[band];
  return aligned.slice(start - 1, end).map((row) => {
    const status = quality(row.heat, row.vibration);
    if (status !== "Ready" || period === "fit")
      return {
        ...row,
        quality: status,
        distance: null,
        decisions: [null, null],
      };
    const [a, b] = features(row);
    const distance = Math.min(
      ...training.map(([x, y]) => Math.hypot(a - x, b - y)),
    );
    return {
      ...row,
      quality: status,
      distance,
      decisions: [
        row.heat > limits.heat || row.vibration > limits.vibration,
        distance > limits.distance,
      ],
    };
  });
}

export function assessment(period, band) {
  return predictions(period, band).map((row) => ({
    ...row,
    fault: labels.has(row.t),
  }));
}
export function incidentCounts(rows, method) {
  const decisions = rows.filter((row) => row.decisions[method] !== null);
  return {
    ...tally(
      decisions.map((row) => ({
        outcome: classify(row.decisions[method], row.fault),
      })),
    ),
    scored: decisions.length,
    unscored: rows.length - decisions.length,
    unscoredFaults: rows.filter(
      (row) => row.fault && row.decisions[method] === null,
    ).length,
  };
}
export function diagnose(locked, miss, unknown) {
  const rows = assessment("final", locked.band);
  return [false, null].every((status, i) => {
    const at = rows.find((row) => row.t === [miss, unknown][i]);
    return at?.fault && at.decisions[locked.method] === status;
  });
}
export const qualificationTask = {
  id: "qualification",
  name: "station_flags",
  params: ["samples", "heat_limit", "vibration_limit"],
  contract: "integer counts",
  example: [
    [
      [81, 7],
      [83, 5],
      [70, null],
      [123, 9],
    ],
    82,
    7,
  ],
  expected: [2, 1, 1],
};

export const finalCase = (band) => {
  const { heat, vibration } = bands[band];
  const rows = predictions("final", band);
  return [
    [rows.map((row) => [row.heat, row.vibration]), heat, vibration],
    [null, true, false].map(
      (decision) => rows.filter((row) => row.decisions[0] === decision).length,
    ),
    "frozen final-period quality and warnings",
  ];
};

export function completed(data) {
  if (
    !data?.review ||
    !data.inspect ||
    !data.lock ||
    !data.final ||
    !data.diagnosis
  )
    return false;
  const attempt = data.runs[data.review.run];
  return !!(
    attempt &&
    attempt.mode === "check" &&
    attempt.passed === 8 &&
    attempt.source === data.draft &&
    attempt.band === data.lock.band &&
    diagnose(data.lock, data.diagnosis.miss, data.diagnosis.unknown)
  );
}

const short = (text, limit) => typeof text === "string" && text.length <= limit;
const index = (v, size) => Number.isInteger(v) && v >= 0 && v < size;

export function validQualification(q, sourceLimit, noteLimit) {
  if (q === undefined) return true;
  if (
    !q ||
    !index(q.stage, stages.length) ||
    !index(q.band, bands.length) ||
    !index(q.method, methods.length) ||
    !Number.isInteger(q.point) ||
    q.point < 1 ||
    q.point > 16 ||
    !short(q.draft, sourceLimit) ||
    !Array.isArray(q.runs) ||
    !Array.isArray(q.inspections) ||
    !q.inspections.every((t) => Number.isInteger(t) && t >= 1 && t <= 16) ||
    new Set(q.inspections).size !== q.inspections.length ||
    ![q.inspect, q.validation, q.final].every((v) => typeof v === "boolean") ||
    (q.lock !== null &&
      (!q.lock ||
        !q.validation ||
        !index(q.lock.band, 3) ||
        !index(q.lock.method, 2) ||
        q.lock.band !== q.band ||
        q.lock.method !== q.method)) ||
    (q.final && !q.lock)
  )
    return false;
  if (
    q.inspect &&
    (!q.inspections.some((t) => t <= 8) ||
      !q.inspections.some((t) =>
        aligned.some(
          (row) =>
            row.t === t &&
            t > 8 &&
            quality(row.heat, row.vibration) !== "Ready",
        ),
      ))
  )
    return false;
  if (
    !q.runs.every(
      (r) =>
        r &&
        ["example", "check"].includes(r.mode) &&
        short(r.source, sourceLimit) &&
        short(r.feedback, 500) &&
        index(r.passed, r.mode === "example" ? 2 : 9) &&
        (r.mode === "example"
          ? r.band === null
          : q.lock && r.band === q.lock.band),
    )
  )
    return false;
  if (
    q.diagnosis !== null &&
    (!q.final ||
      !q.diagnosis ||
      !diagnose(q.lock, q.diagnosis.miss, q.diagnosis.unknown))
  )
    return false;
  if (q.review !== null) {
    if (
      !q.review ||
      !index(q.review.run, q.runs.length) ||
      !short(q.review.note, noteLimit) ||
      !q.review.note.trim()
    )
      return false;
    const r = q.runs[q.review.run];
    if (!q.final || r.mode !== "check" || r.passed !== 8) return false;
  }
  return true;
}
