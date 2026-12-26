#!/bin/bash
set -e

# Adds to the output of the build:bundle target what the target cannot write.
DIST="../../dist/commerce"

# The schemas of the builders of Angular, under the names that builders.json has.
# The assets of the target leave out what .gitignore has, such as node_modules.
cp ../../node_modules/@angular/build/src/builders/dev-server/schema.json "$DIST/versioning/dev-server.schema.json"
cp ../../node_modules/@angular/build/src/builders/unit-test/schema.json "$DIST/versioning/unit-test.schema.json"
cp ../../node_modules/@angular/build/src/builders/extract-i18n/schema.json "$DIST/versioning/extract-i18n.schema.json"
