import {
  baseline,
  historyFor,
  sensors,
  ops,
  words,
  trace as singleTrace,
  lessons as intro,
} from "./model.js";
import {
  monitoringLessons,
  monitoringTrace,
  monitoringExercise,
  samples,
  listText,
} from "./monitoring.js";
import {
  functionTrace,
  functionLessons,
  functionExercise,
  peer,
} from "./functions.js";
import {
  statisticsLessons,
  statisticsTrace,
  statisticsExercise,
  historyWindow,
  floatText,
  sum,
  hints,
} from "./statistics.js";
import {
  spreadLessons,
  spreadTrace,
  spreadExercise,
  distribution,
  profiles,
  spreadHints,
} from "./spread.js";
import { records } from "./library-records.js";
import {
  modes,
  ticks,
  sensorRows,
  sensorLessons,
  sensorTrace,
  sensorExercise,
  pythonText,
} from "./sensors.js";
import { pandasRecords } from "./pandas-records.js";
import {
  limits,
  outcomes,
  predictions,
  scoreRows,
  tally,
  evaluationLessons,
  evaluationTrace,
  evaluationExercise,
} from "./evaluation.js";
import {
  contamination,
  validation,
  fitHistory,
  predictHistory,
  evaluateHistory,
  learningLessons,
  learningTrace,
  learningExercise,
} from "./learning.js";
import { sklearnRecords } from "./sklearn-records.js";
import {
  points,
  probes,
  radii as clusterRadii,
  names as clusterNames,
  minimums,
  trainingRange,
  cluster,
  clusteringLessons,
  clusteringTrace,
  clusteringExercise,
} from "./clustering.js";
import { dbscanRecords } from "./dbscan-records.js";
import {
  historical as isolationHistory,
  validationReadings as isolationValidation,
  seeds as isolationSeeds,
  tails as isolationTails,
  partitionPath,
  forestCutoff,
  forestReport,
  isolationLessons,
  isolationTrace,
  isolationExercise,
} from "./isolation.js";
import { isolationRecords } from "./isolation-records.js";
import {
  history as reconstructionHistory,
  validation as reconstructionValidation,
  teaching as reconstructionPairs,
  checkpoints as reconstructionCheckpoints,
  cutoffs as reconstructionCutoffs,
  transform as transformPair,
  rebuild,
  reconstructionReport,
  reconstructionLessons,
  reconstructionTrace,
  reconstructionExercise,
} from "./reconstruction.js";
import { torchRecord } from "./torch-records.js";
import {
  scenarios as changeScenarios,
  monitorWidths,
  monitorCutoffs,
  validationEnd,
  changeSettings,
  scan as scanChange,
  comparison as changeComparison,
  changeLessons,
  changeTrace,
  changeExercise,
} from "./monitoring-change.js";
import {
  engineeringTasks,
  engineeringById,
  validEngineering,
  SOURCE_LIMIT,
  NOTE_LIMIT,
  HIDDEN_TOTAL,
} from "./engineering.js";
import {
  bands as qualificationBands,
  methods as qualificationMethods,
  stages as qualificationStages,
  fitRanges as qualificationRanges,
  predictions as qualificationPredictions,
  assessment as qualificationAssessment,
  incidentCounts,
  diagnose as qualificationDiagnose,
  completed as qualificationCompleted,
  validQualification,
} from "./qualification.js";
const lessons = [
  ...intro,
  ...monitoringLessons,
  ...functionLessons,
  ...statisticsLessons,
  ...spreadLessons,
  ...sensorLessons,
  ...evaluationLessons,
  ...learningLessons,
  ...clusteringLessons,
  ...isolationLessons,
  ...reconstructionLessons,
  ...changeLessons,
];
function trace(k, s, outside) {
  if (k >= 61) return changeTrace(k, s);
  if (k >= 55) return reconstructionTrace(k, s, torchRecord);
  if (k >= 50) return isolationTrace(k, s, isolationRecords);
  if (k >= 45) return clusteringTrace(k, s);
  if (k >= 39) return learningTrace(k, s);
  if (k >= 32) return evaluationTrace(k, s);
  if (k >= 26) return sensorTrace(k, s);
  if (k >= 20) return spreadTrace(k, s);
  if (k >= 14) return statisticsTrace(k, s);
  if (k >= 10) return functionTrace(k, s);
  return k < 6 ? singleTrace(k, s, outside) : monitoringTrace(k, s);
}
function display(v) {
  if (v === null || typeof v === "object") return pythonText(v);
  return v;
}
const $ = (s) => document.querySelector(s),
  main = $("main");
const pages = [
  "Mission Control",
  "Python Lab",
  "Challenges",
  "Progress",
  "Reference",
  "Settings",
  "Start Here",
  "Independent Engineering",
  "Final Qualification",
];
const paths = [
  "M3 11L12 3l9 8v10H3z M9 21v-7h6v7",
  "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  "M8 3h8v7a4 4 0 0 1-8 0zM8 5H4v2q0 5 4 5m8-7h4v2q0 5-4 5m-4 2v6m-5 1h10",
  "M4 20v-6m7 6V9m7 11V4",
  "M12 6Q6 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14",
];
function icon(d) {
  return (
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true"><path d="' +
    d +
    '"/></svg>'
  );
}
const kinds = [
  "Viewed",
  "Guided",
  "Prediction",
  "Assisted code",
  "Independent attempt",
  "Debugged",
  "Self-report",
  "Verified cases",
  "Choice",
];
let s = {
    version: 1,
    ...baseline(),
    page: 0,
    k: 0,
    events: [],
    drafts: {},
    task: 0,
    speed: 1,
  },
  pos = -1,
  timer,
  worker,
  timeout,
  outside = false,
  task = 0;
const integer = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
function valid(x) {
  return (
    x?.version === 1 &&
    integer(x.i, 7) &&
    integer(x.value, 120) &&
    integer(x.limit, 120) &&
    Object.hasOwn(ops, x.op) &&
    typeof x.op === "string" &&
    integer(x.seed, 9999) &&
    integer(x.task, 2) &&
    integer(x.page, 8) &&
    validQualification(x.qualification, SOURCE_LIMIT, NOTE_LIMIT) &&
    validEngineering(x.engineering) &&
    integer(x.k, lessons.length - 1) &&
    [x.omitCall, x.printOnly].every(
      (b) => b === undefined || typeof b === "boolean",
    ) &&
    integer(x.changeScenario ?? 0, 8) &&
    integer(x.changeSeed ?? 13, 9999) &&
    integer(x.changePoint ?? 8, 15) &&
    monitorWidths.includes(x.changeWidth ?? 3) &&
    monitorCutoffs.includes(x.changeCutoff ?? 6) &&
    [0.5, 1, 2].includes(x.changeSpeed ?? 1) &&
    (x.changeValidation === undefined ||
      (Array.isArray(x.changeValidation) &&
        x.changeValidation.length === 2 &&
        integer(x.changeValidation[0], 8) &&
        integer(x.changeValidation[1], 9999))) &&
    (x.changeLocked === undefined ||
      (x.changeLocked &&
        integer(x.changeLocked.scenario, 8) &&
        integer(x.changeLocked.seed, 9999) &&
        monitorWidths.includes(x.changeLocked.width) &&
        monitorCutoffs.includes(x.changeLocked.cutoff) &&
        x.changeValidation !== undefined)) &&
    (x.changeFinal === undefined ||
      (x.changeFinal === true && !!x.changeLocked)) &&
    integer(x.aePoint ?? 0, 3) &&
    integer(x.aeRow ?? 0, 5) &&
    integer(x.aeCheckpoint ?? 0, 4) &&
    integer(x.aeCutoff ?? 1, 2) &&
    (x.aeValidation === undefined || x.aeValidation === true) &&
    (x.aeLocked === undefined ||
      (integer(x.aeLocked, 2) && x.aeValidation === true)) &&
    (x.aeFinal === undefined ||
      (x.aeFinal === true && x.aeLocked !== undefined)) &&
    integer(x.isoPoint ?? 0, 3) &&
    integer(x.isoTree ?? 0, 2) &&
    integer(x.isoSeed ?? 0, 1) &&
    integer(x.isoRow ?? 0, 5) &&
    isolationTails.includes(x.isoTail ?? 25) &&
    (x.isoValidation === undefined || x.isoValidation === true) &&
    (x.isoLocked === undefined ||
      (Array.isArray(x.isoLocked) &&
        x.isoLocked.length === 2 &&
        integer(x.isoLocked[0], 1) &&
        isolationTails.includes(x.isoLocked[1]) &&
        x.isoValidation === true)) &&
    (x.isoFinal === undefined || (x.isoFinal === true && !!x.isoLocked)) &&
    integer(x.clusterScale ?? 1, 1) &&
    integer(x.clusterRadius ?? 0, 2) &&
    integer(x.clusterPoint ?? 1, 11) &&
    integer(x.clusterOther ?? 2, 11) &&
    integer(x.clusterProbe ?? 1, 2) &&
    minimums.includes(x.clusterMin ?? 3) &&
    integer(x.learnProfile ?? 0, 1) &&
    integer(x.learnRow ?? 0, 5) &&
    integer(x.learnPast ?? 0, 7) &&
    contamination.includes(x.learnPercent ?? 25) &&
    (x.learnValidation === undefined || x.learnValidation === true) &&
    (x.learnLocked === undefined ||
      (Array.isArray(x.learnLocked) &&
        x.learnLocked.length === 2 &&
        integer(x.learnLocked[0], 1) &&
        contamination.includes(x.learnLocked[1]) &&
        x.learnValidation === true)) &&
    (x.learnFinal === undefined ||
      (x.learnFinal === true && !!x.learnLocked)) &&
    limits.includes(x.evalLimit ?? 80) &&
    integer(x.evalRow ?? 1, 5) &&
    Object.hasOwn(outcomes, x.evalKind ?? "fp") &&
    (x.evalQuiet === undefined || typeof x.evalQuiet === "boolean") &&
    (x.evalLocked === undefined || limits.includes(x.evalLocked)) &&
    (x.evalRevealed === undefined ||
      (x.evalRevealed === true && limits.includes(x.evalLocked))) &&
    integer(x.tick ?? 1, 3) &&
    integer(x.telemetry ?? 0, 2) &&
    integer(x.pattern ?? 0, 4) &&
    integer(x.ddof ?? 0, 1) &&
    [1, 2, 3].includes(x.cutoff ?? 2) &&
    integer(x.point ?? 6, 6) &&
    integer(x.profile ?? 0, 2) &&
    [2, 3, 4].includes(x.width ?? 2) &&
    integer(x.series ?? 0, 3) &&
    integer(x.pick ?? 0, 4) &&
    !(x.k === 7 && x.series === 2) &&
    [0.5, 1, 2].includes(x.speed) &&
    Array.isArray(x.events) &&
    x.events.every(
      (e) =>
        Array.isArray(e) &&
        kinds.includes(e[0]) &&
        integer(e[1], lessons.length - 1) &&
        typeof e[2] === "boolean" &&
        (e[3] === null || integer(e[3], 2)),
    ) &&
    x.drafts?.constructor === Object &&
    Object.values(x.drafts).every(
      (d) => typeof d === "string" && d.length <= 600,
    )
  );
}
try {
  let data = JSON.parse(localStorage.anomaly);
  if (valid(data)) s = data;
} catch {}
task = s.task;
function save() {
  s.task = task;
  try {
    localStorage.anomaly = JSON.stringify(s);
    $("#save").textContent = "Saved on this device.";
  } catch {
    $("#save").textContent = "Storage unavailable. Export before closing.";
  }
}
function record(kind, ok = true) {
  s.events.push([kind, s.k, ok, s.page === 2 ? task : null]);
  save();
}
const btn = (text, action, cls = "") =>
  `<button class="${cls}" data-act="${action}">${text}</button>`;
const go = (n, label = pages[n], cls = "") => btn(label, "go" + n, cls);
const opt = (v, t, selected) =>
  `<option value="${v}" ${selected === v ? "selected" : ""}>${t}</option>`;
const pad = (n) => String(n).padStart(2, "0");
const warn = () => ops[s.op](s.value, s.limit);
function heading(title, sub, extra = "") {
  return `<div class="row heading"><div><small>${sub}</small><h1>${title}</h1></div><div class="actions">${extra}</div></div>`;
}
function controls() {
  return `<label>Sensor<select id="sensor">${sensors.map(([n], i) => opt(i, n, s.i)).join("")}</select></label>
 <div class="fields"><label>Reading<input type="number" min="0" max="120" id="value" value="${s.value}"></label>
 <label>Test<select id="op">${Object.keys(ops)
   .map((o) => opt(o, o, s.op))
   .join("")}</select></label>
 <label>Limit<input type="number" min="0" max="120" id="limit" value="${s.limit}"></label></div>
 <div id="adjust"><input aria-label="Adjust reading" id="slider" type="range" value="${s.value}" min="0" max="120"></div>`;
}
function chart() {
  let a = [...historyFor(s.i, s.seed), s.value],
    lo = Math.min(...a, s.limit) - 4,
    hi = Math.max(...a, s.limit) + 4;
  const y = (v) => 77 - (72 * (v - lo)) / (hi - lo);
  let pts = a.map((v, i) => i * 14 + "," + y(v)).join(" ");
  return `<svg viewBox="-2 0 330 84" role="img" aria-label="Last 24 readings, oldest first: ${a.join(", ")}. Dashed limit at ${s.limit}">
 <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#26ddf7" stop-opacity=".32"/><stop offset="1" stop-color="#26ddf7" stop-opacity="0"/></linearGradient></defs>
 <path d="M0 15H322M0 41H322M0 67H322" stroke="#28384c"/>
 <polygon points="0,82 ${pts} 322,82" fill="url(#fade)"/>
 <path d="M0 ${y(s.limit)}H322" stroke="#ffbe58" stroke-dasharray="5 4"/>
 <polyline points="${pts}" fill="none" stroke="#4be3f5" stroke-width="2"/>
 <circle cx="322" cy="${y(s.value)}" r="4" fill="currentColor"/></svg>
 <div class="row muted"><span>Past ${Math.min(...a.slice(0, -1))}–${Math.max(...a.slice(0, -1))}</span><span class="amber">┄ Limit ${s.limit}</span>Now</div>`;
}
function readout() {
  const unit = sensors[s.i][2];
  return `<div class="row"><b class="big">${s.value}<em> ${unit}</em></b><b class="pill ${warn() ? "hot" : ""}">${warn() ? "△ Warning" : "✓ In rule range"}</b></div>`;
}
function mission() {
  return (
    heading(
      "Mission Control",
      "Orbital station　 /　 Asteria",
      go(6, "Start here　↗") + btn("↺　Reset", "reset"),
    ) +
    `<div class="grid"><section class="space"><div class="row"><small>◉　Station overview</small><span class="live">●　Simulated</span></div>
 <div class="scene"><img src="station.webp" alt="Asteria station above Earth with solar arrays, habitat and twin engines">
 ${sensors.map(([label, , , , , , , x, y], i) => `<button style="left:${x}%;top:${y}%" data-act="pin${i}" aria-label="${label}" title="${label}" aria-pressed="${s.i === i}" class="pin ${s.i === i && warn() ? "alert" : ""}"></button>`).join("")}</div>
 <div class="legend"><span>⊙　Select a sensor</span><span>08 systems</span></div></section>
 <section class="inspect"><small>${icon("M1 12h6l3-9 4 18 3-9h6")} Sensor inspector</small>
 ${controls()}<div id="measure" aria-live="polite">${readout()}${chart()}</div>
 <div id="rule">${rule()}</div></section></div>
 <section class="strip row"><div class="badge">${icon(paths[1])}</div><div><small>Python lab　 /　 Lesson ${pad(s.k + 1)} of ${lessons.length}</small><h2>${lessons[s.k][0]}</h2><span class="muted">${lessons[s.k][1]} using your selected sensor.</span></div>${go(1, "Open lesson　→", "primary")}</section>
 <section class="strip row"><div><small>M14　 /　 Final Qualification</small><h2>Investigate a coolant incident</h2>Inspect sensors, freeze a detector and verify your own Python monitor.</div>${go(8, "Open final qualification")}</section>
 <section class="strip row"><div><small>M13　 /　 Independent engineering</small><h2>Write a detector from a brief</h2>Repair, implement, review and transfer Python functions.</div>${go(7, "Open engineering challenges")}</section>
 <section class="strip row"><div><small>M12　 /　 Changing behaviour</small><h2>Monitor a changing station</h2>Replay a sensor timeline and compare fixed and rolling baselines.</div>${btn("Open Change Laboratory →", "change")}</section>
 <section class="strip row"><div><small>M11　 /　 Autoencoders</small><h2>Compress and reconstruct a sensor pair</h2>Follow four weights and compare reconstruction error with a fixed rule.</div>${btn("Open Autoencoder Laboratory →", "reconstruction")}</section>
 <section class="strip row"><div><small>M10　 /　 Isolation Forest</small><h2>Count the splits to isolation</h2>Follow a tree and compare a seeded forest with a fixed rule.</div>${btn("Open Isolation Laboratory →", "isolation")}</section>
 <section class="strip row"><div><small>M9　 /　 Clustering</small><h2>Find neighbourhoods in two sensors</h2>Measure distance, scale features and explore how DBSCAN groups points.</div>${btn("Open Clustering Laboratory →", "clustering")}</section>
 <section class="strip row"><div><small>M8　 /　 Introduction to machine learning</small><h2>Learn from past readings</h2>Fit a model, make predictions and compare it with a fixed rule.</div>${btn("Open AI Laboratory →", "learning")}</section>
 <section class="strip row"><div><small>M7　 /　 Evaluation</small><h2>Check which warnings were right</h2>Compare your rule with independent inspections.</div>${btn("Explore evaluation →", "evaluation")}</section>
 <section class="strip row"><div><small>M6　 /　 Multiple sensors</small><h2>Match readings from two sensors</h2>Use Python dictionaries to build a feature table.</div>${btn("Explore multiple sensors →", "multi")}</section>
 <section class="strip row"><div><small>M5　 /　 Statistical detection</small><h2>How unusual is a reading?</h2>Measure spread and build a two-sided warning rule.</div>${btn("Explore spread →", "spread")}</section>
 <section class="strip row"><div><small>M4　 /　 Normal behaviour</small><h2>What counts as normal?</h2>Build a baseline from earlier readings.</div>${btn("Explore history →", "history")}</section>
 <section class="strip row"><div><small>M2　 /　 Continuous monitoring</small><h2>Follow a stream of readings</h2>Collect a list, visit each item and count warnings.</div>${btn("Explore lists →", "monitor")}</section>
 <section class="strip row"><div><small>M3　 /　 Reusable detectors</small><h2>One rule, two sensors</h2>Define a function and follow its result back to the caller.</div>${btn("Explore functions →", "functions")}</section>
 <details><summary>How do I know if something is unusual?</summary>Compare the last point with the earlier readings and the dashed limit. A genuine spike could come from a normal manoeuvre. A stuck sensor can look normal during a fault. Our manually chosen rule only checks the latest value. Try moving it to the limit and changing the test. The chart shows 23 earlier readings and the current one, equally spaced. Its height scale adjusts to fit. All limits are fictional.</details>`
  );
}
function rule() {
  return `Warn when the reading is <b>${words[s.op]} ${s.limit} ${sensors[s.i][2]}</b>.`;
}
function streamPanel() {
  const a = samples(s),
    unit = sensors[s.i][2];
  return `<section><small>Simulated stream · ${unit}</small>
 <label>Sensor<select id="sensor">${sensors.map(([n], i) => opt(i, n, s.i)).join("")}</select></label>
 <label>Sequence<select id="series">${["Mixed", "Single", "Empty", "Seeded history"].map((n, i) => (i === 2 && s.k === 7 ? "" : opt(i, n, s.series ?? 0))).join("")}</select></label>

 <p class="muted">${["First historical value, original limit, selected reading twice, second historical value.", "Only the selected reading.", "No observations. Indexing requires a nonempty list.", "First five historical values from seed " + s.seed + "."][s.series ?? 0]}</p>
 ${s.k === 7 ? `<label>Index<select id="pick">${a.map((v, i) => opt(i, i + " → " + v, Math.min(s.pick ?? 0, a.length - 1))).join("")}</select></label>Empty lists have no valid index.` : ""}

 <div class="fields">${(s.series ?? 0) < 2 ? '<label>Reading<input id="value" type="number" min="0" max="120" value="' + s.value + '"></label>' : ""}
 ${
   s.k === 9
     ? `<label>Test<select id="op">${Object.keys(ops)
         .map((o) => opt(o, o, s.op))
         .join(
           "",
         )}</select></label><label>Limit<input type="number" min="0" max="120" id="limit" value="${s.limit}"></label>`
     : ""
 }</div>
 ${s.k === 9 ? "<p>" + rule() + "</p>" : ""}
 ${btn("Engine preset", "example")}
 <h3>Predict before stepping</h3><div id="quiz">${["How many items are in the list?", "Which integer will print?", "How many lines will print?", "How many readings will trigger warnings?"][s.k - 6]}
 <input aria-label="Prediction" id="guess" type="number">${btn("Check", "guess")}</div><p id="feedback" role="status"></p></section>`;
}
function tape(index) {
  const a = samples(s);
  if ($("#tape").childElementCount) {
    Array.from($("#tape").children).forEach((element, i) => {
      if (s.k >= 8) element.setAttribute("aria-pressed", String(i === index));
      else element.classList.toggle("active", i === index);
    });
    return;
  }
  $("#tape").innerHTML =
    a
      .map((v, i) => {
        const content =
          (s.k === 6 ? "Item " + (i + 1) : "Index " + i) + "<b>" + v + "</b>";
        return s.k >= 8
          ? `<button data-act="visit${i}" aria-pressed="${i === index}">${content}</button>`
          : `<span class="${i === index ? "active" : ""}">${content}</span>`;
      })
      .join("") || "<code>[] · Empty list</code>";
}
function functionPanel() {
  const other = sensors[peer(s)];

  return `<section><small>Simulated input</small>
 ${s.k >= 12 ? controls() : `<label>Sensor<select id="sensor">${sensors.map(([n], i) => opt(i, n, s.i)).join("")}</select></label><label>Reading<input id="value" type="number" min="0" max="120" value="${s.value}"></label>`}
 <p id="sensorSummary">${sensors[s.i][0]} · ${s.value} ${sensors[s.i][2]}</p>
 ${s.k === 10 ? `<label><input type="checkbox" id="omitCall" ${s.omitCall ? "checked" : ""}> Replace show() call with print("Ready")</label>` : ""}
 ${s.k === 12 ? `<label><input type="checkbox" id="printOnly" ${s.printOnly ? "checked" : ""}> Print inside check instead of returning</label>` : ""}
 ${s.k === 13 ? `<h3>Second call</h3><p>${other[0]} · ${other[3]} ${other[2]}<br>Test ${s.op} ${other[4]} ${other[2]}</p><p>Both calls use the same comparison. Each has its own fictional limit.</p>` : ""}
 ${btn("Engine preset", "example")}
 <h3>Predict before stepping</h3><div id="quiz">${["Will show run?", "What number will show print?", "What will result hold?", "What will first hold?"][s.k - 10]}
 ${s.k === 11 ? '<input type="number" id="guess" aria-label="Prediction">' + btn("Check", "guess") : `<div class="actions">${(s.k === 10 ? ["Yes", "No"] : s.k === 12 ? ["True", "False", "None"] : ["True", "False"]).map((v) => btn(v, "predict" + v)).join("")}</div>`}</div><p id="feedback" role="status"></p></section>`;
}
function functionAnswer() {
  if (s.k === 10) return s.omitCall ? "No" : "Yes";
  if (s.k === 11) return String(s.value);
  if (s.k === 12 && s.printOnly) return "None";
  return warn() ? "True" : "False";
}
function historyPanel() {
  const { series, stop, width, start, current } = historyWindow(s);
  const rolling = s.k >= 18,
    first = rolling ? start : 0;
  const lo = Math.min(...series),
    hi = Math.max(...series);
  const enough = s.k === 14 || stop >= (rolling ? width : 1);
  const rows = series
    .map((v, i) => {
      const values = series.slice(Math.max(0, i - width), i);
      return `<tr ${i === stop ? 'aria-current="true"' : ""}><th scope="row">${i + 1}</th><td>${values.length === width ? values.join(" + ") + " = " + sum(values) : "Too short"}</td><td>${values.length === width ? Number((sum(values) / width).toFixed(2)) : "—"}</td></tr>`;
    })
    .join("");
  return `<section class="historyPanel"><small>Simulated history · ${sensors[s.i][2]}</small>
 <label>Sensor<select id="sensor">${sensors.map(([n], i) => opt(i, n, s.i)).join("")}</select></label>
 <label>History<select id="profile">${["Rising", "Seeded", "Flat"].map((n, i) => opt(i, n, s.profile ?? 0)).join("")}</select></label>
 <h3>Select a test point</h3>
 <div class="series">${series
   .map((v, i) => {
     const role = i === stop ? "Test" : i >= first && i < stop ? "Past" : "Out";
     return `<button class="${role}" data-act="point${i}" aria-pressed="${i === stop}" aria-label="Point ${i + 1}, ${v}, ${role}"><b>${v}</b><span style="height:${12 + (42 * (v - lo)) / (hi - lo || 1)}px"></span>${i + 1}<br>${role}</button>`;
   })
   .join("")}</div>
 <p class="muted">Point ${stop + 1} · ${current} ${sensors[s.i][2]} is held out. Only Past entries count. Bar heights show relative values from ${lo} to ${hi}.</p>
 ${rolling ? `<label>Window width<select id="width">${[2, 3, 4].map((w) => opt(w, w + " past readings", width)).join("")}</select></label>` : ""}
 ${stop === 6 ? `<label>Test reading<input id="value" type="number" min="0" max="120" value="${s.value}"></label>` : ""}
 ${btn("Engine example", "historyReset")}
 <h3>Predict the output</h3>
 ${
   enough
     ? `<label>${["Total", "Mean", "Minimum", "Range", "Window mean", "Signed difference"][s.k - 14]}<input type="number" step="any" id="guess"></label>${s.k === 16 ? '<label>Maximum<input type="number" id="highGuess"></label>' : ""}
 ${[15, 18, 19].includes(s.k) ? '<p class="muted">For a repeating decimal, use two decimal places.</p>' : ""}${btn("Check prediction", "statGuess")}`
     : `The test needs ${rolling ? width + " earlier readings" : "one earlier reading"}. What will print?<div class="actions">${btn("Zero", "zero") + btn("Nothing", "nothing")}</div>`
 }
 <p id="feedback" role="status"></p>
 ${rolling ? `<details><summary>Check by hand · divide by ${width}</summary><p class="muted">Means rounded to two decimal places.</p><table><thead><tr><th>Test</th><th>Past total</th><th>Mean</th></tr></thead><tbody>${rows}</tbody></table></details>` : ""}
 </section>`;
}
function checkStatistics(action) {
  const last = statisticsTrace(s.k, s).steps.at(-1);
  let ok = action === "nothing" && !last.output;
  if (action === "statGuess") {
    const actual = last.output.split(" ").map(Number);
    const answers = [$("#guess").valueAsNumber, $("#highGuess")?.valueAsNumber];
    ok = actual.every((v, i) =>
      Number.isInteger(v)
        ? v === answers[i]
        : Math.abs(v - answers[i]) < 0.005001,
    );
  }
  record("Prediction", ok);
  $("#feedback").textContent = ok
    ? "Correct. Use Step to follow the calculation."
    : !last.output
      ? "Check the if line. A false test skips print. Try point 1."
      : hints[s.k - 14] +
        " Try the engine example at point 3 and step through again.";
}

