# Bookmark Steward — English assurance record
**Baseline:** v1.0.0-alpha.5.1 (user-reported Chrome and Edge functional acceptance). **Candidate:** v1.0.0-alpha.6. **Decision:** controlled testing only; not approved for production.

## Scope and methods
Inspected the baseline extension source, manifest, storage routines, event handling, recovery eligibility, UI and Help. Verified all four published baseline SHA-256 entries. Re-ran 33 baseline Node tests, 23 renderer scenarios and the meta-CSP test. Modified only assurance-related logic and documentation. Re-ran expanded tests against the candidate. No personal bookmark collection was used. No live browser profile or sync account was modified. This is a development self-assessment, not an independent penetration test.

## Findings and treatment
| ID | Finding | Priority | Treatment / residual risk |
|---|---|---|---|
| A6-01 | Individual empty-folder deletion did not require known matching parent scope; recovery did. | High integrity | Corrected. Empty deletion now uses structural eligibility, and the UI explains why it is disabled. |
| A6-02 | A bookmark could be eligible for duplicate removal even if its parent storage metadata conflicted with its own. Recovery could then fail or recreate in a different scope. | High integrity | Corrected. Automatic deletion excludes incompatible parent scopes. Unknown/unknown is still restricted to the same physical folder. Manual deletion remains possible with a warning. Actual browser behavior remains to be tested. |
| A6-03 | Web recovery success check did not compare restored titles or verify unrelated tree changes. | Medium | Corrected. Checks titles and compares the prior tree after excluding the newly created IDs. |
| A6-04 | Inventory trusted the parentId field independently of the supplied nested hierarchy. Malformed input could create inconsistent paths or nonterminating parent walks. | Medium | Corrected. Validate parent relationships, child arrays and URL leaf structure. |
| A6-05 | Native storage durability, crash recovery, and actual lock behavior unverified. | High, open | Simulated failure and interruption tests pass; native acceptance required. |
| A6-06 | External browser/sync changes can race API operations; extension lock only coordinates cooperating extension tabs. | High, open | Fresh reads, per-batch checks, event invalidation, bounded waves and post-operation verification reduce risk but do not provide atomicity. Test synchronized disposable accounts and concurrent tabs. |
| A6-07 | Recovery snapshots are plaintext, potentially large, and SHA-256 is corruption detection rather than authentication. | Residual | Existing local retention controls and warnings; rely on browser profile/OS access protection; do not claim encryption, secure erase, or tamper-proof backups. Review actual quota behavior. |
| A6-08 | Extension-context CSP and external site isolation not independently observed. | High, open | Manifest restricts permissions and CSP. Meta-CSP renderer test passed; real installed-extension testing is required. |
| A6-09 | Automatic reversal of merges, exact browser metadata restoration and recovery of all URL types unsupported. | Residual | Explicit documented limitations. Do not describe as full rollback. |

## Threat model / controls
Assets: bookmark URL/title/folder information, account/local bookmark integrity, recovery data, protection settings and operation history. Trust boundaries: browser extension origin, native bookmarks API, local IndexedDB, user-exported files, browser sync and other devices. Untrusted inputs include titles, folder paths, URL strings, and malformed recovery metadata. Websites and other extensions are outside the trust boundary. Browser/OS compromise or malicious replacement of the extension package are not prevented by application-level checks.

| Control | Evidence | Status |
|---|---|---|
| Least privilege | Manifest V3 requests bookmarks only; no host permissions, content scripts, externally_connectable, native messaging or web-accessible resources. | Static pass |
| No external transmission | Source contains no fetch/XHR/WebSocket or external message listener; CSP connect-src none. Opening an HTTP(S) bookmark is an intentional browser navigation and may contact its destination. | Static/renderer pass; native pending |
| Injection | DOM textContent for untrusted titles, restrictive CSP, hostile folder markup test; unsafe URL opening blocked. | Renderer pass; native pending |
| Destructive operations | Explicit confirmations, verified backup first, protected/managed exclusion, eligibility rechecks and receipt verification. | Simulated pass; native failure scenarios pending |
| Recovery | Hash, plan ID checks, checkpoints, no automatic restore of unsafe URLs, parent checks and post-recovery verification. | Simulated pass; native durability pending |
| Supply chain | No bundled third-party runtime libraries or npm dependencies; file hashes and exact source/package comparison. Browser runtime is external. | Package pass; external review/store approval pending |

## Native acceptance plan (disposable profiles only)
1. In current Chrome and Edge, install candidate from extracted directory. Confirm manifest permissions, extension page CSP from DevTools, no unsolicited requests during scans and local-only recovery storage. Have a security reviewer verify that normal web pages cannot access extension pages or invoke privileged operations. Do not weaken browser policies to run these tests.
2. Create a small hierarchy with duplicate URLs, distinct titles, protected content, empty trees and an unsupported URL. Confirm cancellation leaves native Bookmark Manager unchanged. Run single-copy and bulk deletion, restore eligible copies, restart browser and independently compare contents and counts. Test unknown storage using a browser that actually reports it, not by changing live browser data.
3. Open two Steward tabs; start a small authorized cleanup in one and attempt competing operation in the other. Verify lock refusal. Modify a keeper or folder externally during a controlled operation and verify the incomplete receipt and stop; only acknowledged/inferred missing planned entries are considered for recovery. Verify original URLs remain wherever intended.
4. Stop, close or terminate a disposable browser during a small operation; restart and inspect recovery receipt and actual bookmarks. Test failed backup/quota and corrupt snapshot with controlled disposable fixture or reviewer instrumentation. Confirm no write begins when verified backup fails. Never perform full disk or corruption testing against a personal profile.
5. In a separate disposable synchronized account with two devices/profiles, confirm account/local scope, expected propagation, no unintended URLs lost, and recovery propagation. Recheck after both devices restart. Do not assume absence of local duplicates establishes cross-device consistency.
6. Benchmark real large inventory scanning, rendering, deletion rate, peak process memory and recovery storage growth. Conduct keyboard-only, zoom/scaling, screen reader and contrast testing on the actual extension. Review results before finalizing English strings or localizing.

## Release disposition
No new feature set or translation introduced. Alpha.5.1 acceptance is user-reported, not native security evidence for Alpha.6. Native installed extension tests could not be run here (prior managed test environment restrictions; this increment uses renderer and simulations). Full assurance requires these tests, correction of any high-risk findings, independent security review and approved store distribution. No licensing decision or store publication is made here.
