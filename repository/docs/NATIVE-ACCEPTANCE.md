# Bookmark Steward — native acceptance protocol (Alpha.6.1)

Use **disposable signed-out profiles**, then a separately controlled synchronized test account only for synchronization testing. Do not run destructive/fault-injection tests against your primary collection. Keep an independent native bookmark HTML export and verified JSON download. Preserve extension directory/ID when upgrading to retain local history. Record browser/version, OS, extension version and package hash, date, before/after observations, and PASS/FAIL/NOT RUN. Do not include personal URLs or tokens in evidence.

| Gate | Native test | Expected evidence |
|---|---|---|
| N01 | Open extension; inspect installed permissions and manifest. In DevTools inspect extension page security policy and network activity during scan/preview, without opening websites. | Only bookmarks permission; no unsolicited external requests; packaged resources only. Independent reviewer checks normal web pages cannot access extension resources or privileged operations. |
| N02 | In a disposable profile create two exact duplicate web bookmarks and one distinct bookmark. Preview, cancel, then Test one removal. | Cancellation leaves native manager unchanged. Approved removal retains the URL and distinct bookmark. Verified JSON backup available. |
| N03 | Restore the acknowledged removal from Recovery, restart browser, verify native tree and recovery history. | Original bookmark content restored; new IDs and timestamps may differ. |
| N04 | In two tabs start a larger disposable cleanup and attempt an operation in second tab before first completes. | Second operation refused while lock held. Stop first safely, wait for result. |
| N05 | During a disposable cleanup modify an unrelated bookmark from native manager. | Unexpected modification detected; no new waves once detected; incomplete receipt. External change remains; no claim of atomicity. |
| N06 | During a disposable large cleanup close/terminate the browser after a verified backup is recorded, restart. | No automatic resume. Recovery shows stored receipt and available snapshot. Only acknowledged removals automatically eligible. Unconfirmed missing entries require manual comparison to downloaded snapshot; no success message assumed. |
| N07 | Reviewer uses controlled disposable fixture/instrumentation to simulate IndexedDB abort/quota and corruption. Do not fill system disk or edit personal data. | No browser mutation if backup or initial journal fails; corrupted data refused. If post-write acknowledgement fails, review pre-operation snapshot. |
| N08 | In isolated test account across two test devices, create local and account duplicates; test preview, removal and restore, verifying both devices after sync and restart. | No unintended URL loss; expected account propagation; local/account scopes not silently merged. |
| N09 | Benchmark synthetic 500k local inventory or representative large disposable profile. | Record scan/render times, peak browser extension memory, deletion rate, backup bytes and responsiveness. Compare balanced/sequential on separate equivalent fixtures. |
| N10 | Keyboard-only operation, zoom 100/125/150/200%, screen reader, contrast and confirmation focus. | All controls and safety messages accessible; no inaccessible primary action or unintended destructive shortcut. |

**Prior evidence:** publisher reports successful forced shutdown/restart with no observed extension impact. This is not N06 or N07 unless the corresponding activity and evidence are established. Alpha.5.1 Chrome/Edge functional acceptance reported; Alpha.6.1 regression on native profiles still required. All above tests are pending formal native evidence at time of packaging.

English baseline freeze follows closure of high-risk findings. French localization and bilingual regression follow. No new feature work. Production release also requires independent security review and approved distribution.
