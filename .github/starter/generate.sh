#!/usr/bin/env bash
# Generates the starter storefront: a new Angular app with @daffodil/commerce added,
# from the packages published on npm.
#
# Usage: generate.sh <daffodil-version> <out-dir>
#   <daffodil-version>  the version of @daffodil/commerce to add, such as 0.95.1
#   <out-dir>           where the files of the starter are written. Everything in it
#                       but its .git folder is replaced.
#
# The files are the output of the two commands, without what their .gitignore leaves out,
# plus the files in ./template. The app is built before it is written, so a starter
# that doesn't build is never written.
set -euo pipefail

version="${1:-}"
out_dir="${2:-}"
if [ -z "$version" ] || [ -z "$out_dir" ]; then
  echo "usage: generate.sh <daffodil-version> <out-dir>" >&2
  exit 1
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
app_name="${STARTER_APP_NAME:-storefront}"
driver="${STARTER_DRIVER:-in-memory}"
# the repo that the starter is published to, for the links of its README
: "${STARTER_REPO:?set STARTER_REPO to the starter repo, such as graycoreio/ecommerce-starter}"
work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT

# keeps the Angular CLI from asking about analytics and autocompletion
export CI=true NG_CLI_ANALYTICS=false

# the app is created by the version of Angular that this version of Daffodil supports
angular="$(npm view "@daffodil/commerce@$version" peerDependencies --json | jq -r '.["@angular/core"]')"

echo "Creating $app_name with @angular/cli@$angular"
(
  cd "$work_dir"
  npx -y "@angular/cli@$angular" new "$app_name" --style=scss --defaults --skip-git
)

echo "Adding @daffodil/commerce@$version with the $driver driver"
(
  cd "$work_dir/$app_name"
  npx ng add "@daffodil/commerce@$version" \
    --driver="$driver" \
    --is-new-project \
    --defaults \
    --skip-confirmation
  npx ng build
)

mkdir -p "$out_dir"
# the same files that the .gitignore of the app leaves out
rsync -a --delete \
  --exclude=.git \
  --exclude=node_modules \
  --exclude=.angular \
  --exclude=dist \
  "$work_dir/$app_name/" "$out_dir/"

cp "$script_dir/../../LICENSE" "$out_dir/LICENSE"
sed -e "s/{{version}}/$version/g" -e "s|{{repo}}|${STARTER_REPO//\//%2F}|g" \
  "$script_dir/template/README.md" > "$out_dir/README.md"

echo "The starter for Daffodil $version is in $out_dir"
