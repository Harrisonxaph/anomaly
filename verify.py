"""Run only trusted lesson templates under CPython. No learner code."""

import contextlib
import io
import json
import subprocess
import sys

cases = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            """
import {trace, historyFor, ops, baseline} from './model.js'
import assert from 'node:assert/strict'
import {monitoringTrace} from './monitoring.js'
import {functionTrace} from './functions.js'
const samples=[]
for(let i=0;i<8;i++){
 for(const op of Object.keys(ops))
 for(const offset of [-1,0,1])
 for(const k of [10,11,12,13])
 for(const flag of k===10||k===12?[false,true]:[false]){
   const s=baseline(i)
   samples.push(functionTrace(k,{...s,value:s.limit+offset,op,omitCall:flag,printOnly:flag}))
 }
 for(const series of [0,1,2,3])
 for(const op of Object.keys(ops))
 for(const k of [6,7,8,9]){
   if(k===7&&series===2)continue
   for(const pick of k===7&&series!==1?[0,1,2,3,4]:[0])
     samples.push(monitoringTrace(k,{...baseline(i),op,series,pick}))
 }
 assert.deepEqual(historyFor(i,13),historyFor(i,13))
 assert.notDeepEqual(historyFor(i,13),historyFor(i,14))
 for(const op of Object.keys(ops))
 for(const value of [0,79,80,81,95,120])
 for(let k=0;k<6;k++)
 for(const outside of k===4?[false,true]:[false])
   samples.push(trace(k,{...baseline(i),value,limit:80,op},outside))
}
console.log(JSON.stringify(samples))
""",
        ]
    )
)


def check_calls(case):
    """Expand each module call into entry, body and caller resumption."""
    events = []
    output = io.StringIO()
    env = {}

    def normal(value):
        if callable(value):
            return "function"
        if value is None or type(value) is bool:
            return str(value)
        return value

    def capture(frame, event, arg):
        if frame.f_code.co_filename != "<detector>":
            return capture
        state = {k: normal(v) for k, v in env.items() if k != "__builtins__"}
        if frame.f_code.co_name == "<module>":
            if events and event in ("line", "return"):
                events[-1].update(vars=state, output=output.getvalue().rstrip())
            if event == "line":
                events.append(dict(line=frame.f_lineno))
        elif event == "call":
            state.update(frame.f_locals)
            events[-1].update(vars=state, output=output.getvalue().rstrip())
        elif event == "return":
            state.update(frame.f_locals)
            events.append(
                dict(
                    line=frame.f_lineno,
                    vars=state,
                    returned=normal(arg),
                    output=output.getvalue().rstrip(),
                )
            )
            events.append(dict(line=frame.f_back.f_lineno))
        return capture

    source = "\n".join(case["lines"])
    with contextlib.redirect_stdout(output):
        sys.settrace(capture)
        try:
            exec(compile(source, "<detector>", "exec"), env)
        finally:
            sys.settrace(None)
    for observed, expected in zip(events, case["steps"], strict=True):
        assert all(expected[key] == v for key, v in observed.items()), (
            source,
            observed,
            expected,
        )
        if expected["condition"]:
            expr, result = expected["condition"].split(" → ")
            assert str(eval(expr)) == result


for case in cases:
    if case["lines"][0].startswith("def "):
        check_calls(case)
        continue
    source = "\n".join(case["lines"])
    env = {}
    reached = []
    output = io.StringIO()

    def observe(frame, event, arg):
        if frame.f_code.co_filename == "<lesson>" and event in ("line", "return"):
            reached.append(
                (
                    frame.f_lineno,
                    {k: v for k, v in env.items() if k != "__builtins__"},
                    output.getvalue().rstrip(),
                )
            )
        return observe

    with contextlib.redirect_stdout(output):
        sys.settrace(observe)
        try:
            exec(compile(source, "<lesson>", "exec"), env)
        finally:
            sys.settrace(None)
    steps = case["steps"]
    assert [t[0] for t in reached[:-1]] == [s["line"] for s in steps], source
    for step, (_, variables, printed) in zip(steps, reached[1:], strict=True):
        assert step["output"] == printed, source
        assert step["vars"] == {
            k: str(v) if type(v) is bool else v for k, v in variables.items()
        }, source
        if step["condition"]:
            expr, result = step["condition"].split(" → ")
            assert str(eval(expr)) == result
print(len(cases), "reference traces match CPython")
