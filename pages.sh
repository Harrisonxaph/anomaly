#!/bin/sh
# Prepare a static Pages commit locally without changing the working tree.
# Review the printed commit before explicitly pushing to gh-pages.
set -eu
cd "$(git rev-parse --show-toplevel)"
git diff --quiet HEAD -- || { echo 'Commit tracked changes before preparing a release.' >&2; exit 1; }
parent=$(git rev-parse refs/remotes/origin/gh-pages)
source=$(git rev-parse HEAD)
scratch=$(mktemp -d)
trap 'rm -f "$scratch/index" "$scratch/entries" && rmdir "$scratch"' EXIT
export GIT_INDEX_FILE="$scratch/index"
git ls-tree -r -z "$source" -- .nojekyll LICENSE index.html orbit.svg style.css station.webp manifest.json app.js functions.js model.js monitoring.js worker.js sw.js runtime > "$scratch/entries"
git update-index -z --index-info < "$scratch/entries"
tree=$(git write-tree)
if [ "$tree" = "$(git rev-parse "$parent^{tree}")" ]; then
    echo 'The Pages branch already contains these assets.'
    exit 0
fi
commit=$(git commit-tree "$tree" -p "$parent" -m "Publish Anomaly from $source")
git diff --stat "$parent" "$commit"
echo "git push origin $commit:refs/heads/gh-pages"
