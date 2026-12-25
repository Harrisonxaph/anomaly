"""Verify chronological baseline decisions and coverage with plain Python."""

import json
import subprocess
from fractions import Fraction

SOURCE = """
import {scan,comparison,monitorWidths,monitorCutoffs,scenarios} from './monitoring-change.js';
const fixtures = [];
for(const scenario of scenarios.keys())
for(const seed of [0,13,9999])
for(const width of monitorWidths)
for(const cutoff of monitorCutoffs) {
 const settings={scenario,seed,width,cutoff};
 fixtures.push({settings,rows:scan(settings),validation:comparison(settings,"validation",true),
   final:comparison(settings,"final",true)});
}
console.log(JSON.stringify(fixtures));
"""

fixtures = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", SOURCE], text=True))
for fixture in fixtures:
    settings = fixture["settings"]
    rows = fixture["rows"]
    assert [row["t"] for row in rows] == list(range(1, 25))
    original = Fraction(sum(row["value"] for row in rows[:8]), 8)
    readings = [r["value"] if r["quality"] == "Valid" else None for r in rows]
    for index, row in enumerate(rows):
        start = max(0, index - settings["width"])
        previous = rows[start:index]
        slots = readings[start:index]
        past = []
        for value in slots:
            if value is not None:
                past.append(value)
        valid = [r for r in previous if r["quality"] == "Valid"]
        rolling = Fraction(sum(past), len(past)) if past else None
        assert row["slots"] == [{k: r[k] for k in ("t", "value", "quality", "event")} for r in previous]
        assert [r["t"] for r in row["rollingHistory"]] == [r["t"] for r in valid]
        assert row["rolling"] == (float(rolling) if rolling is not None else None)
        for name, baseline in (("fixed", original), ("rolling", rolling)):
            assert row[name] == (float(baseline) if baseline is not None else None)
            got = row[name+"Warning"]
            ready = index >= 8 and row["quality"] == "Valid" and baseline is not None
            expected = abs(row["value"] - baseline) > settings["cutoff"] if ready else None
            assert got == expected
            assert "fault" not in row
    for period, start in (("validation", 8), ("final", 16)):
        report = fixture[period]
        assert [row["t"] for row in report["rows"]] == list(range(start + 1, start + 9))
        for name in ("fixed", "rolling"):
            counts = dict.fromkeys(("tp","fp","tn","fn","scored","unscored","unscoredFaults"),0)
            for row in report["rows"]:
                fault = (
                    (settings["scenario"] == 3 and row["t"] >= 14)
                    or (settings["scenario"] == 4 and row["t"] in (12,19))
                    or (settings["scenario"] == 8 and row["t"] >= 17 and row["value"] <= 71)
                )
                assert row["fault"] == fault
                flag = row[name+"Warning"]
                if flag is None:
                    counts["unscored"] += 1
                    counts["unscoredFaults"] += fault
                else:
                    counts["scored"] += 1
                    key = ("tp" if fault else "fp") if flag else ("fn" if fault else "tn")
                    counts[key] += 1
            assert report[name] == counts

print(len(fixtures), "settings checked with exact rational arithmetic,",len(fixtures)*24,"chronological observations")
