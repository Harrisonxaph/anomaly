"""Check the authored M13 contracts and bounded practice language."""

import json
import subprocess

SOURCE = """
import {engineeringTasks} from './engineering.js';
import {engineeringCases} from './engineering-cases.js';
import {validateEngineeringSource} from './engineering-language.js';
import assert from 'node:assert/strict';
const solutions = JSON.parse(process.argv[1]);
const alternate = process.argv[2];
for (const t of engineeringTasks) {
  validateEngineeringSource(solutions[t.id],t);
  if(t.starter) validateEngineeringSource(t.starter,t);
  assert.throws(()=>validateEngineeringSource(solutions[t.id] + "\\nassert True",t));
  assert.throws(()=>validateEngineeringSource("import math\\n"+solutions[t.id],t));
  assert.throws(()=>validateEngineeringSource("def "+t.name+"("+t.params.join(", ")+"):\\n    while True:\\n        pass",t));
  assert.throws(()=>validateEngineeringSource("def "+t.name+"("+t.params.join(", ")+"):\\n    return "+t.name+"("+t.params.join(", ")+")",t));
  assert.throws(()=>validateEngineeringSource("def "+t.name+"("+t.params.join(", ")+"):\\n    return "+t.params[0]+".append(1)",t));
}
validateEngineeringSource(alternate,engineeringTasks.find(t=>t.id==="evaluation"));
console.log(JSON.stringify(engineeringTasks.map(t=>({t,cases:engineeringCases[t.id]}))));
"""

solutions = {
    "boundary": """def count_warnings(readings, limit):
    count = 0
    for value in readings:
        if value is not None and value > limit:
            count += 1
    return count""",
    "baseline": """def rolling_warning(past, current, cutoff):
    total = 0
    count = 0
    for value in past:
        if value is not None:
            total += value
            count += 1
    if current is None or count == 0:
        return None
    return abs(current - total / count) > cutoff""",
    "evaluation": """def count_outcomes(warnings, faults):
    tp = 0
    fp = 0
    tn = 0
    fn = 0
    for warning, fault in zip(warnings, faults):
        if warning is not None:
            if warning and fault:
                tp += 1
            elif warning:
                fp += 1
            elif fault:
                fn += 1
            else:
                tn += 1
    return [tp, fp, tn, fn]""",
    "transfer": """def coolant_alert(past, current, margin):
    total = 0
    count = 0
    for value in past:
        if value is not None:
            total += value
            count += 1
    if current is None or count == 0:
        return None
    return total / count - current > margin""",
}

alternate = solutions["evaluation"].replace(
    "for warning, fault in zip(warnings, faults):",
    "for index in range(len(warnings)):\n        warning = warnings[index]\n        fault = faults[index]",
)
fixtures = json.loads(subprocess.check_output(
    ["node","--input-type=module","-e",SOURCE,json.dumps(solutions),alternate],
    text=True,
))
for fixture in fixtures:
    task = fixture["t"]
    hidden = fixture["cases"]
    assert len(hidden) == 8
    assert not any(args == task["example"] for args, _, _ in hidden)
    env = {}
    exec(solutions[task["id"]], env)
    for args, expected, category in [*hidden, [task["example"],task["expected"],"public"]]:
        untouched = json.dumps(args)
        actual = env[task["name"]](*args)
        assert type(actual) is type(expected) and actual == expected, (task["id"], category)
        assert json.dumps(args) == untouched
        if isinstance(actual,list):
            assert all(type(v) is int for v in actual)
    if task["id"] == "evaluation":
        exec(alternate, env)
        for args, expected, _ in hidden:
            assert env[task["name"]](*args) == expected
    if task["id"] == "boundary":
        exec(task["starter"], env)
        assert env[task["name"]](*task["example"]) == int(task["prediction"])
        assert int(task["prediction"]) != task["expected"]

print("4 public and 32 unseen cases match CPython. Bounded language rejects unsupported operations.")
