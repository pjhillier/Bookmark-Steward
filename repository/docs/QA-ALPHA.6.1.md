# Bookmark Steward Alpha.6.1 — QA record

- All five published Alpha.6 SHA-256 entries verified prior to changes.
- 42/42 Node tests passed. Four new tests: atomic rollback when journal write fails; exclusion of pending IDs; fail-closed incomplete legacy receipts; preservation of earlier snapshots on journal failure. Existing 500,000-bookmark analysis, randomized inventory and hierarchy tests rerun.
- 28/28 Chromium-rendered interface scenarios passed, including three new scenarios: refused cooperating lock, failed initial checkpoint write and external bookmark creation during a sequential cleanup. Browser bookmark API, storage and locks are simulated, not native. First attempt at new UI tests failed because Playwright evaluated a function assignment as a function call; corrected the test harness and reran the complete suite successfully.
- Chromium renderer meta-CSP test passed for inline script, external image and fetch blocking. This does not establish actual extension-context CSP or isolation.
- Syntax checks passed. Exact source/distribution file comparison, permission review and checksums are part of packaging.
- Publisher reports forced PC shutdown and restart without observed extension impact. Actual interruption during deletion/backup and real sync behavior are not established by this result.

## Reproduce
From source root: `node --test tests/*.test.js`; `python tests/ui_test.py`; `python tests/security_runtime_test.py`. Current evidence: `tests/alpha61-unit-results.txt`, `tests/alpha61-ui-results.txt`, `tests/alpha61-csp-results.txt`. Older logs are historical evidence. Python requires Playwright and Chromium. No live profile modified in these tests.

## Decision
Keep feature freeze. Alpha.6.1 is a corrective assurance build; English localization unchanged in scope. See SECURITY.md and NATIVE-ACCEPTANCE.md. Native Windows browser regression, independent security assessment and production approval remain outstanding.
