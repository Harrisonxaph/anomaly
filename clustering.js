export const points = [
  [60, 1],
  [64, 2],
  [68, 2],
  [64, 3],
  [68, 3],
  [72, 2],
  [80, 5],
  [84, 7],
  [88, 7],
  [84, 8],
  [88, 8],
  [92, 9],
];
export const probes = [
  [72, 2],
  [100, 4],
  [60, 1],
];
export const radii = [
  [1, 2, 4],
  [0.125, 0.1875, 0.25],
];
export const minimums = [2, 3, 4];
export const names = points.map((_, i) => String.fromCharCode(65 + i));

export function trainingRange(column) {
  const values = points.map((point) => point[column]);
  return [Math.min(...values), Math.max(...values)];
}

export function scale(value, low, high) {
  return high === low ? 0 : (value - low) / (high - low);
}

export function distance([ax, ay], [bx, by]) {
  return Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);
}

export function cluster(mode, step, minPoints) {
  const [xLow, xHigh] = trainingRange(0);
  const [yLow, yHigh] = trainingRange(1);
  const coords = mode
    ? points.map(([x, y]) => [scale(x, xLow, xHigh), scale(y, yLow, yHigh)])
    : points;
  const radius = radii[mode][step];
  const neighbourhoods = coords.map((a) =>
    coords.flatMap((b, i) => (distance(a, b) <= radius ? [i] : [])),
  );
  const core = neighbourhoods.map((xs) => xs.length >= minPoints);

  // Begin with all points unassigned. A later core can claim a border point.
  const labels = points.map(() => -1);
  let group = 0;
  for (let point = 0; point < coords.length; point++) {
    if (!core[point] || labels[point] !== -1) continue;
    const queue = [point];
    labels[point] = group;
    for (const member of queue) {
      for (const nearby of neighbourhoods[member]) {
        if (labels[nearby] !== -1) continue;
        labels[nearby] = group;
        if (core[nearby]) queue.push(nearby);
      }
    }
    group++;
  }
  const roles = labels.map((label, i) =>
    core[i] ? "Core" : label < 0 ? "Noise" : "Border",
  );
  return { coords, radius, neighbourhoods, core, labels, roles };
}

export const clusteringLessons = [
  [
    "Measure distance in two dimensions",
    "Combine two feature gaps into one distance",
    "A floor plan has a horizontal gap and a vertical gap. Squaring both gaps, adding them and taking the square root gives the straight-line distance. Python uses ** 2 to square and ** 0.5 to take the square root. Here the coordinates come from temperature and vibration. Raw units already affect the answer.",
    "Compare B with C and B with D. In the raw table, one step changes temperature by 4 °C or vibration by 1 mm/s.",
    "The pair contributes two gaps. Euclidean distance combines their squared sizes.",
  ],
  [
    "Scale from historical ranges",
    "Convert one feature into a comparable coordinate",
    "Imagine two gauges with different scales. Use the historical minimum as zero and the historical maximum as one. Subtract the minimum, then divide by the historical range. Apply those same anchors to any later reading. A new reading can land outside the interval.",
    "Select the later temperature of 100 °C. The historical maximum stays at 92 °C. Predict the new coordinate.",
    "Learn scaling parameters on historical rows. A constant historical feature has no range to divide by. This lab maps it to zero.",
  ],
  [
    "Find a neighbourhood",
    "Include a point when its distance is within a radius",
    "Draw a circle around a point. A neighbour can sit inside it or on its edge. The radius is called eps in DBSCAN. Python uses <=, so an exact tie is included. The centre counts as one point in its own neighbourhood.",
    "Choose scaled features, radius 0.125, and B and C. Compare the distance with the radius before stepping.",
    "A radius defines the distance test. Its meaning changes when feature coordinates change.",
  ],
  [
    "Find a core point",
    "Compare a neighbourhood count with the minimum",
    "A meeting needs a minimum headcount. A point is core when enough points fit inside its neighbourhood, including itself. DBSCAN calls this setting min_samples. Increase it and a point can lose core status without moving.",
    "With scaled coordinates and radius 0.125, inspect F. Raise or lower the minimum and predict whether it is core.",
    "Core means at least the requested count. A point beside a core may belong to its cluster as a border point.",
  ],
  [
    "Read a DBSCAN result",
    "Distinguish core, border and noise",
    "DBSCAN groups core points connected through neighbouring core points. It adds nearby non-core points as borders. A border point does not extend the cluster. A point left outside all clusters is labelled -1, or noise. Noise describes density in this sample and can include healthy observations.",
    "Use scaled coordinates, radius 0.125 and minimum 3. Trace F beside C, then inspect G away from the groups. Try a larger radius.",
    "Clustering describes the fit batch. DBSCAN has no native predict method for a later point. Treating noise as a fault needs separate evaluation.",
  ],
];

