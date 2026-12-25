# Fictional telemetry

All signals, names, units and limits are illustrative. None are operational guidance. model.js defines sensor order, positions, defaults and units. The engine starts at 95 °C against a strict 80 °C upper boundary. Battery starts at 68 percent against a strict 25 percent lower boundary. Other sensors use the same comparator interface. A warning is a positive rule result, never a verified fault.

Generate 23 prior observations per sensor. Initialise n to the integer seed plus zero-based sensor index. Advance n = (1664525 × n + 1013904223) modulo 2^32. Divide by 2^32 to obtain u. Add floor(9u) − 4 to the configured centre, or floor(3u) − 1 for oxygen. Append the editable current integer. The chart connects equally spaced samples with a dashed limit. It rescales to the extent including the threshold plus four units of padding. Controls accept 0–120 for experiments including implausible readings. Reset restores seed 13 and engine defaults. Selecting a sensor restores its current example with the active seed.

M1 contains no training, synthetic ground truth or fault metrics. Future event labels must be separate from input features, available for evaluation and only appropriate supervised training. Use chronological training, validation and untouched final windows. Record generator version, seed, parameters and event schedule. Compare identical streams with one factor changed. Include contaminated training, missingness and shift. Exclude the test point from fitted statistics. Constant history gives zero standard deviation, so division is undefined. Report that state explicitly and use a documented alternative rule if needed.

## M2 observation windows

The inspector can play or revisit a bounded window without waiting for a wall clock. Mixed uses the first seeded historical value, original fictional threshold, two copies of the editable current reading, then the second historical value. This is a constructed teaching sequence. The original threshold in the list stays fixed as the detector changes. Single contains just the editable reading. Empty contains no readings. Seeded history takes the first five generated values. All profiles use the selected sensor and its units.

Indexing offers nonempty profiles only. Traversal of an empty list skips all visits. The counter prints zero. Every matching sample counts once, including adjacent identical readings. This measures warning frequency in a fixed window and says nothing by itself about the number of distinct incidents. Replay uses identical data. Editing inputs restarts inspection.
