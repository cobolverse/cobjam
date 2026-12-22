#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Run the test suites and write machine-readable results.
#
#   scripts/test.sh                 all suites: unit golden jam games
#   scripts/test.sh unit golden     just those
#   GAME=starter scripts/test.sh games
#
# Results: build/test-results/<suite>.json (and unit-<game>.xml, JUnit), plus
# build/test-results/summary.json. tools/agent_report.py reads them.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2

# Tests build with runtime checks: an out-of-range subscript stops the
# program instead of reading a neighbour's bytes.
TEST_COBFLAGS=${TEST_COBFLAGS:--debug}
export COB_CFLAGS=${COB_CFLAGS:--pipe}
OUT=build/test-results
mkdir -p "$OUT"
suites=("$@")
[ ${#suites[@]} -eq 0 ] && suites=(unit golden jam games)

failed_suites=0

record() { # suite passed failed seconds
  printf '{"suite": "%s", "passed": %d, "failed": %d, "seconds": %s}\n' \
    "$1" "$2" "$3" "$4" > "$OUT/$1.json"
  if [ "$3" -ne 0 ]; then failed_suites=$((failed_suites + 1)); fi
}

# tests/unit/GAME.cut tests games/GAME/RULES.cbl. One run for each, because
# every game has a STATE.cpy of its own.
run_unit() {
  local start=$SECONDS passed=0 failed=0 suite game log summary
  for suite in tests/unit/*.cut; do
    game=$(basename "${suite%.cut}")
    log=$OUT/unit-$game.log
    python3 third_party/cutlass/cutlass.py "$suite" -I src/copy \
      -I "games/$game" --cobc-flags="$TEST_COBFLAGS" \
      --junit "$OUT/unit-$game.xml" 2>&1 \
      | grep -v -e _FORTIFY_SOURCE -e 'previous definition' | tee "$log"
    summary=$(grep -E '^[0-9]+ tests: ' "$log" | tail -1)
    if [[ $summary =~ ([0-9]+)\ passed,\ ([0-9]+)\ failed,\ ([0-9]+)\ errors ]]; then
      passed=$((passed + BASH_REMATCH[1]))
      failed=$((failed + BASH_REMATCH[2] + BASH_REMATCH[3]))
    else
      echo "unit: cutlass did not finish on $suite"
      failed=$((failed + 1))
    fi
  done
  record unit "$passed" "$failed" $((SECONDS - start))
}

# Each game's demo ends as it did when tests/golden/GAME.txt was written.
run_golden() {
  local start=$SECONDS log=$OUT/golden.log failed=0
  node jam/golden.mjs > "$log" 2>&1 || failed=1
  cat "$log"
  record golden "$(grep -c '^  ok ' "$log")" "$failed" $((SECONDS - start))
}

# The player, the checks and the site build (tests/jam).
run_jam() {
  local start=$SECONDS log=$OUT/jam.log passed failed
  node --test --test-reporter=tap tests/jam/*.test.mjs > "$log" 2>&1
  passed=$(sed -n 's/^# pass //p' "$log")
  failed=$(sed -n 's/^# fail //p' "$log")
  grep -E '^(not )?ok ' "$log" | sed 's/^/  /'
  if [ -z "$passed" ] || [ "$failed" != 0 ]; then cat "$log"; fi
  record jam "${passed:-0}" "${failed:-1}" $((SECONDS - start))
}

# Every game in games/ is ready for the gallery, or just $GAME.
run_games() {
  local start=$SECONDS log=$OUT/games.log args=() failed=0
  [ -n "${GAME:-}" ] && args=("$GAME")
  node jam/check.mjs "${args[@]}" > "$log" 2>&1 || failed=1
  cat "$log"
  record games "$(grep -c '^  ok ' "$log")" "$failed" $((SECONDS - start))
}

for s in "${suites[@]}"; do
  case $s in
    unit) run_unit ;;
    golden) run_golden ;;
    jam) run_jam ;;
    games) run_games ;;
    *) echo "scripts/test.sh: no suite '$s' (unit, golden, jam, games)"; exit 2 ;;
  esac
done

python3 - "$OUT" "${suites[@]}" <<'PY'
import json, pathlib, sys
out = pathlib.Path(sys.argv[1])
suites = [json.loads((out / f"{name}.json").read_text()) for name in sys.argv[2:]]
(out / "summary.json").write_text(json.dumps({"suites": suites}, indent=2) + "\n")
for s in suites:
    print(f"{s['suite']:>9}: {s['passed']} passed, {s['failed']} failed")
PY

if [ "$failed_suites" -ne 0 ]; then
  echo "test: FAILED ($failed_suites suite(s)). Fix the code or the test;"
  echo "never skip, weaken or delete a test to get past this."
  exit 1
fi
echo "test: ok"