function libraryPanel(d) {
  const values = records[[s.i, s.pattern ?? 0, d.correction]];
  if (!values)
    return "<p>Too few observations for the selected comparison.</p>";
  const [v, sd, nv, ns] = values;
  const prefix = d.correction ? "" : "p";
  return `<details id="libraries"><summary>Compare Python statistics and NumPy</summary>
 <small>Recorded Python results · offline</small>
 <p>These results were computed during development for this exact history. The browser is not running these libraries.</p>
 <p>A library is a collection of reusable code. import makes it available. The dot selects a function from it. Python includes statistics. It works directly on this list and saves us writing a loop.</p>
 <pre>import statistics
past = ${listText(d.past)}
print(statistics.${prefix}variance(past))
print(statistics.${prefix}stdev(past))</pre>
 <code>${v}\n${sd}</code>
 <p>Names beginning with p here describe a population. The other pair estimates spread from a sample.</p>
 <p>NumPy is an extra numerical library. The name np is a shortcut created by as. array groups numeric values for efficient calculation. The keyword argument ddof tells NumPy how much to subtract from the count. Here = supplies a named argument.</p>
 <pre>import numpy as np
a = np.array(${listText(d.past)})
print(np.var(a, ddof=${d.correction}))
print(np.std(a, ddof=${d.correction}))</pre>
 <code>${nv}\n${ns}</code>
 <p>Both start with squared deviations. Their defaults differ. Match the divisor before comparing answers. Decimal rounding may affect the last digits. Neither library checks whether this history represents future conditions.</p></details>`;
}
const concise = (n) => Number(n.toFixed(3));
function scoreScale({ score, cutoff }) {
  if (score === null)
    return '<p class="hint">No score available. Check the sample size and spread.</p>';
  const offset = Math.max(-3, Math.min(3, score));
  return `<div class="scaleBox"><div class="row"><small>Signed Z-score</small><b>${concise(score)}</b></div>
 <div class="zTrack" aria-hidden="true" style="--at:${50 + (offset * 100) / 6}%;--band:${s.k === 25 ? (cutoff * 100) / 6 : 50}%"></div>
 <div class="ticks" aria-hidden="true"> ${[-3, -2, -1, 0, 1, 2, 3].map((x) => "<span>" + x + "</span>").join("")}</div>
 ${Math.abs(score) > 3 ? "Marker pinned to the end of the scale." : ""}
 ${s.k === 25 ? `<p>${Math.abs(score) >= cutoff ? "Warning" : "Within cutoff"} · distance ${concise(Math.abs(score))} ${Math.abs(score) >= cutoff ? "≥" : "&lt;"} ${cutoff}</p>` : ""}</div>`;
}
function spreadPanel() {
  const d = distribution(s);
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
  } = d;
  const output = spreadTrace(s.k, s).steps.at(-1).output;
  const options =
    output === "" ? ["No output", "Zero"] : s.k === 25 ? ["True", "False"] : [];
  return `<section class="historyPanel"><small>Historical baseline · ${sensors[s.i][2]}</small>
 <label>Sensor<select id="sensor">${sensors.map(([n], i) => opt(i, n, s.i)).join("")}</select></label>
 <label>Earlier readings<select id="pattern">${profiles.map((n, i) => opt(i, n, s.pattern ?? 0)).join("")}</select></label>
 <div class="tape" id="spreadTape">${past.map((v, i) => "<span>Past " + (i + 1) + "<b>" + v + "</b></span>").join("") || "<span>No history</span>"}</div>
 ${s.k >= 22 ? `<label>Divisor<select id="ddof">${opt(0, "Population · count", correction) + opt(1, "Sample · count − 1", correction)}</select></label>` : ""}
 ${s.k < 22 || s.k >= 24 ? `<label>Separate test reading<input type="number" id="value" min="0" max="120" value="${s.value}"></label>` : ""}
 ${s.k === 25 ? `<label>Warning distance<select id="cutoff">${[1, 2, 3].map((n) => opt(n, "At least " + n, cutoff)).join("")}</select></label>` : ""}
 ${btn("Engine example", "spreadReset")}
 <h3>Predict the output</h3>
 ${options.length ? `<div class="actions">${options.map((v, i) => btn(v, "spreadAnswer" + i)).join("")}</div>` : `<label>Number · round to two decimals<input type="number" id="guess" step="any"></label>${btn("Check prediction", "spreadNumber")}`}
 <p role="status" id="feedback"></p>
 ${s.k >= 24 ? `<details id="scoreReveal"><summary>Inspect score and distance</summary>${scoreScale(d)}</details>` : ""}
 ${s.k === 25 ? "<p>Manual rule · " + s.value + " " + s.op + " " + s.limit + " → " + (warn() ? "Warning" : "No warning") + "</p>" : ""}
 <details><summary>Check by hand</summary>
 ${
   mean === null
     ? "A mean needs at least one reading."
     : `<p>Mean = ${sum(past)} / ${past.length} = ${mean}</p>
 <table><thead><tr><th>Past</th><th>Gap</th>${s.k >= 21 ? "<th>Square</th>" : ""}</tr></thead><tbody>${past.map((v, i) => "<tr><td>" + v + "</td><td>" + (v - mean) + "</td>" + (s.k >= 21 ? "<td>" + squares[i] + "</td>" : "") + "</tr>").join("")}</tbody></table>
 ${s.k >= 22 ? (variance === null ? "A sample variance needs two or more observations." : `<p>Variance = ${d.total} / ${divisor} ≈ ${concise(variance)}</p>${s.k >= 23 ? "<p>Standard deviation ≈ " + concise(sd) + "</p>" : ""}`) : ""}
 ${s.k >= 24 && score !== null ? `<p>Score ≈ (${s.value} − ${mean}) / ${concise(sd)} ≈ ${concise(score)}</p>` : ""}`
 }
 </details>
 ${s.k >= 23 ? libraryPanel(d) : ""}
 </section>`;
}
function checkSpread(a) {
  if ($("#scoreReveal")) $("#scoreReveal").open = true;
  const expected = spreadTrace(s.k, s).steps.at(-1).output;
  const ok =
    a === "spreadNumber"
      ? Math.abs($("#guess").valueAsNumber - Number(expected)) < 0.005001
      : a === "spreadAnswer0"
        ? ["True", ""].includes(expected)
        : expected === "False";
  record("Prediction", ok);
  $("#feedback").textContent = ok
    ? "Correct. Step to check how Python got there."
    : expected === ""
      ? "Check the guard. A skipped print produces nothing."
      : spreadHints[s.k - 20] +
        " Try the engine example and inspect the hand calculation.";
}

function multiPanel() {
  const mode = s.k < 29 ? 0 : (s.telemetry ?? 0);
  const rows = sensorRows(mode);
  const selected = s.tick ?? 1;
  const row = rows[selected];
  const stamp = ticks[selected];
  const { temperature, charge } = row;
  const value = charge ?? "None";
  const predictions = [
    ["An ordered list", "Two key–value pairs"],
    [String(charge), String(temperature)],
    [String(temperature), String(charge)],
    [temperature + " " + value, temperature + " None", temperature + " 0"],
    [String(value), "(no output)", "0"],
    [
      pythonText([temperature, charge]),
      pythonText([charge, temperature]),
      "(no output)",
    ],
  ][s.k - 26];

  return `<section class="multi-panel"><small>Fictional telemetry</small><h2>Engine and battery</h2>
  <label>Inspect timestamp<select id="tick">${ticks.map((t, i) => opt(i, t, selected)).join("")}</select></label>
  ${s.k >= 29 ? `<label>Battery stream<select id="telemetry">${modes.map((m, i) => opt(i, m, mode)).join("")}</select></label>` : ""}
  <table><caption>Readings by station timestamp</caption><thead><tr><th scope="col">Time</th><th scope="col">Engine (°C)</th><th scope="col">Charge (%)</th></tr></thead><tbody>
  ${rows.map((r) => `<tr class="${r.tick === stamp ? "selected-reading" : ""}"><th scope="row">${r.tick}${r.tick === stamp ? " · Selected" : ""}</th><td>${r.temperature}</td><td>${r.charge ?? "Missing"}</td></tr>`).join("")}</tbody></table>
  ${
    s.k === 29
      ? `<p>Battery arrival order is ${rows
          .filter((r) => r.charge !== null)
          .map((r) => r.tick)
          .join(
            ", ",
          )}. The engine starts at t1. Look up the shared time before pairing any numbers.</p>`
      : ""
  }
  <h3>Predict before stepping</h3><label>${s.k === 26 ? "What does readings store?" : "What will print?"}<select id="multiAnswer"><option value="">Choose a prediction</option>${[...new Set(predictions)].map((answer) => opt(answer, answer, "")).join("")}</select></label>
  ${btn("Check prediction", "multiGuess")}<p role="status" id="feedback"></p>

  </section>`;
}

function pandasPanel() {
  const mode = s.telemetry ?? 0;
  const library = pandasRecords[mode];
  const rows = sensorRows(mode);
  return `<section class="multi-panel comparison strip"><details><summary>Compare plain Python with Pandas</summary><div class="comparison-code"><div>
  <p>Each input record has tick, temperature and charge, as in the table. In Python you can collect one feature list per complete observation. Append adds one item to the end of a list.</p>
  <pre>matrix = []
for row in rows:
    level = row["charge"]
    if level is not None:
        matrix.append([row["temperature"], level])
print(matrix)</pre>
  </div><div><p>Pandas is a Python library for labelled tables. DataFrame builds one row per dictionary. set_index uses tick as the row label. The list of column names selects features in order. dropna keeps only complete rows here and to_numpy returns a numerical array. Engineers use these operations on larger tables. They still need to check units, missingness and column order.</p>
  <details><summary>Copy the input rows</summary><pre>rows = [
${rows.map((r) => "    " + pythonText(r) + ",").join("\n")}
]</pre></details>
  <pre>import pandas as pd
frame = pd.DataFrame(rows).set_index("tick")
columns = ["temperature", "charge"]
complete = frame[columns].dropna()
matrix = complete.to_numpy()
print(matrix)</pre>
  </div></div><small>Recorded Pandas · ${library.ticks.join(", ")}</small>
  <pre id="pandasMatrix">${library.matrix}</pre><details><summary>Recorded DataFrame</summary><pre>${library.table}</pre></details>
  <p>Pandas shows a missing numeric cell as NaN and may convert the column to floats, so a measured zero can appear as 0.0. The matrix has only readings. Keep time labels for a later chronological split and store verified events separately.</p>
  </details>
  <h3>Choose the detector inputs</h3><div class="actions">${btn("Engine and charge", "multiFeatures") + btn("Readings and verified event", "multiLabels")}</div><p id="reason" role="status"></p></section>`;
}

function evaluationPanel() {
  const limit = s.evalLimit ?? 80;
  const selected = s.evalRow ?? 1;
  const rows = scoreRows(predictions("tuning", limit));
  const row = rows[selected];
  const isMetric = s.k >= 37;
  const answer =
    s.k === 35 ? "outcome" : isMetric || s.k === 36 ? "number" : "boolean";
  return `<section class="multi-panel evaluation"><small>Fictional telemetry · earlier period</small>
  <h2>${s.k <= 34 ? "Check engine and battery" : "Compare warnings with inspections"}</h2>
  <label>Engine limit (°C)<select id="evalLimit">${limits.map((n) => opt(n, n, limit)).join("")}</select></label>
  ${s.k <= 35 ? `<label>Observation<select id="evalRow">${rows.map((r, i) => opt(i, "t" + r.time, selected)).join("")}</select></label>` : ""}
  ${s.k < 35 ? `<p>At t${row.time}, the engine reads <b>${row.heat} °C</b> and battery charge is <b>${row.charge}%</b>. The practice checks use a strict engine limit and a low charge cutoff of 25%.</p>` : evaluationTable(s.k === 38 && s.evalQuiet ? rows.filter((row) => !row.fault) : rows, s.k === 35 ? row.time : null)}
  ${
    s.k === 35
      ? `<details><summary>Read the four possible outcomes</summary><ul>
    <li><b>True positive (TP)</b> · warning and fault.</li>
    <li><b>False positive (FP)</b> · warning with no fault.</li>
    <li><b>True negative (TN)</b> · no warning and no fault.</li>
    <li><b>False negative (FN)</b> · no warning despite a fault.</li>
  </ul></details>`
      : ""
  }
  ${
    s.k === 36
      ? `<label>Outcome to count in Python<select id="evalKind">${Object.entries(
          outcomes,
        )
          .map(([k, n]) => opt(k, n, s.evalKind ?? "fp"))
          .join("")}</select></label>`
      : ""
  }
  ${
    s.k === 38
      ? `<label><input type="checkbox" id="evalQuiet" ${s.evalQuiet ? "checked" : ""}> Practise on the earlier rows with no verified faults</label>
  ${s.evalQuiet ? "<p>This edge-case drill uses only t1, t3, t5 and t6, giving zero faults. Filtering by outcome is for this drill and cannot assess the full detector.</p>" : ""}`
      : ""
  }
  <h3>Predict before stepping</h3>
  ${
    answer === "outcome"
      ? `<label>Which outcome fits t${row.time}?<select id="evalAnswer"><option value="">Choose an outcome</option>${Object.entries(
          outcomes,
        )
          .map(([k, n]) => opt(k, n, ""))
          .join("")}</select></label>`
      : answer === "boolean"
        ? '<label>What will print?<select id="evalAnswer"><option value="">Choose a Boolean</option><option>True</option><option>False</option></select></label>'
        : `<label>What will print?<input id="evalAnswer" placeholder="${isMetric ? "Decimal or undefined" : "Number of matches"}" autocomplete="off"></label>`
  }
  ${btn("Check prediction", "evalGuess")}<p role="status" id="feedback"></p>
  </section>`;
}

function evaluationTable(rows, selected = null, showOutcome = false) {
  const labelled = Object.hasOwn(rows[0], "fault");
  return `<table class="evaluation-table"><caption>Engine rule · temperature above the limit</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">Engine (°C)</th><th scope="col">Warning</th>${labelled ? '<th scope="col">Inspection</th>' : ""}</tr></thead>
  <tbody>${rows.map((r) => `<tr class="${r.time === selected ? "selected-reading" : ""}"><th scope="row">t${r.time}${r.time === selected ? " · Selected" : ""}</th><td>${r.heat}</td><td>${r.warning ? "Yes" : "No"}</td>${labelled ? `<td>${r.fault ? "Fault" : "No fault"}${showOutcome ? `<span class="evaluation-outcome">${outcomes[r.outcome]}</span>` : ""}</td>` : ""}</tr>`).join("")}</tbody></table>`;
}

function outcomeMatrix({ tp, fp, tn, fn }) {
  return `<table class="evaluation-table"><caption>Outcome counts by warning and inspection</caption>
  <thead><tr><th scope="col">Rule</th><th scope="col">Fault</th><th scope="col">No fault</th></tr></thead>
  <tbody><tr><th scope="row">Warning</th><td>TP · ${tp}</td><td>FP · ${fp}</td></tr>
  <tr><th scope="row">Quiet</th><td>FN · ${fn}</td><td>TN · ${tn}</td></tr></tbody></table>`;
}

function tallyPanel() {
  const counts = tally(scoreRows(predictions("tuning", s.evalLimit ?? 80)));
  return `<section class="strip multi-panel">
  <h2>Tally the earlier period by hand</h2>
  <p>Compare warning and inspection on each row in the table above. Enter one count for each outcome. The four numbers should add up to six.</p>
  <div class="tally-inputs">${Object.entries(outcomes)
    .map(
      ([key, name]) =>
        `<label>${name}<input id="tally-${key}" type="number" min="0" max="6" step="1"></label>`,
    )
    .join("")}</div>
  ${btn("Check my counts", "evalTally")}<p id="tallyFeedback" role="status"></p>
  <details><summary>Reveal the outcome matrix</summary>${outcomeMatrix(counts)}</details>
  </section>`;
}

function finalEvaluationPanel() {
  const locked = s.evalLocked;
  if (locked === undefined)
    return `<section class="strip multi-panel"><h2>Reserve later observations for evaluation</h2>
    <p>Choose a limit using t1–t6. Then lock it and issue predictions for t7–t12 before seeing the later inspection outcomes. A real evaluation should use a fresh period if you tune again after seeing its results.</p>
    ${btn("Lock " + (s.evalLimit ?? 80) + " °C and predict", "evalLock", "primary")}</section>`;

  const predictionsOnly = predictions("final", locked);
  const revealed = s.evalRevealed;
  const rows = revealed ? scoreRows(predictionsOnly) : predictionsOnly;
  const counts = revealed ? tally(rows) : null;
  const fraction = (correct, total) =>
    total
      ? correct +
        "/" +
        total +
        " = " +
        new Intl.NumberFormat("en", { maximumFractionDigits: 3 }).format(
          correct / total,
        )
      : "Undefined (zero denominator)";
  return `<section class="strip multi-panel"><h2>Final evaluation · t7–t12</h2>
  <p>Locked rule · engine temperature above ${locked} °C. Earlier limit changes do not change this report.</p>
  ${evaluationTable(rows, null, !!revealed)}
  ${
    revealed
      ? outcomeMatrix(counts) +
        `<p id="finalMetrics"><b>Precision</b> ${fraction(counts.tp, counts.tp + counts.fp)} · <b>Recall</b> ${fraction(counts.tp, counts.tp + counts.fn)}</p>
  <p>Find the false positives and false negatives in the report. Each row counts one observation. Six fictional observations are enough to check the arithmetic and too few to estimate real reliability.</p>`
      : btn("Reveal inspections and score", "evalReveal", "primary")
  }
  </section>`;
}

