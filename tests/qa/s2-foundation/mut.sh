#!/bin/bash
# usage (from worktree root): mut.sh <label> <file> <sed-expr> <test files...>
# Applies a source mutation, runs the named tests (expected to FAIL), then restores the file.
label=$1; file=$2; expr=$3; shift 3
mkdir -p ../qa005
cp "$file" "$file.orig"
sed -i -E "$expr" "$file"
if cmp -s "$file" "$file.orig"; then echo "MUT $label: NO CHANGE APPLIED"; rm "$file.orig"; exit 0; fi
npx vitest run "$@" > "../qa005/mut-$label.log" 2>&1; code=$?
mv "$file.orig" "$file"
echo "MUT $label: vitest exit=$code ($(grep -E '^ +Tests ' ../qa005/mut-$label.log | tr -s ' '))"