export function clusteringTrace(k, state) {
  const mode = state.clusterScale ?? 1;
  const a = state.clusterPoint ?? 1;
  const b = state.clusterOther ?? 2;
  const minPoints = state.clusterMin ?? 3;
  const model = cluster(mode, state.clusterRadius ?? 0, minPoints);
  const lines = [],
    steps = [];
  let vars = {},
    output = "";
  const pyBool = (v) => (v ? "True" : "False");
  const number = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  function add(code, note, change = {}, printed = "", floats = []) {
    const line = lines.push(code);
    vars = { ...vars, ...change };
    output = printed || output;
    steps.push({ line, note, vars, output, condition: "", floats });
  }
  if (k === 45) {
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const sum = (ax - bx) ** 2 + (ay - by) ** 2;
    add("dx = " + ax + " - " + bx, "Subtract the two temperatures.", {
      dx: ax - bx,
    });
    add("dy = " + ay + " - " + by, "Subtract the two vibration readings.", {
      dy: ay - by,
    });
    add("squared = dx ** 2 + dy ** 2", "Square each difference and add them.", {
      squared: sum,
    });
    const d = distance(points[a], points[b]);
    add(
      "gap = squared ** 0.5",
      "Take the square root to find the distance.",
      { gap: d },
      "",
      ["gap"],
    );
    add(
      "print(gap)",
      "Print the distance in raw feature coordinates.",
      {},
      number(d),
      ["gap"],
    );
  } else if (k === 46) {
    const v = probes[state.clusterProbe ?? 1][0];
    const [lo, hi] = trainingRange(0);
    const scaled = scale(v, lo, hi);
    add(
      "low = " + lo,
      "Keep the minimum from the historical temperature column.",
      { low: lo },
    );
    add("high = " + hi, "Keep the maximum from that same column.", {
      high: hi,
    });
    add("reading = " + v, "Read the later sample independently.", {
      reading: v,
    });
    add("span = high - low", "Find the historical range.", { span: hi - lo });
    add(
      "scaled = (reading - low) / span",
      "Subtract the historical minimum before dividing.",
      { scaled },
      "",
      ["scaled"],
    );
    add(
      "print(scaled)",
      "Print the scaled coordinate. The training anchors are unchanged.",
      {},
      number(scaled),
      ["scaled"],
    );
  } else if (k === 47) {
    const d = distance(model.coords[a], model.coords[b]);
    const floatRadius = mode ? ["gap", "eps"] : ["gap"];
    add(
      "gap = " + number(d),
      "Use the pair distance in the selected coordinate view.",
      { gap: d },
      "",
      ["gap"],
    );
    add(
      "eps = " + model.radius,
      "Set the radius.",
      { eps: model.radius },
      "",
      floatRadius,
    );
    const near = pyBool(d <= model.radius);
    add(
      "near = gap <= eps",
      "Include a point exactly on the boundary.",
      { near },
      "",
      floatRadius,
    );
    add("print(near)", "Print the neighbour result.", {}, near, floatRadius);
  } else if (k === 48) {
    const count = model.neighbourhoods[a].length;
    add(
      "count = " + count,
      "Count the neighbours of the selected point, including itself.",
      { count },
    );
    add("minimum = " + minPoints, "Set the required headcount.", {
      minimum: minPoints,
    });
    const core = pyBool(count >= minPoints);
    add(
      "core = count >= minimum",
      "Check whether the count reaches the minimum.",
      { core },
    );
    add("print(core)", "Print the core result.", {}, core);
  } else {
    const label = model.labels[a];
    add(
      "label = " + label,
      "Read the label assigned by the fitted batch clustering.",
      { label },
    );
    const noise = pyBool(label === -1);
    add("noise = label == -1", "Test the reserved negative label for noise.", {
      noise,
    });
    add(
      "print(noise)",
      "Display whether the point was left unassigned.",
      {},
      noise,
    );
  }
  return { lines, steps };
}

export function clusteringExercise(k, task) {
  const kind = task === 2 ? 50 : k;
  const casesByKind = {
    45: [
      "dx and dy",
      [
        [3, 4],
        [0, 0],
        [-8, 6],
        [5, 0],
      ],
      "Print Euclidean distance from the two supplied gaps.",
      "print(dx + dy)",
      (x, y) => Math.sqrt(x * x + y * y).toFixed(1),
    ],
    46: [
      "reading and low and high",
      [
        [68, 60, 92],
        [100, 60, 92],
        [70, 70, 70],
        [55, 60, 80],
      ],
      "Scale reading with low and high. Print 0.0 when the historical range is zero.",
      "span = high - low\nprint((reading - low) / span)",
      (v, lo, hi) => {
        const x = scale(v, lo, hi);
        return Number.isInteger(x) ? x.toFixed(1) : String(x);
      },
    ],
    47: [
      "gap and eps",
      [
        [2, 2],
        [3, 2],
        [0, 1],
        [1, 4],
      ],
      "Print whether the distance is within the radius, including the boundary.",
      "print(gap < eps)",
      (gap, eps) => (gap <= eps ? "True" : "False"),
    ],
    48: [
      "count and minimum",
      [
        [3, 3],
        [2, 3],
        [1, 2],
        [5, 4],
      ],
      "Print whether the point is core based on the inclusive count.",
      "print(count > minimum)",
      (n, m) => (n >= m ? "True" : "False"),
    ],
    49: [
      "label",
      [[-1], [0], [1], [2]],
      "Print whether the fitted label marks a noise point.",
      "print(label == 0)",
      (label) => (label === -1 ? "True" : "False"),
    ],
    50: [
      "dx and dy and eps",
      [
        [3, 4, 5],
        [8, 6, 9],
        [1, 0, 1],
        [0, 0, 1],
      ],
      "For a solar and battery example, calculate the distance and print whether it is within eps.",
      "gap = dx + dy\nprint(gap < eps)",
      (x, y, eps) => (distance([x, y], [0, 0]) <= eps ? "True" : "False"),
    ],
  };
  const [name, cases, prompt, broken, answer] = casesByKind[kind];
  return {
    name,
    cases,
    prompt,
    broken,
    expected: cases.map((values) => answer(...values)),
    lesson: kind,
    runtime: "clustering",
    key: task + "-" + k,
  };
}