function learningPanel() {
  const profile = s.learnProfile ?? 0;
  const percent = s.learnPercent ?? 25;
  const model = fitHistory(profile, percent);
  const row = s.learnRow ?? 0;
  const past = s.learnPast ?? 0;
  const reading = validation[row];
  const x = (v) => ((v - 60) / 40) * 100;
  return `<section class="multi-panel learning-panel"><small>Fictional engine telemetry</small><h2>Historical reference</h2>
  ${s.k >= 40 ? `<label>Training history<select id="learnProfile">${["Baseline history", "Two injected training spikes"].map((v, i) => opt(i, v, profile)).join("")}</select></label>` : ""}
  <label>Validation observation<select id="learnRow">${validation.map((v, i) => opt(i, "t" + (i + 9) + " · " + v + " °C", row)).join("")}</select></label>
  ${s.k === 41 ? `<label>Historical point<select id="learnPast">${model.past.map((v, i) => opt(i, "t" + (i + 1) + " · " + v + " °C", past)).join("")}</select></label>` : ""}
  ${s.k >= 43 ? `<label>Calibration tail<select id="learnPercent">${contamination.map((v) => opt(v, v + "% of historical scores", percent)).join("")}</select></label>` : ""}
  ${
    s.k >= 40
      ? `<figure class="reading-distance"><div class="reading-rail" aria-hidden="true">${model.past.map((v, i) => `<span class="reference-mark ${s.k === 41 && past === i ? "selected-mark" : ""}" style="--position:${x(v)}%"></span>`).join("")}<span class="candidate-mark" style="--position:${x(reading)}%"></span></div>
    <div class="row muted" aria-hidden="true"><span>60 °C</span><span>100 °C</span></div>
    <figcaption>Training t1–t8 · ${model.past.join(", ")} °C<br>Validation t${row + 9} · ${reading} °C</figcaption></figure>`
      : ""
  }
  ${s.k === 43 ? `<p>Take the first ${100 - percent}% of the eight sorted scores. Round the count up and subtract one to get the index. During scoring, equal values stay quiet.</p>` : ""}
  ${s.k === 44 ? `<p>Historical cutoff <b>${model.cutoff} °C</b>. The fixed rule warns above <b>85 °C</b> and checks the reading directly.</p>` : ""}
  <h3>Predict before stepping</h3>
  <label>${["Which number goes in the feature row?", "How many readings does the model keep?", "What distance will print?", "What minimum distance will print?", "What cutoff will print?", "Does the learned rule warn?"][s.k - 39]}
  ${s.k === 44 ? '<select id="learnGuess"><option value="">Choose a Boolean</option><option>True</option><option>False</option></select>' : '<input type="number" id="learnGuess" step="1">'}</label>
  ${btn("Check prediction", "learnCheck")}<p id="feedback" role="status"></p></section>`;
}

function sklearnPanel() {
  const profile = s.learnProfile ?? 0;
  const percent = s.learnPercent ?? 25;
  const { past, index } = fitHistory(profile, percent);
  const record = sklearnRecords[profile][contamination.indexOf(percent)];
  return `<section class="strip multi-panel"><details><summary>Compare with recorded scikit-learn</summary>
  <p>scikit-learn is a Python machine-learning library. NearestNeighbors is a class that provides a neighbour search object. The argument n_neighbors=1 asks it for one neighbour. The method fit stores a two-dimensional table with one feature per row. Calling kneighbors with no argument searches the training table while excluding each point itself. With a new table it searches for a neighbour from the stored history.</p>
  <p>The result contains distances and positions. The two names before = unpack those results. NumPy arrays have row and column positions, so [:, 0] selects every row from column zero. sort orders the historical distances. The estimator handles the searches and you choose how to turn a distance into an alarm.</p>
  <pre>from sklearn.neighbors import NearestNeighbors
import numpy as np
past = ${pythonText(past.map((v) => [v]))}
later = ${pythonText(validation.map((v) => [v]))}
model = NearestNeighbors(n_neighbors=1, algorithm="brute")
model.fit(past)
train_distances, positions = model.kneighbors()
cutoff = np.sort(train_distances[:, 0])[${index}]
scores, positions = model.kneighbors(later)
print(scores[:, 0] > cutoff)</pre>
  <p id="learnRecorded">Recorded scikit-learn 1.8.0 · cutoff ${record.cutoff} °C · validation scores ${record.validation.scores.join(", ")} °C</p>
  <p>Recorded validation warnings · ${pythonText(record.validation.flags)}.</p>
  <p>Engineers can use the same API on bigger tables. Distances become harder to interpret across features with different units. The library needs a separate Python environment here. This site replays the verified library output and runs small plain Python exercises locally.</p>
  <h3>Where this method belongs</h3>
  <ul><li>A manual rule uses a person’s fixed limit.</li><li>A statistical detector can learn a mean and spread from past readings.</li><li>This unsupervised detector stores features and fits a distance cutoff without inspection labels.</li><li>A supervised model would also use verified outcomes to learn a prediction rule.</li></ul>
  </details></section>`;
}

function modelReport(period, model, revealed) {
  const features = predictHistory(period, model);
  const metrics = revealed ? evaluateHistory(period, features) : null;
  const rows = metrics?.rows ?? features;
  const ratio = (numerator, denominator) =>
    denominator
      ? numerator +
        "/" +
        denominator +
        " ≈ " +
        (numerator / denominator).toLocaleString("en", {
          maximumFractionDigits: 3,
        })
      : "Undefined";
  return `<table class="evaluation-table"><caption>${period === "validation" ? "Validation predictions · t9–t14" : "Final predictions · t15–t20"}</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">Engine °C</th><th scope="col">Score °C</th><th scope="col">Model warns</th><th scope="col">Rule warns</th>${revealed ? '<th scope="col">Fault</th>' : ""}</tr></thead><tbody>
  ${rows.map((r) => `<tr><th scope="row">t${r.time}</th><td>${r.reading}</td><td>${r.score}</td><td>${r.learned ? "Yes" : "No"}</td><td>${r.rule ? "Yes" : "No"}</td>${revealed ? `<td>${r.fault ? "Yes" : "No"}</td>` : ""}</tr>`).join("")}</tbody></table>
  ${
    metrics
      ? `<div class="learning-metrics">${[
          ["Nearest model", metrics.learned],
          ["Fixed rule", metrics.rule],
        ]
          .map(
            ([name, counts]) =>
              `<div><h3>${name}</h3><p>TP ${counts.tp} · FP ${counts.fp} · TN ${counts.tn} · FN ${counts.fn}</p><p>Precision ${ratio(counts.tp, counts.tp + counts.fp)}<br>Recall ${ratio(counts.tp, counts.tp + counts.fn)}</p></div>`,
          )
          .join("")}</div>`
      : ""
  }`;
}

function learningReport() {
  const profile = s.learnProfile ?? 0;
  const percent = s.learnPercent ?? 25;
  const model = fitHistory(profile, percent);
  const locked = s.learnLocked;
  const final = locked ? fitHistory(...locked) : null;
  return `<section class="strip multi-panel"><h2>Evaluate the two detectors</h2>
  <p>Change the historical setup above. Compare the learned score cutoff with the fictional fixed engine limit at 85 °C. Validation inspections help you choose a setup.</p>
  ${modelReport("validation", model, s.learnValidation)}
  ${s.learnValidation ? "" : btn("Compare with validation inspections", "learnReveal")}
  <h3 id="final-learning-heading">Final period · t15–t20</h3>
  ${
    final
      ? `<p>Locked setup · ${locked[0] ? "injected history" : "baseline history"}, ${locked[1]}% tail, cutoff ${final.cutoff} °C. Both the history and the cutoff stay fixed.</p>
  ${modelReport("final", final, s.learnFinal)}
  ${s.learnFinal ? "" : btn("Reveal final inspections", "learnFinalReveal", "primary")}`
      : s.learnValidation
        ? btn("Lock this setup and predict", "learnFreeze", "primary")
        : "<p>Compare the validation predictions before locking a setup.</p>"
  }
  </section>`;
}

const pointName = (i) => "Point " + clusterNames[i];

function clusterPlot(model, mode, selected, other, stage) {
  const origin = [42, 241],
    width = 268,
    height = 218;
  const x = (v) => origin[0] + (mode ? v : (v - 60) / 32) * width;
  const y = (v) => origin[1] - (mode ? v : (v - 1) / 8) * height;
  const [ax, ay] = model.coords[selected];
  const [bx, by] = model.coords[other];
  const shape = (i) => {
    const [px, py] = model.coords[i];
    const cx = x(px),
      cy = y(py);
    const role = model.roles[i];
    const category =
      stage === 49
        ? " cluster-" +
          role.toLowerCase() +
          " cluster-group-" +
          (model.labels[i] % 4)
        : "";
    const selectedClass = i === selected ? " cluster-selected" : "";
    const symbol =
      stage === 49 && role === "Border"
        ? `<rect x="${cx - 5}" y="${cy - 5}" width="10" height="10"/>`
        : stage === 49 && role === "Noise"
          ? `<path d="M${cx - 4},${cy - 4}l8,8m0,-8l-8,8"/>`
          : `<circle cx="${cx}" cy="${cy}" r="5"/>`;
    return `<g class="cluster-point${category}${selectedClass}">${i === selected ? `<circle class="cluster-ring" cx="${cx}" cy="${cy}" r="9"/>` : ""}${symbol}<text x="${cx + (px === (mode ? 1 : 92) ? -16 : 9)}" y="${cy - 7}">${clusterNames[i]}</text></g>`;
  };
  const radius = mode
    ? [model.radius * width, model.radius * height]
    : [(model.radius * width) / 32, (model.radius * height) / 8];
  return `<figure class="cluster-figure"><svg viewBox="0 0 339 275" aria-hidden="true">
    <rect x="42" y="23" width="${width}" height="${height}" class="cluster-grid"/>
    <path d="M42 132H310M176 23V241" class="cluster-guide"/>
    ${stage >= 47 ? `<ellipse cx="${x(ax)}" cy="${y(ay)}" rx="${radius[0]}" ry="${radius[1]}" class="cluster-radius"/>` : ""}
    ${stage <= 47 ? `<path d="M${x(ax)},${y(ay)} L${x(bx)},${y(by)}" class="cluster-pair"/>` : ""}
    ${model.coords.map((_, i) => shape(i)).join("")}
    <text x="41" y="260">${mode ? "0" : "60"}</text><text x="158" y="260">${mode ? "Temperature (scaled)" : "Temperature (°C)"}</text><text x="301" y="260">${mode ? "1" : "92"}</text>
    <text x="18" y="242">${mode ? "0" : "1"}</text><text x="18" y="29">${mode ? "1" : "9"}</text>
    <text transform="translate(14 183) rotate(-90)">Vibration ${mode ? "(scaled)" : "(mm/s)"}</text>
  </svg><figcaption>${stage === 49 ? "Circle · core. Square · border. Cross · noise." : "Ring · selected historical point."}
  ${stage >= 47 ? "Dashed outline · radius in the feature coordinates. Axes can stretch its shape on screen." : ""}</figcaption></figure>`;
}

function clusteringPanel() {
  const stage = s.k;
  const mode = stage <= 46 ? 0 : (s.clusterScale ?? 1);
  const step = s.clusterRadius ?? 0;
  const minimum = s.clusterMin ?? 3;
  const selected = s.clusterPoint ?? 1;
  const other = s.clusterOther ?? 2;
  const probe = s.clusterProbe ?? 1;
  const model = cluster(mode, step, minimum);
  const [low, high] = trainingRange(0);
  const selectPoint = (id, label, active) =>
    `<label>${label}<select id="${id}">${clusterNames
      .map((name, i) =>
        opt(
          i,
          name + " · " + points[i][0] + " °C · " + points[i][1] + " mm/s",
          active,
        ),
      )
      .join("")}</select></label>`;
  return `<section class="multi-panel"><small>Fictional engine and robot telemetry</small><h2>${stage === 46 ? "Historical scaling anchors" : "Explore the batch"}</h2>
  ${
    stage === 46
      ? `<label>Later temperature<select id="clusterProbe">${probes.map(([value], i) => opt(i, value + " °C", probe)).join("")}</select></label>
    <p id="clusterAnchors">Training minimum <b>${low} °C</b> · maximum <b>${high} °C</b>. Only the probe changes. The separate vibration anchors are 1 and 9 mm/s.</p>`
      : `${selectPoint("clusterPoint", "Selected point", selected)}
      ${stage <= 47 ? selectPoint("clusterOther", "Compare with", other) : ""}
      ${
        stage >= 47
          ? `<label>Feature coordinates<select id="clusterScale">${opt(0, "Raw sensor units", mode) + opt(1, "Scaled using historical ranges", mode)}</select></label>
        <label>Neighbour radius (eps)<select id="clusterRadius">${clusterRadii[mode].map((r, i) => opt(i, r, step)).join("")}</select></label>`
          : ""
      }
      ${stage >= 48 ? `<label>Minimum points (min_samples)<select id="clusterMin">${minimums.map((n) => opt(n, n, minimum)).join("")}</select></label>` : ""}
      ${clusterPlot(model, mode, selected, other, stage)}
      ${stage >= 47 ? `<p id="clusterNeighbours">Neighbours of ${clusterNames[selected]} · ${model.neighbourhoods[selected].map((i) => clusterNames[i]).join(", ")} (includes ${clusterNames[selected]}).</p>` : ""}
      ${stage === 49 ? `<p id="clusterSelected">${pointName(selected)} · ${model.roles[selected]} · ${model.labels[selected] < 0 ? "label −1" : "cluster " + model.labels[selected]}</p>` : ""}
      <details><summary>Read point coordinates${stage === 49 ? " and cluster roles" : ""}</summary>
      <table class="evaluation-table"><caption>${mode ? "Scaled historical coordinates" : "Original historical readings"}</caption><thead><tr><th scope="col">Point</th><th scope="col">Temp${mode ? "" : " °C"}</th><th scope="col">Vib${mode ? "" : " mm/s"}</th>${stage === 49 ? '<th scope="col">Role · label</th>' : ""}</tr></thead>
      <tbody>${model.coords.map(([x, y], i) => `<tr class="${i === selected ? "selected-reading" : ""}"><th scope="row">${clusterNames[i]}</th><td>${x}</td><td>${y}</td>${stage === 49 ? `<td>${model.roles[i]} · ${model.labels[i]}</td>` : ""}</tr>`).join("")}</tbody></table></details>`
  }
  <h3>Predict before stepping</h3>
  <label>${["What distance will print?", "What scaled coordinate will print?", "Is the comparison point a neighbour?", "Is the selected point core?", "Does the selected point have the noise label?"][stage - 45]}
  ${stage >= 47 ? '<select id="clusterGuess"><option value="">Choose a Boolean</option><option>True</option><option>False</option></select>' : '<input type="number" id="clusterGuess" step="any">'}</label>
  ${stage === 45 ? '<p class="muted">Round your prediction to two decimals.</p>' : ""}
  ${btn("Check prediction", "clusterCheck")}<p id="feedback" role="status"></p></section>`;
}

function dbscanPanel() {
  const mode = s.clusterScale ?? 1;
  const step = s.clusterRadius ?? 0;
  const minimum = s.clusterMin ?? 3;
  const record = dbscanRecords[mode][step][minimums.indexOf(minimum)];
  return `<section class="strip multi-panel"><details><summary>Follow the grouping process and compare with scikit-learn</summary>
  <div class="comparison-code"><div><h3>Group by hand</h3><ol>
    <li>List neighbours at distances up to eps. Count each centre itself.</li>
    <li>Mark points that reach min_samples as core. Start a cluster at an unassigned core.</li>
    <li>Add its neighbours. Expand again only from newly added core points. A non-core neighbour joins as border.</li>
    <li>Repeat for the remaining core points. Label unassigned points −1.</li>
  </ol><p>A border beside two clusters can be assigned to whichever reaches it first. The group number is an identifier and carries no ordering or fault meaning.</p>
  <p>DBSCAN can find connected shapes and flag sparse regions. Differences in density or feature scales can make one radius a poor fit. The fit describes this batch. To label later observations, choose and validate a separate approach such as a nearest-neighbour detector, or refit DBSCAN and interpret the result as a new batch.</p></div>
  <div><h3>Run on the same historical data</h3><p>MinMaxScaler stores a minimum and range per column. fit_transform fits those anchors and applies them to the same historical batch. DBSCAN.fit returns a fitted object. labels_ and core_sample_indices_ give one label per point and the zero-based positions of cores.</p>
  <details><summary>Copy historical input</summary><pre>past = ${pythonText(points)}</pre></details>
  <pre>from sklearn.cluster import DBSCAN
from sklearn.preprocessing import MinMaxScaler
${mode ? "features = MinMaxScaler().fit_transform(past)" : "features = past"}
model = DBSCAN(eps=${clusterRadii[mode][step]}, min_samples=${minimum}, algorithm="brute")
model.fit(features)
print(model.labels_)</pre>
  <p id="clusterRecorded"><b>Recorded scikit-learn 1.8.0</b> · ${pythonText(record.labels)}<br>Core points · ${record.core.map((i) => clusterNames[i]).join(", ") || "None"}</p>
  <p>The offline lab uses equivalent browser calculations. The library code runs in a separate local Python environment.</p></div></div>
  </details><h3>Interpret a noise label</h3><div class="actions">${btn("Investigate the reading", "clusterInvestigate") + btn("Declare a confirmed fault", "clusterFault")}</div><p id="clusterReason" role="status"></p></section>`;
}

function isolationPlot(depth) {
  const point = [90, 71, 67, 74][s.isoPoint ?? 0];
  const path = partitionPath(point, s.isoTree ?? 0);
  const x = (v) => 26 + (v - 60) * 8;
  let low = 60;
  let high = 96;
  const visible = path.slice(0, depth);
  const height = 64 + depth * 41;
  const rows = [
    `<rect x="${x(low)}" y="14" width="${x(high) - x(low)}" height="27" class="iso-region"/>`,
    ...isolationHistory.map(
      (v) => `<circle cx="${x(v)}" cy="28" r="3" class="iso-sample"/>`,
    ),
  ];
  for (const [i, split] of visible.entries()) {
    const y = 55 + i * 41;
    rows.push(
      `<rect x="${x(low)}" y="${y}" width="${x(high) - x(low)}" height="27" class="iso-previous"/>`,
    );
    if (split.left) high = split.cut;
    else low = split.cut;
    rows.push(`<g class="${i === visible.length - 1 ? "iso-latest" : ""}">
      <rect x="${x(low)}" y="${y}" width="${x(high) - x(low)}" height="27" class="iso-region"/>
      <path d="M${x(split.cut)} ${y - 4}v35" class="iso-cut"/>
      ${split.members.map((v) => `<circle cx="${x(v)}" cy="${y + 14}" r="3" class="iso-sample"/>`).join("")}</g>`);
  }
  const last = visible.at(-1);
  return `<svg viewBox="0 0 340 ${height}" aria-hidden="true">
  ${rows.join("")}
  <path d="M${x(point)} 8V${height - 20}" class="iso-target"/>
  <text x="${x(60)}" y="${height - 4}">60 °C</text><text x="${x(96) - 29}" y="${height - 4}">96 °C</text></svg>
  <p id="isolation-status"><b>${depth} ${depth === 1 ? "split" : "splits"} shown</b> · ${last ? (last.left ? "Left" : "Right") + " of " + last.cut + " °C" : "Before the first cut"}<br>
  Remaining historical readings · ${(last?.members ?? isolationHistory).join(", ")} °C</p>`;
}

function isolationPanel() {
  const stage = s.k;
  const point = s.isoPoint ?? 0;
  const reading = [90, 71, 67, 74][point];
  const record = isolationRecords[s.isoSeed ?? 0];
  const tail = s.isoTail ?? 25;
  const row = s.isoRow ?? 0;
  const isForest = stage === 54;
  return `<section class="multi-panel"><small>${isForest ? "Recorded scikit-learn 1.8.0" : "Illustrative trees · fictional temperatures"}</small>
  <h2>${isForest ? "Seeded forest controls" : "Follow the partitions"}</h2>
  ${
    isForest
      ? `
    <label>Random seed<select id="isoSeed">${isolationSeeds.map((value, i) => opt(i, value, s.isoSeed ?? 0)).join("")}</select></label>
    <label>Historical score tail<select id="isoTail">${isolationTails.map((v) => opt(v, v + "%", tail)).join("")}</select></label>
    <label>Validation observation<select id="isoRow">${isolationValidation.map((v, i) => opt(i, "t" + (i + 9) + " · " + v + " °C", row)).join("")}</select></label>
    <p id="isoMeasured">Average corrected path <b>${record.validationPaths[row].toFixed(3)}</b> splits<br>
    Score <b>${record.validation[row].toFixed(3)}</b> · cutoff <b>${forestCutoff(record, tail).toFixed(3)}</b></p>
    <p class="muted">The forest adds an expected path length for leaves containing several samples. The rule compares full precision and keeps ties quiet.</p>`
      : `<label>Follow a historical reading<select id="isoPoint">${[90, 71, 67, 74].map((v, i) => opt(i, v + " °C", point)).join("")}</select></label>
      ${
        stage <= 51
          ? `<label>Illustrative tree<select id="isoTree">${["A", "B", "C"].map((v, i) => opt(i, "Tree " + v, s.isoTree ?? 0)).join("")}</select></label>
      <figure class="iso-figure"><div id="iso-plot"></div><figcaption>Amber line · selected reading. Dotted divider · cut. The retained side keeps its blue fill as you step.</figcaption></figure>`
          : `<p>Path lengths for ${reading} °C · ${[0, 1, 2].map((t) => partitionPath(reading, t).length).join(", ")} splits.</p>`
      }
      ${stage === 53 ? "<p>Use a reference length of 4 for this illustration. A real forest uses the expected isolation length for its sample size.</p>" : ""}`
  }
  <h3>Predict before stepping</h3>
  <label>${["Will the first split go left?", "How many splits does this path take?", "What is the average length?", "What score will print?", "Will the forest rule warn?"][stage - 50]}
  ${stage === 50 || isForest ? '<select id="isoGuess"><option value="">Choose a Boolean</option><option>True</option><option>False</option></select>' : '<input type="number" id="isoGuess" step="any">'}</label>
  ${stage === 52 ? '<p class="muted">Round the average to two decimals.</p>' : ""}
  ${btn("Check prediction", "isoCheck")}<p id="feedback" role="status"></p></section>`;
}

