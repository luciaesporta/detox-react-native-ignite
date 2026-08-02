#!/usr/bin/env bash
#
# Runs the Detox suite ITERATIONS times and reports how many passed.
#
# This lives in a file rather than inline in the workflow because
# android-emulator-runner executes its `script:` input one line at a time, each
# in a separate `sh -c`. Shell state does not carry across lines, and a
# multi-line construct is a syntax error on its own line. Calling one script is
# the way to get a real shell.
set -euo pipefail

iterations="${ITERATIONS:-5}"

# An ANR dialog takes window focus, and Espresso refuses to interact with a
# view hierarchy whose root has none.
adb shell settings put global hide_error_dialogs 1

passed=0
failed=0
failed_runs=""

for i in $(seq 1 "$iterations"); do
  echo "::group::Iteration $i of $iterations"

  # Each iteration is an independent measurement, not part of one report.
  rm -rf allure-results

  if npx detox test --configuration android.att.release; then
    passed=$((passed + 1))
    echo "iteration $i: PASS"
  else
    failed=$((failed + 1))
    failed_runs="$failed_runs $i"
    echo "iteration $i: FAIL"
  fi

  echo "::endgroup::"
done

{
  echo "## Flakiness check"
  echo
  echo "| Iterations | Passed | Failed |"
  echo "|-----------:|-------:|-------:|"
  echo "| $iterations | $passed | $failed |"
} >>"${GITHUB_STEP_SUMMARY:-/dev/null}"

if [ "$failed" -gt 0 ]; then
  {
    echo
    echo "Failed on iteration(s):$failed_runs"
    echo
    echo "The suite is not stable. A test that passes most of the time is"
    echo "still a broken test."
  } >>"${GITHUB_STEP_SUMMARY:-/dev/null}"
  echo "::error::$failed of $iterations runs failed -$failed_runs"
  exit 1
fi

printf '\nAll %s runs passed.\n' "$iterations" >>"${GITHUB_STEP_SUMMARY:-/dev/null}"
echo "All $iterations runs passed."
