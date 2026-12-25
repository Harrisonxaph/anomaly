import { loadMicroPython } from "./runtime/micropython.mjs";
import { engineeringById, HIDDEN_TOTAL } from "./engineering.js";
import { engineeringCases, qualificationCases } from "./engineering-cases.js";
import { validateEngineeringSource } from "./engineering-language.js";

import { bands, qualificationTask, finalCase } from "./qualification.js";

function literal(data) {
  return JSON.stringify(data).replace(
    /\b(null|true|false)\b/g,
    (key) => ({ null: "None", true: "True", false: "False" })[key],
  );
}

function resultType(task, value) {
  if (value === null) return "student_result is None";
  if (task.contract === "integer") return "type(student_result) is int";
  if (task.contract === "nullable flag") return "type(student_result) is bool";
  return "type(student_result) is list and all(type(item) is int for item in student_result)";
}

async function checkCase(task, source, args, expected, visible) {
  const output = [];
  const py = await loadMicroPython({
    heapsize: 131072,
    stdout: (line) => {
      if (visible && output.length < 4) output.push(line.slice(0, 80));
    },
  });
  py.runPython(source);
  py.runPython(
    "student_arguments = " +
      literal(args) +
      "\nstudent_original = " +
      literal(args),
  );
  py.runPython("student_result = " + task.name + "(*student_arguments)");
  py.runPython(
    "type_ok = " +
      resultType(task, expected) +
      "\nvalue_ok = student_result == " +
      literal(expected) +
      "\ninputs_ok = student_arguments == student_original",
  );
  const type = py.globals.get("type_ok");
  const same = py.globals.get("value_ok");
  const inputs = py.globals.get("inputs_ok");
  let actual = "";
  if (visible) {
    py.runPython("student_display = repr(student_result)[:120]");
    actual = py.globals.get("student_display");
  }
  return {
    ok: type && same && inputs,
    actual,
    output,
    category: !type
      ? "Return type or missing decision"
      : !inputs
        ? "Input lists changed"
        : "Different decision",
  };
}

onmessage = async ({ data: { id, source, mode, band } }) => {
  const qualifying = id === "qualification";
  const task = qualifying ? qualificationTask : engineeringById[id];
  if (
    (!qualifying && !Object.hasOwn(engineeringById, id)) ||
    (qualifying &&
      mode === "check" &&
      (!Number.isInteger(band) || !Object.hasOwn(bands, band))) ||
    !["example", "check"].includes(mode)
  )
    return;
  try {
    validateEngineeringSource(source, task);
  } catch (error) {
    postMessage({ passed: 0, feedback: error.message });
    return;
  }
  const visible = mode === "example";
  const cases = visible
    ? [[task.example, task.expected, "public example"]]
    : qualifying
      ? [...qualificationCases, finalCase(band)]
      : engineeringCases[id];
  let passed = 0;
  let first = "";
  for (const [args, expected, category] of cases) {
    try {
      const result = await checkCase(task, source, args, expected, visible);
      if (result.ok) passed++;
      if (visible) {
        postMessage({
          passed,
          feedback:
            "Returned " +
            result.actual +
            (result.ok
              ? ". Example passed."
              : ". Expected " +
                literal(expected) +
                ". " +
                result.category +
                ".") +
            (result.output.length
              ? " Printed: " + result.output.join(" · ") + "."
              : ""),
        });
        return;
      }
      if (!result.ok && !first)
        first = result.category + " · " + category + ".";
    } catch (error) {
      if (visible) {
        postMessage({ passed: 0, feedback: String(error).slice(0, 440) });
        return;
      }
      // No source-specific runtime output could reveal hidden inputs.
      if (!first)
        first =
          "Python stopped on a case about " +
          category +
          ". Run the public example for runtime details.";
    }
  }
  postMessage({
    passed,
    feedback:
      "Hidden cases: " +
      passed +
      "/" +
      HIDDEN_TOTAL +
      " passed. " +
      (first
        ? "First difference: " + first
        : "Return values, types and unchanged inputs matched."),
  });
};