function isolationTable(period, record, tail, reveal) {
  const { rows, cutoff, nearestCutoff, forest, rule, near } = forestReport(
    period,
    record,
    tail,
    reveal,
  );
  const ratio = (correct, total) =>
    total ? correct + "/" + total : "Undefined";
  return `<p>Forest cutoff <b>${cutoff.toFixed(3)}</b> · fixed rule above <b>85 °C</b> · nearest distance above <b>${nearestCutoff} °C</b></p>
  <table class="evaluation-table"><caption>${period === "final" ? "Final predictions · t15–t20" : "Validation predictions · t9–t14"}</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">Engine °C</th><th scope="col">Score</th><th scope="col">Forest warns</th><th scope="col" class="iso-baselines">Other warnings</th>${reveal ? '<th scope="col">Fault</th>' : ""}</tr></thead>
  <tbody>${rows.map((r) => `<tr><th scope="row">t${r.time}</th><td>${r.reading}</td><td>${r.score.toFixed(3)}</td><td>${r.forest ? "Yes" : "No"}</td><td>${[r.rule && "Fixed", r.near && "Nearest"].filter(Boolean).join(", ") || "None"}</td>${reveal ? `<td>${r.fault ? "Yes" : "No"}</td>` : ""}</tr>`).join("")}</tbody></table>
  ${
    reveal
      ? `<div class="learning-metrics">${[
          ["Isolation Forest", forest],
          ["Fixed rule", rule],
          ["Nearest model", near],
        ]
          .map(
            ([name, c]) =>
              `<div><h3>${name}</h3><p>TP ${c.tp} · FP ${c.fp} · TN ${c.tn} · FN ${c.fn}</p><p>Precision ${ratio(c.tp, c.tp + c.fp)}<br>Recall ${ratio(c.tp, c.tp + c.fn)}</p></div>`,
          )
          .join("")}</div>`
      : ""
  }`;
}

function isolationReport() {
  const record = isolationRecords[s.isoSeed ?? 0];
  const tail = s.isoTail ?? 25;
  const locked = s.isoLocked;
  return `<section class="strip multi-panel"><h2>Compare detectors on the same observations</h2>
  <p>The seeded fit uses t1–t8 only. The historical tail chooses the cutoff from the sorted training scores. All three predictors see temperature alone. The nearest model from M8 uses the same historical tail to set its distance cutoff. Inspection labels appear after prediction.</p>
  ${isolationTable("validation", record, tail, s.isoValidation)}
  ${s.isoValidation ? "" : btn("Reveal validation inspections", "isoReveal")}
  <h3 id="iso-final">Final period · t15–t20</h3>
  ${
    locked
      ? `<p id="iso-locked">Locked seed ${isolationSeeds[locked[0]]} · ${locked[1]}% historical tail</p>
  ${isolationTable("final", isolationRecords[locked[0]], locked[1], s.isoFinal)}
  ${s.isoFinal ? "" : btn("Reveal final inspections", "isoFinalReveal", "primary")}`
      : s.isoValidation
        ? btn("Lock seed and cutoff and predict", "isoFreeze", "primary")
        : "<p>Compare validation predictions before locking a setup.</p>"
  }
  <p>These are six fictional observations per report. Use the counts to compare failure cases. The scores describe unusualness. This small fixture does not estimate station reliability.</p></section>
  <section class="strip multi-panel"><details><summary>Run the scikit-learn example locally</summary>
  <p>IsolationForest builds multiple trees with random feature and threshold choices. random_state makes the choices repeatable. n_estimators sets the tree count. max_samples sets the number of older examples used for each tree. With one feature the threshold supplies the randomness. A real split may stop at a depth limit or leave identical samples together.</p>
  <pre>from sklearn.ensemble import IsolationForest
past = ${pythonText(isolationHistory.map((v) => [v]))}
validation = ${pythonText(isolationValidation.map((v) => [v]))}
forest = IsolationForest(n_estimators=24, max_samples=8, random_state=${record.seed})
forest.fit(past)
scores = -forest.score_samples(validation)
history = sorted(-forest.score_samples(past))
cutoff = history[${Math.ceil((isolationHistory.length * (100 - tail)) / 100) - 1}]
print(scores > cutoff)</pre>
  <p>fit learns from the historical feature rows. score_samples produces a value per row and the minus sign makes larger scores more unusual in this display. The tail chooses an ordered historical cutoff and does not promise that exact fraction of alerts. The recorded results use the same threshold comparison. The teaching diagram uses three hand-authored trees. Practice runs ordinary Python offline.</p>
  </details></section>`;
}

const precisionNumber = (v) =>
  v !== 0 && Math.abs(v) < 0.001
    ? v.toExponential(3)
    : Number(v.toPrecision(4)).toString();

function reconstructionFlow(input, code, decoded) {
  return `<div class="ae-flow" aria-label="Two features compressed to one code and reconstructed as two features">
    <div><small>Input · 2 features</small><b>${input.map(precisionNumber).join(" · ")}</b></div>
    <div><small>Code · 1 value</small><b>${precisionNumber(code)}</b></div>
    <div><small>Output · 2 features</small><b>${decoded.map(precisionNumber).join(" · ")}</b></div>
  </div>`;
}

function featureErrors(snapshot) {
  return `<table class="evaluation-table"><caption>Per-feature errors · scaled coordinates</caption>
    <thead><tr><th scope="col">Feature</th><th scope="col">Input</th><th scope="col">Rebuilt</th><th scope="col">Squared gap</th></tr></thead>
    <tbody>${["Temp.", "Vibration"].map((name, i) => `<tr><th scope="row">${name}</th><td>${precisionNumber(snapshot.input[i])}</td><td>${precisionNumber(snapshot.decoded[i])}</td><td>${precisionNumber(snapshot.errors[i])}</td></tr>`).join("")}</tbody></table>
    <p><b>Mean squared error</b> ${precisionNumber(snapshot.mse)}</p>`;
}

function trainingPlot(index) {
  const max = torchRecord.checkpoints[0].loss;
  const x = (epoch) => 35 + (276 * epoch) / 120;
  const y = (loss) => 112 - (91 * loss) / max;
  return `<figure class="ae-chart"><svg viewBox="0 0 340 141" aria-hidden="true">
  <path d="M35 21V112H311" class="cluster-guide"/>
  <polyline points="${torchRecord.checkpoints.map((c) => x(c.epoch) + "," + y(c.loss)).join(" ")}" class="ae-loss-line"/>
  ${torchRecord.checkpoints.map((c, i) => `<circle cx="${x(c.epoch)}" cy="${y(c.loss)}" r="${i === index ? 5 : 3}" class="${i === index ? "ae-loss-selected" : "iso-sample"}"/>`).join("")}
  <text x="40" y="16">Training MSE</text><text x="34" y="130">0</text><text x="136" y="130">Training epoch</text><text x="301" y="130">120</text>
  </svg><figcaption>Measured training loss at five checkpoints. Lines connect the recorded values.</figcaption></figure>`;
}

function autoencoderPanel() {
  const stage = s.k;
  const point = s.aePoint ?? 0;
  const row = s.aeRow ?? 0;
  const index = s.aeCheckpoint ?? 0;
  const epoch = torchRecord.checkpoints[index];
  const hand = rebuild(reconstructionPairs[point], {
    encode: [0.5, 0.5],
    decode: [1, 1],
  });
  const measured = torchRecord.validation[row];
  const snapshot =
    stage === 60
      ? measured
      : stage === 59
        ? rebuild(transformPair(reconstructionValidation[row]), epoch)
        : hand;
  return `<section class="multi-panel"><small>${stage <= 58 ? "Classroom example · scaled features" : "Recorded PyTorch CPU run · seed 13"}</small>
    <h2>${stage === 55 ? "Observations and features" : stage === 59 ? "Watch training loss change" : "Inspect the reconstruction"}</h2>
    ${
      stage <= 58
        ? `<label>Classroom observation<select id="aePoint">${reconstructionPairs.map((p, i) => opt(i, p.join(" · "), point)).join("")}</select></label>`
        : `<label>Validation probe<select id="aeRow">${reconstructionValidation.map(([h, v], i) => opt(i, "t" + (i + 9) + " · " + h + " °C · " + v + " mm/s", row)).join("")}</select></label>`
    }
    ${stage === 55 ? `<p>First row · ${hand.input.join(", ")}<br>Second row · 0.75, 1<br>Feature order · temperature, vibration.</p>` : ""}
    ${stage === 56 ? "<p>Multiply each scaled feature by 0.5, then add the products.</p>" : ""}
    ${stage === 57 ? "<p>Multiply the code by each decoder weight. Both classroom weights equal 1.</p>" : ""}
    ${stage === 58 ? `<p>Input <b>${hand.input.join(" · ")}</b> · reconstruction <b>${hand.decoded.join(" · ")}</b>. Square each gap before averaging.</p>` : ""}
    ${
      stage === 59
        ? `<label>Training checkpoint<select id="aeCheckpoint">${reconstructionCheckpoints.map((v, i) => opt(i, "Epoch " + v, index)).join("")}</select></label>
      ${trainingPlot(index)}
      <p id="aeTraining"><b>Epoch ${epoch.epoch}</b> · training MSE ${epoch.loss.toPrecision(4)}<br>
      Encoder weights ${epoch.encode.map(precisionNumber).join(" · ")}<br>Decoder weights ${epoch.decode.map(precisionNumber).join(" · ")}</p>
      <details><summary>Read measured loss values</summary><ol>${torchRecord.checkpoints.map((c) => `<li>Epoch ${c.epoch} · ${c.loss.toPrecision(4)}</li>`).join("")}</ol></details>
      <details><summary>Inspect the later probe at this checkpoint</summary><p>Browser replay using the measured weights. This probe does not update them.</p>${reconstructionFlow(snapshot.input, snapshot.code, snapshot.decoded)}${featureErrors(snapshot)}</details>`
        : ""
    }
    ${
      stage === 60
        ? `<label>Validation MSE cutoff<select id="aeCutoff">${reconstructionCutoffs.map((v, i) => opt(i, v, s.aeCutoff ?? 1)).join("")}</select></label>
      ${reconstructionFlow(snapshot.input, snapshot.code, snapshot.decoded)}
      ${featureErrors(snapshot)}
      <p class="muted">Display values are rounded. For small values, 1e-6 means one millionth. The decision uses full precision.</p>`
        : ""
    }
    <h3>Predict before stepping</h3>
    <label>${["How many input features?", "What is the one-number code?", "What is the first rebuilt value?", "What MSE will print?", "What happens to the first weight?", "Will the model warn?"][stage - 55]}
    ${
      stage === 59
        ? '<select id="aeGuess"><option value="">Choose a direction</option><option>Increases</option><option>Decreases</option><option>Stays the same</option></select>'
        : stage === 60
          ? '<select id="aeGuess"><option value="">Choose a Boolean</option><option>True</option><option>False</option></select>'
          : '<input type="number" id="aeGuess" step="any">'
    }</label>
    ${btn("Check prediction", "aeCheck")}<p id="feedback" role="status"></p></section>`;
}

function autoencoderTable(period, cutoff, reveal) {
  const { rows, model, rule } = reconstructionReport(
    period,
    torchRecord,
    cutoff,
    reveal,
  );
  const ratio = (top, bottom) => (bottom ? top + "/" + bottom : "Undefined");
  return `<p>Model warns above MSE <b>${cutoff}</b> · fixed rule warns above <b>78 °C</b>.</p>
  <table class="evaluation-table"><caption>${period === "final" ? "Final observations · t15–t20" : "Validation observations · t9–t14"}</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">Engine °C</th><th scope="col">MSE</th><th scope="col">Model warns</th><th scope="col">Rule warns</th>${reveal ? '<th scope="col">Fault</th>' : ""}</tr></thead>
  <tbody>${rows.map((r) => `<tr><th scope="row">t${r.time}</th><td>${r.heat}</td><td>${precisionNumber(r.mse)}</td><td>${r.model ? "Yes" : "No"}</td><td>${r.rule ? "Yes" : "No"}</td>${reveal ? `<td>${r.fault ? "Yes" : "No"}</td>` : ""}</tr>`).join("")}</tbody></table>
  ${
    reveal
      ? `<div class="learning-metrics">${[
          ["Autoencoder", model],
          ["Fixed rule", rule],
        ]
          .map(
            ([title, c]) =>
              `<div><h3>${title}</h3><p>TP ${c.tp} · FP ${c.fp} · TN ${c.tn} · FN ${c.fn}</p><p>Precision ${ratio(c.tp, c.tp + c.fp)}<br>Recall ${ratio(c.tp, c.tp + c.fn)}</p></div>`,
          )
          .join("")}</div>`
      : ""
  }`;
}

function autoencoderReport() {
  const selected = s.aeCutoff ?? 1;
  const locked = s.aeLocked;
  return `<section class="strip multi-panel"><h2>Compare reconstruction with a fixed rule</h2>
  <p>The fitted model uses only t1–t8. The scales come from that history and stay fixed. The autoencoder sees both features. The fixed rule uses only temperature. Inspection outcomes are joined after both methods make predictions.</p>
  ${autoencoderTable("validation", reconstructionCutoffs[selected], s.aeValidation)}
  ${s.aeValidation ? '<p id="aeFailure">Inspect t13 at the middle cutoff. Both sensors rise together and the autoencoder reconstructs that relationship closely. Its MSE stays below 0.012 even though the inspection found a fault. The fixed rule flags the high temperature.</p>' : btn("Reveal validation inspections", "aeReveal")}
  <h3 id="ae-final">Final period · t15–t20</h3>
  ${
    locked === undefined
      ? s.aeValidation
        ? btn("Lock cutoff and predict", "aeFreeze", "primary")
        : "<p>Compare validation predictions before locking the cutoff.</p>"
      : `<p id="ae-locked">Locked cutoff ${reconstructionCutoffs[locked]} · epoch 120 weights</p>${autoencoderTable("final", reconstructionCutoffs[locked], s.aeFinal)}
      ${s.aeFinal ? "" : btn("Reveal final inspections", "aeFinalReveal", "primary")}`
  }
  <p>These small fictional periods demonstrate failure cases. The reconstruction error measures fit to the learned pattern.</p></section>
  <section class="strip multi-panel"><details><summary>Run the PyTorch training example locally</summary>
  <p>PyTorch creates tensors and records how model calculations depend on weights. Linear layers multiply input features by weights. bias=False omits the added intercept. Sequential feeds the first layer's one-number code into the second layer. MSELoss averages squared errors against the input itself. SGD uses a learning rate and gradients to update the weights. Loss.backward computes the gradients, and optimizer.step applies them. zero_grad clears the previous pass's gradients.</p>
  <pre>import torch
torch.manual_seed(13)
past = torch.tensor(${pythonText(reconstructionHistory)}, dtype=torch.float64)
low = past.min(dim=0).values
span = past.max(dim=0).values - low
rows = (past - low) / span
model = torch.nn.Sequential(
    torch.nn.Linear(2, 1, bias=False, dtype=torch.float64),
    torch.nn.Linear(1, 2, bias=False, dtype=torch.float64),
)
optimizer = torch.optim.SGD(model.parameters(), lr=0.2)
for epoch in range(120):
    optimizer.zero_grad()
    loss = torch.nn.functional.mse_loss(model(rows), rows)
    loss.backward()
    optimizer.step()
print(model(rows))</pre>
  <p>The two features in this fixture have nonzero ranges. Apply the same low and span to later inputs. The recorded run uses PyTorch ${torchRecord.version} on CPU. The browser does no neural-network training. It displays measured checkpoints and runs ordinary Python for practice.</p>
  </details></section>`;
}

const changeFlag = (flag) =>
  flag === null ? "Unscored" : flag ? "Warning" : "Quiet";
const changeNumber = (value) =>
  value === null ? "Unavailable" : Number(value.toFixed(2)).toString();

function changePlot(rows, selected) {
  const x = (t) => 34 + (t - 1) * 17.8;
  const y = (value) => 121 - (value - 58) * 2.45;
  const visible = rows.slice(0, selected + 1);
  const path = (value) => {
    let draw = false;
    return visible
      .map((row) => {
        const point = value(row);
        if (point === null) {
          draw = false;
          return "";
        }
        const move = draw ? "L" : "M";
        draw = true;
        return move + x(row.t) + "," + y(point);
      })
      .join(" ");
  };
  return `<figure class="change-plot"><svg viewBox="0 0 320 147" aria-hidden="true">
  <path d="M34 18V121H301 M34 69H301" class="cluster-guide"/>
  <rect class="change-fit-zone" x="${x(1)}" y="18" width="${x(8.5) - x(1)}" height="103"/>
  <path class="change-actual" d="${path((r) => (r.quality === "Valid" ? r.value : null))}"/>
  <path class="change-fixed" d="${path((r) => (r.t > 8 ? r.fixed : null))}"/>
  <path class="change-rolling" d="${path((r) => (r.t > 8 ? r.rolling : null))}"/>
  ${visible
    .map((r) =>
      r.quality === "Valid"
        ? `<circle cx="${x(r.t)}" cy="${y(r.value)}" r="2.7" class="iso-sample"/>`
        : `<text x="${x(r.t) - 3}" y="112" class="change-missing">${r.quality === "Missing" ? "×" : "!"}</text>`,
    )
    .join("")}
  <path d="M${x(selected + 1)} 18v103" class="iso-target"/>
  <text x="2" y="25">100</text><text x="8" y="74">79</text><text x="8" y="121">58</text>
  <text x="33" y="139">t1</text><text x="156" y="139">t8</text><text x="285" y="139">t16</text>
  </svg><figcaption>Temperature in °C · solid readings, dashed fixed mean, dotted rolling mean. Amber marks the selected time. × is missing and ! is rejected.</figcaption></figure>`;
}

function monitorLive() {
  const settings = changeSettings(s);
  const selected = s.changePoint ?? 8;
  const rows = scanChange(settings).slice(0, validationEnd);
  const row = rows[selected];
  const span = row.slots.length
    ? "t" + row.slots[0].t + "–t" + row.slots.at(-1).t
    : "none";
  const explain =
    row.t <= 8
      ? "Fit period. Forecasts begin at t9."
      : row.quality !== "Valid"
        ? "No detector decision for this measurement."
        : row.rolling === null
          ? "No usable earlier reading in the rolling window."
          : "";
  return `${changePlot(rows, selected)}
    <p id="monitorReading"><b>t${row.t} · ${row.value === null ? "Missing reading" : row.value + " °C"}</b> · ${row.quality}${row.event ? " · " + row.event : ""}</p>
    <dl class="change-comparison">
      <div><dt>Fixed · t1–t8</dt><dd>${changeNumber(row.fixed)} °C</dd><dd>${changeFlag(row.fixedWarning)}</dd></div>
      <div><dt>Rolling · prior slots ${span}</dt><dd>${row.rolling === null ? "Unavailable" : changeNumber(row.rolling) + " °C"}</dd><dd>${changeFlag(row.rollingWarning)}</dd></div>
    </dl>
    <p id="monitorHistory">Rolling inputs · ${row.rollingHistory.length ? row.rollingHistory.map((r) => "t" + r.t + ": " + r.value + " °C").join(", ") : "None"}. ${explain}</p>
    <details><summary>Read the timeline so far</summary>
    <table class="evaluation-table"><caption>Earlier telemetry through t${row.t}</caption>
    <thead><tr><th scope="col">Time</th><th scope="col">Engine °C</th><th scope="col">Quality</th><th scope="col">Fixed</th><th scope="col">Rolling</th></tr></thead>
    <tbody>${rows
      .slice(0, selected + 1)
      .map(
        (r) =>
          `<tr class="${r.t === row.t ? "selected-reading" : ""}"><th scope="row">t${r.t}</th><td>${r.value ?? "—"}</td><td>${r.quality}</td><td>${changeFlag(r.fixedWarning)}</td><td>${changeFlag(r.rollingWarning)}</td></tr>`,
      )
      .join("")}</tbody></table></details>`;
}

function changePanel() {
  const stage = s.k;
  const settings = changeSettings(s);
  const selected = s.changePoint ?? 8;
  return `<section class="multi-panel change-panel"><small>Fictional engine timeline</small><h2>Replay the earlier period</h2>
  <label>Scenario<select id="changeScenario">${changeScenarios.map(([name], i) => opt(i, name, settings.scenario)).join("")}</select></label>
  <p id="changeDescription">${changeScenarios[settings.scenario][1]}</p>
  ${settings.scenario === 2 ? `<label>Noise seed<input id="changeSeed" type="number" min="0" max="9999" step="1" value="${settings.seed}"></label>` : ""}
  <div class="change-options">
    <label>Window (slots)<select id="changeWidth">${monitorWidths.map((n) => opt(n, n, settings.width)).join("")}</select></label>
    <label>Cutoff (°C)<select id="changeCutoff">${monitorCutoffs.map((n) => opt(n, n, settings.cutoff)).join("")}</select></label>
  </div>
  <label>Observation<select id="changePoint">${Array.from({ length: validationEnd }, (_, i) => opt(i, "t" + (i + 1), selected)).join("")}</select></label>
  <div class="actions">${btn("Replay", "changeReplay") + btn("Play timeline", "changePlay") + btn("Pause timeline", "changePause") + btn("Next sample", "changeNext") + btn("Next event", "changeEvent") + btn("Reset scenario", "changeReset")}</div>
  <label>Timeline speed<select id="changeSpeed">${[0.5, 1, 2].map((n) => opt(n, n + "×", s.changeSpeed ?? 1)).join("")}</select></label>
  <p id="changePlayback" role="status">Paused.</p>
  <div id="monitor-live">${monitorLive()}</div>
  ${
    stage === 63
      ? `<details><summary>Build the window in Python</summary>
  <p>In this example the quality gate replaces unavailable or rejected values with None in a separate working list. The raw log keeps them. A slice stops just before its end index, so the current slot stays out. max prevents a negative slice origin at the start. append adds each valid value to the end of past.</p>
  <pre>start = max(0, index - width)
slots = readings[start:index]
past = []
for value in slots:
    if value is not None:
        past.append(value)
if past:
    print(sum(past) / len(past))</pre>
  <p>Here if past checks whether the list contains anything. The visualizer starts with the selected valid samples so you can focus on how their mean changes.</p></details>`
      : ""
  }

  <h3>Predict before stepping</h3>
  <label>${["What timestamp prints first?", "What frozen mean prints?", "What rolling mean prints?", "Does Python print the reading?", "Do the two detectors warn?", "Does the worked inspection show a missed fault?"][stage - 61]}
  ${
    stage <= 63
      ? `<input id="changeGuess" inputmode="${stage === 63 ? "text" : "decimal"}" ${stage === 63 ? 'placeholder="Number or unavailable"' : ""}>`
      : stage === 65
        ? '<select id="changeGuess"><option value="">Choose fixed then rolling</option><option>True True</option><option>True False</option><option>False True</option><option>False False</option><option>Unscored</option></select>'
        : `<select id="changeGuess"><option value="">Choose an answer</option><option value="True">Yes</option><option value="False">No</option>${stage === 66 ? "<option>Unscored</option>" : ""}</select>`
  }</label>
  ${stage === 66 ? "<p>The worked example uses an earlier inspection. Later inspections stay in the separate report.</p>" : ""}
  ${btn("Check prediction", "changeCheck")}<p role="status" id="feedback"></p></section>`;
}

