"""Train a small deterministic CPU autoencoder and verify a scalar replay."""

import json
import math
import subprocess
import sys
from pathlib import Path

import torch

SOURCE = """
import {history,validation,finalReadings,checkpoints,cutoffs,transform} from './reconstruction.js';
console.log(JSON.stringify({history,validation,final:finalReadings,checkpoints,cutoffs,
  scaled:history.map(transform)}));
"""
SEED = 13
RATE = 0.2


def tensor(rows):
    return torch.tensor(rows, dtype=torch.float64)


def statistics(model, inputs):
    with torch.no_grad():
        code = model[0](inputs)
        decoded = model[1](code)
        errors = (inputs - decoded).square()
    return [
        dict(
            input=row.tolist(),
            code=latent.item(),
            decoded=output.tolist(),
            errors=error.tolist(),
            mse=error.mean().item(),
        )
        for row, latent, output, error in zip(inputs, code, decoded, errors, strict=True)
    ]


def collect():
    torch.manual_seed(SEED)
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    fixtures = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", SOURCE], text=True))
    history = tensor(fixtures["history"])
    low = history.min(dim=0).values
    span = history.max(dim=0).values - low
    training = (history - low) / span
    assert training.tolist() == fixtures["scaled"]
    model = torch.nn.Sequential(
        torch.nn.Linear(2, 1, bias=False, dtype=torch.float64),
        torch.nn.Linear(1, 2, bias=False, dtype=torch.float64),
    )
    assert sum(p.numel() for p in model.parameters()) == 4
    optimizer = torch.optim.SGD(model.parameters(), lr=RATE)
    loss_fn = torch.nn.MSELoss()
    record = {"version": str(torch.__version__), "seed": SEED, "rate": RATE, "checkpoints": []}
    last = fixtures["checkpoints"][-1]
    for epoch in range(last + 1):
        optimizer.zero_grad()
        loss = loss_fn(model(training), training)
        loss.backward()
        if epoch in fixtures["checkpoints"]:
            record["checkpoints"].append(dict(
                epoch=epoch,
                loss=loss.item(),
                encode=model[0].weight.detach()[0].tolist(),
                decode=model[1].weight.detach()[:, 0].tolist(),
                gradient=model[0].weight.grad[0, 0].item(),
            ))
        if epoch < last:
            optimizer.step()
    for period in ("validation", "final"):
        inputs = (tensor(fixtures[period]) - low) / span
        record[period] = statistics(model, inputs)
    return record, fixtures


def verify(record, fixtures):
    source = """
import {rebuild,transform,reconstructionReport} from './reconstruction.js';
const [record,fixtures] = JSON.parse(process.argv[1]);
console.log(JSON.stringify({
  losses: record.checkpoints.map(model => fixtures.history.map(row =>
    rebuild(transform(row), model).mse).reduce((a,b)=>a+b,0)/fixtures.history.length),
  predictions: ["validation","final"].map(period=>fixtures[period].map(row=>
    rebuild(transform(row), record.checkpoints.at(-1)))),
  reports: fixtures.cutoffs.map(cutoff => ["validation","final"].map(period=>
    reconstructionReport(period,record,cutoff,true)))
}));
"""
    result = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", source, json.dumps([record, fixtures])], text=True
    ))
    for loss, checkpoint in zip(result["losses"], record["checkpoints"], strict=True):
        assert math.isclose(loss, checkpoint["loss"], abs_tol=1e-14)
    for period, predictions in zip(("validation", "final"), result["predictions"], strict=True):
        for observed, measured in zip(predictions, record[period], strict=True):
            for key, expected in measured.items():
                if isinstance(expected, list):
                    assert all(math.isclose(a,b,abs_tol=1e-14) for a,b in zip(observed[key],expected,strict=True))
                else:
                    assert math.isclose(observed[key],expected,abs_tol=1e-14)
    for cutoff, reports in zip(fixtures["cutoffs"], result["reports"], strict=True):
        for i, (period, report) in enumerate(zip(("validation", "final"), reports, strict=True)):
            truths = ({11, 13}, {17, 18, 19})[i]
            for detector in ("model", "rule"):
                counts = dict.fromkeys(("tp", "fp", "tn", "fn"), 0)
                for row, measured in zip(report["rows"], record[period], strict=True):
                    fault = row["time"] in truths
                    warning = measured["mse"] > cutoff if detector == "model" else row["heat"] > 78
                    assert warning == row[detector] and fault == row["fault"]
                    label = ("tp" if fault else "fp") if warning else ("fn" if fault else "tn")
                    counts[label] += 1
                assert counts == report[detector]
    assert not result["reports"][1][0]["rows"][4]["model"]
    assert result["reports"][1][0]["rows"][4]["rule"]
    initial, first = record["checkpoints"][:2]
    assert math.isclose(
        initial["encode"][0] - record["rate"] * initial["gradient"],
        first["encode"][0], abs_tol=1e-14,
    )
    assert record["checkpoints"][-1]["loss"] < initial["loss"]


if __name__ == "__main__":
    path = Path(__file__).with_name("torch-records.js")
    record, fixtures = collect()
    verify(record, fixtures)
    expected = (
        "// Generated by record_autoencoder.py with PyTorch.\n"
        "export const torchRecord = " + json.dumps(record, indent=2) + ";\n"
    )
    if "--write" in sys.argv:
        path.write_text(expected)
    assert path.read_text() == expected, "Recorded PyTorch output differs"
    print("5 measured loss checkpoints, 12 reconstructions and 6 paired reports verified")
