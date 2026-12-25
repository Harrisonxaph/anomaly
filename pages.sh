#!/bin/sh
# Prepare a complete snapshot without touching the working tree or main.
set -eu
cd "$(git rev-parse --show-toplevel)"
git diff --quiet HEAD -- || { echo 'Commit tracked changes before preparing a release.' >&2; exit 1; }
parent=$(git rev-parse refs/remotes/origin/gh-pages)
source=$(git rev-parse HEAD)
tree=$(git rev-parse 'HEAD^{tree}')
if [ "$tree" = "$(git rev-parse "$parent^{tree}")" ]; then
    echo 'The Pages branch already contains this revision.'
    exit 0
fi
if ! git diff --quiet --diff-filter=D "$parent" "$source"; then
    echo 'Release would remove published files. Review the changes first.' >&2
    exit 1
fi
commit=$(git commit-tree "$tree" -p "$parent" -m "Publish Anomaly from $source")
git diff --stat "$parent" "$commit"
echo "git push origin $commit:refs/heads/gh-pages"