function changeTable(settings, period, revealed) {
  const { rows, fixed, rolling } = changeComparison(settings, period, revealed);
  const ratio = (a, b) => (b ? a + "/" + b : "Undefined");
  return `<table class="evaluation-table"><caption>${period === "validation" ? "Validation · t9–t16" : "Final predictions · t17–t24"}</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">Engine °C</th><th scope="col">Quality</th><th scope="col">Fixed</th><th scope="col">Rolling</th>${revealed ? '<th scope="col">Fault</th>' : ""}</tr></thead>
  <tbody>${rows.map((r) => `<tr><th scope="row">t${r.t}</th><td>${r.value ?? "—"}</td><td>${r.quality}</td><td>${changeFlag(r.fixedWarning)}</td><td>${changeFlag(r.rollingWarning)}</td>${revealed ? `<td>${r.fault ? "Yes" : "No"}</td>` : ""}</tr>`).join("")}</tbody></table>
  ${
    revealed
      ? `<div class="learning-metrics">${[
          ["Fixed baseline", fixed],
          ["Rolling baseline", rolling],
        ]
          .map(
            ([
              name,
              c,
            ]) => `<div><h3>${name}</h3><p>TP ${c.tp} · FP ${c.fp} · TN ${c.tn} · FN ${c.fn}</p>
    <p>Precision ${ratio(c.tp, c.tp + c.fp)} · Recall on scored faults ${ratio(c.tp, c.tp + c.fn)}<br>Coverage ${c.scored}/${rows.length} · unscored faults ${c.unscoredFaults}</p></div>`,
          )
          .join("")}</div>`
      : ""
  }`;
}

function changeReport() {
  const settings = changeSettings(s);
  const locked = s.changeLocked;
  // A reveal follows the scenario and seed. Editing window or cutoff is tuning
  // on these same outcomes, while changing dataset requires a new reveal.
  const revealed =
    s.changeValidation?.[0] === settings.scenario &&
    s.changeValidation?.[1] === settings.seed;
  return `<section class="strip multi-panel"><h2>Validate first, then inspect the final period</h2>
  <p>The earlier fit uses t1–t8. Validation inspections can guide the window and cutoff. At each later timestamp the rolling detector can use only readings that have already arrived. Neither method sees inspection outcomes while predicting.</p>
  ${changeTable(settings, "validation", revealed)}
  ${revealed ? "" : btn("Reveal validation inspections", "changeReveal")}
  <h3 id="change-final" tabindex="-1">Final period · t17–t24</h3>
  ${
    locked
      ? `<p id="change-locked">Locked · ${changeScenarios[locked.scenario][0]} · seed ${locked.seed} · window ${locked.width} · cutoff ${locked.cutoff} °C</p>
    ${changeTable(locked, "final", s.changeFinal)}
    ${s.changeFinal ? "" : btn("Reveal final inspections", "changeFinalReveal", "primary")}`
      : revealed
        ? btn("Lock setup and predict", "changeFreeze", "primary")
        : "<p>Reveal validation inspections before choosing a final setup.</p>"
  }
  <p>Unscored rows stay outside the four count cells. Read coverage and unscored faults alongside recall. If you tune after seeing the final outcomes, use a fresh final period next time.</p></section>`;
}

let monitorTimer;
function stopMonitor() {
  clearInterval(monitorTimer);
  monitorTimer = undefined;
}
function selectMonitorPoint(point, status) {
  s.changePoint = point;
  $("#changePoint").value = point;
  const live = $("#monitor-live");
  const expanded = live.querySelector("details")?.open;
  live.innerHTML = monitorLive();
  if (expanded) live.querySelector("details").open = true;
  $("#changePlayback").textContent = status;
  $("#changeGuess").value = "";
  $("#feedback").textContent = "";
  stop();
  pos = -1;
  frame();
  save();
}
function playMonitor() {
  stop();
  stopMonitor();
  if ((s.changePoint ?? 8) >= validationEnd - 1)
    selectMonitorPoint(0, "Playing.");
  $("#changePlayback").textContent = "Playing.";
  monitorTimer = setInterval(
    () => {
      const next = (s.changePoint ?? 8) + 1;
      if (next >= validationEnd) {
        stopMonitor();
        $("#changePlayback").textContent = "End of the earlier period.";
        return;
      }
      selectMonitorPoint(next, "Playing.");
    },
    1000 / (s.changeSpeed ?? 1),
  );
}

function lab() {
  let [name, goal, story, experiment, summary] = lessons[s.k];
  return (
    heading(
      name,
      s.k < 6
        ? "Python laboratory　 /　 M1"
        : s.k < 10
          ? "Continuous monitoring　 /　 M2"
          : s.k < 14
            ? "Reusable detectors　 /　 M3"
            : s.k < 20
              ? "Normal behaviour　 /　 M4"
              : s.k < 26
                ? "Statistical detection　 /　 M5"
                : s.k < 32
                  ? "Multiple sensors　 /　 M6"
                  : s.k < 39
                    ? "Detector evaluation　 /　 M7"
                    : s.k < 45
                      ? "AI Laboratory　 /　 M8"
                      : s.k < 50
                        ? "Clustering Laboratory　 /　 M9"
                        : s.k < 55
                          ? "Isolation Laboratory　 /　 M10"
                          : s.k < 61
                            ? "Autoencoder Laboratory　 /　 M11"
                            : "Change Laboratory　 /　 M12",
      `<select aria-label="Lesson" id="lesson">${lessons.map(([n], i) => opt(i, pad(i + 1) + "　" + n, s.k)).join("")}</select>`,
    ) +
    `<div class="grid"><section><small>Objective</small><h2>${goal}</h2><p>${story}</p>
 <p class="hint">Try it · ${experiment}</p>
 ${s.k >= 6 ? "" : `<details><summary>How to read this example</summary>A name such as temperature stands for a reading. The single = stores the value on the right under the name on the left. print is a built-in operation. Round brackets call it with the item to display. ${s.k >= 2 ? "The test compares the reading with the limit. True means yes. False means no." : ""} ${s.k >= 3 ? "The colon introduces a group. Four spaces at the start put a line in that group. Double quotes mark text to display exactly as written." : ""}</details><br>`}
 <small>Worked example · browser calculation</small>
 ${s.k >= 6 && s.k < 10 ? '<div class="tape" id="tape"></div>' : ""}
 ${s.k >= 8 && s.k < 10 ? `<div class="actions">${btn("Replay", "replay") + btn("Next observation", "observe") + btn("Finish", "finish")}</div><p class="muted">Select a reading to jump to its visit. Finish shows the final output.</p>` : ""}
 ${s.k < 6 ? '<div id="trace"></div>' : ""}
 <div class="actions">${btn("↺ Restart", "restart") + btn("Back", "back") + btn("Step →", "step", "primary") + btn("Play", "play") + btn("Pause", "pause")}
 <select aria-label="Playback speed" id="speed">${[0.5, 1, 2].map((v) => opt(v, v + "×", s.speed)).join("")}</select></div>
 ${s.k >= 6 ? '<div id="trace"></div>' : ""}
 <div id="history"></div></section>
 ${
   s.k >= 61
     ? changePanel()
     : s.k >= 55
       ? autoencoderPanel()
       : s.k >= 50
         ? isolationPanel()
         : s.k >= 45
           ? clusteringPanel()
           : s.k >= 39
             ? learningPanel()
             : s.k >= 32
               ? evaluationPanel()
               : s.k >= 26
                 ? multiPanel()
                 : s.k >= 20
                   ? spreadPanel()
                   : s.k >= 14
                     ? historyPanel()
                     : s.k >= 10
                       ? functionPanel()
                       : s.k >= 6
                         ? streamPanel()
                         : `<section><small>Simulated input</small>${controls()}<div id="measure">${readout()}</div><p id="rule">${rule()}</p>
 ${s.k === 4 ? '<label><input type="checkbox" id="outside" ' + (outside ? "checked" : "") + "> Move Checked to left margin</label>" : ""}
 ${btn("Use 95 > 80 example", "example")}<h3>Predict before stepping</h3><div id="quiz">${quiz()}</div><p role="status" id="feedback"></p></section>`
 }</div>
 ${s.k === 31 ? pandasPanel() : ""}
 ${s.k === 36 ? tallyPanel() : ""}
 ${s.k === 38 ? finalEvaluationPanel() : ""}
 ${s.k >= 43 && s.k <= 44 ? sklearnPanel() : ""}
 ${s.k === 49 ? dbscanPanel() : ""}
 ${s.k === 54 ? isolationReport() : ""}
 ${s.k === 60 ? autoencoderReport() : ""}
 ${s.k === 66 ? changeReport() : ""}
 ${s.k === 44 ? learningReport() : ""}
 <section class="strip"><small>Remember</small><h2>${summary}</h2>${s.k === 25 ? `<h3>What does a warning establish?</h3><p>At 68 °C the engine can be unusually cool even though it passes the upper temperature rule. Which conclusion follows from a score of −2 and a cutoff of 2?</p><div class="actions">${btn("Flag for review", "reviewFlag") + btn("Verified failure", "verifiedFault")}</div><p role="status" id="reason"></p>` : ""}${s.k === 19 ? `<h3>Which readings belong in the baseline?</h3><p>Imagine two past readings of 70 and a new reading of 100. The past mean is 70. Including 100 would pull the mean up to 80 and shrink the apparent gap from 30 to 20. Which list should you use to judge the new reading?</p><div class="actions">${btn("[70, 70]", "pastOnly") + btn("[70, 70, 100]", "includeTest")}</div><p role="status" id="reason"></p>` : ""}${s.k === 9 ? `<p>Two adjacent high readings triggered warnings. How many faults are confirmed?</p><div class="actions">${btn("Two faults", "two") + btn("We cannot tell", "uncertain")}</div><p id="reason" role="status"></p>` : ""}<p>Repair a mistake, then write your own example without a starter.</p><div class="actions">${go(2, "Practice this lesson", "primary") + btn("I understand", "report") + (s.k < lessons.length - 1 ? btn("Next lesson →", "next") : "")}</div><span role="status" id="report"></span></section>`
  );
}
function quiz() {
  return s.k < 2
    ? 'What number will print? <input aria-label="Prediction" id="guess" type="number">' +
        btn("Check", "guess")
    : `What will ${s.value} ${s.op} ${s.limit} give? <div class="actions">${btn("True", "true") + btn("False", "false")}</div>`;
}
function frame() {
  let { lines, steps } = trace(s.k, s, outside),
    cur = steps[pos],
    prev = steps[pos - 1];
  if (s.k === 50 || s.k === 51) {
    const plot = $("#iso-plot");
    const depth = cur?.depth ?? 0;
    if (plot.dataset.depth !== String(depth)) {
      plot.innerHTML = isolationPlot(depth);
      plot.dataset.depth = depth;
    }
  }
  if (s.k >= 6 && s.k < 10) tape(cur?.index ?? -1);
  if (s.k >= 20 && s.k < 26)
    document
      .querySelectorAll("#spreadTape span")
      .forEach((el, i) => el.classList.toggle("active", i === cur?.index));
  if (s.k === 14) {
    document.querySelectorAll(".series button").forEach((button, i) => {
      button.classList.toggle("adding", cur?.index === i);
    });
  }
  if (s.k >= 24 && s.k < 26 && pos === steps.length - 1)
    $("#scoreReveal").open = true;
  const expired = Object.keys(prev?.vars ?? {}).filter(
    (key) => !(key in (cur?.vars ?? {})),
  );
  let history = steps.slice(0, pos + 1);
  $("#trace").innerHTML =
    `<pre>${lines.map((line, i) => `<span class="${cur?.line === i + 1 ? "current" : ""}"><i>${i + 1}</i>${line.replaceAll("<", "&lt;")}</span>`).join("")}</pre>
 <div class="row muted">Previous ${prev?.line || "–"}　 Current ${cur?.line || "–"}　 Next ${steps[pos + 1]?.line || "end"}</div>
 ${s.k >= 10 && s.k < 14 ? `<div class="tape stages">${["Definition", "Call", "Inside", "Resume", "Caller"].map((p) => '<span class="' + (cur?.phase.startsWith(p) && !(p === "Call" && cur.phase === "Caller") ? "active" : "") + '">' + p + "</span>").join("")}</div>` : ""}
 <div aria-live="polite"><p>${cur?.phase ? "<b>" + cur.phase + "</b> · " : ""}${cur?.note || "Step to run line 1 in this illustration. Python reads from top to bottom unless a decision changes the path."}</p>
 <small>Variables · old → current</small>
 <code>${
   Object.entries(cur?.vars || {})
     .map(
       ([n, v]) =>
         n +
         "　" +
         (prev?.floats?.includes(n)
           ? floatText(prev.vars[n])
           : display(
               prev && Object.hasOwn(prev.vars, n) ? prev.vars[n] : "unset",
             )) +
         " → " +
         (cur.floats?.includes(n) ? floatText(v) : display(v)) +
         " (" +
         (cur.floats?.includes(n)
           ? "float"
           : v === "function"
             ? "function"
             : v === "None" || v === null
               ? "NoneType"
               : Array.isArray(v)
                 ? "list"
                 : typeof v === "object"
                   ? "dict"
                   : typeof v === "number"
                     ? "int"
                     : s.k >= 26 && !["True", "False"].includes(v)
                       ? "str"
                       : "bool") +
         ")",
     )
     .join("\n") || "No names yet"
 }${expired.map((n) => "\n" + n + "　" + prev.vars[n] + " → out of scope").join("")}</code>
 ${cur?.returned ? "Return → " + cur.returned + "<br>" : ""}Condition　${cur?.condition || "—"}<code>Print  ›  ${cur?.output || "(nothing)"}</code></div>`;
  $("#history").innerHTML =
    "<details><summary>Execution history (" +
    history.length +
    ")</summary>" +
    history.map((t) => "<p>Line " + t.line + " · " + t.note + "</p>").join("") +
    "</details>";
  if (pos === steps.length - 1) stop();
}
function stop() {
  clearInterval(timer);
  timer = null;
}
function advance() {
  let end = trace(s.k, s, outside).steps.length - 1;
  if (pos < end) {
    pos++;
    if (pos === end) record("Guided");
    frame();
  }
}
function exercise() {
  if (s.k >= 61) return changeExercise(s.k, task);
  if (s.k >= 55) return reconstructionExercise(s.k, task);
  if (s.k >= 50) return isolationExercise(s.k, task);
  if (s.k >= 45) return clusteringExercise(s.k, task);
  if (s.k >= 39) return learningExercise(s.k, task);
  if (s.k >= 32) return evaluationExercise(s.k, task);
  if (s.k >= 26) return sensorExercise(s.k, task);
  if (s.k >= 20) return spreadExercise(s.k, task);
  if (s.k >= 14) return statisticsExercise(s.k, task);
  if (s.k >= 10) return functionExercise(s.k, task);
  if (s.k >= 6) return monitoringExercise(s.k, task);
  const transfer = task === 2,
    name = transfer ? "charge" : "temperature",
    k = transfer ? 5 : s.k;
  const test = transfer ? "< 25" : k === 5 ? ">= 80" : "> 80";
  const cases = transfer ? [24, 25, 30, 0] : [95, 80, 72, 81];
  const expected = cases.map((n) => {
    let active = transfer ? n < 25 : k === 5 ? n >= 80 : n > 80;
    return k < 2
      ? String(n)
      : k === 2
        ? active
          ? "True"
          : "False"
        : active
          ? "Warning"
          : null;
  });
  const required = ["reading", "copy", "alert"][k];
  const prompt =
    k < 2
      ? "Assign " +
        name +
        " to a new name called " +
        required +
        " and print that new name."
      : k === 2
        ? "Save the result of temperature > 80 as alert and print alert."
        : 'Use if to print "Warning" only when ' +
          name +
          " " +
          test +
          ". Otherwise print nothing.";
  const broken = [
    "reading = temperature\nprint(read)",
    "copy == temperature\nprint(copy)",
    "alert = temperature >= 80\nprint(alert)",
    'if temperature < 80:\n    print("Warning")',
    'if temperature > 80:\nprint("Warning")',
    'if temperature > 80:\n    print("Warning")',
  ][k];
  return {
    name,
    cases,
    expected,
    required,
    prompt,
    broken,
    key: task + "-" + s.k,
  };
}
function engineeringState() {
  return (s.engineering ??= {
    selected: engineeringTasks[0].id,
    drafts: {},
    events: [],
  });
}

function currentEngineeringTask() {
  return engineeringById[engineeringState().selected];
}

function engineeringHintLevels(state, id) {
  return [
    ...new Set(
      state.events
        .filter((e) => e.task === id && e.kind === "hint")
        .map((e) => e.level),
    ),
  ];
}

function checkedEngineeringDraft(state, task, source) {
  return state.events.findLastIndex(
    (e) =>
      e.task === task.id &&
      e.kind === "check" &&
      e.passed === HIDDEN_TOTAL &&
      e.source === source,
  );
}

function engineeringEvidence() {
  const state = s.engineering;
  if (!state?.events.length) return "";
  return `<section class="strip"><h2>Independent engineering evidence</h2>
  <p>Practice checks have a finite scope. Reviews are learner explanations attached to the checked revision. Help outside this lab cannot be measured.</p>
  ${engineeringTasks
    .map((t) => {
      const own = state.events.filter((e) => e.task === t.id);
      const checks = own.filter((e) => e.kind === "check");
      const passing = checks.filter((e) => e.passed === HIDDEN_TOTAL);
      const examples = own.filter((e) => e.kind === "example").length;
      const hints = engineeringHintLevels(state, t.id).length;
      const reviews = own.filter((e) => e.kind === "review").length;
      return `<div class="row item"><b>${t.title}</b><span>${passing.length}/${checks.length} hidden attempts passed · ${examples} public runs · ${hints} hints opened · ${reviews} reviews</span></div>`;
    })
    .join("")}${go(7, "Open engineering challenges")}</section>`;
}

function engineeringPage() {
  const state = engineeringState();
  const t = currentEngineeringTask();
  const own = state.events.filter((e) => e.task === t.id);
  const hintLevels = engineeringHintLevels(state, t.id);
  const predictEvent = own.findLast((e) => e.kind === "prediction");
  const notice = own.findLast(
    (e) => e.kind === "example" || e.kind === "check",
  );
  return (
    heading(
      "Independent Engineering",
      "M13　 /　 Engineering Challenges",
      go(2, "Lesson practice"),
    ) +
    `<section class="strip"><label>Choose a challenge<select id="engineeringTask">${engineeringTasks.map((task) => opt(task.id, task.title, t.id)).join("")}</select></label>
   <ol class="engineering-path" aria-label="Challenge progression">${engineeringTasks.map((task) => `<li${t.id === task.id ? ' aria-current="step"' : ""}>${task.level}</li>`).join("")}</ol></section>
   <div class="grid engineering-grid"><section>
     <small>${t.sensor}</small><h2>${t.title}</h2>
     <p>${t.brief}</p><p class="hint">${t.practice}</p>
     <pre>def ${t.name}(${t.params.join(", ")}):</pre>
     <label for="engineeringEditor">Your Python</label>
     <textarea id="engineeringEditor" maxlength="${SOURCE_LIMIT}" spellcheck="false" autocorrect="off" autocapitalize="none" rows="12"></textarea>
     <div class="actions">${btn("Run example", "engExample") + btn("Check implementation", "engCheck", "primary") + '<button data-act="engCancel" disabled>Cancel</button>' + btn("Insert four spaces", "engIndent")}</div>
     <p id="engineeringOutput" tabindex="-1" role="status"></p>
     <details><summary>Supported Python and editor controls</summary><p>Use one function with the supplied name and parameters. Use local variables, if, elif, else, return, print for public debugging, lists, arithmetic, comparisons and Boolean conditions. Use one loop over the input list, range(len(list_name)), or zip(warnings, faults) in the report task. Available expression helpers are abs, len and sum. Indent with four spaces and use up to 36 lines.</p><p>Each check calls your function with fresh inputs. Returning a result makes it available to the caller. Printing only displays it. Python runs locally in a worker that can be cancelled. Hidden cases are bundled for offline use and their inputs are withheld in the interface.</p></details>
   </section><section><small>Public example</small>
     <pre>${t.name}(${t.example.map(pythonText).join(", ")})</pre>
     <p>Expected return <b>${pythonText(t.expected)}</b></p>
     ${t.predict ? `<h3>Diagnose before changing the starter</h3><label>What does the buggy starter return?<select id="engPrediction"><option value="">Choose a count</option>${t.predict.map((v) => opt(v, v, predictEvent?.answer ?? "")).join("")}</select></label>${btn("Check prediction", "engPredict")}<p id="engPredictionStatus" role="status">${predictEvent ? (predictEvent.correct ? "Correct. The starter counts the tie." : "Trace the reading equal to the limit first.") : ""}</p>` : ""}
     <h3>Guidance on request</h3>
     ${t.cues.map((cue, i) => (hintLevels.includes(i) ? `<p class="hint">${cue}</p>` : btn(i === 0 ? "Show a clue" : "Show an implementation hint", "engHint" + i))).join("")}
     <div class="actions">${btn(t.lessonLink, "engLesson")}</div>
     <p>Opened hints are recorded for this task. The guided tasks start with supplied code or a plan.</p>
   </section></div>
   <section class="strip" id="engineering-review"><h2>Review your checked revision</h2>
     <p>${t.review}</p><p id="engReviewState"></p>
     <label for="engReview">Your review note</label><textarea id="engReview" rows="3" maxlength="${NOTE_LIMIT}"></textarea>
     ${btn("Save review for this revision", "engReviewSave")}<p id="engReviewFeedback" tabindex="-1" role="status"></p>
     <details><summary>Attempts and reviews for this challenge</summary>
     ${
       own.length
         ? state.events
             .map((e, i) => {
               if (e.task !== t.id) return "";
               const label =
                 e.kind === "hint"
                   ? "Hint " + (e.level + 1) + " opened"
                   : e.kind === "prediction"
                     ? "Starter prediction · " +
                       (e.correct ? "correct" : "retry")
                     : e.kind === "review"
                       ? "Self-review for revision " + (e.check + 1)
                       : (e.kind === "check"
                           ? "Hidden check"
                           : "Public example") +
                         " · " +
                         e.passed +
                         "/" +
                         (e.kind === "check" ? HIDDEN_TOTAL : 1) +
                         " passed · " +
                         (e.starter ? "Starter supplied. " : "No starter. ") +
                         e.hints +
                         " hints opened.";
               return `<div class="engineering-log"><p>Entry ${i + 1} · ${label}</p>${e.source !== undefined ? '<details><summary>Inspect attempted code</summary><pre data-engineering-source="' + i + '"></pre></details>' : ""}${e.note !== undefined ? '<p data-engineering-note="' + i + '"></p>' : ""}</div>`;
             })
             .join("")
         : "<p>No attempts recorded yet.</p>"
     }
     </details>
   </section>`
  );
}

