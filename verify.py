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
import {historyWindow,statisticsTrace} from './statistics.js'
import {distribution,spreadTrace} from './spread.js'
import {sensorTrace,sensorRows} from './sensors.js'
import {evaluationTrace,predictions,scoreRows,tally} from './evaluation.js'
import {learningTrace,fitHistory,predictHistory,evaluateHistory} from './learning.js'
import {cluster,clusteringTrace,minimums,points,trainingRange} from './clustering.js'
import {partitionPath,isolationTrace,forestReport,tails} from './isolation.js'
import {isolationRecords} from './isolation-records.js'
import {reconstructionTrace,reconstructionReport,cutoffs,rebuild,transform,history} from './reconstruction.js'
import {torchRecord} from './torch-records.js'
import {changeTrace,scan,stream,comparison} from './monitoring-change.js'
const samples=[]
assert.deepEqual(stream(0,13).map(r=>r.value),stream(8,13).map(r=>r.value))
assert.notDeepEqual(stream(2,13),stream(2,14))
const slow=scan({scenario:3,seed:13,width:3,cutoff:6})
assert.deepEqual([slow[13].fixedWarning,slow[13].rollingWarning],[true,false])
const blank=scan({scenario:5,seed:13,width:3,cutoff:6})
assert.equal(blank[15].rolling,null)
assert.ok(scan({scenario:6,seed:13,width:3,cutoff:6})[12].rollingHistory.every(r=>r.quality==="Valid"))
const drift={scenario:8,seed:13,width:3,cutoff:6}
assert.equal(comparison(drift,"validation",true).rows[0].fault,false)
assert.equal(comparison(drift,"final",true).rows[0].fault,true)
for(const changeScenario of [0,1,2,3,4,5,6,7,8])
for(const changePoint of [8,11,13,15])
for(const changeWidth of [3,6])
for(const changeCutoff of [4,6,8])
for(let k=61;k<=66;k++)
 samples.push(changeTrace(k,{changeScenario,changePoint,changeWidth,changeCutoff}))

for(const aePoint of [0,1,2,3])
for(const k of [55,56,57,58])
 samples.push(reconstructionTrace(k,{aePoint},torchRecord))
for(const aeCheckpoint of [0,1,2,3,4]) {
 const fitted=torchRecord.checkpoints[aeCheckpoint]
 const average=history.reduce((sum,row)=>sum+rebuild(transform(row),fitted).mse,0)/history.length
 assert.ok(Math.abs(average-fitted.loss)<1e-14)
 samples.push(reconstructionTrace(59,{aeCheckpoint},torchRecord))
}
for(const [aeCutoff,cutoff] of cutoffs.entries())
for(const aeRow of [0,1,2,3,4,5]) {
 const validation=reconstructionReport("validation",torchRecord,cutoff,false)
 assert.ok(validation.rows.every(row=>!("fault" in row)))
 assert.equal(validation.rows.at(-1).time,14)
 assert.equal(reconstructionReport("final",torchRecord,cutoff,false).rows[0].time,15)
 samples.push(reconstructionTrace(60,{aeCutoff,aeRow},torchRecord))
}
const missed=reconstructionReport("validation",torchRecord,0.012,true).rows[4]
assert.deepEqual([missed.fault,missed.model,missed.rule],[true,false,true])

assert.deepEqual(partitionPath(90,0),[{cut:82,left:false,members:[90]}])
assert.equal(partitionPath(71,0).length,4)
for(const isoPoint of [0,1,2,3])
for(const isoTree of [0,1,2])
for(const k of [50,51,52,53])
 samples.push(isolationTrace(k,{isoPoint,isoTree},isolationRecords))
for(const isoSeed of [0,1])
for(const isoTail of tails)
for(const isoRow of [0,1,2,3,4,5]){
 const record=isolationRecords[isoSeed]
 assert.equal(forestReport("validation",record,isoTail,false).rows.at(-1).time,14)
 assert.equal(forestReport("final",record,isoTail,false).rows[0].time,15)
 assert.ok(forestReport("final",record,isoTail,false).rows.every(r=>!("fault" in r)))
 samples.push(isolationTrace(54,{isoSeed,isoTail,isoRow},isolationRecords))
}

const handCluster=cluster(1,0,3)
assert.deepEqual(handCluster.neighbourhoods[2],[1,2,4,5])
assert.equal(handCluster.roles[5],"Border")
assert.equal(handCluster.roles[6],"Noise")
assert.deepEqual(trainingRange(0),[60,92])
for(const clusterScale of [0,1])
for(const clusterRadius of [0,1,2])
for(const clusterMin of minimums)
for(const clusterPoint of points.keys()){
 for(const k of [47,48,49])
 samples.push(clusteringTrace(k,{clusterScale,clusterRadius,clusterMin,clusterPoint}))
}
for(const clusterPoint of points.keys())
for(const clusterOther of points.keys())
 samples.push(clusteringTrace(45,{clusterPoint,clusterOther}))
