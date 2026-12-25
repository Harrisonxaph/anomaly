// Offline assessment cases. The UI returns concepts and counts for these cases.
export const engineeringCases = {
  boundary: [
    [[[null, 69, 70, 71], 70], 1, "strict equality and a missing observation"],
    [[[], 80], 0, "empty series"],
    [[[null, null], 80], 0, "all samples missing"],
    [[[91, 91, 90], 90], 2, "repeated warnings and equality"],
    [[[0, 1, 0], 0], 1, "measured zero"],
    [[[66, 65, 64], 60], 3, "all readings above a changed limit"],
    [[[80], 82], 0, "a changed limit"],
    [[[25, null, 32], 28], 1, "mixed readings with missing data"],
  ],
  baseline: [
    [[[32, null, 36], 38, 3], true, "past-only calculation"],
    [[[2, 4], 5, 2], false, "cutoff equality"],
    [[[2, 4], 0, 2], true, "low-side warning"],
    [[[null, 0, 4], 4, 2], false, "measured zero in history"],
    [[[null, null], 3, 1], null, "all history unusable"],
    [[[1, 2], null, 1], null, "missing current reading"],
    [[[], 0, 0], null, "empty historical window"],
    [[[10, 12, 14], 20, 10], false, "changed cutoff"],
  ],
  evaluation: [
    [
      [
        [true, null, false, true, true],
        [false, true, true, true, false],
      ],
      [1, 2, 0, 1],
      "outcome order and an unscored fault",
    ],
    [[[], []], [0, 0, 0, 0], "empty evaluation period"],
    [
      [
        [null, null],
        [true, false],
      ],
      [0, 0, 0, 0],
      "all observations unscored",
    ],
    [
      [
        [true, true, true],
        [true, true, false],
      ],
      [2, 1, 0, 0],
      "repeated predictions",
    ],
    [
      [
        [false, false, false],
        [false, true, false],
      ],
      [0, 0, 2, 1],
      "quiet predictions",
    ],
    [
      [
        [true, false, true, false],
        [true, true, false, false],
      ],
      [1, 1, 1, 1],
      "all four outcomes",
    ],
    [
      [
        [null, false],
        [false, true],
      ],
      [0, 0, 0, 1],
      "unscored healthy observation",
    ],
    [
      [
        [true, null, false, false],
        [false, true, false, false],
      ],
      [0, 1, 2, 0],
      "mixed coverage",
    ],
  ],
  transfer: [
    [[[20, null, 24], 18, 3], true, "a lower reading"],
    [[[10, 12], 9, 2], false, "cutoff equality"],
    [[[10, 12], 20, 2], false, "a high reading must stay quiet"],
    [[[0, 8, null], 2, 3], false, "measured zero in coolant history"],
    [[[null], 8, 2], null, "no usable history"],
    [[[10, 12], null, 2], null, "no current reading"],
    [[[], 0, 0], null, "empty historical window"],
    [[[5, 5, 5], 0, 1], true, "zero current flow"],
  ],
};

// The eighth qualification check is generated from the frozen final period.
export const qualificationCases = [
  [[[], 82, 7], [0, 0, 0], "empty packet"],
  [
    [
      [
        [null, 4],
        [80, null],
        [null, null],
      ],
      82,
      7,
    ],
    [3, 0, 0],
    "missing sensor partners",
  ],
  [
    [
      [
        [121, 9],
        [85, 13],
        [-1, 5],
        [75, -1],
      ],
      82,
      7,
    ],
    [4, 0, 0],
    "rejected readings take precedence",
  ],
  [
    [
      [
        [82, 7],
        [80, 7],
        [82, 6],
        [0, 0],
      ],
      82,
      7,
    ],
    [0, 0, 4],
    "ties and measured zero",
  ],
  [
    [
      [
        [83, 1],
        [70, 8],
        [83, 8],
        [70, 1],
      ],
      82,
      7,
    ],
    [0, 3, 1],
    "either feature trips the rule",
  ],
  [
    [
      [
        [75, 6],
        [72, 2.5],
        [85, 5],
      ],
      72,
      5,
    ],
    [0, 2, 1],
    "changed limits",
  ],
  [
    [
      [
        [120, 12],
        [0, 1],
        [80, 13],
        [null, 2],
      ],
      86,
      8,
    ],
    [2, 1, 1],
    "quality endpoints and mixed coverage",
  ],
];