function fillEngineering() {
  const state = engineeringState();
  const t = currentEngineeringTask();
  const editor = $("#engineeringEditor");
  editor.value = state.drafts[t.id] ?? t.starter;
  const latest = state.events.findLast(
    (e) => e.task === t.id && (e.kind === "example" || e.kind === "check"),
  );
  $("#engineeringOutput").textContent =
    latest && latest.source === editor.value
      ? latest.feedback
      : "Ready · Live MicroPython on this device.";
  document.querySelectorAll("[data-engineering-source]").forEach((el) => {
    el.textContent = state.events[Number(el.dataset.engineeringSource)].source;
  });
  document.querySelectorAll("[data-engineering-note]").forEach((el) => {
    el.textContent = state.events[Number(el.dataset.engineeringNote)].note;
  });
  updateEngineeringReview();
}

function updateEngineeringReview() {
  const state = engineeringState();
  const t = currentEngineeringTask();
  const check = checkedEngineeringDraft(
    state,
    t,
    $("#engineeringEditor").value,
  );
  $("#engReviewState").textContent =
    check < 0
      ? "Pass the hidden checks on this exact draft to attach a review."
      : "Revision " +
        (check + 1) +
        " passed all hidden cases. Your review will be attached to this revision.";
  document.querySelector("[data-act=engReviewSave]").disabled = check < 0;
}

function runEngineering(mode) {
  cancel();
  const state = engineeringState();
  const t = currentEngineeringTask();
  const source = $("#engineeringEditor").value;
  const out = $("#engineeringOutput");
  if (!source.trim()) {
    out.textContent = "Write the required function before running.";
    return;
  }
  out.textContent = "Running locally…";
  document.querySelector("[data-act=engCancel]").disabled = false;
  const hints = engineeringHintLevels(state, t.id).length;
  function finish(passed, feedback) {
    cancel();
    state.events.push({
      kind: mode,
      task: t.id,
      source,
      passed,
      feedback: feedback.slice(0, 500),
      hints,
      starter: !!t.starter,
    });
    render();
    $("#engineeringOutput").focus({ preventScroll: true });
  }
  worker = new Worker("./engineering-worker.js", { type: "module" });
  worker.onmessage = ({ data }) => finish(data.passed, data.feedback);
  worker.onerror = () =>
    finish(0, "Runtime unavailable. Reconnect once to cache the Python files.");
  timeout = setTimeout(
    () =>
      finish(
        0,
        "Stopped after six seconds. Use a short function and bounded input loop.",
      ),
    6000,
  );
  worker.postMessage({ id: t.id, source, mode });
}

function handleEngineering(a) {
  const state = engineeringState();
  const t = currentEngineeringTask();
  if (a === "engExample" || a === "engCheck")
    runEngineering(a === "engExample" ? "example" : "check");
  else if (a === "engCancel") {
    cancel();
    $("#engineeringOutput").textContent = "Run cancelled. No result recorded.";
    document.querySelector("[data-act=engCancel]").disabled = true;
  } else if (a === "engIndent") {
    const editor = $("#engineeringEditor");
    if (
      editor.value.length - (editor.selectionEnd - editor.selectionStart) + 4 >
      SOURCE_LIMIT
    )
      return;
    editor.setRangeText(
      "    ",
      editor.selectionStart,
      editor.selectionEnd,
      "end",
    );
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    editor.focus();
  } else if (a === "engHint0" || a === "engHint1") {
    state.events.push({ kind: "hint", task: t.id, level: Number(a.at(-1)) });
    render();
    $("#engineeringEditor").focus();
  } else if (a === "engPredict" && t.predict) {
    const answer = $("#engPrediction").value;
    if (!t.predict.includes(answer)) {
      $("#engPredictionStatus").textContent = "Choose a prediction first.";
      return;
    }
    const correct = answer === t.prediction;
    state.events.push({ kind: "prediction", task: t.id, answer, correct });
    save();
    $("#engPredictionStatus").textContent = correct
      ? "Correct. The starter counts the tie."
      : "Trace the reading equal to the limit first.";
  } else if (a === "engReviewSave") {
    const check = checkedEngineeringDraft(
      state,
      t,
      $("#engineeringEditor").value,
    );
    const note = $("#engReview").value.trim().slice(0, NOTE_LIMIT);
    if (check < 0 || !note) {
      $("#engReviewFeedback").textContent =
        check < 0
          ? "Check this revision first."
          : "Explain your review in the text box before saving.";
      return;
    }
    state.events.push({ kind: "review", task: t.id, check, note });
    render();
    $("#engReviewFeedback").textContent =
      "Review saved with revision " + (check + 1) + ".";
    $("#engReviewFeedback").focus({ preventScroll: true });
  } else if (a === "engLesson") {
    s.k = t.lesson;
    navigate(1);
  }
}

function challenge() {
  let { name, cases, prompt } = exercise();
  return (
    heading(
      "Engineering Challenges",
      (s.k < 6
        ? "M1　 /　 "
        : s.k < 10
          ? "M2　 /　 "
          : s.k < 14
            ? "M3　 /　 "
            : s.k < 20
              ? "M4　 /　 "
              : s.k < 26
                ? "M5　 /　 "
                : s.k < 32
                  ? "M6　 /　 "
                  : s.k < 39
                    ? "M7　 /　 "
                    : s.k < 45
                      ? "M8　 /　 "
                      : s.k < 50
                        ? "M9　 /　 "
                        : s.k < 55
                          ? "M10　 /　 "
                          : s.k < 61
                            ? "M11　 /　 "
                            : "M12　 /　 ") + lessons[s.k][0],
      go(1, "← Lesson"),
    ) +
    `<section><div class="actions">${["Repair", "Write independently", s.k >= 61 ? "Transfer to solar monitoring" : s.k >= 55 ? "Transfer to solar and charge" : s.k >= 50 ? "Transfer to cooling" : s.k >= 45 ? "Transfer to solar and battery" : s.k >= 39 ? "Transfer to robot vibration" : s.k >= 32 ? "Transfer to cooling" : s.k >= 26 ? "Transfer to solar and oxygen" : "Transfer to battery"].map((n, i) => btn(n, "task" + i, i === task ? "primary" : "")).join("")}</div>
 <h2>${prompt}</h2><p>${s.k === 10 ? "The lab repeats your program in four fresh runs." : `The lab supplies <b>${name}</b> before each run. Test inputs are ${cases.map(display).join(" · ")}.`} ${s.k >= 26 ? "Each fixture runs in a fresh Python session." : s.k >= 20 ? "The bracketed test inputs follow the names above in order." : s.k >= 14 ? "Each test has four past readings. Use the names from the example." : s.k >= 11 ? "Write just the definition and one indented line. The lab calls it and checks the output or return value." : ""} ${task === 0 ? "Find and fix the broken line." : task === 2 ? (s.k >= 61 ? "Use valid earlier solar readings to set the reference in kW." : s.k >= 55 ? "Use the two scaled reconstruction gaps and the supplied cutoff." : s.k >= 50 ? "Use the supplied average path, reference length and cutoff for cooling." : s.k >= 45 ? "Use the supplied scaled feature gaps for solar and battery." : s.k >= 39 ? "Use distances in mm/s for this exercise." : s.k >= 32 ? "Use the supplied cooling warning and inspection outcomes." : s.k >= 26 ? "Apply the same missing-value check and preserve the new feature order." : s.k >= 6 ? "Use battery charge readings." : "Low charge is unusual here. Review lesson 6 first.") : "Start from a blank editor."}</p>
 <label>Your Python<textarea maxlength="600" spellcheck="false" autocorrect="off" autocapitalize="none"></textarea></label>
 <div class="actions">${btn("Run Python ▶", "run", "primary") + btn("Cancel", "cancel") + btn("Restore starter", "restore")}</div>
 <code id="output" role="status">Ready · Live MicroPython on this device</code>
 <p>${go(7, "Independent engineering challenges")}</p>
 <details><summary>Editor limits and debugging help</summary>${s.k >= 61 ? "Use the supplied names, lists and indexing, sum(past), len(past), if count > 0:, if reading is not None and valid:, if warning is not None:, abs(current - baseline), comparisons and print. Indent code inside a block by four spaces." : s.k >= 55 ? "Use the names from the task, len(batch), len(batch[0]), multiplication, addition, subtraction, squared gaps, division by 2, comparisons and print. The editor runs ordinary Python in a worker." : s.k >= 50 ? "Use the supplied names. The editor accepts comparisons, for cut in cuts:, a counter, sum(lengths), len(lengths), division, a negative sign, 2 ** exponent and round(score, 3). Use four spaces inside the loop." : s.k >= 45 ? "Use the supplied names, one assignment per line, ** 2, ** 0.5, arithmetic and comparisons. For a zero range, set scaled to 0.0, then update it inside if span > 0: with four spaces. Print the final result." : s.k >= 39 ? "Use the supplied names, numeric comparisons, abs(gap), min(distances), sorted(gaps), quoted temperature key lookup or past[:]. Practise one operation per line. The editor runs plain Python locally. The library example runs in a separate environment with scikit-learn." : s.k >= 32 ? "Use the supplied names, and, or, not, print, a guard such as if total > 0: or one for match in matches: loop. Indent each block four spaces. Case values appear in the order of the names above. Use up to 12 lines." : s.k >= 26 ? "Use the names from the task. Use quoted keys in brackets, battery.get(tick), a two-item list, print, or if level is not None: with four spaces for its body. Keys and variable names must match the fixtures. This editor accepts a small subset of Python, including up to 12 lines. Use the recorded example in lesson 32 to try Pandas in a local Python environment." : "Spread exercises use the supplied names, one operation per line, abs(score), ** 0.5, print and if sd > 0: with four spaces underneath. History tasks accept total, count, mean, low, high, spread, reading, current and gap. Use one +, - or / per line, sum, len, min or max on past or window, window = past[2:4], one for reading in past: loop, an optional if count >= 1: check and print. Function tasks accept the requested definition, one indented print or return expression and a separate show() call only in lesson 11. For other tasks use lowercase names with underscores, integers 0–999, assignment, comparisons, if, spaces and print with names or double-quoted letters. For the list exercise, use two names separated by a comma inside brackets. Later exercises accept readings, readings[0], one for reading in readings: loop and count = count + 1. Up to 12 lines."} NameError means a name was used before assignment. IndentationError means check the four spaces under if. Try a tiny example first.<pre>x = 3\nprint(x)</pre>Checks compare printed results and any required named value. Matching these examples cannot prove your method works for every input.</details></section>`
  );
}
function cancel() {
  clearTimeout(timeout);
  worker?.terminate();
  worker = null;
}
function run() {
  cancel();
  const source = $("textarea").value,
    out = $("#output"),
    { name, cases, expected, required, lesson, current, runtime } = exercise();
  if (!source.trim()) {
    out.textContent = "Write your first line before running.";
    return;
  }
  out.textContent = "Running locally…";
  function finish(message, ok = false) {
    cancel();
    out.textContent = message;
    record(task ? "Independent attempt" : "Assisted code", ok);
    if (ok) {
      record("Verified cases");
      if (!task) record("Debugged");
    }
  }
  worker = new Worker("./worker.js", { type: "module" });
  timeout = setTimeout(
    () =>
      finish(
        "Stopped after 6 seconds. Check that the local runtime is available.",
      ),
    6000,
  );
  worker.onerror = () =>
    finish("Runtime unavailable. Reconnect once to cache the Python files.");
  worker.onmessage = ({ data: { results, error } }) => {
    if (error)
      return finish(
        error +
          (lesson >= 10 || error.includes("IndexError")
            ? ""
            : "\nReview names, = for assignment, and spacing under if."),
      );
    let diff = results.findIndex((r, i) => r !== expected[i]);
    const show = (v) =>
      v === null ? "(no output)" : lesson >= 10 ? v : JSON.stringify(v);
    let msg = cases
      .map(
        (n, i) =>
          (lesson === 10 ? "Run " + (i + 1) : name + " = " + display(n)) +
          (lesson >= 12 && lesson < 14 ? " returned " : " → ") +
          show(results[i]),
      )
      .join("\n");
    finish(
      msg +
        "\n" +
        (diff < 0
          ? lesson >= 12 && lesson < 14
            ? "All four Boolean return checks passed."
            : "All four output checks passed."
          : "First difference at " +
            (lesson === 10 ? "the call" : display(cases[diff])) +
            ". Expected " +
            show(expected[diff]) +
            ". " +
            (s.k >= 61
              ? "Check the timestamp, past-only inputs, quality gate or strict cutoff for this case."
              : s.k >= 55
                ? "Check the feature order, weights, squared differences or threshold in this case."
                : s.k >= 50
                  ? "Check the branch, split count, score direction or cutoff on this case."
                  : s.k >= 45
                    ? "Check the two squared gaps, historical range or inclusive boundary on this case."
                    : s.k >= 39
                      ? "Check the feature shape, index or cutoff on the first differing case."
                      : s.k >= 32
                        ? "Check the Boolean inputs or denominator on this case. Step through the matching example."
                        : s.k >= 26
                          ? "Compare the matching key, timestamp and feature order. Keep a real zero."
                          : s.k >= 20
                            ? spreadHints[s.k - 20]
                            : s.k >= 14
                              ? hints[s.k - 14]
                              : s.k >= 10
                                ? [
                                    "Call show() after the definition.",
                                    "Print the parameter, not a fixed number.",
                                    "Use return to send a Boolean back.",
                                    "Use the supplied limit.",
                                  ][s.k - 10]
                                : s.k >= 6
                                  ? [
                                      "Put first before second inside the brackets.",
                                      "Index zero selects the first entry.",
                                      "Print one item inside the loop.",
                                      "Check the tie, the direction and the indentation of print.",
                                    ][s.k - 6]
                                  : s.k < 2 && task !== 2
                                    ? "Print the name holding the supplied value."
                                    : "Check direction and whether equality counts. Try stepping through the boundary.")),
      diff < 0,
    );
  };
  worker.postMessage({
    name,
    cases,
    source,
    required,
    lesson,
    current,
    runtime,
  });
}
const scale = [
  "Unfamiliar",
  "Recognition",
  "Understanding",
  "Prediction",
  "Application",
  "Diagnosis",
  "Independent implementation",
  "Transfer to unfamiliar problems",
];
function qualificationState() {
  return (s.qualification ??= {
    stage: 0,
    point: 1,
    inspections: [],
    inspect: false,
    band: 1,
    method: 0,
    validation: false,
    lock: null,
    final: false,
    diagnosis: null,
    draft: "",
    runs: [],
    review: null,
  });
}
const pairText = (row) => (row.heat ?? "—") + " · " + (row.vibration ?? "—");
const qualificationFlag = (value) =>
  value === null ? "Unscored" : value ? "Warning" : "Quiet";

function qualificationWorkshop(q) {
  const rows = [
    ...qualificationPredictions("fit", q.band),
    ...qualificationPredictions("validation", q.band),
  ];
  const row = rows[q.point - 1];
  return `<section><h2>Sensor Workshop</h2>
  <p>Align engine temperature and pump vibration on the station clock. A reading that never arrived has a blank slot. Reject engine readings outside 0–120 °C and vibration outside 0–12 mm/s in this fictional feed.</p>
  <label>Station observation<select id="qualificationPoint">${rows.map((r) => opt(r.t, "t" + r.t + " · " + pairText(r) + " (" + r.quality + ")", q.point)).join("")}</select></label>
  <div class="qualification-observation">
    <div><small>Engine temperature</small><b>${row.heat === null ? "Missing" : row.heat + " °C"}</b></div>
    <div><small>Pump vibration</small><b>${row.vibration === null ? "Missing" : row.vibration + " mm/s"}</b></div>
    <div><small>Input quality</small><b>${row.quality}</b></div>
  </div>
  <p id="qualificationSample">t${row.t} · ${q.point <= 8 ? "Historical fit" : "Validation probe"} · ${row.quality} · ${row.quality === "Ready" ? "Both features are available." : "Both detectors leave this pair unscored."}</p>
  <p>Inspect one fit sample and one missing or rejected validation pair. For example, compare t1 with t14 or t15.</p>
  <div class="actions">${btn("Record this inspection", "qualInspect", "primary") + btn("Open AI Laboratory", "qualStage1")}</div>
  <p id="qualificationInspection" role="status">${(q.inspect ? "Workshop evidence recorded. " : "") + q.inspections.length + " observations inspected."}</p>
  <details><summary>Read the aligned fit and validation rows</summary>
  <table class="evaluation-table qualification-workshop-table"><caption>Available station observations · t1–t16</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">Engine °C</th><th scope="col">Vibration mm/s</th><th scope="col">Quality</th></tr></thead>
  <tbody>${rows.map((r) => `<tr${r.t === row.t ? ' class="selected-reading"' : ""}><th scope="row">t${r.t}</th><td>${r.heat ?? "—"}</td><td>${r.vibration ?? "—"}</td><td>${r.quality}</td></tr>`).join("")}</tbody></table></details></section>`;
}

function qualificationTable(period, band, reveal) {
  const rows = reveal
    ? qualificationAssessment(period, band)
    : qualificationPredictions(period, band);
  const ratio = (a, b) => (b ? a + "/" + b : "Undefined");
  return `<table class="evaluation-table qualification-table"><caption>${period === "final" ? "Final predictions · t17–t24" : "Validation predictions · t9–t16"}</caption>
  <thead><tr><th scope="col">Time</th><th scope="col">°C · mm/s</th><th scope="col">Fixed</th><th scope="col">Nearest</th>${reveal ? '<th scope="col" aria-label="Inspection outcome">Fault</th>' : ""}</tr></thead>
  <tbody>${rows.map((r) => `<tr><th scope="row">t${r.t}</th><td>${pairText(r)}${r.quality === "Ready" ? "" : `<span class="qualification-quality">${r.quality}</span>`}</td><td>${qualificationFlag(r.decisions[0])}</td><td>${qualificationFlag(r.decisions[1])}</td>${reveal ? `<td>${r.fault ? "Fault" : "No fault"}</td>` : ""}</tr>`).join("")}</tbody></table>
  ${
    reveal
      ? `<div class="learning-metrics">${qualificationMethods
          .map((name, i) => {
            const c = incidentCounts(rows, i);
            return `<div><h3>${name}</h3><p>TP ${c.tp} · FP ${c.fp} · TN ${c.tn} · FN ${c.fn}</p>
    <p>Precision ${ratio(c.tp, c.tp + c.fp)} · Recall on scored faults ${ratio(c.tp, c.tp + c.fn)}<br>
    Coverage ${c.scored}/${rows.length} · unscored faults ${c.unscoredFaults}</p></div>`;
          })
          .join("")}</div>`
      : ""
  }`;
}

function qualificationLab(q) {
  const band = qualificationBands[q.band];
  return `<section><h2>AI Laboratory</h2>
  <p>Compare a manual rule with a fitted nearest-neighbour model on identical validation rows. The rule checks each sensor against its limit. The model scales both features using the eight historical samples and measures Euclidean distance to the closest earlier example. Engineers choose the alert cutoffs during validation.</p>
  <p>Fit scales · temperature ${qualificationRanges.heat.join("–")} °C · vibration ${qualificationRanges.vibration.join("–")} mm/s. Inspection outcomes never enter the feature rows.</p>
  <div class="qualification-settings">
  <label>Detector settings<select id="qualificationBand"${q.lock ? " disabled" : ""}>${qualificationBands.map((x, i) => opt(i, x.name, q.band)).join("")}</select></label>
  <label>Detector to review<select id="qualificationMethod"${q.lock ? " disabled" : ""}>${qualificationMethods.map((x, i) => opt(i, x, q.method)).join("")}</select></label>
  </div>
  <p>Rule warns above ${band.heat} °C or ${band.vibration} mm/s. The model warns above scaled distance ${band.distance}. Both use strict comparisons and skip unusable pairs.</p>
  ${qualificationTable("validation", q.band, q.validation)}
  <div class="actions">${q.validation ? (q.lock ? btn("Open Incident Simulator", "qualStage2") : btn("Freeze setup and predict", "qualFreeze", "primary")) : btn("Reveal validation inspections", "qualValidate", "primary")}</div>
  ${q.lock ? `<p id="qualificationLock">Frozen · ${band.name} · reviewing ${qualificationMethods[q.lock.method]}. The final evaluation uses this setup.</p>` : ""}
  </section>`;
}

function qualificationIncident(q) {
  if (!q.lock)
    return `<section><h2>Incident Simulator</h2><p>Configure and freeze a detector setup in the AI Laboratory to see later predictions.</p>${btn("Open AI Laboratory", "qualStage1", "primary")}</section>`;
  return `<section><h2>Incident Simulator</h2>
  <p>Frozen setup · ${qualificationBands[q.lock.band].name} · review ${qualificationMethods[q.lock.method]}. These fictional inspections are held back until both detectors issue predictions.</p>
  ${qualificationTable("final", q.lock.band, q.final)}
  ${
    q.final
      ? `<p>Unscored rows remain outside the confusion matrix. Read coverage and unscored faults alongside recall.</p>
    <h3>Diagnose two outcomes</h3>
    <p>A missed fault is a verified fault with a quiet decision. An unscored fault is a verified fault for which the detector returned no decision.</p>
    <div class="qualification-settings">
      <label>Verified fault marked quiet<select id="qualificationMiss"><option value="">Choose a time</option>${Array.from({ length: 8 }, (_, i) => opt(i + 17, "t" + (i + 17), q.diagnosis?.miss)).join("")}</select></label>
      <label>Verified fault without a decision<select id="qualificationUnknown"><option value="">Choose a time</option>${Array.from({ length: 8 }, (_, i) => opt(i + 17, "t" + (i + 17), q.diagnosis?.unknown)).join("")}</select></label>
    </div>
    <div class="actions">${btn("Verify diagnosis", "qualDiagnose", "primary") + btn("Open independent assessment", "qualStage3")}</div>
    <p id="qualificationDiagnosis" role="status">${q.diagnosis ? "Diagnosis verified for the frozen detector." : ""}</p>`
      : btn("Reveal final inspections", "qualReveal", "primary")
  }</section>`;
}

function qualificationCheckedRun(q) {
  return q.runs.findLastIndex(
    (r) =>
      r.mode === "check" &&
      r.source === q.draft &&
      r.passed === 8 &&
      r.band === q.lock?.band,
  );
}

