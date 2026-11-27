# Publish Bookmark Steward to GitHub — owner checklist
Repository: https://github.com/pjhillier/Bookmark-Steward

## Before publication
1. Verify the repository is public if you intend public distribution. No account connection or upload was performed by this package.
2. Make the licence decision. MIT is proposed in `LICENSE-MIT-PROPOSED.txt`; it permits commercial use and redistribution, including sale. If approved, copy it to `repository/LICENSE` and `repository/extension/LICENSE`, revise README and SBOM licence status, and rebuild the extension ZIP/checksums (see below). If not approved, choose terms appropriate to public free distribution before publication. Public source alone is not a licence.
3. Enable GitHub private vulnerability reporting in repository Settings → Security / Code security (labels may vary); verify that reporters can submit privately. Do not include a personal email address unless desired. Review the privacy and security policies.
4. Test the bilingual build on disposable Chrome and Edge profiles; review EN/FR and Help. Keep production security approval pending until the native acceptance gates and independent review are closed.

## Upload source
Extract this complete ZIP. On the repository's main page use **uploading an existing file** (empty repository), or **Add file → Upload files** (existing branch). Upload the *contents* of `repository/` (README.md, extension/, docs/, tests/, SECURITY.md, PRIVACY.md, etc.), not the outer complete ZIP or `repository` folder itself. Commit as `Initial bilingual beta preview`. Alternatively use GitHub Desktop to clone the repository, copy the contents, commit and push. Keep the `release/` assets separate.

## Repository details
Description: Free, privacy-conscious bilingual bookmark management and intelligent maintenance for Chrome and Edge. / Gestion bilingue et entretien des favoris, gratuit et confidentiel.
Website: https://hillierips.netlify.app/
Topics: bookmarks, browser-extension, chrome-extension, edge-extension, privacy, cybersecurity, bilingual, bookmark-manager

## Publish a pre-release
In the repository click Releases → Draft a new release. New tag `v1.0.0-beta.1`; target the branch holding the uploaded source (normally main); title `Bookmark Steward v1.0.0-beta.1 — Bilingual public preview`. Paste `release/RELEASE-NOTES.md`. Attach the installable ZIP and its SHA256.txt. Check **This is a pre-release**, not production/latest. Save draft, verify downloads and warnings, then publish when satisfied. GitHub release hosting does not replace Chrome/Edge store approval or developer installation restrictions.

## Rebuild extension after approved licence or content changes
From repository root use Python: `python package.py` (standard library only). It generates a deterministic ZIP and checksum in `dist/` from the reviewed extension directory; update and commit SBOM file hashes and documentation as necessary. Never replace a previously published release asset without updating version/checksum and recording the change. Keep personal bookmarks, recovery snapshots and credentials out of the repository.
