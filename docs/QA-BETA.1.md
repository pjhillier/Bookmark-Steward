# Beta.1 — QA and assurance record
Base: Alpha.6.1. Publisher reported English functionality and previous Chrome/Edge acceptance (Alpha.5.1); these results are not independently verified on Beta.1.

| Verification | Result |
|---|---|
| Node engine/storage tests | 42 passed |
| English rendered UI scenarios | 28 passed |
| French rendered UI scenarios | 7 passed |
| French deletion warning, cancellation and recovery | Passed against simulated APIs and canonical operation receipts |
| French Unicode content and folder search | Passed |
| French searchable Help and three viewport widths | Passed |
| Meta CSP inline script, external image and fetch restriction | Passed in Chromium renderer; not installed-extension isolation |
| Runtime permission and dependency change | None |
| Native bilingual installation, switching persistence and browser execution | Pending |
| Native IndexedDB durability/quota, concurrent real sync and interruption | Pending |
| Independent security and linguistic review | Pending |
| Store approval and production release | Pending |

Tests use simulated bookmark API/storage/locks with Chromium rendering. No live profile changed. Actual browser-native error text can follow the browser language or remain in English; translations have not been independently reviewed. English fallback is intentional. The local resource dictionary is `extension/i18n.js`; the catalog in `docs` is a review copy, not a runtime dependency. Run `node --test tests/*.test.js`, `python tests/ui_test.py`, `python tests/ui_fr_test.py` and `python tests/security_runtime_test.py`. Python tests require Playwright and Chromium at the configured path. Logs in `tests/beta1-*`. The source-level threat model and Alpha.6.1 recovery findings remain applicable. Browser security certification is not claimed.