function qualificationPractice(q) {
  const check = qualificationCheckedRun(q);
  return `<div class="grid qualification-practice"><section>
  <h2>Implement a batch monitor</h2>
  <p>Write a function in a blank editor. Each input pair is [temperature, vibration]. For missing or rejected pairs count one unscored row. For usable pairs warn when either reading is strictly greater than its supplied limit. Return [unscored, warnings, quiet] as three integers. Leave the samples unchanged.</p>
  <p>Use quality limits of 0 to 120 °C and 0 to 12 mm/s, including endpoints. Test for None before numeric comparisons. Your function implements the manual rule, regardless of which detector you reviewed.</p>
  <pre>def station_flags(samples, heat_limit, vibration_limit):</pre>
  <label for="qualificationEditor">Your Python</label><textarea id="qualificationEditor" spellcheck="false" autocorrect="off" autocapitalize="none" rows="12" maxlength="${SOURCE_LIMIT}"></textarea>
  <div class="actions">${btn("Run public example", "qualExample")}${q.lock ? btn("Check held-out implementation", "qualCheck", "primary") : ""}<button data-act="qualCancel" disabled>Cancel</button>${btn("Insert four spaces", "qualIndent")}</div>
  ${q.lock ? "" : "<p>Freeze a setup in the AI Laboratory to unlock the held-out check.</p>"}
  <p id="qualificationOutput" tabindex="-1" role="status">Ready · Live MicroPython on this device.</p>
  <details><summary>Supported Python</summary><p>Use one function and one loop over samples. Read both values in each pair with indexes 0 and 1. Use local assignments, arithmetic, if/elif/else, comparisons, Booleans, None, lists and return. Use four spaces per block. The editor accepts up to 36 lines and runs locally with a time limit.</p></details>
  </section><section>
  <h2>Published example</h2>
  <pre>station_flags([[81, 7], [83, 5], [70, None], [123, 9]], 82, 7)</pre>
  <p>Expected return <b>[2, 1, 1]</b>. One row is missing and one is rejected. The tied vibration stays quiet. Only the usable pair at 83 °C warns.</p>
  <h3>Evidence for this draft</h3>
  <p id="qualificationReviewState">${check < 0 ? "Pass all eight held-out checks on this draft before saving a review." : "Eight held-out cases passed for revision " + (check + 1) + "."}</p>
  <p>Describe why the locked detector missed the fault you picked and what action you would take before declaring a fault or changing the rule.</p>
  <label for="qualificationReview">Your technical review</label><textarea id="qualificationReview" rows="4" maxlength="${NOTE_LIMIT}"></textarea>
  <div class="actions"><button data-act="qualSaveReview"${check < 0 || !q.diagnosis ? " disabled" : ""}>Save review for this revision</button></div>
  <p id="qualificationReviewFeedback" role="status" tabindex="-1"></p>
  <details><summary>Check history</summary><ol>${q.runs.map((r, i) => `<li><details><summary>Revision ${i + 1} · ${r.mode === "check" ? "Held-out" : "Public"} · ${r.passed}/${r.mode === "check" ? 8 : 1} passed</summary><pre data-qual-source="${i}"></pre></details></li>`).join("")}</ol></details>
  </section></div>`;
}

function qualificationReceipt(q) {
  const done = qualificationCompleted(q);
  const check = qualificationCheckedRun(q);
  const reviewed = q.review && q.runs[q.review.run]?.source === q.draft;
  return `<section class="strip" id="qualification-receipt"><h2>${done ? "Qualification evidence complete" : "Qualification checklist"}</h2>
  <ul class="qualification-list">
  <li>${q.inspect ? "Recorded" : "Pending"} · inspect historical and unusable samples.</li>
  <li>${q.lock ? "Frozen" : "Pending"} · review validation and lock settings.</li>
  <li>${q.diagnosis ? "Verified" : "Pending"} · diagnose a missed and an unscored fault.</li>
  <li>${check >= 0 ? "Verified" : "Pending"} · pass all eight cases on the current Python draft.</li>
  <li>${reviewed ? "Submitted" : "Pending"} · attach your written review to the checked draft.</li>
  </ul>
  <p>Case results verify the tested behaviour. The written review is learner-authored, and the record describes this fictional assessment.</p>
  ${done ? btn("Download qualification record", "qualDownload", "primary") : ""}</section>`;
}

function qualificationPage() {
  const q = qualificationState();
  return (
    heading(
      "Final Qualification",
      "M14　 /　 Payload coolant investigation",
      go(3, "Learning Progress"),
    ) +
    `<section class="strip qualification-intro"><p>Investigate a fictional payload coolant incident. Connect timestamped sensor readings, two detectors, an inspection report and your own Python monitor. All work stays on this device.</p>
    <div class="qualification-steps" aria-label="Qualification stages">${qualificationStages
      .map(
        (name, i) =>
          `<button data-act="qualStage${i}"${q.stage === i ? ' aria-current="step" class="primary"' : ""}>${name}</button>`,
      )
      .join("")}</div></section>` +
    [
      qualificationWorkshop,
      qualificationLab,
      qualificationIncident,
      qualificationPractice,
    ][q.stage](q) +
    qualificationReceipt(q)
  );
}

function fillQualification() {
  const q = qualificationState();
  if (q.stage !== 3) return;
  $("#qualificationEditor").value = q.draft;
  const latest = q.runs.findLast((r) => r.source === q.draft);
  if (latest) $("#qualificationOutput").textContent = latest.feedback;
  if (q.review && q.runs[q.review.run]?.source === q.draft)
    $("#qualificationReview").value = q.review.note;
  document.querySelectorAll("[data-qual-source]").forEach((el) => {
    el.textContent = q.runs[Number(el.dataset.qualSource)].source;
  });
}

function runQualification(mode) {
  cancel();
  const q = qualificationState();
  const source = q.draft;
  const band = q.lock?.band ?? null;
  if (mode === "check" && band === null) return;
  if (!source.trim()) {
    $("#qualificationOutput").textContent =
      "Write the required function before running.";
    return;
  }
  $("#qualificationOutput").textContent = "Running locally…";
  document.querySelector("[data-act=qualCancel]").disabled = false;
  function finish(passed, feedback) {
    cancel();
    q.runs.push({
      mode,
      band: mode === "check" ? band : null,
      source,
      passed,
      feedback: feedback.slice(0, 500),
    });
    render();
    $("#qualificationOutput").focus({ preventScroll: true });
  }
  worker = new Worker("./engineering-worker.js", { type: "module" });
  worker.onmessage = ({ data }) => finish(data.passed, data.feedback);
  worker.onerror = () =>
    finish(0, "Runtime unavailable. Reconnect once to cache the Python files.");
  timeout = setTimeout(
    () =>
      finish(
        0,
        "Stopped after six seconds. Check the local function and bounded loop.",
      ),
    6000,
  );
  worker.postMessage({ id: "qualification", source, mode, band });
}

function handleQualification(a) {
  const q = qualificationState();
  const status = (selector, text) => {
    $(selector).textContent = text;
  };
  if (a.startsWith("qualStage")) {
    q.stage = Number(a.at(-1));
    render();
    main.focus();
    window.scrollTo(0, 0);
    return;
  }
  if (a === "qualInspect") {
    if (!q.inspections.includes(q.point)) q.inspections.push(q.point);
    q.inspect =
      q.inspections.some((t) => t <= 8) &&
      q.inspections.some(
        (t) =>
          t > 8 &&
          qualificationPredictions("validation", q.band).some(
            (r) => r.t === t && r.quality !== "Ready",
          ),
      );
    render();
    $("#qualificationPoint").focus({ preventScroll: true });
  } else if (a === "qualValidate" && !q.validation) {
    q.validation = true;
    render();
    document
      .querySelector("[data-act=qualFreeze]")
      .focus({ preventScroll: true });
  } else if (a === "qualFreeze" && q.validation && !q.lock) {
    q.lock = { band: q.band, method: q.method };
    q.stage = 2;
    render();
    document.querySelector("[data-act=qualReveal]").focus();
  } else if (a === "qualReveal" && q.lock && !q.final) {
    q.final = true;
    render();
    $("#qualificationMiss").focus({ preventScroll: true });
  } else if (a === "qualDiagnose" && q.final) {
    const miss = Number($("#qualificationMiss").value);
    const unknown = Number($("#qualificationUnknown").value);
    if (!qualificationDiagnose(q.lock, miss, unknown)) {
      status(
        "#qualificationDiagnosis",
        "Compare the chosen detector with the inspection column. Find a fault with Quiet and a different fault with Unscored.",
      );
      return;
    }
    q.diagnosis = { miss, unknown };
    render();
    status(
      "#qualificationDiagnosis",
      "Diagnosis verified for the frozen detector.",
    );
    $("#qualificationMiss").focus({ preventScroll: true });
  } else if (a === "qualExample" || a === "qualCheck") {
    runQualification(a === "qualExample" ? "example" : "check");
  } else if (a === "qualCancel") {
    cancel();
    document.querySelector("[data-act=qualCancel]").disabled = true;
    status("#qualificationOutput", "Run cancelled. No result recorded.");
  } else if (a === "qualIndent") {
    const editor = $("#qualificationEditor");
    if (
      editor.value.length - (editor.selectionEnd - editor.selectionStart) + 4 >
      SOURCE_LIMIT
    )
      return;
    editor.setRangeText(
      "    ",
      editor.selectionStart,
      editor.selectionEnd,
      "end",
    );
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    editor.focus();
  } else if (a === "qualSaveReview") {
    const run = qualificationCheckedRun(q);
    const note = $("#qualificationReview").value.trim().slice(0, NOTE_LIMIT);
    if (run < 0 || !q.diagnosis || !note) {
      status(
        "#qualificationReviewFeedback",
        "Pass the current draft, verify your diagnosis and enter a review.",
      );
      return;
    }
    q.review = { run, note };
    render();
    status(
      "#qualificationReviewFeedback",
      "Review saved with the checked revision.",
    );
    $("#qualificationReviewFeedback").focus({ preventScroll: true });
  } else if (a === "qualDownload" && qualificationCompleted(q)) {
    const rows = qualificationAssessment("final", q.lock.band);
    const record = {
      version: 1,
      assessment: "Payload coolant investigation",
      complete: true,
      setup: q.lock,
      diagnosis: q.diagnosis,
      result: incidentCounts(rows, q.lock.method),
      check: q.runs[q.review.run],
      review: q.review.note,
      scope: "Fictional station data and finite local checks",
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(record, null, 2)], { type: "application/json" }),
    );
    link.download = "anomaly-final-qualification.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}

