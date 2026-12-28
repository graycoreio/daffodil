#!/usr/bin/env bash
# Commits the starter for a version of Daffodil to the starter repo and tags it.
#
# Usage: publish.sh <daffodil-version> <repo-url>
#   <repo-url>  the git URL of the starter repo, with credentials to push to it.
#
# Each version is one commit and one tag, such as v0.95.1, on top of the last one,
# so the difference between two tags is what an upgrade changes in a storefront.
# The commit has the date that the version was published to npm.
# A version that already has a tag is left alone.
set -euo pipefail

version="${1:-}"
repo_url="${2:-}"
if [ -z "$version" ] || [ -z "$repo_url" ]; then
  echo "usage: publish.sh <daffodil-version> <repo-url>" >&2
  exit 1
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
tag="v$version"
clone_dir="$(mktemp -d)"
trap 'rm -rf "$clone_dir"' EXIT

git clone --quiet "$repo_url" "$clone_dir"
cd "$clone_dir"

if git rev-parse --quiet --verify "refs/tags/$tag" >/dev/null; then
  echo "$tag is already published, nothing to do"
  exit 0
fi

# a repo without commits has no branch to be on yet
git checkout --quiet -B main

"$script_dir/generate.sh" "$version" "$clone_dir"

published="$(npm view @daffodil/commerce time --json | jq -r --arg version "$version" '.[$version]')"

git add --all
GIT_AUTHOR_DATE="$published" GIT_COMMITTER_DATE="$published" git \
  -c user.name="${STARTER_GIT_NAME:-github-actions[bot]}" \
  -c user.email="${STARTER_GIT_EMAIL:-41898282+github-actions[bot]@users.noreply.github.com}" \
  commit --quiet --allow-empty --message "feat: generate from Daffodil $tag"
git tag "$tag"
git push --quiet origin main "$tag"

echo "Published $tag"
