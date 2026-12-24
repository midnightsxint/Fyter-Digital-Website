# Alder Crossing · staff practice site

All names and records are fictional. Use only the supplied exercise data. This package needs Node.js 24 LTS with built-in SQLite. No package installation, network connection, CRM, API key or fee is required. Check `node --version`. Extract this folder, open a terminal here and run

    node start.mjs

Open **http://127.0.0.1:4317/** on that computer. Keep the terminal private. On first start it creates six random local passwords and 12 sample records in `~/.alder-crossing-pilot/town.sqlite`. Subsequent starts reuse them. Stop with Ctrl+C. For lost passwords, stop the pilot and run `node start.mjs keys` once, then start again. This rotates all passwords, preserving disabled status. The optional `ALDER_HOME` must be a dedicated private directory. Use a fresh home for each exercise, one process per home. Use `ALDER_PORT` to change the port. Always browse with 127.0.0.1 on a trusted workstation. Never expose the port or share terminal output, private exports or backups. On Windows restrict folder access to your OS account.

## Follow the exercise

1. From Town hall search for **paving**. Open Cedar Street paving and follow its department link. In Request a service, select Street repair and Bridge. Confirm the local routing receipt. No email or agency system is involved.
2. Choose Staff login. Sign in as **works**. Check Service inbox. Open Cedar Street paving. Replace the title with **Cedar Street reopens Friday** and the summary with “The north lane reopens Friday at 9 am. Use the park path while crews remove signs.” Save draft. Confirm v2 and follow View public version 1. Return to Workspace, open the edited notice and submit the saved draft for review. Sign out. Search for Friday. It should still be private.
3. Sign in as **review**. Open the submission. Verify dates, accuracy, descriptive text, reading order, meaningful link targets, keyboard access and document equivalence. Return for editing if any check fails. Otherwise check the confirmation and approve. Sign out. The public version should still be v1.
4. As **publish**, inspect the approved revision. Publish to town hall and sign out. Search for Friday, check Revision 2, refresh and repeat after a restart. Return as **works**, expand v1 under Revision history and restore as draft. V2 stays public until another approval and publication. If two tabs conflict, reopen the latest record and reconcile changes manually.
5. As **parks**, edit the garden workshop date or Parks department entry. As **clerk**, update the council meeting and link its agenda using Related public record. For new items choose Create a record and a stable ID such as `fall-session`. Use a date and include the time, zone, location and access arrangements in plain text. Each item follows steps 2–4. Related targets must be published first.
6. As **clerk**, create a Documents record with ID `agenda-two`. Attach the enclosed `sample.txt`. Use the title “Library meeting agenda” and summary “Review access to the library and the proposed trail route.” Only UTF-8 plain text up to 32 KiB is supported. Check the rendered HTML against the source. Upload alone never proves accessibility. After review and publication, test search, HTML and download. Replace the file via a new draft. Confirm the old copy remains public until approval and release.
7. **admin** can disable or re-enable staff and inspect audit activity. The administrator has no editorial override. Sessions last 30 minutes and end on restart. Report unexpected access or missing content immediately to the exercise lead. Stop the server, preserve the data folder, record UTC time, record ID, role, last action and symptom without passwords. Resume only after the operator verifies a clean copy.

## Independent acceptance

Mark each item pass, fail or blocked. Log reviewer, date, OS, browser, version, record, actual result, screenshot reference, severity and retest. A failed access boundary, broken publication, data loss or blocking accessibility failure stops acceptance.

- [ ] Verify every step above including a rejected review, an invalid date, an invalid file and the earlier-version check.
- [ ] In a signed-out private window open /staff/street-work and confirm sign-in is required. As parks try the same path and expect an unavailable record. Neither account can approve it.
- [ ] Try no service selections and confirm focus and error. Navigate with Tab, Shift+Tab, Enter and Space. Check visible focus, headings and labels, 200% zoom and a narrow window.
- [ ] Reload, restart, inspect revision history, test the original /legacy/record-101 link, and confirm disabled accounts stay disabled.
- [ ] Run `node --test pilot.test.mjs` for an isolated automated demonstration. It uses disposable sites and reports transfer counts and restore times. Review the separate verification guide before signing off.

## Authorized operator drill

Run from this folder with the site stopped. Use private local storage outside the package. Examples for a POSIX shell use fresh directories. Replace the prefixes with `$env:ALDER_HOME = "$HOME\alder-restored"` etc. in PowerShell. Close that terminal to clear overrides.

    node start.mjs check
    node start.mjs export "$HOME/alder-transfer"
    node start.mjs backup "$HOME/alder-backup"
    ALDER_HOME="$HOME/alder-restored" node start.mjs restore "$HOME/alder-backup"
    ALDER_HOME="$HOME/alder-restored" node start.mjs check
    ALDER_HOME="$HOME/alder-import" node start.mjs import "$HOME/alder-transfer"
    ALDER_HOME="$HOME/alder-import" node start.mjs export "$HOME/alder-roundtrip"
    ALDER_HOME="$HOME/alder-restored" node start.mjs

Compare all four SHA-256 hashes inside both transfer manifests. Timestamps on the manifests may differ. Check both sign-in restrictions and current/previous revisions in the restored site. Transfers contain full authorized content, drafts, plain text attachments, stable IDs, redirect paths, activity and practice tickets. Imports issue fresh synthetic accounts. Backups also contain password verifiers and permissions. Protect them separately. Checksums detect corruption. Verify trusted provenance independently before opening an archive. Reject unexpected or partial transfers. Retain the original through review.

The pilot is intended for local proof only. See VERIFICATION.md for limits and the manual test sheet.