function progress() {
  const count = (kind, ok = true) =>
    s.events.filter((e) => e[0] === kind && e[2] === ok).length;
  return (
    heading(
      "Learning Progress",
      "Academy　 /　 Local evidence",
      go(5, "Export or import"),
    ) +
    `<section><h2>Python · ${count("Prediction") ? 3 : 0} / 7</h2>Highest observed prediction evidence. Example checks alone cannot verify independent implementation.
 <h2>AI engineering · ${count("Choice") ? 1 : 0} / 7</h2>Recognition of rules, statistical warnings and their limits. ${go(6, "Review question")}
 <p>${scale.map((n, i) => i + " " + n).join(" · ")}</p>
 <h3>Evidence log</h3>${kinds.map((k) => '<div class="row item">' + k + "<span>" + count(k) + " recorded · " + count(k, false) + " retries</span></div>").join("")}
 <p>Independent attempts describe the selected exercise. Help outside the app cannot be measured. Self-reports do not affect scores.</p>
 <details><summary>All attempts</summary>${s.events.map(([kind, k, ok, mode]) => "<p>Lesson " + (k + 1) + " · " + (mode === null ? "" : ["Repair · ", "Independent · ", "Transfer · "][mode]) + kind + " · " + (ok ? "recorded" : "try again") + "</p>").join("")}</details></section>` +
    engineeringEvidence() +
    `<section class="strip"><h2>Final Qualification</h2><p>${qualificationCompleted(s.qualification) ? "Qualification evidence complete." : "Open the independent station investigation."}</p>${go(8, "Review qualification")}</section>`
  );
}
function settings() {
  return (
    heading("Settings", "Local workspace") +
    `<section><h2>Sensor history</h2><p>The same seed recreates the same 23 previous readings. Reset restores the engine example and seed 13. Evidence stays intact.</p>
 <label>Seed (0–9999)<input type="number" id="seed" min="0" max="9999" value="${s.seed}"></label><div class="actions">${go(0, "Inspect history") + btn("Reset sensors", "reset")}</div>
 <h2>Progress and code</h2><p>Stored in this browser. Export before clearing site data. Import replaces local progress and drafts.</p>
 ${btn("Export JSON", "export")}<label>Import version 1<input type="file" accept=".json" id="file"></label><p id="message" role="status"></p></section>`
  );
}
function reference() {
  return (
    heading("Reference Library", "M1–M12　 /　 Illustrative examples") +
    `<section><h2>Read a rule</h2><pre>temperature = 95\nif temperature > 80:\n    print("Warning")</pre>
 <p>Line 1 gives a whole number (int) a name. A name can contain letters, digits and underscores but cannot begin with a digit. Names are case sensitive.</p>
 <p>Line 2 asks a question. One = assigns, two == compare. True and False are Boolean values. The colon starts a block.</p>
 <p>Line 3 belongs to the block because it begins with four spaces. print is a built-in function, a named operation. Parentheses call it with the text between quotes as its argument. It displays text. A return value instead goes back to the caller. print returns None, meaning no useful result.</p>
 ${Object.entries(words)
   .map(([o, w]) => '<div class="row item"><b>' + o + "</b>" + w + "</div>")
   .join("")}
 <h2>Follow a sequence</h2><pre>readings = [70, 95, 95]\ncount = 0\nfor reading in readings:\n    if reading > 80:\n        count = count + 1\nprint(count)</pre><p>Index 0 holds 70. Both 95s count, giving two warnings. The inner update runs only on a match. The last line runs once, even for an empty list. A count cannot tell us how many separate faults occurred.</p>${btn("Explore lists →", "monitor")}<h2>Call a detector</h2><pre>def check(reading, limit):\n    return reading > limit\nalert = check(95, 80)\nprint(alert)</pre><p>Parameter names belong to the definition. The call supplies arguments in order. The caller saves True in alert. Replacing return with print displays the decision inside the function and leaves the caller with None.</p>${btn("Explore functions →", "functions")}<h2>Establish a baseline</h2><pre>past = [70, 72, 74]\nwindow = past[1:3]\nmean = sum(window) / len(window)\nprint(mean)</pre><p>Start at index 1 and stop before 3. The two readings 72 and 74 total 146. Divide by two to get 73.0. A new reading of 80 sits 7 units above that mean. Including it would change the reference used to judge it. A baseline describes earlier behaviour and cannot verify a fault.</p>${btn("Explore history →", "history")}<h2>Measure unusual distance</h2><p>For 70, 74, 70 and 74 the mean is 72 and the population standard deviation is 2. A separate 68 is two standard deviations below that mean. Its Z-score is −2. The absolute distance is 2, enough to trigger an inclusive two-sided cutoff of 2. A cutoff is a choice, not a known probability of failure.</p>${btn("Explore spread →", "spread")}<h2>Match sensor readings</h2><p>Store values by timestamp and look up matching keys. Keep a measured zero, mark missing data with None and select feature columns in a fixed order.</p>${btn("Explore multiple sensors →", "multi")}<h2>Evaluate a warning rule</h2><p>Precision uses all warnings as its denominator. Recall uses all verified faults. Count the outcomes before dividing, and save later observations for a final check.</p>${btn("Explore evaluation →", "evaluation")}<h2>Fit from historical features</h2><p>A nearest-neighbour detector uses distance to a stored example. Set its cutoff on past readings, then compare its predictions with a fixed rule.</p>${btn("Open AI Laboratory →", "learning")}<h2>Group by density</h2><p>DBSCAN links core neighbours, attaches border points and marks the rest as noise. Compare distances using the same historical scales.</p>${btn("Open Clustering Laboratory →", "clustering")}<h2>Isolate an unusual reading</h2><p>Count the branches a reading follows. In a fitted Isolation Forest, shorter average paths correspond to larger sign-flipped scores.</p>${btn("Open Isolation Laboratory →", "isolation")}<h2>Reconstruct a sensor pair</h2><p>Fit a compact representation on past features. Compare reconstruction errors with thresholds and later inspections.</p>${btn("Open Autoencoder Laboratory →", "reconstruction")}<h2>Monitor changing behaviour</h2><p>Compare a frozen historical reference with a rolling window of valid earlier readings. Review coverage and later inspections together.</p>${btn("Open Change Laboratory →", "change")}<h2>How the lab works</h2>Browser calculations use fixed steps for instant feedback. Practice loads MicroPython, a compact Python interpreter that turns your instructions and test inputs into output or errors. Its smaller language support makes it practical offline. CPython, the standard Python interpreter, checks our examples during development. A worker runs practice separately so Cancel can stop it.</section>`
  );
}
function start() {
  return (
    heading("Start Here", "AI Engineering Academy　 /　 Project 04") +
    `<section><h2>Investigate an engine warning</h2>
 <p>1. Reset the station. Select the engine ring and compare 95 °C with earlier readings near 72 °C. The latest point is unusual. A manoeuvre might explain it. A warning is a prediction, and only an investigation can verify a fault.</p>
 <p>2. Our fictional rule warns above 80 °C. Set the reading to 80. A strict greater-than test excludes a tie. A normal reading can still hide a fault.</p>
 <p>3. Open Python Lab and step through each short example. Make a prediction before you step. Choose the next lesson when ready. In Challenges, repair the example and then write your own.</p>
 <h3>Who picked the limit?</h3><p>A manual rule uses a human decision. A learned model finds patterns in training examples. Neither guarantees a correct diagnosis.</p>
 <div class="actions">${btn("An engineer", "human") + btn("A trained model", "model")}</div><p role="status" id="answer"></p>
 <div class="actions">${btn("Reset and inspect engine", "reset", "primary") + btn("First lesson", "first") + go(8, "Final qualification")}</div></section>`
  );
}
function render() {
  stopMonitor();
  stop();
  cancel();
  pos = -1;
  $("nav").innerHTML = paths
    .map(
      (p, i) =>
        `<button data-act="go${i}" ${s.page === i || (s.page >= 7 && i === 2) ? 'class="selected" aria-current="page"' : ""}>${icon(p) + pages[i]}</button>`,
    )
    .join("");
  main.innerHTML = [
    mission,
    lab,
    challenge,
    progress,
    reference,
    settings,
    start,
    engineeringPage,
    qualificationPage,
  ][s.page]();
  if (s.page === 1) {
    frame();
  }
  if (s.page === 2) {
    let { key, broken } = exercise();
    $("textarea").value = s.drafts[key] ?? (task ? "" : broken);
  }
  if (s.page === 7) fillEngineering();
  if (s.page === 8) fillQualification();
  save();
}
function navigate(page) {
  if (page === 2 && s.page === 1) task = 0;
  s.page = page;
  if (page === 1) record("Viewed");
  render();
  main.focus();
  window.scrollTo(0, 0);
}
function update() {
  stop();
  pos = -1;
  $("#measure").innerHTML = readout() + (s.page === 0 ? chart() : "");
  $("#rule").innerHTML = rule();
  if (!s.page) $(".pin[aria-pressed=true]").classList.toggle("alert", warn());
  else {
    frame();
    $("#quiz").innerHTML = quiz();
    $("#feedback").textContent = "";
  }
  save();
}
function play() {
  stop();
  if (pos === trace(s.k, s, outside).steps.length - 1) pos = -1;
  advance();
  if (pos < trace(s.k, s, outside).steps.length - 1)
    timer = setInterval(advance, 1600 / s.speed);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("button")?.dataset.act;
  if (!a) return;
  if (s.page === 8 && a.startsWith("qual")) {
    handleQualification(a);
    return;
  }
  if (s.page === 7 && a.startsWith("eng")) {
    handleEngineering(a);
    return;
  }
  if (a === "changeCheck") {
    const guess = $("#changeGuess").value.trim();
    if (!guess) {
      $("#feedback").textContent = "Enter a prediction first.";
      return;
    }
    const result = changeTrace(s.k, s).steps.at(-1).output;
    const expected =
      s.k === 61
        ? result.split(" ")[0]
        : s.k === 64
          ? result
            ? "True"
            : "False"
          : result;
    const ok =
      s.k >= 64
        ? guess === (expected || "Unscored")
        : expected
          ? Number.isFinite(Number(guess)) &&
            Math.abs(Number(guess) - Number(expected)) < 0.005
          : guess.toLowerCase() === "unavailable";
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step through to verify."
      : [
          "Use the same zero-based position in both lists.",
          "Average the first eight fit readings.",
          "Count only valid earlier measurements inside the window.",
          "Check both presence and quality.",
          "Compare each gap with the cutoff. Skip a pair if one decision is unavailable.",
          "A miss requires a quiet decision and a verified fault. An unscored row stays separate.",
        ][s.k - 61];
    return;
  }
  if (a === "changePlay") {
    playMonitor();
    return;
  }
  if (
    a === "changePause" ||
    a === "changeReplay" ||
    a === "changeNext" ||
    a === "changeEvent" ||
    a === "changeReset"
  ) {
    stopMonitor();
    const point = s.changePoint ?? 8;
    if (a === "changePause") $("#changePlayback").textContent = "Paused.";
    if (a === "changeReplay") selectMonitorPoint(0, "Rewound to start.");
    if (a === "changeNext")
      selectMonitorPoint(
        Math.min(point + 1, validationEnd - 1),
        point >= validationEnd - 1
          ? "End of the earlier period."
          : "Advanced one sample.",
      );
    if (a === "changeEvent") {
      const target = scanChange(changeSettings(s)).findIndex(
        (r, i) => i > point && i < validationEnd && r.event,
      );
      if (target < 0)
        $("#changePlayback").textContent =
          "No later event in the earlier period.";
      else selectMonitorPoint(target, "Jumped to the next event.");
    }
    if (a === "changeReset") {
      Object.assign(s, {
        changeScenario: 0,
        changeSeed: 13,
        changePoint: 8,
        changeWidth: 3,
        changeCutoff: 6,
        changeSpeed: 1,
      });
      render();
      document.querySelector("[data-act=changeReset]").focus();
    }
    return;
  }
  if (s.k === 66 && a === "changeReveal") {
    const { scenario, seed } = changeSettings(s);
    s.changeValidation = [scenario, seed];
    render();
    (
      document.querySelector("[data-act=changeFreeze]") ?? $("#change-final")
    ).focus();
    return;
  }
  if (
    s.k === 66 &&
    a === "changeFreeze" &&
    s.changeValidation &&
    !s.changeLocked
  ) {
    s.changeLocked = changeSettings(s);
    render();
    document.querySelector("[data-act=changeFinalReveal]").focus();
    return;
  }
  if (
    s.k === 66 &&
    a === "changeFinalReveal" &&
    s.changeLocked &&
    !s.changeFinal
  ) {
    s.changeFinal = true;
    render();
    $("#change-final").focus();
    return;
  }
  if (a === "aeCheck") {
    const guess = $("#aeGuess").value.trim();
    if (!guess) {
      $("#feedback").textContent = "Enter a prediction first.";
      return;
    }
    const last = reconstructionTrace(s.k, s, torchRecord).steps.at(-1);
    const expected =
      s.k === 55
        ? last.vars.features
        : s.k === 57
          ? last.vars.heat_back
          : s.k === 59
            ? last.vars.updated > last.vars.weight
              ? "Increases"
              : last.vars.updated < last.vars.weight
                ? "Decreases"
                : "Stays the same"
            : last.output;
    const ok =
      s.k >= 59
        ? guess === expected
        : Math.abs(Number(guess) - Number(expected)) < 0.0001;
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step through to verify."
      : [
          "Count the numbers in one row.",
          "Multiply each feature by its weight before adding.",
          "Use the code and the first decoder weight.",
          "Square the two gaps before averaging.",
          "Subtract the gradient times the learning rate.",
          "Warn only when the measured error exceeds the cutoff.",
        ][s.k - 55];
    return;
  }
  if (s.k === 60 && a === "aeReveal" && !s.aeValidation) {
    s.aeValidation = true;
    render();
    document.querySelector("[data-act=aeFreeze]")?.focus();
    return;
  }
  if (
    s.k === 60 &&
    a === "aeFreeze" &&
    s.aeValidation &&
    s.aeLocked === undefined
  ) {
    s.aeLocked = s.aeCutoff ?? 1;
    render();
    document.querySelector("[data-act=aeFinalReveal]").focus();
    return;
  }
  if (
    s.k === 60 &&
    a === "aeFinalReveal" &&
    s.aeLocked !== undefined &&
    !s.aeFinal
  ) {
    s.aeFinal = true;
    render();
    $("#ae-final").tabIndex = -1;
    $("#ae-final").focus();
    return;
  }
  if (a === "isoCheck") {
    const guess = $("#isoGuess").value.trim();
    if (!guess) {
      $("#feedback").textContent = "Enter a prediction first.";
      return;
    }
    const expected = isolationTrace(s.k, s, isolationRecords).steps.at(
      -1,
    ).output;
    const tolerance = s.k === 52 ? 0.005 : 0.0005;
    const ok =
      s.k === 50 || s.k === 54
        ? guess === expected
        : Math.abs(Number(guess) - Number(expected)) < tolerance;
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step through to verify."
      : [
          "Compare the reading and cut to find the first branch.",
          "Count the cuts along the selected path.",
          "Add the lengths before dividing by the number of trees.",
          "Use a negative exponent and round only at the end.",
          "The score must strictly exceed the training cutoff.",
        ][s.k - 50];
    return;
  }
  if (s.k === 54 && a === "isoReveal" && !s.isoValidation) {
    s.isoValidation = true;
    render();
    document.querySelector("[data-act=isoFreeze]")?.focus();
    return;
  }
  if (s.k === 54 && a === "isoFreeze" && s.isoValidation && !s.isoLocked) {
    s.isoLocked = [s.isoSeed ?? 0, s.isoTail ?? 25];
    render();
    document.querySelector("[data-act=isoFinalReveal]").focus();
    return;
  }
  if (s.k === 54 && a === "isoFinalReveal" && s.isoLocked && !s.isoFinal) {
    s.isoFinal = true;
    render();
    $("#iso-final").tabIndex = -1;
    $("#iso-final").focus();
    return;
  }
  if (a === "clusterCheck") {
    const guess = $("#clusterGuess").value.trim();
    if (!guess) {
      $("#feedback").textContent = "Enter a prediction first.";
      return;
    }
    const expected = clusteringTrace(s.k, s).steps.at(-1).output;
    const ok =
      s.k >= 47
        ? guess === expected
        : Math.abs(Number(guess) - Number(expected)) < 0.005;
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step through to verify."
      : [
          "Find both differences, then square each one.",
          "Subtract the historical minimum before dividing.",
          "Include an exact radius tie.",
          "Include the centre when you count neighbours.",
          "Check whether the fitted label is −1.",
        ][s.k - 45];
    return;
  }
  if (a === "clusterInvestigate" || a === "clusterFault") {
    const ok = a === "clusterInvestigate";
    record("Choice", ok);
    $("#clusterReason").textContent = ok
      ? "Correct. Check independent evidence before verifying a fault."
      : "A density label indicates sparse neighbours. Inspect the sensor or compare with independent evidence.";
    return;
  }
  if (a === "learnCheck") {
    const guess = $("#learnGuess").value.trim();
    if (!guess) {
      $("#feedback").textContent = "Enter a prediction first.";
      return;
    }
    const last = learningTrace(s.k, s).steps.at(-1);
    const expected =
      s.k === 39
        ? last.vars.features[0]
        : s.k === 40
          ? last.vars.model.length
          : last.output;
    const ok =
      s.k === 44 ? guess === expected : Number(guess) === Number(expected);
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step through the example to verify."
      : [
          "Find the selected temperature in the record.",
          "The copied list contains every historical reading.",
          "Subtract first, then remove the sign.",
          "Compare all three distances.",
          "Order the scores and start counting positions at zero.",
          "The score must be strictly greater than the cutoff.",
        ][s.k - 39];
    return;
  }
  if (s.k === 44 && a === "learnReveal" && !s.learnValidation) {
    s.learnValidation = true;
    render();
    document.querySelector("[data-act=learnFreeze]")?.focus();
    return;
  }
  if (
    s.k === 44 &&
    a === "learnFreeze" &&
    s.learnValidation &&
    !s.learnLocked
  ) {
    s.learnLocked = [s.learnProfile ?? 0, s.learnPercent ?? 25];
    render();
    document.querySelector("[data-act=learnFinalReveal]").focus();
    return;
  }
  if (
    s.k === 44 &&
    a === "learnFinalReveal" &&
    s.learnLocked &&
    !s.learnFinal
  ) {
    s.learnFinal = true;
    render();
    const report = document.querySelector("#final-learning-heading");
    report.tabIndex = -1;
    report.focus();
    return;
  }
  if (a === "evalGuess") {
    const guess = $("#evalAnswer").value.trim();
    if (!guess) {
      $("#feedback").textContent = "Enter a prediction first.";
      return;
    }
    const expected =
      s.k === 35
        ? scoreRows(predictions("tuning", s.evalLimit ?? 80))[s.evalRow ?? 1]
            .outcome
        : evaluationTrace(s.k, s).steps.at(-1).output;
    const ok =
      s.k < 36
        ? guess === expected
        : expected
          ? Number.isFinite(Number(guess)) &&
            Math.abs(Number(guess) - Number(expected)) < 0.005
          : guess.toLowerCase() === "undefined";
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step through the example to verify."
      : s.k === 35
        ? "First check whether the rule warned. Then see whether the inspection agreed."
        : s.k >= 37
          ? "Write the numerator and denominator first. If the denominator is zero, try undefined."
          : s.k === 36
            ? "Mark one tally for each matching warning and inspection pair."
            : "Check both comparisons and trace the Boolean operation.";
    return;
  }
  if (a === "evalTally") {
    const counts = tally(scoreRows(predictions("tuning", s.evalLimit ?? 80)));
    const first = Object.keys(counts).find((key) => {
      const input = $("#tally-" + key);
      return (
        !input.value ||
        !input.validity.valid ||
        Number(input.value) !== counts[key]
      );
    });
    record("Prediction", first === undefined);
    $("#tallyFeedback").textContent = first
      ? "Recheck " +
        outcomes[first].toLowerCase() +
        ". Read the outcome guide in lesson 36 or match the two labels on each row."
      : "Correct. Your four counts cover all six observations.";
    return;
  }
  if (a === "evalLock" && s.k === 38 && s.evalLocked === undefined) {
    s.evalLocked = s.evalLimit ?? 80;
    render();
    document.querySelector('[data-act="evalReveal"]').focus();
    return;
  }
  if (
    a === "evalReveal" &&
    s.k === 38 &&
    s.evalLocked !== undefined &&
    !s.evalRevealed
  ) {
    s.evalRevealed = true;
    render();
    $("#finalMetrics").tabIndex = -1;
    $("#finalMetrics").focus();
    return;
  }
  if (a === "multiGuess") {
    const guess = $("#multiAnswer").value;
    if (!guess) {
      $("#feedback").textContent = "Choose a prediction first.";
      return;
    }
    const expected =
      s.k === 26
        ? "Two key–value pairs"
        : sensorTrace(s.k, s).steps.at(-1).output || "(no output)";
    const ok = guess === expected;
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step to check where the result comes from."
      : [
          "Follow the key and value pairs in line 1.",
          "Find charge inside the dictionary.",
          "Use the timestamp first, then the temperature key.",
          "Check the exact battery timestamp. get gives None for an absent key.",
          "Check the difference between None and zero before entering the block.",
          "Check presence first, then put temperature before charge.",
        ][s.k - 26];
    return;
  }
  if (a === "multiLabels" || a === "multiFeatures") {
    const ok = a === "multiFeatures";
    record("Choice", ok);
    $("#reason").textContent = ok
      ? "Correct. Compare predictions with verified events later."
      : "A verified event describes the outcome. Providing it as input would leak the answer.";
    return;
  }
  if (a.startsWith("spreadAnswer") || a === "spreadNumber") {
    checkSpread(a);
    return;
  }
  if (a.startsWith("point")) {
    s.point = Number(a.slice(5));
    render();
    document
      .querySelector('[data-act="' + a + '"]')
      .focus({ preventScroll: true });
    return;
  }
  if (a.startsWith("predict") || (s.k === 11 && a === "guess")) {
    const ok =
      (a === "guess" ? $("#guess").value : a.slice(7)) === functionAnswer();
    record("Prediction", ok);
    $("#feedback").textContent = ok
      ? "Correct. Step to verify."
      : [
          "Look at line 3. Only show() runs the body.",
          "Line 3 supplies the number. Follow it into reading.",
          "Check line 2. A print without return leaves None.",
          "Check the first pair on line 3. Try equal values with >.",
        ][s.k - 10];
    return;
  }
  if (a.startsWith("go")) return navigate(+a.slice(2));
  if (a.startsWith("pin")) {
    choose(+a.slice(3));
    document
      .querySelector('[data-act="' + a + '"]')
      .focus({ preventScroll: true });
    if (innerWidth < 850) $(".inspect").scrollIntoView();
    return;
  }
  if (a.startsWith("visit") || a === "observe" || a === "finish") {
    stop();
    const { steps } = trace(s.k, s);
    const target = steps.findIndex((t, j) =>
      a === "observe" ? j > pos && t.visit : t.index === Number(a.slice(5)),
    );
    pos = a === "finish" || target < 0 ? steps.length - 1 : target;
    frame();
    if (a.startsWith("visit"))
      document
        .querySelector('[data-act="' + a + '"]')
        .focus({ preventScroll: true });
    return;
  }
  if (a.startsWith("task")) {
    task = +a.slice(4);
    render();
    $("textarea").focus();
    return;
  }
  switch (a) {
    case "change":
      s.k = 61;
      navigate(1);
      break;
    case "reconstruction":
      s.k = 55;
      navigate(1);
      break;
    case "isolation":
      s.k = 50;
      navigate(1);
      break;
    case "clustering":
      s.k = 45;
      navigate(1);
      break;
    case "learning":
      s.k = 39;
      navigate(1);
      break;
    case "evaluation":
      s.k = 32;
      navigate(1);
      break;
    case "multi":
      s.k = 26;
      navigate(1);
      break;
    case "spread":
      s.k = 20;
      navigate(1);
      break;
    case "spreadReset":
      Object.assign(s, baseline(), {
        seed: s.seed,
        pattern: 0,
        ddof: 0,
        cutoff: 2,
        value: 76,
      });
      render();
      break;
    case "history":
      s.k = 14;
      s.point = 6;
      s.profile = 0;
      s.width = 2;
      navigate(1);
      break;
    case "historyReset":
      Object.assign(s, baseline(), {
        seed: s.seed,
        point: 6,
        profile: 0,
        width: 2,
      });
      render();
      break;
    case "zero":
    case "nothing":
    case "statGuess":
      checkStatistics(a);
      break;
    case "functions":
      s.k = 10;
      navigate(1);
      break;
    case "monitor":
      s.k = 6;
      s.series = 0;
      navigate(1);
      break;
    case "replay":
      pos = -1;
      play();
      break;
    case "reset":
      s.pattern = 0;
      s.ddof = 0;
      s.cutoff = 2;
      s.point = 6;
      s.profile = 0;
      s.width = 2;
      s.series = 0;
      s.pick = 0;
      Object.assign(s, baseline());
      navigate(0);
      break;
    case "example":
      s.omitCall = false;
      s.printOnly = false;
      s.series = 0;
      s.pick = 0;
      Object.assign(s, baseline(), { seed: s.seed });
      outside = false;
      render();
      break;
    case "first":
    case "next":
      s.k = a === "first" ? 0 : s.k + 1;
      if (s.k === 7 && s.series === 2) s.series = 0;
      outside = false;
      navigate(1);
      break;
    case "restart":
      if (monitorTimer) {
        stopMonitor();
        $("#changePlayback").textContent =
          "Timeline paused for Python inspection.";
      }
      stop();
      pos = -1;
      frame();
      break;
    case "back":
      if (monitorTimer) {
        stopMonitor();
        $("#changePlayback").textContent =
          "Timeline paused for Python inspection.";
      }
      stop();
      pos = Math.max(-1, pos - 1);
      frame();
      break;
    case "step":
      if (monitorTimer) {
        stopMonitor();
        $("#changePlayback").textContent =
          "Timeline paused for Python inspection.";
      }
      stop();
      advance();
      break;
    case "play":
      if (monitorTimer) {
        stopMonitor();
        $("#changePlayback").textContent =
          "Timeline paused for Python inspection.";
      }
      play();
      break;
    case "pause":
      stop();
      break;
    case "report":
      record("Self-report");
      $("#report").textContent = "Reflection saved.";
      break;
    case "guess":
    case "true":
    case "false": {
      if (s.k >= 6) {
        const values = samples(s);
        const expected =
          s.k === 7
            ? values[Math.min(s.pick ?? 0, values.length - 1)]
            : s.k === 9
              ? values.filter((v) => ops[s.op](v, s.limit)).length
              : values.length;
        const ok = $("#guess").valueAsNumber === expected;
        record("Prediction", ok);
        $("#feedback").textContent = ok
          ? "Correct. Step through to verify."
          : [
              "Count each entry once. [3, 3] has two items.",
              "Start at index 0. In [3, 7], index 1 gives 7.",
              "Each visit prints once. [3, 3] makes two visits.",
              "Mark each match once. Matching indexes: " +
                (values
                  .flatMap((v, i) => (ops[s.op](v, s.limit) ? [i] : []))
                  .join(", ") || "none") +
                ". Try Single first.",
            ][s.k - 6];
        break;
      }
      const ok =
        a === "guess"
          ? $("#guess").valueAsNumber === s.value
          : (a === "true") === warn();
      record("Prediction", ok);
      $("#feedback").textContent = ok
        ? "Correct. Step to see why."
        : s.k < 2
          ? "Check line 1. If x = 2, print(x) displays 2. Try again."
          : "Revisit line 2. " +
            trace(s.k, s).steps[1].note +
            " Try 3 and 3 with the same test.";
      break;
    }
    case "reviewFlag":
    case "verifiedFault":
      record("Choice", a === "reviewFlag");
      $("#reason").textContent =
        a === "reviewFlag"
          ? "Correct. A distance of two reaches the cutoff. An investigation must confirm the cause."
          : "A routine change in power can also cool the engine. The score alone cannot verify a failure.";
      break;
    case "pastOnly":
    case "includeTest":
      record("Choice", a === "pastOnly");
      $("#reason").textContent =
        a === "pastOnly"
          ? "Correct. Only earlier observations define this baseline."
          : "Remove 100 first. Otherwise the reading changes the reference used to judge it. Try again.";
      break;
    case "two":
    case "uncertain":
      record("Choice", a === "uncertain");
      $("#reason").textContent =
        a === "uncertain"
          ? "Correct. We need independent evidence to verify a fault."
          : "One manoeuvre could explain both readings. A warning alone does not confirm a fault.";
      break;
    case "human":
    case "model":
      record("Choice", a === "human");
      $("#answer").textContent =
        a === "human"
          ? "Correct. We chose 80 ourselves."
          : "No training examples were used. A person set the limit. Try again.";
      break;
    case "run":
      run();
      break;
    case "cancel":
      if (worker) {
        cancel();
        $("#output").textContent = "Cancelled.";
      }
      break;
    case "restore":
      delete s.drafts[exercise().key];
      render();
      break;
    case "export": {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(s)], { type: "application/json" }),
      );
      link.download = "anomaly-v1.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
  }
});
function choose(i) {
  Object.assign(s, baseline(i), { seed: s.seed });
  render();
}
$("#settings").onclick = () => navigate(5);
document.oninput = ({ target: t }) => {
  if (t.id === "qualificationEditor") {
    cancel();
    const q = qualificationState();
    q.draft = t.value;
    document.querySelector("[data-act=qualCancel]").disabled = true;
    $("#qualificationOutput").textContent =
      "Edited. Check this exact draft before saving a review.";
    const check = qualificationCheckedRun(q);
    $("#qualificationReviewState").textContent =
      check < 0
        ? "Pass all eight held-out checks on this draft before saving a review."
        : "Eight held-out cases passed for revision " + (check + 1) + ".";
    document.querySelector("[data-act=qualSaveReview]").disabled =
      check < 0 || !q.diagnosis;
    $("#qualification-receipt").outerHTML = qualificationReceipt(q);
    save();
    return;
  }
  if (t.id === "qualificationReview") return;
  if (t.id === "engineeringEditor") {
    cancel();
    engineeringState().drafts[currentEngineeringTask().id] = t.value;
    $("#engineeringOutput").textContent =
      "Edited · Check this exact draft again.";
    document.querySelector("[data-act=engCancel]").disabled = true;
    $("#engReviewFeedback").textContent = "";
    updateEngineeringReview();
    save();
    return;
  }
  if (t.id === "engReview") return;
  if (t.tagName === "TEXTAREA") {
    cancel();
    $("#output").textContent = "Edited · Run to check this version.";
    s.drafts[exercise().key] = t.value;
    save();
  }
  if (t.id === "slider") {
    s.value = +t.value;
    $("#value").value = s.value;
    if (s.k >= 10 && s.page === 1) {
      $("#sensorSummary").textContent =
        sensors[s.i][0] + " · " + s.value + " " + sensors[s.i][2];
      stop();
      pos = -1;
      frame();
      $("#feedback").textContent = "";
      save();
    } else update();
  }
};
document.onchange = async ({ target: t }) => {
  switch (t.id) {
    case "sensor":
      choose(+t.value);
      $("#sensor").focus();
      break;
    case "evalKind":
      s.evalKind = t.value;
      render();
      $("#evalKind").focus({ preventScroll: true });
      break;
    case "evalQuiet":
    case "omitCall":
    case "printOnly":
      s[t.id] = t.checked;
      render();
      $("#" + t.id).focus();
      break;
    case "qualificationPoint":
    case "qualificationBand":
    case "qualificationMethod": {
      const q = qualificationState();
      if (t.id === "qualificationPoint") q.point = Number(t.value);
      if (t.id === "qualificationBand" && !q.lock) q.band = Number(t.value);
      if (t.id === "qualificationMethod" && !q.lock) q.method = Number(t.value);
      render();
      $("#" + t.id).focus({ preventScroll: true });
      break;
    }
    case "engineeringTask":
      engineeringState().selected = t.value;
      render();
      $("#engineeringTask").focus({ preventScroll: true });
      break;
    case "changePoint":
      stopMonitor();
      selectMonitorPoint(
        Number(t.value),
        "Selected t" + (Number(t.value) + 1) + ".",
      );
      break;
    case "changeSeed":
      if (!t.value || !t.validity.valid) {
        t.value = s.changeSeed ?? 13;
        return;
      }
      s.changeSeed = Number(t.value);
      render();
      $("#changeSeed").focus({ preventScroll: true });
      break;
    case "changeScenario":
      s.changeScenario = Number(t.value);
      s.changePoint = 8;
      render();
      $("#changeScenario").focus({ preventScroll: true });
      break;
    case "changeSpeed":
      s.changeSpeed = Number(t.value);
      if (monitorTimer) playMonitor();
      save();
      break;
    case "changeWidth":
    case "changeCutoff":
    case "aePoint":
    case "aeRow":
    case "aeCheckpoint":
    case "aeCutoff":
    case "isoPoint":
    case "isoTree":
    case "isoSeed":
    case "isoTail":
    case "isoRow":
    case "clusterScale":
    case "clusterRadius":
    case "clusterPoint":
    case "clusterOther":
    case "clusterProbe":
    case "clusterMin":
    case "learnProfile":
    case "learnRow":
    case "learnPast":
    case "learnPercent":
    case "evalLimit":
    case "evalRow":
    case "telemetry":
    case "tick":
    case "pattern":
    case "ddof":
    case "cutoff":
    case "profile":
    case "width":
    case "pick":
    case "series":
      s[t.id] = +t.value;
      if (t.id === "series") s.pick = 0;
      render();
      $("#" + t.id).focus({ preventScroll: true });
      break;
    case "lesson":
      s.k = +t.value;
      if (s.k === 7 && s.series === 2) s.series = 0;
      outside = false;
      navigate(1);
      break;
    case "outside":
      outside = t.checked;
      update();
      break;
    case "speed":
      s.speed = +t.value;
      if (timer) {
        stop();
        timer = setInterval(advance, 1600 / s.speed);
      }
      save();
      break;
    case "seed":
    case "limit":
    case "value":
    case "op":
      if (t.id !== "op" && (!t.validity.valid || !t.value)) {
        t.value = s[t.id];
        return;
      }
      s[t.id] = t.id === "op" ? t.value : +t.value;
      if (t.id === "seed") save();
      else if (s.page === 1 && s.k >= 6) {
        render();
        $("#" + t.id).focus({ preventScroll: true });
      } else {
        $("#slider").value = s.value;
        update();
      }
      break;
    case "file":
      try {
        const file = t.files[0];
        if (file.size > 5000000) throw Error();
        const data = JSON.parse(await file.text());
        if (!valid(data)) throw Error();
        if (confirm("Replace local progress and drafts?")) {
          s = data;
          task = data.task;
          outside = false;
          navigate(s.page);
        }
      } catch {
        $("#message").textContent =
          "Invalid or oversized version 1 file. Progress unchanged.";
      }
  }
};
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
