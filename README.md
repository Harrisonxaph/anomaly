# Project Anomaly

[Launch Project Anomaly on GitHub Pages](https://harrisonxaph.github.io/anomaly/)

Interactive AI Anomaly Detection Laboratory · AI Engineering Academy · Build 04 · Catalogue 13

Investigate fictional Asteria station readings, learn the Python behind a warning, then repair and implement a detector. The first release teaches human-written rules. No model is trained.

![Mission Control](evidence/station-1440.jpg)

## Run locally

From this directory run `python -m http.server 8000 --bind 127.0.0.1` and visit http://127.0.0.1:8000/. No build, account, paid service or package install is required. Use localhost or HTTPS for offline caching. Open once online and allow the service worker to finish. A static host including Vercel can serve the directory as-is with no build command. Direct file URLs cannot load modules reliably.

Choose Start Here for orientation. Open Python Lab and use Step to see browser calculations verified against CPython. Challenges runs restricted MicroPython locally on demand. Settings exports progress and drafts. Clearing browser data removes them. The station image is generated fictional artwork and implies no agency affiliation. All limits are invented.

[Mobile](evidence/station-390.jpg) · [Inspector](evidence/lesson.jpg) · [Tests](TESTING.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md) · [Current status](PROGRESS.md)

## M2 · Continuous monitoring

Choose **Explore lists** on Mission Control. Lessons 7–10 cover lists, indexing, loops and a warning counter. In the last lesson, select the engine preset. Compare the hand tally for > 80 with >= 80, then try Single and Empty. Use Next observation to jump between visits or Step to inspect each Python line. Replay restarts playback and Finish shows the result immediately.

[Desktop counter](evidence/counter-1440.jpg) · [Phone counter](evidence/counter-390.jpg)

## M3 · Reusable detectors

Choose **Explore functions** to start lesson 11. Define and call a function, supply arguments, compare print with return, and use one detector with two different limits. The final practice case changes the threshold to catch hard-coded answers.

[Desktop lesson](evidence/functions-1440.jpg) · [Phone lesson](evidence/functions-390.jpg)

## GitHub Pages

[Open the laboratory](https://harrisonxaph.github.io/anomaly/). The Pages source is the root of the separate gh-pages branch. Merging source changes to main alone does not release them. To prepare a release from a tested commit, fetch the latest publishing branch with `git fetch origin gh-pages` and run `./pages.sh`. Review the printed public repository diff and use the printed non-force push command only when publication is authorised. Confirm the GitHub Pages deployment and test the live lesson. Close older tabs and reopen the site if an older offline version is still active.

## M4 · Establishing normal behaviour

Choose **Explore history**. Lessons 15–20 cover totals, arithmetic means, minimum and maximum, range, moving averages and the signed difference from a baseline. Each example uses fictional readings. The seven chart buttons select the test point. Past marks earlier values used in the calculation. Test and Out stay out of the reference set.

For a quick experiment, open lesson 20, choose Engine example and step through all eight lines. The last two prior values are 78 and 80, so the mean is 79. Change the test reading from 95 to 90. The gap changes from 16 to 11. The mean stays at 79. Select point 1 to see why no mean is available.

[Desktop history](evidence/history-1440.jpg) · [Phone history](evidence/history-390.jpg)

## M5 · Statistical detection

Choose **Explore spread** for lessons 21–26. Work out signed and squared deviations before calculating variance, standard deviation and Z-scores. Select **Engine example** for a history of 70, 74, 70 and 74 °C. The population mean is 72 °C and the standard deviation is 2 °C. A new 68 °C reading has a score of −2. An inclusive distance cutoff of 2 flags it even though the upper temperature rule does not.

Try **Flat** or **One reading**. The lab explicitly skips undefined calculations. Under **Compare Python statistics and NumPy**, the recorded library results match the selected history and denominator. No scientific package download is required to use the site.

[Desktop score inspector](evidence/spread-1440.jpg) · [Phone score inspector](evidence/spread-390.jpg)

## M6 · Multiple sensors

Choose **Explore multiple sensors** for lessons 27–32. Start with dictionary keys and look up a reading by timestamp and sensor. Use **Delayed with a zero** to compare t1, where the battery reading is missing, with t2, where it reads 0%. Step through the presence check, then build the feature row in temperature and charge order.

In lesson 32, open **Compare plain Python with Pandas**. Copy the selected input rows to run the example in your own Python environment. Recorded Pandas results are built into the site. Practice runs locally in the built-in Python editor, including the transfer to solar generation and cabin oxygen.

[Desktop feature lesson](evidence/multiple-1440.jpg) · [Phone feature lesson](evidence/multiple-390.jpg)

## M7 · Evaluating detection

Choose **Explore evaluation** for lessons 33–39. Use `and`, `or` and `not` with the engine and battery checks. Then compare the engine rule with simulated inspection outcomes. At 80 °C, t3 is a false alarm and t4 is a missed fault because the rule uses a strict greater-than comparison.

Tally the four outcomes by hand before stepping through the Python counter. Calculate precision from warnings and recall from verified faults. Try the 100 °C limit and the no-fault drill to see why a zero denominator leaves a metric undefined. In the last lesson, lock a limit on t1–t6, predict on t7–t12, and reveal the later inspections. The offline transfer challenge asks you to identify missed cooling faults in Python.

[Desktop evaluation report](evidence/evaluation-1440.jpg) · [Phone evaluation report](evidence/evaluation-390.jpg)

## M8 · Introduction to machine learning

Open **AI Laboratory** from Mission Control. Lessons 40–45 select an engine feature, fit a reference from historical readings, calculate a distance, find the nearest example, set a cutoff and issue a prediction. The app shows plain Python before the recorded scikit-learn equivalent.

In lesson 45, choose validation point t14 at 95 °C. With the baseline history and a 25% tail, the closest example is 84 °C. The distance of 11 °C exceeds the cutoff of 3 °C. Switch to **Two injected training spikes**. The history now includes 95 °C, so its distance is zero. Compare both detectors with the validation inspections, then lock a setup before revealing the final outcomes. The independent transfer uses robot vibration.

[Desktop AI laboratory](evidence/learning-1440.jpg) · [Phone AI laboratory](evidence/learning-390.jpg)

## M9 · Clustering

Open **Clustering Laboratory** for lessons 46–50. Calculate a two-feature distance, then use historical minimums and ranges to scale temperature and vibration. Compare a later 100 °C probe with the historical maximum of 92 °C. Its scaled coordinate is 1.25 because the scale stays fixed.

In **Read a DBSCAN result**, choose scaled coordinates, eps 0.125 and minimum 3. Point F is border and G is noise. Increase eps to 0.25 to see L join as a border. Compare the grouping procedure with the recorded scikit-learn labels, then use the offline editor to transfer the inclusive radius check to solar and battery.

[Desktop clustering laboratory](evidence/clustering-1440.jpg) · [Phone clustering laboratory](evidence/clustering-390.jpg)

## M10 · Isolation Forest

Open **Isolation Laboratory** from Mission Control. Lessons 51–55 trace a split, count the chosen path, average three paths, explain the score direction and compare a seeded forest with simpler rules.

In **Count the path**, use tree A and compare 90 °C with 71 °C. The former needs one split and the latter needs four. In the last lesson, compare all three detectors on validation, then lock the seed and historical tail before revealing later inspections. With seed 7 and a 25% tail, the forest and nearest model both catch both validation faults. The forest raises three false alarms and the nearest model raises one. The offline challenge transfers the score and strict warning comparison to cooling.

[Desktop comparison](evidence/isolation-1440.jpg) · [Phone comparison](evidence/isolation-390.jpg) · [Partition diagram](evidence/isolation-path.jpg)

## M11 · Autoencoders

Open **Autoencoder Laboratory** from Mission Control. Lessons 56–61 teach input shape, weighted encoding, decoding, mean squared error, weight updates and reconstruction-based warnings. The training chart shows five measured checkpoints from a tiny seeded PyTorch run. Use the checkpoint picker to inspect its four weights and replay a later probe without altering training.

In **Evaluate reconstruction warnings**, choose t13 at 84 °C and 7 mm/s. At the middle cutoff its tiny reconstruction error produces no warning, even though the inspection records a fault and the fixed temperature rule flags it. Compare the validation results and then lock the cutoff for the final period. The solar and charge transfer exercise runs offline in plain Python.

[Desktop evaluation](evidence/autoencoder-1440.jpg) · [Phone evaluation](evidence/autoencoder-390.jpg) · [Training loss](evidence/autoencoder-loss.jpg)

## M12 · Changing behaviour

Open **Change Laboratory**. Lessons 62–67 use one fictional engine timeline to teach time order, fixed and rolling means, quality checks, warning comparisons and drift. Replay the earlier period, select a timestamp, step forward or skip to an event. The nine scenarios include the reference cycle and separate switches for seasonality, seeded jitter, gradual deterioration, spikes, missing samples, rejected values, distribution shift and concept drift.

For a short experiment, choose **Gradual deterioration** with a three-slot window and a 6 °C cutoff. Jump to t14. The frozen mean is 72 °C and the current reading is 79 °C. The fixed method warns and the rolling method stays quiet. Try **Missing samples** at t16 with the same window to see why the rolling detector cannot score.

In the last lesson, select **Concept drift**. Compare t9 at 70 °C with t17 at the same temperature after locking a setup and revealing the final inspections. The outcome changes while the input stays the same. Read coverage alongside precision and recall. The independent transfer uses valid earlier solar readings.

[Desktop drift report](evidence/change-1440.jpg) · [Phone drift report](evidence/change-390.jpg) · [Baseline comparison](evidence/change-baselines.jpg)

## M13 · Independent engineering

Choose **Open engineering challenges** from Mission Control, or follow the link from lesson practice. Start by diagnosing the supplied engine counter. Predict its result at the boundary, run the public example, then repair it. Next, implement a guarded solar warning using a short plan. The evaluation report and coolant-flow transfer both open with blank editors.

Run the visible example while debugging. **Check implementation** runs eight different local cases for that function and reports the first failing contract area without displaying the case inputs. Once a draft passes, add a self-review explaining a design choice or boundary. That review stays linked to the checked revision. Attempts, optional hints, predictions and reviews appear separately in Learning Progress and export with the version 1 JSON file.

[Desktop engineering challenge](evidence/engineering-1440.jpg) · [Phone engineering challenge](evidence/engineering-390.jpg)

## M14 · Final Qualification

Open **Final Qualification** from Mission Control or Start Here. Investigate one fictional payload coolant incident across the Sensor Workshop, AI Laboratory and Incident Simulator. Inspect aligned inputs, compare two detectors on validation, freeze their setup, and distinguish a missed fault from an unscored fault on the final period.

Write the batch monitor in the independent editor. The held-out checks include the actual final batch with the chosen limits. Add a technical review to the passing revision and download the qualification record. This is a self-guided assessment with portable evidence. The earlier lessons and practice remain available.

[Desktop qualification](evidence/qualification-1440.jpg) · [Phone qualification](evidence/qualification-390.jpg) · [Independent assessment](evidence/qualification-editor.jpg) · [Final release audit](RELEASE_AUDIT.md)
