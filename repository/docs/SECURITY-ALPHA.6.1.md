# Bookmark Steward — Alpha.6.1 security and resilience increment
**Baseline:** Alpha.6; Alpha.5.1 Chrome and Edge functional acceptance reported by publisher. **Candidate:** Alpha.6.1. **Disposition:** controlled testing only, no production security approval.

## Observations and corrective actions
| ID | Finding | Severity | Treatment |
|---|---|---|---|
| A61-01 | A pending deletion checkpoint could contain up to 400 planned bookmark IDs, not necessarily submitted to the browser. Inferring ownership from missing IDs could restore bookmarks deleted by a user or sync outside the operation. | High integrity | Automatic recovery now uses acknowledged removals recorded in completed checkpoint writes, not pending IDs. Invalid IDs in either list are rejected. Legacy incomplete receipts without explicit acknowledgements fail closed; older verified complete deletion receipts remain usable. Single empty-folder restoration requires a verified deletion receipt. |
| A61-02 | Snapshot and initial receipt were committed separately. A failure between writes could leave an orphan recovery snapshot invisible in the journal. | Medium integrity | Initial snapshot and receipt committed together in one IndexedDB transaction; both are independently checked before mutation. Prior snapshots remain intact on aborted transactions. |
| A61-03 | Explicit competing-lock and initial checkpoint failures were not exercised through the UI controller; external-change tests previously focused on changes before an operation. | Verification gap | Added three renderer scenarios with simulated API, lock and storage faults. All passed. |

### Conservative recovery trade-off
After a crash, successful but not durably acknowledged requests are ambiguous. Automatic recovery will not recreate those entries. Download the verified full pre-operation snapshot and reconcile manually against the native Bookmark Manager, preferably with an independent HTML export. This is a deliberate fail-closed choice: a pending request is not proof of deletion by the extension. Full automatic rollback, exact IDs and original use timestamps are not supported. The 400-entry checkpoint window can contain acknowledged API calls whose acknowledgement was not committed before interruption. Existing backups remain compatible, but ambiguous receipts may require manual review.

### Operational evidence supplied by publisher
Publisher reports a forced PC shutdown followed by restart with no observed effect on the extension. Exact build, operation state and duration were not independently recorded; no claim that an active destructive operation was interrupted. Record this as restart availability evidence, not proof of atomic browser updates or IndexedDB crash durability. Alpha.5.1 functional acceptance in Chrome and Edge remains user-reported.

### Open release gates
Retain Alpha.6 threat model and residual risks in BASELINE-SECURITY-ALPHA6.md. No new permissions, dependencies or external services. No personal data used in automated tests. Native installed-extension isolation/CSP, IndexedDB quota/durability, actual multi-tab locks, active interruption, cross-device synchronization, native browser performance, independent security review and store approval are still open. This is a development self-assessment. Native tests cannot be completed by the existing managed browser test environment; the current increment uses Node and Chromium renderer simulations, not an installed extension. Do not weaken browser security settings to test. See NATIVE-ACCEPTANCE.md for the next controlled test programme.
