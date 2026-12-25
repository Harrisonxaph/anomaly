import { SOURCE_LIMIT } from "./engineering.js";

const identifier = /^[a-z][a-z0-9_]{0,23}$/;
const helpers = new Set(["abs", "len", "sum"]);
const words = new Set(["True", "False", "None", "is", "not", "and", "or"]);
const reserved = new Set([
  "def",
  "for",
  "in",
  "if",
  "elif",
  "else",
  "return",
  "print",
  "zip",
  "range",
  "pass",
  "class",
  "lambda",
  "import",
  "from",
  "while",
  "with",
  "try",
  "except",
  "raise",
  "assert",
  "break",
  "continue",
  "yield",
  "del",
  "global",
  "nonlocal",
  "async",
  "await",
  "match",
  "case",
]);
const nameAllowed = (name) =>
  identifier.test(name) &&
  !reserved.has(name) &&
  !helpers.has(name) &&
  !words.has(name);

function validateExpression(expression, names, problem) {
  const tokenizer =
    /\s+|[A-Za-z][A-Za-z0-9_]*|[0-9]{1,3}(?:\.[0-9]{1,3})?|==|!=|>=|<=|[()[\],+\-/< >]/gy;
  let end = 0;
  let token;
  const tokens = [];
  while ((token = tokenizer.exec(expression)) !== null) {
    end = tokenizer.lastIndex;
    if (token[0].trim()) tokens.push(token[0]);
  }
  if (!tokens.length || end !== expression.length)
    problem(
      "Use numbers, local names, arithmetic, comparisons, indexing and lists.",
    );
  for (const [i, value] of tokens.entries()) {
    if (
      /^[A-Za-z]/.test(value) &&
      !words.has(value) &&
      !names.has(value) &&
      !helpers.has(value)
    )
      problem(
        "Check the spelling of the local name " +
          value +
          ". Only task inputs and names assigned in this function are available.",
      );
    // Calling any expression other than a direct named helper is outside
    // this course subset, including calling the learner's own function.
    if (
      value === "(" &&
      i &&
      ![
        "(",
        "[",
        ",",
        "+",
        "-",
        "/",
        "<",
        ">",
        "<=",
        ">=",
        "==",
        "!=",
        "not",
        "and",
        "or",
        "is",
      ].includes(tokens[i - 1]) &&
      !helpers.has(tokens[i - 1])
    )
      problem(
        "Use only the supplied helpers abs(), len() and sum() inside expressions.",
      );
    if (helpers.has(value) && tokens[i + 1] !== "(")
      problem("Use helpers as calls, such as len(readings).");
  }
}

export function validateEngineeringSource(source, task) {
  const lines = source.split("\n");
  if (source.length > SOURCE_LIMIT || lines.length > 36)
    throw Error("Use at most 36 lines and " + SOURCE_LIMIT + " characters.");
  if (!/^[\x20-\x7e\n]*$/.test(source))
    throw Error(
      "Use ordinary spaces and ASCII characters. Use Insert four spaces to indent. Tab moves focus.",
    );
  const statements = lines
    .map((text, i) => ({ text: text.split("#", 1)[0].trimEnd(), line: i + 1 }))
    .filter((row) => row.text.trim());
  const first = statements.shift();
  const signature = task.name + "(" + task.params.join(",") + "):";
  if (
    !first ||
    !first.text.startsWith("def ") ||
    first.text.slice(4).replaceAll(" ", "") !== signature
  )
    throw Error(
      "Start with the required function definition: def " +
        task.name +
        "(" +
        task.params.join(", ") +
        "):",
    );
  const names = new Set(task.params);
  const mutable = (name) =>
    nameAllowed(name) && !task.params.includes(name) && name !== task.name;
  for (const { text } of statements) {
    const assign = text.trim().match(/^([a-z][a-z0-9_]{0,23}) *=(?!=)/);
    if (assign && mutable(assign[1])) names.add(assign[1]);
    const loop = text
      .trim()
      .match(/^for +([a-z][a-z0-9_]*(?: *, *[a-z][a-z0-9_]*)?) +in +/);
    if (loop)
      for (const name of loop[1].split(",").map((v) => v.trim()))
        if (mutable(name)) names.add(name);
  }
  const inputList = task.params[0];
  let loops = 0;
  for (const { text, line } of statements) {
    const body = text.trim();
    const depth = text.length - body.length;
    const problem = (msg) => {
      throw Error("Line " + line + ". " + msg);
    };
    if (![4, 8, 12, 16].includes(depth))
      problem("Indent the function body and each block using four spaces.");
    if (body === "else:" || body === "pass") continue;
    const cond = body.match(/^(?:if|elif) +(.+):$/);
    if (cond) {
      validateExpression(cond[1], names, problem);
      continue;
    }
    const loop = body.match(
      /^for +([a-z][a-z0-9_]*(?: *, *[a-z][a-z0-9_]*)?) +in +(.+):$/,
    );
    if (loop) {
      const iter = loop[2].replaceAll(" ", "");
      const targets = loop[1].split(",").map((v) => v.trim());
      const pair = task.id === "evaluation" && iter === "zip(warnings,faults)";
      if (
        ++loops > 1 ||
        !targets.every(mutable) ||
        targets.length !== (pair ? 2 : 1) ||
        (!pair &&
          iter !== inputList &&
          iter !== "range(len(" + inputList + "))")
      )
        problem(
          "Use one loop over the supplied list or its positions. The report task also accepts zip(warnings, faults).",
        );
      continue;
    }
    const returned = body.match(/^return +(.+)$/);
    const assignment = body.match(
      /^([a-z][a-z0-9_]{0,23}) *(?:\+?=)(?!=) *(.+)$/,
    );
    const printed = body.match(/^print *\((.+)\)$/);
    if (returned) validateExpression(returned[1], names, problem);
    else if (assignment && mutable(assignment[1]))
      validateExpression(assignment[2], names, problem);
    else if (printed) validateExpression(printed[1], names, problem);
    else
      problem(
        "Use a local assignment, return, the allowed loop, if, elif or else.",
      );
  }
}