for(const clusterProbe of [0,1,2])
 samples.push(clusteringTrace(46,{clusterProbe}))

for(const learnProfile of [0,1])
for(const learnPercent of [0,25,50]) {
 const model=fitHistory(learnProfile,learnPercent)
 const earlier=predictHistory("validation",model)
 const later=predictHistory("final",model)
 assert.ok(earlier.every(row=>!("fault" in row)))
 assert.equal(earlier.at(-1).time,14)
 assert.equal(later[0].time,15)
 for(const p of [earlier,later]) assert.ok(p.every(row=>row.learned===(row.score>model.cutoff)))
 for(const learnRow of [0,1,2,3,4,5])
 for(let k=39;k<=44;k++)
 for(const learnPast of k===41?[0,1,2,3,4,5,6,7]:[0])
   samples.push(learningTrace(k,{learnProfile,learnPercent,learnRow,learnPast}))
}
const hand = fitHistory(0,25)
assert.deepEqual(hand.gaps,[2,2,1,1,1,3,4,5])
assert.equal(hand.cutoff,3)
assert.deepEqual(evaluateHistory("validation",predictHistory("validation",hand)).learned,{tp:1,fp:1,tn:3,fn:1})
assert.equal(predictHistory("validation",fitHistory(1,25)).at(-1).score,0)

assert.deepEqual(tally(scoreRows(predictions("tuning",80))),{tp:1,fp:2,tn:2,fn:1})
assert.deepEqual(tally(scoreRows(predictions("final",80))),{tp:2,fp:1,tn:1,fn:2})
assert.equal(predictions("tuning",80).at(-1).time,6)
assert.equal(predictions("final",80)[0].time,7)
assert.ok(predictions("final",80).every(row=>!("fault" in row)&&!("outcome" in row)))
for(const evalLimit of [70,80,100])
for(const evalRow of [0,1,2,3,4,5])
for(const evalKind of ["tp","fp","tn","fn"])
for(const k of [32,33,34,35,36,37,38])
for(const evalQuiet of k===38?[false,true]:[false])
 samples.push(evaluationTrace(k,{evalLimit,evalRow,evalKind,evalQuiet}))

for(const telemetry of [0,1,2]) {
 const rows = sensorRows(telemetry)
 for(const [tick,row] of rows.entries()) {
   assert.deepEqual(Object.keys(row), ['tick','temperature','charge'])
   if(telemetry>0 && tick===0) assert.equal(row.charge,null)
   if(telemetry===2 && tick===1) assert.equal(row.charge,0)
   for(let k=26;k<32;k++) samples.push(sensorTrace(k,{telemetry,tick}))
 }
}
const table=['','','71.0','73.0','75.0','77.0','79.0']
for(const [point,expected] of table.entries()){
 const state={...baseline(),point,width:2}
 assert.equal(statisticsTrace(18,state).steps.at(-1).output,expected)
}

for(let i=0;i<8;i++){
 for(const pattern of [0,1,2,3,4])
 for(const k of [20,21,22,23,24,25])
 for(const ddof of k>=22?[0,1]:[0])
 for(const cutoff of k===25?[1,2,3]:[2]){
   for(const offset of [-4,-3,0,3,4]){
     const initial={i,pattern,ddof,k,cutoff,value:0}
     const ref=distribution(initial)
     const state={...initial,value:(ref.mean??72)+offset}
     const d=distribution(state)
     assert.deepEqual([d.mean,d.variance,d.sd],[ref.mean,ref.variance,ref.sd])
     const test=spreadTrace(k,state)
     if(k===25)assert.equal(test.steps.at(-1).output,d.sd>0?(Math.abs(offset/d.sd)>=cutoff?'True':'False'):'')
     samples.push(test)
   }
 }
 for(const profile of [0,1,2])
 for(const point of [0,1,2,3,4,5,6])
 for(const k of [14,15,16,17,18,19])
 for(const width of k>=18?[2,3,4]:[2]){
   const state={...baseline(i),point,profile,width}
   const {past,recent}=historyWindow(state)
   assert.equal(past.length,point)
   assert.deepEqual(recent,past.slice(-width))
   if(point===6)assert.deepEqual(historyWindow({...state,value:0}).recent,recent)
   samples.push(statisticsTrace(k,state))
 }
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
            assert str(eval(expr, env)) == result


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
        assert step["output"] == printed, (source, step["output"], printed)
        if "floats" in step:
            assert step["floats"] == [
                key for key, value in variables.items() if type(value) is float
            ]
        assert step["vars"] == {
            k: str(v) if type(v) is bool else v for k, v in variables.items()
        }, source
        if step["condition"]:
            expr, result = step["condition"].split(" → ")
            assert str(eval(expr, {}, variables)) == result
print(len(cases), "reference traces match CPython")
