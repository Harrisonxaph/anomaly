"""Cross-check the capstone detector phases and the independent Python contract."""

import json
import math
import subprocess

SOURCE = """
import {bands,fitRows,fitRanges,predictions,assessment,incidentCounts,finalCase,diagnose,
 qualificationTask,validQualification,completed} from './qualification.js';
import {qualificationCases} from './engineering-cases.js';
import {validateEngineeringSource} from './engineering-language.js';
import assert from 'node:assert/strict';
validateEngineeringSource(process.argv[1],qualificationTask);
const initial={stage:0, point:1, inspections:[], inspect:false, band:1, method:0,
  validation:false, lock:null, final:false, diagnosis:null, draft:"", runs:[], review:null};
assert.ok(validQualification(initial,1600,480));
assert.ok(!validQualification({...initial,final:true},1600,480));
assert.ok(!validQualification({...initial,review:{run:4,note:"test"}},1600,480));
assert.ok(!completed(initial));
const checked={...initial,inspections:[1,14],inspect:true,validation:true,
  lock:{band:1,method:0},final:true,diagnosis:{miss:20,unknown:22},
  draft:process.argv[1],runs:[{mode:"check",band:1,source:process.argv[1],passed:8,feedback:"Passed"}],
  review:{run:0,note:"Investigate the failure with a separate inspection."}};
assert.ok(validQualification(checked,1600,480));
assert.ok(!validQualification({...checked,diagnosis:{miss:19,unknown:22}},1600,480));
assert.ok(completed(checked));
assert.ok(!completed({...checked,draft:"Edited"}));
const measured = bands.map((band,i)=>({
  band,
  windows: ["validation","final"].map(period=>{
    const forecast=predictions(period,i);
    assert.ok(forecast.every(row=>!("fault" in row)));
    const reviewed=assessment(period,i);
    return {forecast,reviewed,counts:[0,1].map(m=>incidentCounts(reviewed,m))};
  }),
  final: finalCase(i),
  diagnoses:[0,1].map(m=>diagnose({band:i,method:m},20,22)),
}));
console.log(JSON.stringify({fitRows,fitRanges,measured,qualificationTask,qualificationCases}));
"""

SOLUTION = """def station_flags(samples, heat_limit, vibration_limit):
    unscored = 0
    warnings = 0
    quiet = 0
    for pair in samples:
        heat = pair[0]
        vibration = pair[1]
        if heat is None or vibration is None:
            unscored += 1
        elif heat < 0 or heat > 120 or vibration < 0 or vibration > 12:
            unscored += 1
        elif heat > heat_limit or vibration > vibration_limit:
            warnings += 1
        else:
            quiet += 1
    return [unscored, warnings, quiet]"""


def quality(heat, vibration):
    if heat is None or vibration is None:
        return "Missing"
    return "Ready" if 0 <= heat <= 120 and 0 <= vibration <= 12 else "Rejected"


def features(row, ranges):
    return tuple(
        (row[key] - ranges[key][0]) / (ranges[key][1] - ranges[key][0])
        for key in ("heat", "vibration")
    )


def evaluate():
    data = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", SOURCE, SOLUTION], text=True
    ))
    fit = data["fitRows"]
    assert [row["t"] for row in fit] == list(range(1,9))
    assert all(quality(row["heat"],row["vibration"]) == "Ready" for row in fit)
    ranges = {key: [min(r[key] for r in fit),max(r[key] for r in fit)]
              for key in ("heat","vibration")}
    assert ranges == data["fitRanges"]
    training = [features(row,ranges) for row in fit]
    labels = {11,13,18,20,22,23}
    for setup in data["measured"]:
        assert all(setup["diagnoses"])
        band = setup["band"]
        for idx, window in enumerate(setup["windows"]):
            start = 9 + idx * 8
            assert [row["t"] for row in window["forecast"]] == list(range(start,start+8))
            counts = [dict.fromkeys(("tp","fp","tn","fn","scored","unscored","unscoredFaults"),0)
                      for _ in range(2)]
            for predicted, revealed in zip(window["forecast"],window["reviewed"],strict=True):
                assert "fault" not in predicted
                assert {k:v for k,v in revealed.items() if k!="fault"} == predicted
                fault = revealed["t"] in labels
                assert revealed["fault"] == fault
                heat, vibration = predicted["heat"],predicted["vibration"]
                status = quality(heat,vibration)
                assert predicted["quality"] == status
                if status != "Ready":
                    decisions = [None,None]
                    assert predicted["distance"] is None
                else:
                    distance = min(math.dist(features(predicted,ranges),row) for row in training)
                    decisions = [heat>band["heat"] or vibration>band["vibration"],
                                 distance>band["distance"]]
                    assert math.isclose(predicted["distance"],distance,abs_tol=1e-14)
                assert predicted["decisions"] == decisions
                for expected,c in zip(decisions,counts,strict=True):
                    if expected is None:
                        c["unscored"] += 1
                        c["unscoredFaults"] += fault
                    else:
                        c["scored"] += 1
                        key = ("tp" if fault else "fp") if expected else ("fn" if fault else "tn")
                        c[key] += 1
            assert window["counts"] == counts
    namespace = {}
    exec(SOLUTION,namespace)
    task = data["qualificationTask"]
    cases = [*data["qualificationCases"],[task["example"],task["expected"],"public"],
             *(s["final"] for s in data["measured"])]
    assert not any(args==task["example"] for args,_,_ in data["qualificationCases"])
    assert len(data["qualificationCases"]) == 7
    for args,expected,category in cases:
        before = json.dumps(args)
        result = namespace["station_flags"](*args)
        assert type(result) is list and all(type(x) is int for x in result)
        assert result == expected, (category,result,expected)
        assert json.dumps(args) == before
    print("Validated 96 detector decisions, frozen qualification state and 11 CPython program cases.")


if __name__ == "__main__":
    evaluate()
