# Technology register

Teach the operation before the tool. Only the first four rows are used in M1. The remaining entries are curriculum plans.

| Tool | What goes in and comes out | Principle and ordinary equivalent | Why use it and where it stops |
| --- | --- | --- | --- |
| Python 3.12 and standard library | Trusted statements → trace events and text via sys and io | An interpreter evaluates statements in order. Hand-track each name and printed line first. | Reproducible development oracle. Full CPython is separate from the browser. |
| MicroPython WebAssembly | Allowed statements and supplied integer → values, text or error | A compact Python interpreter runs inside the browser. Compare with the CPython example. | Real offline practice, smaller standard library and potential differences in error messages. Vendored micropython.mjs and micropython.wasm from @micropython/micropython-webassembly-pyscript 1.29.0-6. See runtime/LICENSE. |
| HTML, CSS, JS and SVG | Input events and numbers → accessible controls, chart and steps | Event handlers update state. Map values to positions like a hand-drawn graph. Browser tests mirror Python comparisons. | No build or account. Browser calculations cover only authored templates. |
| Web Workers, service worker and local storage | Code → isolated result, URL → cached response, JSON → saved state | Separate work from the page, reuse saved copies and restore named values like a Python dictionary. | Cancellation and offline use. Storage is origin-specific and can be evicted. |
| statistics | History → mean and spread | Sum then divide, square deviations before averaging | Readable standard functions. Check sample size and denominator. |
| NumPy | Numeric array → elementwise deviations and aggregates | Like a loop over a list with shared data type | Efficient numerical base for Pandas and Scikit-learn. Shapes and precision matter. |
| Pandas | Labelled rows → aligned feature table | Match timestamps like dictionary keys | Convenient missing data handling. Joins can leak future information. |
| Matplotlib | Coordinates → static plot | Place values on scaled axes | Reproducible Python figures. Supply text equivalents. |
| Plotly | Traces → interactive browser plot | Same coordinate mapping plus events | Useful zoom and comparison at greater payload cost than SVG. |
| Scikit-learn | Training features → fitted estimator → scores | Learn parameters like storing a historical centre then measuring distance | Consistent fitting interface. Scores require interpretation and held-out tests. |
| PyTorch | Tensors and targets → loss, gradients and adjusted weights | Compare a reconstructed value to its input and change a weight to reduce error | Automatic differentiation for neural networks. Training cost and overfitting require controls. |

M2 adds no package. A Python list stores ordered values, indexing retrieves a single position and a for loop binds each item in order. A counter uses repeated assignment to accumulate matches. These operations are the baseline for later work with numerical arrays.

M3 uses plain Python functions. A call binds inputs to parameter names, executes a local body and passes a result back. A missing return gives None. GitHub Pages maps static project files to HTTPS responses and needs no application server. It cannot execute Python on the server. Browser-side practice continues to use local WebAssembly.

M4 needs no numerical package. For a list of earlier numbers, sum accumulates a total like a counter adding each value. len counts items. min and max retain the lowest and highest values encountered. Built-ins shorten the loop but still require meaningful inputs. A slice copies part of a list. Moving that slice repeatedly is easy to inspect here but costly for large streams. Division produces a float, which cannot represent every fractional answer exactly.

M5 starts with a loop accumulating gap times gap. Python's standard statistics module offers pvariance and pstdev for a population and variance and stdev for a sample. Each receives numeric observations and returns one statistic. NumPy converts the list to an array and provides var and std for efficient numerical processing. The ddof argument subtracts from the count, defaulting to zero. Match this explicitly to the intended convention. Low counts, constant inputs and finite precision matter. The site displays precomputed library results for the exact historical fixture. Python practice runs separately using elementary arithmetic in MicroPython.

## Pandas · M6

Pandas is a Python table library. It receives dictionaries of labelled readings and creates a DataFrame. Index labels identify the timestamp, name-based selection fixes feature order, and dropna filters missing observations. to_numpy returns the resulting numerical array. A list of dictionaries and a loop that appends one list per complete record perform the analogous operations in plain Python. Pandas makes labelled selection and filtering practical for larger data. Engineers must still align clocks, verify units, account for rows lost to filtering and check dtypes. Recorded Pandas 2.2.3 output ships with the lesson. The browser runtime runs ordinary Python and the record generator uses Pandas during development.

## scikit-learn · M8

scikit-learn supplies estimators with a consistent fit and query interface. NearestNeighbors accepts numeric feature rows and stores enough information to search them. kneighbors returns distances and row positions. An ordinary Python list and a minimum of absolute differences give the equivalent one-feature result. The built-in query with no explicit features excludes each training observation itself. The laboratory measures distances, chooses an empirical cutoff separately and compares the binary decision with withheld inspections. This method is easy to inspect in one dimension and can be sensitive to training contamination, redundant clusters and incompatible units. NumPy handles the shape and ordered cutoff in the recorded example. The site ships output from scikit-learn 1.8.0 and uses no remote runtime.

## MinMaxScaler and DBSCAN · M9

MinMaxScaler fits per-column bounds from historical feature rows. It transforms a coordinate by subtracting the minimum and dividing by the range. A later value can exceed the fitted interval. DBSCAN receives feature rows, a distance radius and a minimum neighbourhood count. It returns batch cluster labels and core point positions. Its underlying operations are distance comparisons, counts and expansion through connected core points. The lab uses a short plain implementation and verifies it against scikit-learn 1.8.0.

DBSCAN can find connected shapes and separate sparse points from clusters. Its results depend on units, scale, radius, minimum count and neighbourhood density. Border assignments can depend on processing order. DBSCAN exposes fit and fit_predict for a batch, and lacks a native predict method for new data. The preceding nearest-neighbour detector remains an example of scoring new observations with an explicit policy.

## IsolationForest · M10

Isolation Forest uses repeated random threshold splits over historical numeric features. Engineers use it to score unusual observations without labelled training examples. A short path through the trees tends to give a larger conventional anomaly score. A depth-limited leaf with several samples adds an expected residual path length. The score normalizes the mean corrected path against the expected path length for the sampled batch size. scikit-learn score_samples reverses the conventional sign. This lab negates it and chooses an explicit historical cutoff. The model can be sensitive to the sample, seed and cutoff. Scores represent ease of isolation rather than a fault probability. Plain Python illustrates split counting and score direction. The recorded estimator supplies the actual fitted output.

## PyTorch · M11

PyTorch represents input batches as tensors and automatically differentiates operations that depend on weights. A bias-free Linear layer multiplies features by weights, and Sequential feeds one layer into the next. MSELoss compares the reconstructed inputs with the original batch. SGD subtracts the learning rate times each gradient. A two-feature encoder and decoder can be replayed with ordinary Python multiplication and addition. Tensor operations and automatic gradients save work for larger models. Their outputs still depend on scaling, historical coverage, the network design and cutoff selection. The lab records a PyTorch 2.7.1 CPU run. Its browser practice uses restricted MicroPython and never imports a tensor library.

## Chronological baseline monitoring · M12

A time series pairs each measurement with its timestamp. A fixed baseline fits from a selected historical block. A rolling baseline recalculates from a bounded preceding window. Both accept sensor readings and produce a baseline, residual and optional warning. The plain Python equivalents use indexing, an earlier slice, a quality guard and sum divided by count. Engineers use a fixed reference to preserve visibility of long shifts and a rolling reference to follow changing normal conditions. Missing data and contamination can undermine either method. Rolling updates can absorb a slow fault. Chronological validation and independent inspections help measure these trade-offs.
